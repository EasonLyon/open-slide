import config from 'virtual:open-slide/config';

const explicit = config.build.capabilities;

export const capabilities = {
  themes: explicit.themes,
  assets: explicit.assets,
  sourceEditing: explicit.sourceEditing,
  folderManagement: config.folders?.management ?? (config.build.viewerOnly ? 'read' : 'manage'),
} as const;

export const canManageFolders = capabilities.folderManagement === 'manage';
