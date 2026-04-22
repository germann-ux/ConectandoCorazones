import { useEffect, useMemo, useState } from 'react';

export default function ReadAloudButton({ title, text, className = '' }) {
    const [isSpeaking, setIsSpeaking] = useState(false);

    const speechText = useMemo(() => [title, text].filter(Boolean).join('. '), [title, text]);

    useEffect(() => () => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }, []);

    const handleSpeak = () => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window) || !speechText) {
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(speechText);
        utterance.lang = 'es-MX';
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    };

    return (
        <button
            type="button"
            onClick={handleSpeak}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#BFDBFE] ${isSpeaking
                    ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-[0_16px_34px_-24px_rgba(37,99,235,0.7)]'
                    : 'border-slate-200 bg-white text-[#2563EB] hover:border-slate-300 hover:bg-[#EFF6FF]'
                } ${className}`}
            aria-label={`Escuchar ${title}`}
            aria-pressed={isSpeaking}
        >
            <i className={`fa-solid ${isSpeaking ? 'fa-volume-high' : 'fa-headphones'}`} aria-hidden="true" />
            {isSpeaking ? 'Detener audio' : 'Escuchar'}
        </button>
    );
}