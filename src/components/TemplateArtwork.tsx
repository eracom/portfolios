import { useState } from 'react';
import type { PortfolioTemplate } from '../types/template';

interface TemplateArtworkProps {
  template: PortfolioTemplate;
  priority?: boolean;
  frameMode?: 'desktop' | 'mobile';
}

export function TemplateArtwork({
  template,
  priority = false,
  frameMode = 'desktop',
}: TemplateArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (template.image && !imgFailed && frameMode === 'desktop') {
    const resolvedSrc = template.image.startsWith('/')
      ? `.${template.image}`
      : template.image;
    const isDeskMonitor = template.image.includes('tpl_fun_pop');
    const isBotanical = template.image.includes('tpl_illustration_zine');
    const cropClass = isDeskMonitor
      ? 'scale-[1.46] object-[50%_42%] group-hover:scale-[1.49]'
      : isBotanical
        ? 'scale-[1.12] object-center group-hover:scale-[1.15]'
        : 'scale-[1.18] object-[50%_54%] group-hover:scale-[1.21]';

    return (
      <div className="relative h-full w-full overflow-hidden bg-white">
        <img
          src={resolvedSrc}
          alt={`Aperçu du modèle ${template.title} conçu par ${template.designer} et développé par ${template.developer}`}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-200 ease-out ${cropClass}`}
        />
      </div>
    );
  }

  const isDark = template.color === 'sombre';
  const isMono = template.color === 'monochrome';
  const isColorful = template.color === 'coloré';

  const canvasBg = isDark
    ? 'bg-[#121214] text-[#F4F4F5]'
    : isMono
      ? 'bg-[#F4F4F5] text-[#141413]'
      : isColorful
        ? 'bg-[#FDFCFB] text-[#141413]'
        : 'bg-[#FFFFFF] text-[#141413]';

  const subtleBorder = isDark ? 'border-white/12' : 'border-black/10';
  const mutedText = isDark ? 'text-white/55' : 'text-black/50';
  const blockBg = isDark ? 'bg-white/8' : 'bg-black/[0.05]';

  if (frameMode === 'mobile') {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden p-5 ${
          isDark ? 'bg-[#0B0B0D]' : 'bg-[#F3F3F1]'
        }`}
      >
        <div
          className={`flex h-full w-[56%] max-w-[240px] flex-col overflow-hidden rounded-xl border shadow-sm ${subtleBorder} ${canvasBg}`}
        >
          <div className="flex flex-1 flex-col justify-between p-4">
            {renderMiniComposition(template, isDark, subtleBorder, mutedText, blockBg)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col justify-between p-4 sm:p-5 transition-transform duration-200 ease-out group-hover:scale-[1.015] ${canvasBg}`}
    >
      {renderMiniComposition(template, isDark, subtleBorder, mutedText, blockBg)}
    </div>
  );
}

function renderMiniComposition(
  template: PortfolioTemplate,
  isDark: boolean,
  subtleBorder: string,
  mutedText: string,
  blockBg: string
) {
  const accent = template.accentHex || '#EB271C';

  switch (template.style) {
    case 'techno':
      return (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[10px] uppercase tracking-wider opacity-60">
                {template.layoutVariant.replace('-', ' ')}
              </div>
              <div className="font-display text-sm font-semibold leading-tight sm:text-base">
                {template.title}
              </div>
            </div>
            <div
              className="h-3 w-3 shrink-0 rounded-xs"
              style={{ backgroundColor: accent }}
            />
          </div>

          {/* Technical wireframe / coordinate SVG */}
          <div className={`my-2 flex-1 border p-2 ${subtleBorder}`}>
            <svg
              viewBox="0 0 220 90"
              className="h-full w-full"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="45"
                x2="220"
                y2="45"
                stroke={isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)'}
                strokeWidth="1"
              />
              <line
                x1="110"
                y1="0"
                x2="110"
                y2="90"
                stroke={isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)'}
                strokeWidth="1"
              />
              <polygon
                points="110,12 162,45 110,78 58,45"
                fill="none"
                stroke={accent}
                strokeWidth="1.5"
              />
              <circle
                cx="110"
                cy="45"
                r="18"
                fill="none"
                stroke={isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.28)'}
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            </svg>
          </div>

          <div className="flex items-center justify-between text-[9px]">
            <span className={mutedText}>{template.designer}</span>
            <span style={{ color: accent }}>01 / 04</span>
          </div>
        </>
      );

    case 'classique':
      return (
        <>
          <div className={`flex items-center justify-between border-b pb-1.5 ${subtleBorder}`}>
            <span className="font-serif text-[11px] italic tracking-wide">
              Collection
            </span>
            <span className={`text-[9px] ${mutedText}`}>Archives</span>
          </div>

          <div className="my-auto grid grid-cols-12 items-center gap-3 py-2">
            <div className="col-span-7 space-y-1.5">
              <div className="font-serif text-base font-medium leading-tight sm:text-lg">
                {template.title}
              </div>
              <div className={`h-px w-8 ${isDark ? 'bg-white/30' : 'bg-black/30'}`} />
              <div className={`text-[9px] leading-snug ${mutedText}`}>
                {template.keywords.slice(0, 3).join(' · ')}
              </div>
            </div>
            <div
              className={`col-span-5 aspect-[4/3] border p-1.5 ${subtleBorder}`}
            >
              <div
                className="h-full w-full"
                style={{
                  background: isDark
                    ? 'linear-gradient(145deg, #27272A 0%, #18181B 100%)'
                    : 'linear-gradient(145deg, #E7E5E4 0%, #D6D3D1 100%)',
                }}
              />
            </div>
          </div>

          <div className={`flex justify-between border-t pt-1.5 text-[9px] ${subtleBorder} ${mutedText}`}>
            <span>{template.designer}</span>
            <span>Édition {template.id}</span>
          </div>
        </>
      );

    case 'illustration':
      return (
        <>
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-semibold">
              {template.title}
            </span>
            <span className={`text-[9px] ${mutedText}`}>Carnet</span>
          </div>

          <div className="my-2 grid flex-1 grid-cols-3 gap-2">
            <div
              className="col-span-2 flex items-center justify-center rounded-sm p-2"
              style={{
                backgroundColor: `${accent}18`,
              }}
            >
              <svg viewBox="0 0 120 70" className="h-full w-full" aria-hidden="true">
                <path
                  d="M15,55 Q40,10 65,40 T108,20"
                  fill="none"
                  stroke={accent}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="38" cy="24" r="9" fill={accent} fillOpacity="0.25" />
                <circle cx="84" cy="46" r="12" fill="none" stroke={accent} strokeWidth="1.5" />
              </svg>
            </div>
            <div className="flex flex-col gap-2">
              <div className={`flex-1 rounded-sm ${blockBg}`} />
              <div
                className="flex-1 rounded-sm"
                style={{ backgroundColor: `${accent}26` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[9px]">
            <span className={mutedText}>{template.keywords.slice(0, 2).join(' · ')}</span>
            <span className="font-medium" style={{ color: accent }}>
              Planches
            </span>
          </div>
        </>
      );

    case 'fun':
      return (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: accent }}
              />
              <span className="font-display text-xs font-bold tracking-tight">
                {template.title}
              </span>
            </div>
            <span className={`text-[9px] ${mutedText}`}>Menu</span>
          </div>

          <div className="my-2 grid flex-1 grid-cols-4 grid-rows-2 gap-1.5">
            <div
              className="col-span-2 row-span-2 flex items-end rounded-sm p-2 text-white"
              style={{ backgroundColor: accent }}
            >
              <span className="font-display text-[11px] font-semibold leading-tight">
                Projets
              </span>
            </div>
            <div
              className="col-span-2 rounded-sm p-2"
              style={{ backgroundColor: isDark ? '#FACC15' : '#FEF08A', color: '#141413' }}
            >
              <div className="font-display text-[10px] font-semibold">Studio</div>
            </div>
            <div className={`rounded-sm ${blockBg}`} />
            <div
              className="rounded-sm"
              style={{ backgroundColor: isDark ? '#38BDF8' : '#DBEAFE' }}
            />
          </div>

          <div className={`flex items-center justify-between text-[9px] ${mutedText}`}>
            <span>{template.designer}</span>
            <span>{template.developer}</span>
          </div>
        </>
      );

    case 'minimaliste':
    default:
      return (
        <>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-xs font-semibold tracking-tight">
              {template.title}
            </span>
            <span className={`text-[9px] ${mutedText}`}>Travaux · Info</span>
          </div>

          <div className="my-2 grid flex-1 grid-cols-12 gap-2">
            <div className={`col-span-7 flex flex-col justify-end border p-2 ${subtleBorder} ${blockBg}`}>
              <div className="h-1.5 w-10 rounded-full bg-current opacity-20" />
            </div>
            <div className="col-span-5 flex flex-col gap-2">
              <div className={`flex-1 border ${subtleBorder} ${blockBg}`} />
              <div className="flex items-center justify-between text-[9px]">
                <span className={mutedText}>01</span>
                <span className={mutedText}>02</span>
                <span className={mutedText}>03</span>
              </div>
            </div>
          </div>

          <div className={`flex items-center justify-between border-t pt-1.5 text-[9px] ${subtleBorder} ${mutedText}`}>
            <span>{template.designer}</span>
            <span>{template.color}</span>
          </div>
        </>
      );
  }
}
