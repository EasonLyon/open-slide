declare module 'virtual:open-slide/slides' {
  import type { SlideModule } from './lib/sdk';
  export const slideIds: string[];
  export const slideThemes: Record<string, string>;
  export const slideCreatedAt: Record<string, number>;
  export function loadSlide(id: string): Promise<SlideModule>;
}

declare module 'virtual:open-slide/config' {
  import type {
    OpenSlideAuthConfig,
    OpenSlideBrandConfig,
    OpenSlideFoldersConfig,
    OpenSlideNavigationConfig,
    OpenSlideSharingConfig,
  } from '../config';
  import type { Locale } from '../locale/types';

  const config: {
    base?: string;
    slidesDir?: string;
    foldersFile?: string;
    port?: number;
    locale?: Locale;
    brand?: OpenSlideBrandConfig;
    navigation?: OpenSlideNavigationConfig;
    folders?: OpenSlideFoldersConfig;
    supportedLocales?: Locale['id'][];
    includeSlides?: string[];
    sharing?: OpenSlideSharingConfig;
    auth?: OpenSlideAuthConfig;
    version: string;
    build: {
      showSlideBrowser: boolean;
      showSlideUi: boolean;
      allowHtmlDownload: boolean;
      viewerOnly: boolean;
      capabilities: {
        themes: boolean;
        assets: boolean;
        sourceEditing: boolean;
      };
    };
  };
  export default config;
}

declare module 'virtual:open-slide/assets' {
  import type { AssetEntry } from './lib/assets';
  export const builtAssetManifest: Record<string, AssetEntry[]>;
}

declare module 'virtual:open-slide/folders' {
  import type { FoldersManifest } from './lib/sdk';

  const manifest: FoldersManifest;
  export default manifest;
}

declare module 'virtual:open-slide/themes' {
  import type { DesignSystem } from './lib/design';
  import type { Page } from './lib/sdk';

  export type ThemeMeta = {
    id: string;
    name: string;
    description: string;
    body: string;
    hasDemo: boolean;
  };

  export const themes: ThemeMeta[];
  export function loadThemeDemo(id: string): Promise<{
    default: Page[];
    design?: DesignSystem;
  }>;
}
