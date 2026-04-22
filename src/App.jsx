import { useState } from 'react';
import Container from './components/Container';
import MapSection from './components/MapSection';
import Reveal from './components/Reveal';
import SectionHeading from './components/SectionHeading';
import logo from './resources/LogoConectandoCorazones.png';
import {
  carePillars,
  distinctionCards,
  heroHighlights,
  importanceCards,
  navLinks,
  recommendationCards,
  recommendationDo,
  recommendationDont,
  supportTypes,
} from './data/content';

const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_-24px_rgba(37,99,235,0.7)] transition duration-200 hover:bg-[#1D4ED8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#BFDBFE]';

const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-[12px] border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#2563EB] transition duration-200 hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200';

const whatAreSpeechText = [
  'La sección presenta una visión clara de qué son las mascotas de apoyo físico y emocional, cómo se integran en la vida diaria y por qué su función no debe confundirse con la de una mascota convencional.',
  'Una mascota de apoyo brinda acompañamiento o asistencia dentro de contextos donde la estabilidad emocional, la autonomía o la rutina de cuidado requieren soporte adicional.',
  'Apoyo emocional: acompaña procesos de ansiedad, estrés o duelo con presencia estable, rutinas tranquilas y una relación afectiva segura.',
  'Apoyo físico y asistencia: ayuda en actividades concretas de movilidad, acompañamiento o soporte diario cuando existe una necesidad funcional.',
  'Acompañamiento terapéutico: refuerza dinámicas de rehabilitación o socialización como parte de estrategias de bienestar definidas por su entorno de cuidado.',
  'Cumplen una función específica, necesitan hábitos consistentes y merecen respeto en la convivencia.',
].join(' ');

const importanceSpeechText = [
  'El sitio explica la importancia del apoyo desde una perspectiva humana, práctica y social: bienestar, continuidad de hábitos, autonomía y convivencia con mayor empatía.',
  'Comprender su función disminuye la confusión social sobre el tema.',
  'Promover el cuidado adecuado mejora la calidad de vida del animal.',
  'Hablar con claridad favorece respeto, inclusión y convivencia responsable.',
].join(' ');

const careSpeechText = [
  'Esta parte del sitio reúne rutinas esenciales para mantener salud, energía y equilibrio. Cuidar bien significa acompañar mejor y reducir riesgos en la convivencia diaria.',
  'Las mascotas de apoyo necesitan atención constante para conservar su estabilidad física y emocional.',
  'Una buena rutina combina prevención, observación y espacios adecuados para recuperarse.',
  'Registrar cambios de apetito, energía o conducta. Preparar un espacio cómodo para descansar sin interrupciones. Mantener horarios claros para comer, salir y ejercitarse. Consultar a profesionales cuando aparezcan señales de alerta.',
  'Si el animal muestra agotamiento, dolor o conductas inusuales, la prioridad debe ser su revisión y recuperación antes de exigir nuevas tareas.',
].join(' ');

const recommendationsSpeechText = [
  'La última sección informativa convierte el contenido en orientaciones prácticas. El objetivo es que cualquier visitante entienda cómo actuar de forma responsable frente a una mascota de apoyo.',
  'Conviene hacer: respetar momentos de trabajo, descanso y alimentación. Usar un tono de voz calmado si necesitas interactuar. Observar señales de cansancio o incomodidad antes de insistir. Difundir que el cuidado responsable también es parte del apoyo.',
  'Conviene evitar: tocar, alimentar o llamar al animal sin autorización. Asumir que todas las mascotas de apoyo cumplen la misma función. Interrumpir rutinas por curiosidad o por tomar fotografías. Reducir el tema a un simple acompañamiento sin cuidados específicos.',
].join(' ');

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="relative overflow-x-hidden bg-[#F8FAFC] text-slate-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.16),_transparent_46%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.14),_transparent_34%),linear-gradient(180deg,_#FFFFFF_0%,_#F8FAFC_72%)]" />

      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/88 backdrop-blur-md">
        <Container className="py-4">
          <div className="flex items-center justify-between gap-6">
            <a href="#inicio" className="flex min-w-0 items-center gap-3" onClick={closeMenu}>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-[0_18px_36px_-24px_rgba(37,99,235,0.34)]">
                <img src={logo} alt="Logo de Conectando Corazones" className="h-full w-full object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-heading text-lg font-bold text-slate-900">Conectando Corazones</span>
                <span className="block truncate text-sm text-slate-500">Mascotas de apoyo físico y emocional</span>
              </span>
            </a>

            <nav className="hidden items-center gap-6 lg:flex">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-slate-600 transition duration-200 hover:text-[#2563EB]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              <a href="#recomendaciones" className={secondaryButtonClass}>
                <i className="fa-solid fa-book-open" aria-hidden="true" />
                Ver guía
              </a>
              <a href="#mapa" className={primaryButtonClass}>
                <i className="fa-solid fa-map-location-dot" aria-hidden="true" />
                Explorar mapa
              </a>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((current) => !current)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 lg:hidden"
              aria-expanded={isMobileMenuOpen}
              aria-label="Abrir navegación"
            >
              <i className={`fa-solid ${isMobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`} aria-hidden="true" />
            </button>
          </div>

          {isMobileMenuOpen ? (
            <div className="mt-4 rounded-[20px] border border-slate-200 bg-white p-4 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.35)] lg:hidden">
              <nav className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="rounded-[12px] px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-[#2563EB]"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <a href="#recomendaciones" onClick={closeMenu} className={secondaryButtonClass}>
                  Ver guía
                </a>
                <a href="#mapa" onClick={closeMenu} className={primaryButtonClass}>
                  Explorar mapa
                </a>
              </div>
            </div>
          ) : null}
        </Container>
      </header>

      <main>
        <section id="inicio" className="scroll-mt-28 pt-16 pb-20 sm:pt-20 sm:pb-24">
          <Container className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <Reveal>
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-3 rounded-[22px] border border-slate-200 bg-white px-4 py-3 shadow-[0_18px_48px_-34px_rgba(15,23,42,0.32)]">
                  <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] border border-slate-200 bg-white">
                    <img src={logo} alt="Logo de Conectando Corazones" className="h-full w-full object-cover" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2563EB]">Conectando Corazones</p>
                    <p className="text-sm text-slate-600">Sitio informativo sobre apoyo físico y emocional</p>
                  </div>
                </div>

                {/* <div className="inline-flex items-center gap-2 rounded-full border border-[#BFDBFE] bg-white/90 px-4 py-2 text-sm font-medium text-[#1D4ED8] shadow-sm">
                  <i className="fa-solid fa-sparkles text-xs" aria-hidden="true" />
                  Sitio educativo, visual y responsive
                </div> */}

                <h1 className="mt-6 font-heading text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
                  Información clara sobre mascotas de apoyo para acompañar con empatía y criterio.
                </h1>

                <p className="mt-6 text-lg leading-8 text-slate-600 sm:text-xl">
                  Conectando Corazones reúne explicaciones sencillas, cuidados esenciales, recomendaciones de convivencia
                  y un mapa interactivo con ubicaciones de referencia para construir una consulta útil y agradable.
                </p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                  <a href="#que-son" className={primaryButtonClass}>
                    <i className="fa-solid fa-arrow-down" aria-hidden="true" />
                    Empezar recorrido
                  </a>
                  <a href="#mapa" className={secondaryButtonClass}>
                    <i className="fa-solid fa-location-dot" aria-hidden="true" />
                    Ir al mapa
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  {heroHighlights.map((highlight) => (
                    <span
                      key={highlight}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm"
                    >
                      <i className="fa-solid fa-circle-check text-[#10B981]" aria-hidden="true" />
                      {highlight}
                    </span>
                  ))}
                </div>

              </div>
            </Reveal>

            <div className="relative">
              <div className="absolute inset-x-6 top-10 -z-10 h-64 rounded-full bg-[#DBEAFE] blur-3xl" />
              <Reveal delay={120}>
                <div className="rounded-[28px] border border-white/80 bg-white/95 p-6 shadow-[0_24px_64px_-34px_rgba(15,23,42,0.4)] sm:p-8">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#2563EB]">Ruta de consulta</p>
                      <h2 className="mt-2 font-heading text-2xl font-bold text-slate-900">Una experiencia simple y ordenada</h2>
                    </div>
                    <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#EFF6FF] text-[#2563EB]">
                      <i className="fa-solid fa-compass text-xl" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="mt-8 space-y-4">
                    {[
                      {
                        icon: 'fa-solid fa-circle-info',
                        title: 'Comprender el tema',
                        description: 'Definiciones claras, diferencias clave y contexto educativo sin lenguaje técnico innecesario.',
                        color: '#2563EB',
                        bg: '#EFF6FF',
                      },
                      {
                        icon: 'fa-solid fa-heart',
                        title: 'Reconocer su importancia',
                        description: 'Beneficios emocionales, físicos y sociales presentados con una jerarquía visual limpia.',
                        color: '#10B981',
                        bg: '#ECFDF5',
                      },
                      {
                        icon: 'fa-solid fa-shield-heart',
                        title: 'Cuidar con responsabilidad',
                        description: 'Rutinas de alimentación, higiene, descanso, ejercicio y seguimiento preventivo.',
                        color: '#F97316',
                        bg: '#FFF7ED',
                      },
                    ].map((item) => (
                      <div key={item.title} className="flex gap-4 rounded-[20px] border border-slate-200 bg-slate-50/70 p-4">
                        <span
                          className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px]"
                          style={{ backgroundColor: item.bg, color: item.color }}
                        >
                          <i className={item.icon} aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-heading text-lg font-semibold text-slate-900">{item.title}</h3>
                          <p className="mt-2 text-sm leading-7 text-slate-600">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 rounded-[22px] border border-[#D1FAE5] bg-[linear-gradient(135deg,_#ECFDF5,_#FFFFFF)] p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#10B981] text-white">
                        <i className="fa-solid fa-map-location-dot" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-slate-900">Mapa integrado al flujo</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-600">
                          Las ubicaciones se consultan desde la misma página para mantener la navegación continua y coherente con el resto del sitio.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </Container>
        </section>

        <section id="que-son" className="scroll-mt-28 py-20 sm:py-24">
          <Container>
            <Reveal>
              <SectionHeading
                eyebrow="Qué son"
                title="Una explicación accesible para diferenciar apoyo, compañía y cuidado"
                description="La sección presenta una visión clara de qué son las mascotas de apoyo físico y emocional, cómo se integran en la vida diaria y por qué su función no debe confundirse con la de una mascota convencional."
                audioText={whatAreSpeechText}
              />
            </Reveal>

            <div className="mt-12 grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
              <Reveal delay={120}>
                <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_20px_48px_-30px_rgba(15,23,42,0.35)]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 text-sm font-semibold text-[#1D4ED8]">
                      <i className="fa-solid fa-circle-info" aria-hidden="true" />
                      Definición general
                    </div>
                  </div>
                  <p className="mt-6 text-lg leading-8 text-slate-600">
                    Una mascota de apoyo brinda acompañamiento o asistencia dentro de contextos donde la estabilidad emocional,
                    la autonomía o la rutina de cuidado requieren soporte adicional. Su valor está en la relación constante,
                    en la observación del bienestar y en el respeto a una función concreta dentro de la vida cotidiana.
                  </p>
                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[22px] bg-slate-50 p-5">
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Idea clave</p>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        No se trata solo de compañía: también hay intención, estructura y responsabilidad en el vínculo.
                      </p>
                    </div>
                    <div className="rounded-[22px] bg-slate-50 p-5">
                      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">Objetivo</p>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        Facilitar bienestar, acompañamiento y un entorno más seguro para quien depende de ese apoyo.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              <div className="grid gap-6">
                {supportTypes.map((type, index) => (
                  <Reveal key={type.title} delay={160 + index * 80}>
                    <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.32)]">
                      <div className="flex items-center gap-4">
                        <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#EFF6FF] text-[#2563EB]">
                          <i className={type.icon} aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="font-heading text-xl font-semibold text-slate-900">{type.title}</h3>
                          <p className="mt-2 text-sm leading-7 text-slate-600">{type.description}</p>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              {distinctionCards.map((card, index) => (
                <Reveal key={card.title} delay={220 + index * 90}>
                  <div className="h-full rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.3)]">
                    <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#FFF7ED] text-[#F97316]">
                      <i className={card.icon} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-heading text-xl font-semibold text-slate-900">{card.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{card.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section id="importancia" className="scroll-mt-28 bg-white py-20 sm:py-24">
          <Container>
            <Reveal>
              <SectionHeading
                eyebrow="Importancia"
                title="Por qué su presencia puede transformar la experiencia diaria"
                description="El sitio explica la importancia del apoyo desde una perspectiva humana, práctica y social: bienestar, continuidad de hábitos, autonomía y convivencia con mayor empatía."
                align="center"
                audioText={importanceSpeechText}
              />
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {importanceCards.map((card, index) => (
                <Reveal key={card.title} delay={120 + index * 80}>
                  <div className="h-full rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.25)]">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-white text-[#2563EB] shadow-sm">
                        <i className={card.icon} aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                        {card.label}
                      </span>
                    </div>
                    <h3 className="mt-5 font-heading text-xl font-semibold text-slate-900">{card.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{card.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={260} className="mt-8">
              <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-[linear-gradient(135deg,_#EFF6FF,_#FFFFFF,_#ECFDF5)] p-6 shadow-[0_20px_48px_-32px_rgba(15,23,42,0.28)] lg:grid-cols-3">
                <div className="lg:col-span-3 flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-white/80 p-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Resumen narrado</p>
                    <p className="mt-1 text-sm leading-7 text-slate-600">Escucha la idea central de esta sección con un solo clic.</p>
                  </div>
                </div>
                {[
                  'Comprender su función disminuye la confusión social sobre el tema.',
                  'Promover el cuidado adecuado mejora la calidad de vida del animal.',
                  'Hablar con claridad favorece respeto, inclusión y convivencia responsable.',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3 rounded-[20px] bg-white/80 p-5">
                    <i className="fa-solid fa-circle-check mt-1 text-[#10B981]" aria-hidden="true" />
                    <p className="text-sm leading-7 text-slate-700">{item}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </Container>
        </section>

        <section id="cuidados" className="scroll-mt-28 py-20 sm:py-24">
          <Container>
            <Reveal>
              <SectionHeading
                eyebrow="Cuidados"
                title="El bienestar del animal también sostiene la calidad del apoyo"
                description="Esta parte del sitio reúne rutinas esenciales para mantener salud, energía y equilibrio. Cuidar bien significa acompañar mejor y reducir riesgos en la convivencia diaria."
                audioText={careSpeechText}
              />
            </Reveal>

            <div className="mt-12 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
              <Reveal delay={120}>
                <div className="h-full rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_22px_52px_-32px_rgba(15,23,42,0.34)]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#ECFDF5] text-[#10B981]">
                        <i className="fa-solid fa-shield-heart text-lg" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Cuidado integral</p>
                        <h3 className="mt-2 font-heading text-2xl font-bold text-slate-900">Una rutina bien diseñada evita desgaste</h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-6 text-base leading-8 text-slate-600">
                    Las mascotas de apoyo necesitan atención constante para conservar su estabilidad física y emocional.
                    Una buena rutina combina prevención, observación y espacios adecuados para recuperarse.
                  </p>

                  <div className="mt-8 space-y-4">
                    {[
                      'Registrar cambios de apetito, energía o conducta.',
                      'Preparar un espacio cómodo para descansar sin interrupciones.',
                      'Mantener horarios claros para comer, salir y ejercitarse.',
                      'Consultar a profesionales cuando aparezcan señales de alerta.',
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-3 rounded-[18px] bg-slate-50 px-4 py-4">
                        <i className="fa-solid fa-circle-check mt-1 text-[#2563EB]" aria-hidden="true" />
                        <p className="text-sm leading-7 text-slate-700">{item}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 rounded-[22px] border border-[#FED7AA] bg-[#FFF7ED] p-5">
                    <div className="flex items-start gap-3">
                      <i className="fa-solid fa-triangle-exclamation mt-1 text-[#F97316]" aria-hidden="true" />
                      <p className="text-sm leading-7 text-slate-700">
                        Si el animal muestra agotamiento, dolor o conductas inusuales, la prioridad debe ser su revisión y recuperación antes de exigir nuevas tareas.
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {carePillars.map((pillar, index) => (
                  <Reveal key={pillar.title} delay={160 + index * 70}>
                    <div className="h-full rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.28)]">
                      <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#EFF6FF] text-[#2563EB]">
                        <i className={pillar.icon} aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-heading text-xl font-semibold text-slate-900">{pillar.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-slate-600">{pillar.description}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <section id="recomendaciones" className="scroll-mt-28 bg-white py-20 sm:py-24">
          <Container>
            <Reveal>
              <SectionHeading
                eyebrow="Recomendaciones"
                title="Acciones sencillas para una convivencia respetuosa"
                description="La última sección informativa convierte el contenido en orientaciones prácticas. El objetivo es que cualquier visitante entienda cómo actuar de forma responsable frente a una mascota de apoyo."
                align="center"
                audioText={recommendationsSpeechText}
              />
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {recommendationCards.map((card, index) => (
                <Reveal key={card.title} delay={120 + index * 80}>
                  <div className="h-full rounded-[24px] border border-slate-200 bg-[#F8FAFC] p-6 shadow-[0_18px_45px_-34px_rgba(15,23,42,0.24)]">
                    <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-white text-[#F97316] shadow-sm">
                      <i className={card.icon} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-heading text-xl font-semibold text-slate-900">{card.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{card.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <Reveal delay={220}>
                <div className="rounded-[28px] border border-[#D1FAE5] bg-[#ECFDF5] p-8 shadow-[0_20px_48px_-32px_rgba(16,185,129,0.25)]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-white text-[#10B981] shadow-sm">
                        <i className="fa-solid fa-thumbs-up" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Conviene hacer</p>
                        <h3 className="mt-2 font-heading text-2xl font-bold text-slate-900">Hábitos que sí ayudan</h3>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    {recommendationDo.map((item) => (
                      <div key={item} className="flex items-start gap-3 rounded-[18px] bg-white/80 px-4 py-4">
                        <i className="fa-solid fa-circle-check mt-1 text-[#10B981]" aria-hidden="true" />
                        <p className="text-sm leading-7 text-slate-700">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={280}>
                <div className="rounded-[28px] border border-[#FED7AA] bg-[#FFF7ED] p-8 shadow-[0_20px_48px_-32px_rgba(249,115,22,0.25)]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-white text-[#F97316] shadow-sm">
                        <i className="fa-solid fa-ban" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Conviene evitar</p>
                        <h3 className="mt-2 font-heading text-2xl font-bold text-slate-900">Errores frecuentes</h3>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    {recommendationDont.map((item) => (
                      <div key={item} className="flex items-start gap-3 rounded-[18px] bg-white/80 px-4 py-4">
                        <i className="fa-solid fa-xmark mt-1 text-[#F97316]" aria-hidden="true" />
                        <p className="text-sm leading-7 text-slate-700">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </Container>
        </section>

        <MapSection />
      </main>

      <footer className="border-t border-slate-200 bg-white py-10">
        <Container className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-sm">
                <img src={logo} alt="Logo de Conectando Corazones" className="h-full w-full object-cover" />
              </span>
              <p className="font-heading text-2xl font-bold text-slate-900">Conectando Corazones</p>
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Sitio web informativo desarrollado con React, TailwindCSS y Leaflet para presentar contenido educativo, recomendaciones de convivencia y un mapa de consulta en una sola experiencia visual.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition duration-200 hover:border-slate-300 hover:text-[#2563EB]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </Container>
      </footer>
    </div>
  );
}
