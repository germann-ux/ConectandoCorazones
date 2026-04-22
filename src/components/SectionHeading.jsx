import ReadAloudButton from './ReadAloudButton';

export default function SectionHeading({ eyebrow, title, description, audioText, align = 'left' }) {
  const alignment = align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl';

  return (
    <div className={alignment}>
      <div className={`flex ${align === 'center' ? 'flex-col items-center' : 'items-start justify-between'} gap-4`}>
        <div className={align === 'center' ? 'max-w-3xl' : 'max-w-3xl'}>
          {eyebrow ? (
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[#2563EB]">{eyebrow}</p>
          ) : null}
          <h2 className="font-heading text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
          {description ? <p className="mt-4 text-base leading-8 text-slate-600 sm:text-lg">{description}</p> : null}
        </div>

        <ReadAloudButton title={title} text={audioText || [eyebrow, title, description].filter(Boolean).join('. ')} />
      </div>
    </div>
  );
}
