export type Locale = 'id' | 'en';

export type ToolCategory = 'All Tools' | 'Android & Mirror' | 'Network & Ping' | 'System & HUD';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface ToolFeature {
  title: LocalizedText;
  description: LocalizedText;
}

export interface ToolProject {
  id: 'linkasd' | 'pingasd' | 'asdboost' | 'asdmonitoring';
  number: string;
  name: string;
  subtitle: LocalizedText;
  category: Exclude<ToolCategory, 'All Tools'>;
  language: string;
  platform: string;
  license: string;
  repoSlug: string;
  githubUrl: string;
  commitsUrl: string;
  shortDescription: LocalizedText;
  problem: LocalizedText;
  solution: LocalizedText;
  availabilityNote: LocalizedText;
  features: ToolFeature[];
  specs: string[];
  image?: string;
  hasInteractiveSimulator: boolean;
}

export interface ReleaseInfo {
  status: 'loading' | 'ready' | 'no-release' | 'error';
  latestTag: string | null;
  releaseUrl: string | null;
  assetName: string | null;
  assetDownloadUrl: string | null;
  assetSizeLabel: string | null;
  totalDownloads: number;
  stars: number | null;
  updatedAt: string | null;
}
