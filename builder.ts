export type TargetPlatform = 'android' | 'iphone' | 'website' | 'game';

export type AccentTheme = 'purple-blue' | 'indigo-cyan' | 'violet-teal' | 'blue-amber';

export type GameMode = 'runner' | 'dodger' | 'memory' | 'tapper';

export type WebsiteStyle = 'landing' | 'storefront' | 'portfolio' | 'docs';

export type MobilePattern = 'tabs' | 'cards' | 'utility' | 'catalog';

export type NavSection =
  | 'dashboard'
  | 'app-creator'
  | 'website-creator'
  | 'game-creator'
  | 'projects'
  | 'preview'
  | 'code-editor'
  | 'export';

export interface GeneratedFiles {
  html: string;
  css: string;
  js: string;
  standaloneHtml: string;
}

export interface ProjectRecord {
  id: string;
  name: string;
  prompt: string;
  platform: TargetPlatform;
  accent: AccentTheme;
  category: string;
  createdAt: string;
  updatedAt: string;
  files: GeneratedFiles;
}

export interface PromptTemplate {
  id: string;
  title: string;
  platform: TargetPlatform;
  accent: AccentTheme;
  prompt: string;
}
