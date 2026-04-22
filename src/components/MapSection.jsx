import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import Container from './Container';
import Reveal from './Reveal';
import SectionHeading from './SectionHeading';
import { locationCategories, locations as fallbackLocations } from '../data/locations';

const defaultCenter = [19.4326, -99.1332];
const searchRadiusStepsMeters = [5000, 12000, 25000, 50000];
const minimumNearbyPlaces = 8;
const reliableLocationAccuracyMeters = 1200;
const mapHeightClass = 'h-[680px]';

const categoryColors = {
  veterinary: '#2563EB',
  care: '#10B981',
  training: '#0EA5E9',
  supplies: '#F97316',
};

const categoryMeta = {
  veterinary: {
    tag: 'Atención veterinaria',
    icon: 'fa-solid fa-stethoscope',
    description: 'Sitio cercano para consulta, prevención o valoración general.',
    services: ['Consulta', 'Vacunación', 'Valoración general'],
  },
  care: {
    tag: 'Centro de cuidado',
    icon: 'fa-solid fa-heart',
    description: 'Espacio útil para bienestar, higiene o acompañamiento responsable.',
    services: ['Acompañamiento', 'Bienestar', 'Rutinas guiadas'],
  },
  training: {
    tag: 'Entrenamiento',
    icon: 'fa-solid fa-compass',
    description: 'Lugar cercano para socialización, obediencia o actividad guiada.',
    services: ['Obediencia', 'Adaptación', 'Rutina de respuesta'],
  },
  supplies: {
    tag: 'Suministros',
    icon: 'fa-solid fa-kit-medical',
    description: 'Tienda o punto de apoyo con artículos para la rutina diaria.',
    services: ['Higiene', 'Descanso', 'Accesorios'],
  },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function haversineDistanceKm([lat1, lon1], [lat2, lon2]) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const deltaLat = toRadians(lat2 - lat1);
  const deltaLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);

  return earthRadiusKm * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatAccuracy(accuracyMeters) {
  if (!Number.isFinite(accuracyMeters) || accuracyMeters <= 0) {
    return null;
  }

  if (accuracyMeters < 1000) {
    return `${Math.round(accuracyMeters)} m`;
  }

  return `${(accuracyMeters / 1000).toFixed(1)} km`;
}

function isValidPosition(position) {
  if (!Array.isArray(position) || position.length !== 2) {
    return false;
  }

  const [lat, lon] = position;
  return Number.isFinite(lat) && Number.isFinite(lon);
}

function markerIcon(color) {
  return L.divIcon({
    className: 'cc-marker-wrapper',
    html: `<div class="cc-marker" style="background:${color}"><i class="fa-solid fa-location-dot" aria-hidden="true"></i></div>`,
    iconSize: [42, 42],
    iconAnchor: [21, 42],
    popupAnchor: [0, -34],
  });
}

function userMarkerIcon() {
  return L.divIcon({
    className: 'cc-marker-wrapper',
    html: '<div class="cc-marker" style="background:#0F172A"><i class="fa-solid fa-location-crosshairs" aria-hidden="true"></i></div>',
    iconSize: [42, 42],
    iconAnchor: [21, 42],
    popupAnchor: [0, -34],
  });
}

function popupMarkup(location) {
  return `
    <div class="map-popup">
      <p class="map-popup__eyebrow">${escapeHtml(location.tag)}</p>
      <h4>${escapeHtml(location.name)}</h4>
      <p>${escapeHtml(location.description)}</p>
      <ul>
        ${location.services.map((service) => `<li>${escapeHtml(service)}</li>`).join('')}
      </ul>
      <span class="map-popup__address">${escapeHtml(location.address)}</span>
    </div>
  `;
}

function originPopupMarkup(origin) {
  const sourceTag = origin.source === 'manual' ? 'Ubicación manual' : 'Ubicación detectada';
  const title = origin.source === 'manual' ? 'Punto elegido' : 'Punto de partida';
  const description =
    origin.source === 'manual'
      ? `El mapa busca sitios cercanos a ${escapeHtml(origin.label)}.`
      : origin.isApproximate
        ? 'El navegador entregó una posición aproximada. Si ves resultados lejanos, usa la búsqueda manual.'
        : 'El mapa usa esta posición como punto de partida para buscar sitios realmente cercanos.';

  const accuracyText = formatAccuracy(origin.accuracy);
  const metaText = accuracyText
    ? `Precisión aprox.: ${accuracyText}`
    : origin.label || 'Ubicación base para la búsqueda';

  return `
    <div class="map-popup">
      <p class="map-popup__eyebrow">${escapeHtml(sourceTag)}</p>
      <h4>${escapeHtml(title)}</h4>
      <p>${description}</p>
      <span class="map-popup__address">${escapeHtml(metaText)}</span>
    </div>
  `;
}

function formatAddress(tags) {
  const parts = [tags['addr:street'], tags['addr:housenumber'], tags['addr:suburb'], tags['addr:city'] || tags['addr:municipality']]
    .filter(Boolean)
    .join(' ')
    .replaceAll('  ', ' ');

  return parts || tags['addr:full'] || tags.name || 'Ubicación cercana';
}

function getCategory(tags) {
  if (tags.amenity === 'veterinary') {
    return 'veterinary';
  }

  if (tags.shop === 'pet') {
    return 'supplies';
  }

  if (
    tags.shop === 'pet_grooming' ||
    tags.amenity === 'animal_boarding' ||
    tags.amenity === 'animal_shelter' ||
    tags.amenity === 'pet_service'
  ) {
    return 'care';
  }

  if (tags.amenity === 'animal_training' || tags.leisure === 'dog_park' || tags.club === 'dog_sport') {
    return 'training';
  }

  return 'care';
}

function buildPlace(element, origin, source = 'OpenStreetMap') {
  const tags = element.tags ?? {};
  const category = getCategory(tags);
  const position = [element.lat ?? element.center?.lat, element.lon ?? element.center?.lon];
  const fallbackName = categoryMeta[category].tag;
  const name = tags.name || tags.brand || fallbackName;
  const description =
    tags.description ||
    categoryMeta[category].description ||
    'Sitio cercano para apoyo relacionado con el bienestar animal.';
  const distanceKm = isValidPosition(origin) && isValidPosition(position) ? haversineDistanceKm(origin, position) : null;

  const services = [
    tags.opening_hours ? 'Horario disponible' : null,
    tags.phone ? 'Contacto visible' : null,
    tags.website ? 'Sitio web' : null,
    tags.wheelchair === 'yes' ? 'Accesible' : null,
  ].filter(Boolean);

  return {
    id: `${element.type}-${element.id}`,
    name,
    tag: categoryMeta[category].tag,
    icon: categoryMeta[category].icon,
    category,
    position,
    address: formatAddress(tags),
    description,
    services: services.length > 0 ? services : categoryMeta[category].services,
    distanceKm,
    source,
  };
}

function prepareFallbackPlaces() {
  return fallbackLocations.map((place) => ({
    ...place,
    distanceKm: null,
    source: 'Referencia local',
  }));
}

function sortPlacesByDistance(places) {
  return [...places].sort((first, second) => {
    const firstDistance = first.distanceKm ?? Number.POSITIVE_INFINITY;
    const secondDistance = second.distanceKm ?? Number.POSITIVE_INFINITY;

    if (firstDistance !== secondDistance) {
      return firstDistance - secondDistance;
    }

    return first.name.localeCompare(second.name, 'es');
  });
}

async function fetchNearbyPlaces(
  lat,
  lon,
  { radiusMeters = searchRadiusStepsMeters[0], limit = 18, source = 'OpenStreetMap' } = {},
) {
  const query = `
    [out:json][timeout:25];
    (
      node["amenity"="veterinary"](around:${radiusMeters},${lat},${lon});
      way["amenity"="veterinary"](around:${radiusMeters},${lat},${lon});
      relation["amenity"="veterinary"](around:${radiusMeters},${lat},${lon});

      node["shop"="pet"](around:${radiusMeters},${lat},${lon});
      way["shop"="pet"](around:${radiusMeters},${lat},${lon});
      relation["shop"="pet"](around:${radiusMeters},${lat},${lon});

      node["shop"="pet_grooming"](around:${radiusMeters},${lat},${lon});
      way["shop"="pet_grooming"](around:${radiusMeters},${lat},${lon});
      relation["shop"="pet_grooming"](around:${radiusMeters},${lat},${lon});

      node["amenity"="animal_boarding"](around:${radiusMeters},${lat},${lon});
      way["amenity"="animal_boarding"](around:${radiusMeters},${lat},${lon});
      relation["amenity"="animal_boarding"](around:${radiusMeters},${lat},${lon});

      node["amenity"="animal_shelter"](around:${radiusMeters},${lat},${lon});
      way["amenity"="animal_shelter"](around:${radiusMeters},${lat},${lon});
      relation["amenity"="animal_shelter"](around:${radiusMeters},${lat},${lon});

      node["amenity"="animal_training"](around:${radiusMeters},${lat},${lon});
      way["amenity"="animal_training"](around:${radiusMeters},${lat},${lon});
      relation["amenity"="animal_training"](around:${radiusMeters},${lat},${lon});

      node["amenity"="pet_service"](around:${radiusMeters},${lat},${lon});
      way["amenity"="pet_service"](around:${radiusMeters},${lat},${lon});
      relation["amenity"="pet_service"](around:${radiusMeters},${lat},${lon});

      node["leisure"="dog_park"](around:${radiusMeters},${lat},${lon});
      way["leisure"="dog_park"](around:${radiusMeters},${lat},${lon});
      relation["leisure"="dog_park"](around:${radiusMeters},${lat},${lon});

      node["club"="dog_sport"](around:${radiusMeters},${lat},${lon});
      way["club"="dog_sport"](around:${radiusMeters},${lat},${lon});
      relation["club"="dog_sport"](around:${radiusMeters},${lat},${lon});
    );
    out center tags;
  `;

  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
    body: new URLSearchParams({ data: query }),
  });

  if (!response.ok) {
    throw new Error('No fue posible consultar Overpass');
  }

  const data = await response.json();
  const origin = [lat, lon];
  const seen = new Set();

  return data.elements
    .map((element) => buildPlace(element, origin, source))
    .filter((place) => {
      if (!isValidPosition(place.position)) {
        return false;
      }

      const key = `${place.name}-${place.position[0].toFixed(5)}-${place.position[1].toFixed(5)}`;

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    })
    .sort((first, second) => (first.distanceKm ?? 0) - (second.distanceKm ?? 0))
    .slice(0, limit);
}

async function fetchNearbyPlacesAdaptive(lat, lon, { minResults = minimumNearbyPlaces, limit = 18, source = 'OpenStreetMap' } = {}) {
  let bestPlaces = [];
  let bestRadiusMeters = searchRadiusStepsMeters[0];

  for (const radiusMeters of searchRadiusStepsMeters) {
    const places = await fetchNearbyPlaces(lat, lon, { radiusMeters, limit, source });

    if (places.length >= bestPlaces.length) {
      bestPlaces = places;
      bestRadiusMeters = radiusMeters;
    }

    if (places.length >= minResults) {
      return { places, radiusMeters };
    }
  }

  return { places: bestPlaces, radiusMeters: bestRadiusMeters };
}

function requestCurrentPosition(options) {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      ...options,
    });
  });
}

function normalizeCurrentPosition(position) {
  const lat = Number(position?.coords?.latitude);
  const lon = Number(position?.coords?.longitude);
  const accuracy = Number(position?.coords?.accuracy);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error('No se pudo normalizar la ubicación del navegador.');
  }

  return {
    coords: [lat, lon],
    accuracy: Number.isFinite(accuracy) && accuracy > 0 ? accuracy : null,
    isApproximate: !Number.isFinite(accuracy) || accuracy > reliableLocationAccuracyMeters,
    label: 'Tu dispositivo',
    source: 'device',
  };
}

async function getReliableCurrentPosition() {
  const attempts = [
    {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 30000,
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    },
    {
      enableHighAccuracy: false,
      timeout: 20000,
      maximumAge: 300000,
    },
  ];

  let bestCandidate = null;
  let lastError = null;

  for (const options of attempts) {
    try {
      const candidate = normalizeCurrentPosition(await requestCurrentPosition(options));
      const candidateAccuracy = candidate.accuracy ?? Number.POSITIVE_INFINITY;
      const bestAccuracy = bestCandidate?.accuracy ?? Number.POSITIVE_INFINITY;

      if (!bestCandidate || candidateAccuracy < bestAccuracy) {
        bestCandidate = candidate;
      }

      if (candidateAccuracy <= reliableLocationAccuracyMeters) {
        return candidate;
      }
    } catch (error) {
      lastError = error;

      if (error?.code === 1) {
        throw error;
      }
    }
  }

  if (bestCandidate) {
    return bestCandidate;
  }

  throw lastError ?? new Error('No fue posible obtener la ubicación actual.');
}

async function searchLocationByQuery(query) {
  const trimmedQuery = query.trim();

  if (trimmedQuery.length < 3) {
    throw new Error('Escribe al menos una ciudad, colonia o dirección.');
  }

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.search = new URLSearchParams({
    q: trimmedQuery,
    format: 'jsonv2',
    limit: '1',
    addressdetails: '1',
    'accept-language': 'es',
  }).toString();

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('No fue posible resolver la ubicación escrita.');
  }

  const results = await response.json();
  const firstResult = results[0];

  if (!firstResult) {
    return null;
  }

  const lat = Number(firstResult.lat);
  const lon = Number(firstResult.lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }

  return {
    coords: [lat, lon],
    accuracy: null,
    isApproximate: false,
    label: firstResult.display_name || trimmedQuery,
    source: 'manual',
  };
}

function getLocationFailureMessage(error) {
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return 'No fue posible obtener tu ubicación porque el sitio no está en contexto seguro (HTTPS o localhost).';
  }

  if (error?.code === 1) {
    return 'El navegador reportó permiso de ubicación denegado para esta pestaña.';
  }

  if (error?.code === 2) {
    return 'Tu dispositivo no pudo determinar una posición válida en este momento.';
  }

  if (error?.code === 3) {
    return 'La solicitud de ubicación expiró por tiempo de espera.';
  }

  return 'No fue posible obtener tu ubicación por un error de geolocalización.';
}

function buildSearchLoadingMessage(origin) {
  if (origin.source === 'manual') {
    return `Buscando sitios alrededor de ${origin.label}...`;
  }

  if (origin.isApproximate) {
    return 'Se detectó una ubicación aproximada. Buscando sitios y validando resultados cercanos...';
  }

  return 'Ubicación detectada. Buscando sitios reales cercanos...';
}

function buildSearchSuccessMessage(origin, placeCount, radiusMeters) {
  const radiusKm = Math.round(radiusMeters / 1000);
  const accuracyText = formatAccuracy(origin.accuracy);

  if (origin.source === 'manual') {
    return `Se cargaron ${placeCount} sitios alrededor de ${origin.label} (radio ${radiusKm} km).`;
  }

  if (origin.isApproximate) {
    return `Se cargaron ${placeCount} sitios usando una ubicación aproximada de tu dispositivo (radio ${radiusKm} km).${accuracyText ? ` Precisión aprox.: ${accuracyText}.` : ''} Si ves resultados lejanos, corrige la zona manualmente.`;
  }

  return `Se cargaron ${placeCount} sitios reales cerca de ti (radio ${radiusKm} km).${accuracyText ? ` Precisión aprox.: ${accuracyText}.` : ''}`;
}

function buildNoResultsMessage(origin, radiusMeters) {
  const radiusKm = Math.round(radiusMeters / 1000);

  if (origin.source === 'manual') {
    return `No se encontraron sitios dentro de ${radiusKm} km alrededor de ${origin.label}. Prueba con otra dirección cercana o con una ciudad más amplia.`;
  }

  if (origin.isApproximate) {
    return `No se encontraron sitios dentro de ${radiusKm} km con la ubicación aproximada detectada. Intenta reintentar la detección o escribe tu ciudad manualmente.`;
  }

  return `No se encontraron sitios dentro de ${radiusKm} km alrededor de tu ubicación actual. Puedes reintentar o escribir una dirección manualmente.`;
}

function buildOriginSummary(origin) {
  if (!origin) {
    return 'Sin una ubicación confirmada. El mapa puede mostrar referencias generales mientras eliges una zona.';
  }

  if (origin.source === 'manual') {
    return `Ubicación activa: ${origin.label}.`;
  }

  const accuracyText = formatAccuracy(origin.accuracy);
  const accuracySuffix = accuracyText ? ` Precisión aprox.: ${accuracyText}.` : '';

  if (origin.isApproximate) {
    return `Ubicación activa: detectada por el dispositivo, pero con margen amplio.${accuracySuffix}`;
  }

  return `Ubicación activa: detectada por el dispositivo.${accuracySuffix}`;
}

export default function MapSection() {
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const placesLayerRef = useRef(null);
  const originLayerRef = useRef(null);
  const markerRefs = useRef({});
  const requestSequenceRef = useRef(0);
  const isMountedRef = useRef(true);

  const [activeCategory, setActiveCategory] = useState('all');
  const [focusedLocationId, setFocusedLocationId] = useState(null);
  const [mapOrigin, setMapOrigin] = useState(null);
  const [places, setPlaces] = useState([]);
  const [locationStatus, setLocationStatus] = useState('Intentando detectar tu ubicación...');
  const [isLoading, setIsLoading] = useState(true);
  const [manualQuery, setManualQuery] = useState('');
  const [manualError, setManualError] = useState('');
  const [isManualLoading, setIsManualLoading] = useState(false);

  const isBusy = isLoading || isManualLoading;

  const visiblePlaces = useMemo(() => {
    if (activeCategory === 'all') {
      return places;
    }

    return places.filter((place) => place.category === activeCategory);
  }, [activeCategory, places]);

  const originSummary = useMemo(() => buildOriginSummary(mapOrigin), [mapOrigin]);

  const sectionSpeechText = useMemo(() => {
    const placesNarration = visiblePlaces
      .map((place) => {
        const distanceText = place.distanceKm != null ? `${place.distanceKm.toFixed(1)} kilómetros de distancia.` : 'Referencia general.';

        return [
          `${place.tag}. ${place.name}.`,
          place.description,
          `Dirección: ${place.address}.`,
          `Servicios: ${place.services.join(', ')}.`,
          distanceText,
        ].join(' ');
      })
      .join(' ');

    return [
      'La sección presenta ubicaciones de apoyo cercanas a quien abre la página. Ahora el mapa distingue entre una ubicación confirmada, una ubicación aproximada y referencias generales.',
      locationStatus,
      originSummary,
      'Puedes filtrar por categoría, reintentar la detección o escribir una ciudad manualmente para centrar la búsqueda.',
      placesNarration,
    ].join(' ');
  }, [locationStatus, originSummary, visiblePlaces]);

  function startRequest() {
    requestSequenceRef.current += 1;
    return requestSequenceRef.current;
  }

  function isStaleRequest(requestId) {
    return !isMountedRef.current || requestId !== requestSequenceRef.current;
  }

  function applyPlaces(nextPlaces) {
    const orderedPlaces = sortPlacesByDistance(nextPlaces);
    setActiveCategory('all');
    setPlaces(orderedPlaces);
    setFocusedLocationId(orderedPlaces[0]?.id ?? null);
  }

  async function showReferencePlaces(reasonText, requestId) {
    try {
      const { places: referencePlaces } = await fetchNearbyPlacesAdaptive(defaultCenter[0], defaultCenter[1], {
        minResults: 6,
        limit: 12,
        source: 'OpenStreetMap · referencia general',
      });

      if (isStaleRequest(requestId)) {
        return;
      }

      if (referencePlaces.length > 0) {
        applyPlaces(
          referencePlaces.map((place) => ({
            ...place,
            distanceKm: null,
            source: 'OpenStreetMap · referencia general',
          })),
        );
        setMapOrigin(null);
        setLocationStatus(`${reasonText} Se muestran referencias generales mientras eliges una ubicación.`);
        return;
      }
    } catch {
      if (isStaleRequest(requestId)) {
        return;
      }
    }

    if (isStaleRequest(requestId)) {
      return;
    }

    applyPlaces(prepareFallbackPlaces());
    setMapOrigin(null);
    setLocationStatus(`${reasonText} OpenStreetMap no respondió; se muestran referencias locales precargadas.`);
  }

  async function loadPlacesForOrigin(origin, requestId) {
    if (isStaleRequest(requestId)) {
      return;
    }

    setMapOrigin(origin);
    setLocationStatus(buildSearchLoadingMessage(origin));

    try {
      const { places: nearbyPlaces, radiusMeters } = await fetchNearbyPlacesAdaptive(origin.coords[0], origin.coords[1], {
        minResults: minimumNearbyPlaces,
        limit: 18,
      });

      if (isStaleRequest(requestId)) {
        return;
      }

      if (nearbyPlaces.length > 0) {
        applyPlaces(nearbyPlaces);
        setLocationStatus(buildSearchSuccessMessage(origin, nearbyPlaces.length, radiusMeters));
        return;
      }

      applyPlaces([]);
      setLocationStatus(buildNoResultsMessage(origin, radiusMeters));
    } catch {
      if (isStaleRequest(requestId)) {
        return;
      }

      await showReferencePlaces('No fue posible consultar sitios cercanos para la ubicación activa.', requestId);
    }
  }

  async function handleUseCurrentLocation() {
    const requestId = startRequest();
    setIsLoading(true);
    setManualError('');
    setLocationStatus('Intentando detectar tu ubicación para cargar sitios reales cercanos...');

    try {
      const origin = await getReliableCurrentPosition();

      if (isStaleRequest(requestId)) {
        return;
      }

      await loadPlacesForOrigin(origin, requestId);
    } catch (error) {
      if (isStaleRequest(requestId)) {
        return;
      }

      setManualError('');
      await showReferencePlaces(`${getLocationFailureMessage(error)} Puedes escribir una ciudad o dirección para corregir el resultado.`, requestId);
    } finally {
      if (!isStaleRequest(requestId)) {
        setIsLoading(false);
      }
    }
  }

  async function handleShowReferencePlaces() {
    const requestId = startRequest();
    setIsLoading(true);
    setManualError('');
    await showReferencePlaces('Se cambiaron los resultados a referencias generales.', requestId);

    if (!isStaleRequest(requestId)) {
      setIsLoading(false);
    }
  }

  async function handleManualSearch(event) {
    event.preventDefault();

    const trimmedQuery = manualQuery.trim();

    if (trimmedQuery.length < 3) {
      setManualError('Escribe al menos una ciudad, colonia o dirección.');
      return;
    }

    const requestId = startRequest();
    setIsManualLoading(true);
    setManualError('');
    setLocationStatus(`Resolviendo ${trimmedQuery} para buscar sitios cercanos...`);

    try {
      const resolvedOrigin = await searchLocationByQuery(trimmedQuery);

      if (isStaleRequest(requestId)) {
        return;
      }

      if (!resolvedOrigin) {
        setManualError('No se encontró esa ubicación. Intenta con una referencia más clara.');
        setLocationStatus('No se pudo resolver la ubicación escrita.');
        return;
      }

      await loadPlacesForOrigin(resolvedOrigin, requestId);
    } catch (error) {
      if (isStaleRequest(requestId)) {
        return;
      }

      setManualError(error instanceof Error ? error.message : 'No fue posible buscar esa ubicación.');
      setLocationStatus('No fue posible usar la ubicación escrita en este momento.');
    } finally {
      if (!isStaleRequest(requestId)) {
        setIsManualLoading(false);
      }
    }
  }

  useEffect(() => {
    void handleUseCurrentLocation();
  }, []);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      requestSequenceRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (!visiblePlaces.some((place) => place.id === focusedLocationId)) {
      setFocusedLocationId(visiblePlaces[0]?.id ?? null);
    }
  }, [focusedLocationId, visiblePlaces]);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) {
      return undefined;
    }

    const map = L.map(mapElementRef.current, {
      zoomControl: false,
      scrollWheelZoom: false,
    }).setView(defaultCenter, 11);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    placesLayerRef.current = L.layerGroup().addTo(map);
    originLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      placesLayerRef.current = null;
      originLayerRef.current = null;
      markerRefs.current = {};
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !originLayerRef.current) {
      return;
    }

    originLayerRef.current.clearLayers();

    if (!mapOrigin?.coords) {
      return;
    }

    L.marker(mapOrigin.coords, { icon: userMarkerIcon() })
      .addTo(originLayerRef.current)
      .bindPopup(originPopupMarkup(mapOrigin), {
        closeButton: false,
        offset: [0, -14],
      });

    mapRef.current.flyTo(mapOrigin.coords, 12.5, {
      duration: 1.1,
      easeLinearity: 0.35,
    });
  }, [mapOrigin]);

  useEffect(() => {
    if (!mapRef.current || !placesLayerRef.current) {
      return;
    }

    markerRefs.current = {};
    placesLayerRef.current.clearLayers();

    visiblePlaces.forEach((place) => {
      const color = categoryColors[place.category] ?? '#2563EB';
      const marker = L.marker(place.position, { icon: markerIcon(color) })
        .addTo(placesLayerRef.current)
        .bindPopup(popupMarkup(place), { closeButton: false, offset: [0, -14] });

      marker.on('click', () => {
        setFocusedLocationId(place.id);
      });

      markerRefs.current[place.id] = marker;
    });
  }, [visiblePlaces]);

  useEffect(() => {
    if (!focusedLocationId || !mapRef.current) {
      return;
    }

    const selectedLocation = visiblePlaces.find((place) => place.id === focusedLocationId);
    const marker = markerRefs.current[focusedLocationId];

    if (!selectedLocation || !marker) {
      return;
    }

    mapRef.current.flyTo(selectedLocation.position, mapOrigin ? 13 : 12.5, {
      duration: 1.1,
      easeLinearity: 0.35,
    });

    marker.openPopup();
  }, [focusedLocationId, mapOrigin, visiblePlaces]);

  const visiblePlaceCount = visiblePlaces.length;

  return (
    <section id="mapa" className="scroll-mt-28 py-20 sm:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Mapa interactivo"
            title="Ubicaciones de apoyo cercanas a quien abre la página"
            description="El mapa intenta detectar la zona real del usuario, muestra el nivel de precisión y permite corregir manualmente la búsqueda cuando la detección no es confiable."
            align="center"
            audioText={sectionSpeechText}
          />
        </Reveal>

        <Reveal delay={120} className="mt-6 rounded-[24px] border border-[#D1FAE5] bg-[#ECFDF5] px-5 py-4 text-sm text-slate-700 shadow-[0_16px_40px_-30px_rgba(16,185,129,0.45)]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2">
                <i
                  className={`fa-solid ${isBusy ? 'fa-spinner fa-spin' : mapOrigin ? 'fa-location-crosshairs' : 'fa-circle-info'} text-[#10B981]`}
                  aria-hidden="true"
                />
                {locationStatus}
              </p>
              <span className="text-sm font-medium text-slate-600">{visiblePlaceCount} ubicaciones visibles</span>
            </div>

            <p className="text-sm leading-6 text-slate-600">{originSummary}</p>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={isBusy}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2563EB] bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <i className="fa-solid fa-location-crosshairs text-xs" aria-hidden="true" />
                  Usar mi ubicación
                </button>

                <button
                  type="button"
                  onClick={handleShowReferencePlaces}
                  disabled={isBusy}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <i className="fa-solid fa-map text-xs" aria-hidden="true" />
                  Ver referencias generales
                </button>
              </div>

              <form onSubmit={handleManualSearch} className="flex flex-1 flex-col gap-3 sm:flex-row">
                <label htmlFor="manual-location-search" className="sr-only">
                  Buscar ubicación manual
                </label>
                <input
                  id="manual-location-search"
                  type="text"
                  value={manualQuery}
                  onChange={(event) => setManualQuery(event.target.value)}
                  placeholder="Escribe ciudad, colonia o dirección"
                  className="w-full rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-4 focus:ring-[#DBEAFE]"
                />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-900 bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <i className="fa-solid fa-magnifying-glass text-xs" aria-hidden="true" />
                  Buscar ubicación
                </button>
              </form>
            </div>

            {manualError ? <p className="text-sm font-medium text-[#B91C1C]">{manualError}</p> : null}
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 xl:grid-cols-[0.95fr_1.35fr] xl:items-stretch">
          <Reveal delay={180} className={`flex ${mapHeightClass} flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_48px_-30px_rgba(15,23,42,0.35)]`}>
            <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Tarjetas de sitios</p>
                  <h3 className="mt-2 font-heading text-xl font-semibold text-slate-900">Opciones cercanas y reales</h3>
                </div>
                <div className="flex items-end gap-2">
                  <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                    {visiblePlaceCount} resultados
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                {locationCategories.map((category) => {
                  const isActive = category.id === activeCategory;

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setActiveCategory(category.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition duration-200 ${isActive
                        ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-[0_16px_34px_-24px_rgba(37,99,235,0.75)]'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                    >
                      <i className={`${category.icon} text-xs`} aria-hidden="true" />
                      {category.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
              <div className="space-y-4 pr-1">
                {visiblePlaces.length > 0 ? (
                  visiblePlaces.map((place) => {
                    const isFocused = place.id === focusedLocationId;
                    const color = categoryColors[place.category] ?? '#2563EB';

                    return (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => setFocusedLocationId(place.id)}
                        className={`w-full rounded-[24px] border p-5 text-left transition duration-300 ${isFocused
                          ? 'border-[#2563EB] bg-[#EFF6FF] shadow-[0_18px_40px_-28px_rgba(37,99,235,0.55)]'
                          : 'border-slate-200 bg-white shadow-[0_18px_45px_-32px_rgba(15,23,42,0.3)] hover:-translate-y-0.5 hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{place.tag}</p>
                            <h3 className="mt-2 font-heading text-xl font-semibold text-slate-900">{place.name}</h3>
                          </div>
                          <span
                            className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-lg"
                            style={{ backgroundColor: color }}
                          >
                            <i className={`${place.icon} text-sm`} aria-hidden="true" />
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-7 text-slate-600">{place.description}</p>

                        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-700">
                          <i className="fa-solid fa-location-dot text-[#F97316]" aria-hidden="true" />
                          {place.address}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {place.services.map((service) => (
                            <span key={service} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                              {service}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                          <span>{place.source}</span>
                          {place.distanceKm != null ? (
                            <span>{place.distanceKm.toFixed(1)} km</span>
                          ) : (
                            <span>{place.source === 'Referencia local' ? 'Referencia local' : 'Referencia general'}</span>
                          )}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="rounded-[24px] border border-dashed border-slate-200 bg-slate-50 p-6 text-sm leading-7 text-slate-600">
                    No hay resultados para esta búsqueda en el radio disponible. Reintenta la detección, cambia de zona o usa referencias generales mientras ajustas la ubicación.
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          <Reveal delay={280} className="h-[680px] overflow-hidden rounded-[28px] border border-slate-200 bg-white p-3 shadow-[0_20px_48px_-30px_rgba(15,23,42,0.35)]">
            <div ref={mapElementRef} className="h-full rounded-[22px]" aria-label="Mapa interactivo de establecimientos" />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
