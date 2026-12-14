import { useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  ArrowUpRight,
  Download,
  Globe,
  LayoutGrid,
  List,
  Moon,
  RotateCcw,
  Search,
  Sun,
} from 'lucide-react';
import { FilterDropdown } from './components/FilterDropdown';
import { TemplateArtwork } from './components/TemplateArtwork';
import { TemplateModal } from './components/TemplateModal';
import type {
  CollectionCatalog,
  PortfolioTemplate,
  TemplateColor,
  TemplateStyle,
  ViewMode,
} from './types/template';

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

const COLOR_SWATCH_OPTIONS: Array<{
  value: TemplateColor;
  label: string;
}> = [
  { value: 'clair', label: 'Clair' },
  { value: 'sombre', label: 'Sombre' },
  { value: 'coloré', label: 'Coloré' },
];

const STYLE_DROPDOWN_OPTIONS: Array<{
  value: TemplateStyle;
  label: string;
}> = [
  { value: 'minimaliste', label: 'Minimaliste' },
  { value: 'techno', label: 'Techno' },
  { value: 'classique', label: 'Classique' },
  { value: 'illustration', label: 'Illustration' },
];

const QUICK_KEYWORDS = [
  'photographie',
  'typographie',
  'grille',
  'éditorial',
  'interactif',
  'galerie',
  'risographie',
  '3d',
];

const KEYWORD_DROPDOWN_OPTIONS = QUICK_KEYWORDS.map((kw) => ({
  value: kw,
  label: kw.charAt(0).toUpperCase() + kw.slice(1),
}));

export default function App() {
  const [catalog, setCatalog] = useState<CollectionCatalog | null>(() => {
    return typeof window !== 'undefined' && window.FOLIO_CATALOG
      ? window.FOLIO_CATALOG
      : null;
  });
  const [loading, setLoading] = useState<boolean>(() => {
    return !(typeof window !== 'undefined' && window.FOLIO_CATALOG);
  });
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColor, setSelectedColor] = useState<'toutes' | TemplateColor>('toutes');
  const [selectedStyle, setSelectedStyle] = useState<'tous' | TemplateStyle>('tous');
  const [selectedKeyword, setSelectedKeyword] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('folio30-theme') !== 'light';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('folio30-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  const loadCatalog = () => {
    if (window.FOLIO_CATALOG) {
      setCatalog(window.FOLIO_CATALOG);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const script = document.createElement('script');
    script.src = `./catalogue.js?v=${Date.now()}`;
    script.onload = () => {
      if (window.FOLIO_CATALOG) {
        setCatalog(window.FOLIO_CATALOG);
      } else {
        setError('Le fichier catalogue.js ne contient pas de données valides.');
      }
      setLoading(false);
    };
    script.onerror = () => {
      setError('Impossible de charger le fichier catalogue.js.');
      setLoading(false);
    };
    document.head.appendChild(script);
  };

  useEffect(() => {
    if (!catalog) {
      loadCatalog();
    }
  }, []);

  const templates = catalog?.templates ?? [];

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return templates.filter((item) => {
      const matchesColor =
        selectedColor === 'toutes' || item.color === selectedColor;
      const matchesStyle =
        selectedStyle === 'tous' || item.style === selectedStyle;
      const matchesKeyword =
        !selectedKeyword ||
        item.keywords.some((kw) =>
          kw.toLowerCase().includes(selectedKeyword.toLowerCase())
        );

      const searchableText = [
        item.title,
        item.designer,
        item.developer,
        item.color,
        item.style,
        item.description,
        ...item.keywords,
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = !q || searchableText.includes(q);
      return matchesColor && matchesStyle && matchesKeyword && matchesSearch;
    });
  }, [templates, searchQuery, selectedColor, selectedStyle, selectedKeyword]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedColor !== 'toutes' ||
    selectedStyle !== 'tous' ||
    selectedKeyword !== null;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedColor('toutes');
    setSelectedStyle('tous');
    setSelectedKeyword(null);
  };

  const activeIndex = useMemo(() => {
    if (!activeTemplateId) return -1;
    return filteredTemplates.findIndex((t) => t.id === activeTemplateId);
  }, [activeTemplateId, filteredTemplates]);

  const activeTemplate: PortfolioTemplate | null =
    activeIndex >= 0 ? filteredTemplates[activeIndex] : null;

  const handlePrevModal = () => {
    if (filteredTemplates.length === 0) return;
    const prevIdx =
      activeIndex <= 0 ? filteredTemplates.length - 1 : activeIndex - 1;
    setActiveTemplateId(filteredTemplates[prevIdx].id);
  };

  const handleNextModal = () => {
    if (filteredTemplates.length === 0) return;
    const nextIdx =
      activeIndex >= filteredTemplates.length - 1 ? 0 : activeIndex + 1;
    setActiveTemplateId(filteredTemplates[nextIdx].id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F9F9F8] dark:bg-[#050505] text-[#141413] dark:text-[#F5F5F4] transition-colors duration-200">
        {/* Top Bar */}
        <header className="border-b border-[#E5E5E3] dark:border-[#1E1E21] bg-[#F9F9F8] dark:bg-[#050505] transition-colors duration-200">
          <div className="flex w-full items-center justify-between gap-8 px-6 py-3 sm:px-10 lg:px-14 xl:px-16">
            <a
              href="#top"
              className="font-display text-lg font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] whitespace-nowrap shrink-0"
            >
              Folio 30
            </a>

            <div className="flex items-center gap-2.5 shrink-0">
              <a
                href={
                  catalog?.collection.onedriveRootUrl ||
                  'https://onedrive.live.com/'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-[#141413] dark:bg-[#F5F5F4] px-4 py-1.5 text-xs font-medium text-white dark:text-[#050505] transition-colors duration-150 hover:bg-[#1D4ED8] dark:hover:bg-[#3B82F6] dark:hover:text-white whitespace-nowrap shrink-0"
              >
                <span>Dossier OneDrive</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={
                  isDark ? 'Passer en mode clair' : 'Passer en mode Full Black'
                }
                title={
                  isDark ? 'Passer en mode clair' : 'Passer en mode Full Black'
                }
                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#E5E5E3] dark:border-[#242428] bg-white dark:bg-[#111113] text-[#141413] dark:text-[#F5F5F4] transition-colors duration-150 hover:border-[#141413] dark:hover:border-[#52525B]"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main id="top" className="w-full px-6 sm:px-10 lg:px-14 xl:px-16">
          {/* Centered Minimalist Hero (without images) */}
          <section className="pt-10 pb-8 sm:pt-14 sm:pb-9">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE_SMOOTH }}
              className="mx-auto flex max-w-2xl flex-col items-center text-center"
            >
              <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-5xl lg:text-[3.5rem] text-balance">
                Templates portfolio 2026.
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:text-[15px]">
                Explorez les modèles des binômes design et développement,
                filtrez par ambiance ou couleur et téléchargez chaque archive en
                Zip.
              </p>
            </motion.div>
          </section>

          {/* Centered Boxed Filter Bar & Catalog */}
          <section
            id="catalogue"
            aria-label="Filtres et catalogue des templates"
            className="pb-16"
          >
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE_SMOOTH }}
              className="relative z-20 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-3 rounded-2xl border border-[#E5E5E3] dark:border-[#242428] bg-white dark:bg-[#0D0D0F] px-4 py-3 sm:px-5 sm:py-3.5 shadow-[0_2px_14px_-4px_rgba(0,0,0,0.05)] dark:shadow-[0_6px_24px_-6px_rgba(0,0,0,0.65)]"
            >
              {/* Colors ("Toutes" text + color squares without labels) */}
              <div
                className="flex items-center gap-2.5 shrink-0"
                role="group"
                aria-label="Filtrer par couleur"
              >
                <button
                  type="button"
                  onClick={() => setSelectedColor('toutes')}
                  className={`inline-flex min-h-[34px] items-center rounded-lg px-2.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                    selectedColor === 'toutes'
                      ? 'bg-[#F4F4F2] dark:bg-[#1C1C20] font-semibold text-[#141413] dark:text-[#F5F5F4]'
                      : 'font-medium text-[#6B6B70] dark:text-[#A1A1AA] hover:text-[#141413] dark:hover:text-[#F5F5F4]'
                  }`}
                >
                  Toutes
                </button>

                <div className="flex items-center gap-2">
                  {COLOR_SWATCH_OPTIONS.map((opt) => {
                    const active = selectedColor === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSelectedColor(opt.value)}
                        aria-label={`Couleur : ${opt.label}`}
                        aria-pressed={active}
                        title={opt.label}
                        className={`relative flex h-6 w-6 items-center justify-center rounded-lg transition-all shrink-0 ${
                          active
                            ? 'ring-2 ring-[#1D4ED8] dark:ring-[#3B82F6] ring-offset-2 ring-offset-white dark:ring-offset-[#0D0D0F]'
                            : 'hover:scale-105'
                        }`}
                      >
                        {opt.value === 'clair' && (
                          <span
                            className="h-full w-full rounded-lg border border-black/25 dark:border-white/35 bg-white"
                            aria-hidden="true"
                          />
                        )}
                        {opt.value === 'sombre' && (
                          <span
                            className="h-full w-full rounded-lg border border-black/25 dark:border-white/40 bg-[#141413] dark:bg-[#09090B]"
                            aria-hidden="true"
                          />
                        )}
                        {opt.value === 'coloré' && (
                          <span
                            className="grid h-full w-full grid-cols-2 grid-rows-2 overflow-hidden rounded-lg border border-black/15 dark:border-white/25"
                            aria-hidden="true"
                          >
                            <span className="bg-[#2563EB]" />
                            <span className="bg-[#F59E0B]" />
                            <span className="bg-[#E11D48]" />
                            <span className="bg-[#10B981]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <span
                aria-hidden="true"
                className="hidden h-5 w-px bg-[#E5E5E3] dark:bg-[#242428] sm:block"
              />

              {/* Style dropdown, Mot-clé dropdown, Search, Reset, Grid/List icons */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                <FilterDropdown
                  title="Style"
                  value={selectedStyle}
                  defaultValue="tous"
                  options={STYLE_DROPDOWN_OPTIONS}
                  onChange={(val) =>
                    setSelectedStyle(val as 'tous' | TemplateStyle)
                  }
                />

                <FilterDropdown
                  title="Mot-clé"
                  value={selectedKeyword ?? ''}
                  defaultValue=""
                  options={KEYWORD_DROPDOWN_OPTIONS}
                  onChange={(val) => setSelectedKeyword(val ? val : null)}
                />

                <div className="relative w-[175px] sm:w-[190px] shrink-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B6B70] dark:text-[#A1A1AA]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher…"
                    aria-label="Rechercher un modèle, un élève designer ou développeur, ou un mot-clé"
                    className="min-h-[38px] w-full rounded-xl border border-[#E5E5E3] dark:border-[#242428] bg-[#F9F9F8] dark:bg-[#111113] py-1.5 pl-8 pr-3 text-xs text-[#141413] dark:text-[#F5F5F4] placeholder:text-[#8E8E93] dark:placeholder:text-[#71717A] transition-colors focus:border-[#141413] dark:focus:border-[#F5F5F4] focus:outline-none"
                  />
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    title="Réinitialiser les filtres"
                    aria-label="Réinitialiser les filtres"
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#E5E5E3] dark:border-[#242428] bg-[#F9F9F8] dark:bg-[#111113] text-[#1D4ED8] dark:text-[#60A5FA] transition-colors hover:border-[#141413] dark:hover:border-[#52525B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}

                <div
                  className="inline-flex rounded-xl border border-[#E5E5E3] dark:border-[#242428] bg-[#F9F9F8] dark:bg-[#111113] p-0.5 shrink-0"
                  role="group"
                  aria-label="Mode d'affichage"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    title="Vue grille"
                    aria-label="Vue grille"
                    className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] transition-colors shrink-0 ${
                      viewMode === 'grid'
                        ? 'bg-[#141413] dark:bg-[#F5F5F4] text-white dark:text-[#050505]'
                        : 'text-[#6B6B70] dark:text-[#A1A1AA] hover:text-[#141413] dark:hover:text-[#F5F5F4]'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('index')}
                    title="Vue index"
                    aria-label="Vue index"
                    className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] transition-colors shrink-0 ${
                      viewMode === 'index'
                        ? 'bg-[#141413] dark:bg-[#F5F5F4] text-white dark:text-[#050505]'
                        : 'text-[#6B6B70] dark:text-[#A1A1AA] hover:text-[#141413] dark:hover:text-[#F5F5F4]'
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Catalog Content */}
            <div className="pt-14 sm:pt-16 lg:pt-20">
              {loading ? (
                <div className="grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-x-5 sm:gap-y-14">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <div key={idx} className="space-y-3">
                      <div className="aspect-video w-full animate-pulse rounded-2xl bg-[#EFEFED] dark:bg-[#18181B]" />
                      <div className="h-4 w-1/2 animate-pulse rounded bg-[#E5E5E3] dark:bg-[#27272A]" />
                      <div className="h-3 w-3/4 animate-pulse rounded bg-[#EFEFED] dark:bg-[#18181B]" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-[#E5E5E3] dark:border-[#242428] bg-white dark:bg-[#111113] p-8 text-center">
                  <p className="text-sm text-[#141413] dark:text-[#F5F5F4]">{error}</p>
                  <button
                    type="button"
                    onClick={loadCatalog}
                    className="mt-4 inline-flex min-h-[40px] items-center rounded-xl bg-[#141413] dark:bg-[#F5F5F4] px-4 py-2 text-xs font-medium text-white dark:text-[#050505]"
                  >
                    Réessayer
                  </button>
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div className="rounded-2xl border border-[#E5E5E3] dark:border-[#242428] bg-white dark:bg-[#111113] px-6 py-14 text-center">
                  <p className="font-display text-lg font-medium text-[#141413] dark:text-[#F5F5F4]">
                    Aucun modèle ne correspond à ces critères.
                  </p>
                  <p className="mt-1 text-sm text-[#6B6B70] dark:text-[#A1A1AA]">
                    Essayez d’élargir la recherche ou de réinitialiser les filtres.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#141413] dark:bg-[#F5F5F4] px-4 py-2 text-xs font-medium text-white dark:text-[#050505] transition-colors hover:bg-[#1D4ED8] dark:hover:bg-[#3B82F6] dark:hover:text-white"
                  >
                    Afficher les {templates.length} modèles
                  </button>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-x-5 sm:gap-y-14">
                  {filteredTemplates.map((tpl, idx) => (
                    <motion.article
                      key={tpl.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.08 }}
                      transition={{
                        duration: 0.6,
                        delay: (idx % 4) * 0.05,
                        ease: EASE_SMOOTH,
                      }}
                      className="group flex flex-col"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveTemplateId(tpl.id)}
                        className="relative aspect-video w-full overflow-hidden rounded-2xl bg-white dark:bg-[#111113] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
                        aria-label={`Aperçu du modèle ${tpl.title}`}
                      >
                        <TemplateArtwork template={tpl} priority={idx < 4} />
                      </button>

                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <h3 className="min-w-0 truncate font-display text-[15px] font-semibold tracking-tight text-[#141413] dark:text-[#F5F5F4]">
                          <button
                            type="button"
                            onClick={() => setActiveTemplateId(tpl.id)}
                            className="text-left hover:underline underline-offset-4"
                          >
                            {tpl.title}
                          </button>
                        </h3>

                        <a
                          href={tpl.zipUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] transition-colors hover:text-[#1E40AF] dark:hover:text-[#93C5FD] whitespace-nowrap shrink-0"
                          title={`Télécharger ${tpl.title} (.zip sur OneDrive)`}
                        >
                          <span>Zip</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      <p className="mt-1 truncate text-xs text-[#52525B] dark:text-[#A1A1AA]">
                        <span>Designer : {tpl.designer}</span>
                        <span aria-hidden="true" className="mx-1.5 text-[#A1A1AA] dark:text-[#52525B]">
                          ·
                        </span>
                        <span>Dév : {tpl.developer}</span>
                      </p>

                      <p className="mt-0.5 text-xs capitalize text-[#6B6B70] dark:text-[#71717A]">
                        <span>{tpl.style}</span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span>{tpl.color}</span>
                      </p>
                    </motion.article>
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.6, ease: EASE_SMOOTH }}
                  className="overflow-x-auto rounded-2xl border border-[#E5E5E3] dark:border-[#242428] bg-white dark:bg-[#0D0D0F]"
                >
                  <table className="w-full min-w-[740px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E5E5E3] dark:border-[#242428] bg-[#F9F9F8] dark:bg-[#141417] text-xs font-medium text-[#6B6B70] dark:text-[#A1A1AA]">
                        <th className="w-14 px-4 py-3 font-medium">N°</th>
                        <th className="px-4 py-3 font-medium">Nom du modèle</th>
                        <th className="px-4 py-3 font-medium">Élève designer</th>
                        <th className="px-4 py-3 font-medium">Élève développeur</th>
                        <th className="px-4 py-3 font-medium">Style</th>
                        <th className="px-4 py-3 font-medium">Couleur</th>
                        <th className="px-4 py-3 text-right font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E3] dark:divide-[#1E1E21]">
                      {filteredTemplates.map((tpl, idx) => (
                        <tr
                          key={tpl.id}
                          className="transition-colors duration-150 hover:bg-[#F9F9F8] dark:hover:bg-[#141417]"
                        >
                          <td className="px-4 py-3.5 text-xs text-[#6B6B70] dark:text-[#A1A1AA] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </td>
                          <td className="px-4 py-3.5 font-display font-medium text-[#141413] dark:text-[#F5F5F4]">
                            <button
                              type="button"
                              onClick={() => setActiveTemplateId(tpl.id)}
                              className="text-left hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:underline underline-offset-4"
                            >
                              {tpl.title}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 text-[#52525B] dark:text-[#A1A1AA]">
                            {tpl.designer}
                          </td>
                          <td className="px-4 py-3.5 text-[#52525B] dark:text-[#A1A1AA]">
                            {tpl.developer}
                          </td>
                          <td className="px-4 py-3.5 capitalize text-[#52525B] dark:text-[#A1A1AA]">
                            {tpl.style}
                          </td>
                          <td className="px-4 py-3.5 capitalize text-[#52525B] dark:text-[#A1A1AA]">
                            {tpl.color}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center justify-end gap-4">
                              <a
                                href={tpl.liveUrl || 'https://eracom.ch/'}
                                title={`Ouvrir le site ${tpl.title}`}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141413] dark:text-[#F5F5F4] hover:text-[#1D4ED8] dark:hover:text-[#60A5FA] hover:underline underline-offset-4 whitespace-nowrap"
                              >
                                <Globe className="h-3.5 w-3.5" />
                                <span>Ouvrir</span>
                              </a>
                              <a
                                href={tpl.zipUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Télécharger ${tpl.title} (.zip sur OneDrive)`}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline underline-offset-4 whitespace-nowrap"
                              >
                                <Download className="h-3.5 w-3.5" />
                                <span>Zip</span>
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </div>
          </section>

          {/* Shortened Editorial About Section */}
          <motion.section
            id="apropos"
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE_SMOOTH }}
            className="border-t border-[#E5E5E3] dark:border-[#1E1E21] py-14"
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <h2 className="font-display text-xl font-semibold text-[#141413] dark:text-[#F5F5F4]">
                  À propos du projet Folio 30
                </h2>
              </div>
              <div className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] md:col-span-7">
                <p>
                  Cette vitrine présente 30 modèles de portfolios réalisés en
                  binôme design et développement. Chaque projet est disponible en
                  téléchargement direct au format Zip sur OneDrive.
                </p>
              </div>
            </div>
          </motion.section>
        </main>

        {/* Quiet Editorial Footer */}
        <footer className="border-t border-[#E5E5E3] dark:border-[#1E1E21] bg-[#F9F9F8] dark:bg-[#050505] py-8 transition-colors duration-200">
          <div className="flex w-full flex-col items-start justify-between gap-4 px-6 text-xs text-[#6B6B70] dark:text-[#A1A1AA] sm:flex-row sm:items-center sm:px-10 lg:px-14 xl:px-16">
            <span>Folio 30 · étudiant ERACOM</span>
            <div className="flex items-center gap-6">
              <a href="#top" className="hover:text-[#141413] dark:hover:text-[#F5F5F4]">
                Haut de page
              </a>
              <a
                href={
                  catalog?.collection.onedriveRootUrl ||
                  'https://onedrive.live.com/'
                }
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#141413] dark:hover:text-[#F5F5F4]"
              >
                Dossier OneDrive
              </a>
            </div>
          </div>
        </footer>

        {/* Lightbox Preview Modal */}
        <TemplateModal
          template={activeTemplate}
          onClose={() => setActiveTemplateId(null)}
          onPrev={handlePrevModal}
          onNext={handleNextModal}
          currentIndex={activeIndex}
          totalCount={filteredTemplates.length}
        />
      </div>
    </MotionConfig>
  );
}
