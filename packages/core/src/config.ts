import type { Locale } from './locale/types';

export type OpenSlideBuildConfig = {
  showSlideBrowser?: boolean;
  showSlideUi?: boolean;
  allowHtmlDownload?: boolean;
  viewerOnly?: boolean;
  capabilities?: {
    themes?: boolean;
    assets?: boolean;
    sourceEditing?: boolean;
  };
};

export type OpenSlideBrandConfig = {
  name: string;
  logo: string;
  mark?: string;
  logoDark?: string;
  favicon?: string;
  accent: string;
  accentForeground: string;
};

export type OpenSlideNavigationConfig = {
  collapsible?: boolean;
  defaultCollapsed?: boolean;
};

export type OpenSlideFoldersConfig = {
  endpoint?: string;
  management?: 'hidden' | 'read' | 'manage';
};

export type OpenSlideSharingConfig = {
  canonicalOrigin?: string;
  qrEnabled?: boolean;
  qrTarget?: 'current-present';
};

export type OpenSlideAuthConfig = {
  logoutUrl?: string;
};

export type OpenSlideConfig = {
  base?: string;
  slidesDir?: string;
  foldersFile?: string;
  themesDir?: string;
  assetsDir?: string;
  port?: number;
  allowedHosts?: string[] | true;
  /**
   * @deprecated Pick the UI language from the language switcher in the slide UI
   * instead. When set, this only seeds the initial language until the user
   * chooses one (their choice is then remembered locally).
   */
  locale?: Locale;
  brand?: OpenSlideBrandConfig;
  navigation?: OpenSlideNavigationConfig;
  folders?: OpenSlideFoldersConfig;
  supportedLocales?: Locale['id'][];
  includeSlides?: string[];
  sharing?: OpenSlideSharingConfig;
  auth?: OpenSlideAuthConfig;
  build?: OpenSlideBuildConfig;
};
