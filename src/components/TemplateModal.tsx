import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Globe,
  Monitor,
  Smartphone,
  X,
} from 'lucide-react';
import type { PortfolioTemplate } from '../types/template';
import { TemplateArtwork } from './TemplateArtwork';

interface TemplateModalProps {
  template: PortfolioTemplate | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentIndex: number;
  totalCount: number;
}

export function TemplateModal({
  template,
  onClose,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
}: TemplateModalProps) {
  const [frameMode, setFrameMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    setFrameMode('desktop');
  }, [template?.id]);

  useEffect(() => {
    if (!template) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [template, onClose, onPrev, onNext]);

  if (!template) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-template-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-[1160px] flex-col overflow-hidden rounded-2xl border border-[#E5E5E3] dark:border-[#242428] bg-[#FFFFFF] dark:bg-[#0D0D0F] text-[#141413] dark:text-[#F5F5F4] lg:grid lg:grid-cols-[minmax(0,62%)_minmax(0,38%)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l'aperçu"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E5E3] dark:border-[#27272A] bg-white/95 dark:bg-[#141417]/95 text-[#141413] dark:text-[#F5F5F4] transition-colors duration-150 hover:bg-[#141413] dark:hover:bg-[#F5F5F4] hover:text-white dark:hover:text-[#050505]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left 16:9 visual stage (sets the constant modal height on desktop) */}
        <div className="flex shrink-0 flex-col border-b border-[#E5E5E3] dark:border-[#242428] bg-[#EFEFED] dark:bg-[#141417] lg:border-b-0 lg:border-r">
          <div className="aspect-video w-full shrink-0 overflow-hidden">
            <TemplateArtwork template={template} priority frameMode={frameMode} />
          </div>

          <div className="flex h-12 shrink-0 items-center justify-between border-t border-[#E5E5E3] dark:border-[#242428] bg-[#F9F9F8] dark:bg-[#111113] px-4 text-xs text-[#6B6B70] dark:text-[#A1A1AA]">
            <span className="tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} /{' '}
              {String(totalCount).padStart(2, '0')}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFrameMode('desktop')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  frameMode === 'desktop'
                    ? 'bg-[#141413] dark:bg-[#F5F5F4] text-white dark:text-[#050505]'
                    : 'text-[#6B6B70] dark:text-[#A1A1AA] hover:text-[#141413] dark:hover:text-[#F5F5F4]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Bureau</span>
              </button>
              <button
                type="button"
                onClick={() => setFrameMode('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  frameMode === 'mobile'
                    ? 'bg-[#141413] dark:bg-[#F5F5F4] text-white dark:text-[#050505]'
                    : 'text-[#6B6B70] dark:text-[#A1A1AA] hover:text-[#141413] dark:hover:text-[#F5F5F4]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right details panel locked to the 16:9 preview container height on desktop */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto lg:overflow-visible">
          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 lg:absolute lg:inset-0 lg:overflow-y-auto">
            <div className="space-y-4">
              <div>
                <p className="pr-10 text-xs capitalize text-[#6B6B70] dark:text-[#A1A1AA]">
                  {template.style} · {template.color}
                </p>
                <h2
                  id="modal-template-title"
                  className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#141413] dark:text-[#F5F5F4] text-balance"
                >
                  {template.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:text-[13px]">
                  {template.description}
                </p>
              </div>

              {/* Credits & Year */}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-b border-[#E5E5E3] dark:border-[#242428] py-3.5">
                <div>
                  <dt className="text-[11px] text-[#6B6B70] dark:text-[#A1A1AA]">
                    Élève designer
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-[#141413] dark:text-[#F5F5F4] sm:text-[13px]">
                    {template.designer}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#6B6B70] dark:text-[#A1A1AA]">
                    Élève développeur
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-[#141413] dark:text-[#F5F5F4] sm:text-[13px]">
                    {template.developer}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#6B6B70] dark:text-[#A1A1AA]">
                    Année de création
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-[#141413] dark:text-[#F5F5F4] sm:text-[13px]">
                    {template.year || '2026'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#6B6B70] dark:text-[#A1A1AA]">
                    Collection
                  </dt>
                  <dd className="mt-0.5 text-xs font-medium text-[#141413] dark:text-[#F5F5F4] sm:text-[13px]">
                    ERACOM · E-portfolios
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 space-y-2.5 pt-1">
              <div className="flex flex-col gap-2">
                <a
                  href={template.liveUrl || 'https://eracom.ch/'}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#E5E5E3] dark:border-[#27272A] bg-white dark:bg-[#141417] px-5 py-2.5 text-sm font-medium text-[#141413] dark:text-[#F5F5F4] transition-colors duration-150 hover:border-[#EB271C] hover:text-[#EB271C] dark:hover:border-[#EB271C] dark:hover:text-[#EB271C] whitespace-nowrap"
                >
                  <Globe className="h-4 w-4" />
                  <span>Ouvrir le site</span>
                </a>

                <a
                  href={template.zipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#EB271C] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#C81E14] whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  <span>Télécharger le Zip (OneDrive)</span>
                </a>
              </div>

              {/* Prev / Next modal navigation */}
              <div className="flex items-center justify-between border-t border-[#E5E5E3] dark:border-[#242428] pt-2.5">
                <button
                  type="button"
                  onClick={onPrev}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#6B6B70] dark:text-[#A1A1AA] transition-colors hover:text-[#EB271C] dark:hover:text-[#EB271C] whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Précédent</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#6B6B70] dark:text-[#A1A1AA] transition-colors hover:text-[#EB271C] dark:hover:text-[#EB271C] whitespace-nowrap shrink-0"
                >
                  <span>Suivant</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
