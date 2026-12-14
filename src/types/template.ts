export type TemplateColor = 'clair' | 'sombre' | 'coloré' | 'monochrome';

export type TemplateStyle =
  | 'minimaliste'
  | 'techno'
  | 'classique'
  | 'illustration'
  | 'fun';

export type ViewMode = 'grid' | 'index';

export interface PortfolioTemplate {
  id: string;
  title: string;
  designer: string;
  developer: string;
  color: TemplateColor;
  style: TemplateStyle;
  keywords: string[];
  image: string | null;
  accentHex: string;
  layoutVariant: string;
  zipUrl: string;
  description: string;
  year?: string;
  liveUrl?: string;
}

export interface CollectionCatalog {
  collection: {
    title: string;
    year: string;
    onedriveRootUrl: string;
  };
  templates: PortfolioTemplate[];
}

declare global {
  interface Window {
    FOLIO_CATALOG?: CollectionCatalog;
  }
}
