import type { OpenSlideConfig } from '@open-slide/core';

const officialFavicon =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAASFBMVEX/ugH9uQL/vgD/xwD/wwBBOihQRCb/zwD2tARZSiRqViCnfxToqgd8YhyJaxrYoArxsAWbdxbQmwzFkw64ixEyMCwZHzGScRkkK1QnAAAAz0lEQVQ4y9WSyW7EMAxDrd1bbCd2Zv7/T5tBj1Waa6srn0ACZAh/7AAedKRvDO70o31kZPQJCCNtxFznuCMQdK5dk1aXAKB6Sn69bQz/H3dpkY6UOrl6vxQOwFhk8xxQslGEENEg7fwTiarpIASKuZSNPKAWyZUvA9xvAIMmmrpxbj4wgtXFNvV8OxmGQpFJFrMcbgaQaUvyJ4J5FoBLGnPTw7omrw3gmmWRwSYF/S6Qyis32SLdLAKA9WxXEXA/qb0b/ja8q9GHXT7N9r/eF51wB5SjkUCbAAAAAElFTkSuQmCC';

const openSlideConfig: OpenSlideConfig = {
  slidesDir: '../demo/slides',
  themesDir: '../demo/themes',
  foldersFile: './folders.json',
  includeSlides: [
    'build-on-reveal',
    'claude-code-intro',
    'creative-learning-machine',
    'digitalbee-ai-ugc',
    'harness-engineering',
    'image-placeholder-demo',
    'llm-fundamentals',
    'material-design-2014',
    'morph-demo',
    'morph-messages',
    'nextjs-ppr-cache',
    'open-slide-anatomy',
    'open-slide-launch',
    'open-slide-on-replit',
    'raycast-api',
    'slide-transitions',
    'slide-transitions-maximal',
    'ssh-explained',
    'steps-in-motion',
    'vercel-ai-sdk',
    'vercel-labs-2026',
  ],
  brand: {
    name: 'DigitalBee Slides',
    logo: '../demo/slides/digitalbee-ai-ugc/assets/digitalbee-logo.png',
    mark: '../demo/slides/digitalbee-ai-ugc/assets/digitalbee-logo-square.png',
    favicon: officialFavicon,
    accent: '#F6C900',
    accentForeground: '#111111',
  },
  supportedLocales: ['en', 'zh-CN', 'ms'],
  navigation: {
    collapsible: true,
    defaultCollapsed: false,
  },
  folders: {
    endpoint: '/api/folders',
    management: 'manage',
  },
  sharing: {
    canonicalOrigin: 'https://slide.digitalbee.ai',
    qrEnabled: true,
    qrTarget: 'current-present',
  },
  auth: {
    logoutUrl: '/cdn-cgi/access/logout',
  },
  build: {
    showSlideBrowser: true,
    showSlideUi: true,
    allowHtmlDownload: true,
    viewerOnly: true,
    capabilities: {
      themes: true,
      assets: true,
      sourceEditing: false,
    },
  },
};

export default openSlideConfig;
