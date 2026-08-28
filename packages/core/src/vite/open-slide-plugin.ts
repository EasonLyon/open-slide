import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import fg from 'fast-glob';
import { loadConfigFromFile, normalizePath, type Plugin, type ViteDevServer } from 'vite';
import type { OpenSlideConfig } from '../config.ts';
import { SLIDE_ID_RE } from '../editing/slide-ops.ts';
import { foldersManifestPath, readManifest } from '../files/folders.ts';
import { hasRecentWrite } from './recent-writes.ts';

export type { OpenSlideConfig };

export type OpenSlidePluginOptions = {
  userCwd: string;
  config: OpenSlideConfig;
  coreVersion: string;
};

const CONFIG_FILE = 'open-slide.config.ts';

const SLIDES_VMOD = 'virtual:open-slide/slides';
const CONFIG_VMOD = 'virtual:open-slide/config';
const FOLDERS_VMOD = 'virtual:open-slide/folders';
const ASSETS_VMOD = 'virtual:open-slide/assets';

const ASSET_MIME: Record<string, string> = {
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
function resolved(id: string): string {
  return `\0${id}`;
}

async function findSlides(userCwd: string, slidesDir: string): Promise<string[]> {
  const abs = path.resolve(userCwd, slidesDir);
  if (!existsSync(abs)) return [];
  const hits = await fg('*/index.{tsx,jsx,ts,js}', {
    cwd: abs,
    absolute: true,
    onlyFiles: true,
  });
  return hits.sort();
}

async function generateAssetsModule(
  userCwd: string,
  slidesRoot: string,
  assetsDir: string,
  includeSlides?: string[],
): Promise<string> {
  const allowlist = includeSlides ? new Set(includeSlides) : null;
  const globalRoot = path.resolve(userCwd, assetsDir);
  const [globalFiles, slideFiles] = await Promise.all([
    existsSync(globalRoot)
      ? fg('**/*', { cwd: globalRoot, absolute: true, onlyFiles: true, dot: false })
      : [],
    existsSync(slidesRoot)
      ? fg('*/assets/**/*', { cwd: slidesRoot, absolute: true, onlyFiles: true, dot: false })
      : [],
  ]);
  const files = [
    ...globalFiles.map((file) => ({ file, scope: '@global', root: globalRoot })),
    ...slideFiles
      .map((file) => {
        const [slideId] = path.relative(slidesRoot, file).split(path.sep);
        return { file, scope: slideId, root: path.join(slidesRoot, slideId, 'assets') };
      })
      .filter((entry) => !allowlist || allowlist.has(entry.scope)),
  ].sort((a, b) => a.file.localeCompare(b.file));

  const imports: string[] = [];
  const manifest: Record<string, Array<Record<string, unknown>>> = {
    '@global': [],
    '@library': [],
  };
  for (const [index, entry] of files.entries()) {
    const stat = await fs.stat(entry.file);
    const token = `__asset${index}`;
    const relativeName = normalizePath(path.relative(entry.root, entry.file));
    const libraryName = entry.scope === '@global' ? relativeName : `${entry.scope}/${relativeName}`;
    const record = {
      name: relativeName,
      size: stat.size,
      createdAt: stat.birthtimeMs || stat.mtimeMs,
      mtime: stat.mtimeMs,
      mime: ASSET_MIME[path.extname(entry.file).toLowerCase()] ?? 'application/octet-stream',
      url: `__URL_${index}__`,
      unused: false,
    };
    imports.push(`import ${token} from ${JSON.stringify(entry.file)};`);
    manifest[entry.scope] ??= [];
    manifest[entry.scope].push(record);
    manifest['@library'].push({ ...record, name: libraryName });
  }
  let json = JSON.stringify(manifest);
  for (const [index] of files.entries()) {
    json = json.replaceAll(`"__URL_${index}__"`, `__asset${index}`);
  }
  return `${imports.join('\n')}\nexport const builtAssetManifest = ${json};\n`;
}

function toId(absFile: string, slidesRoot: string): string {
  const rel = path.relative(slidesRoot, absFile);
  return rel.split(path.sep)[0];
}

const META_THEME_RE = /(?:^|[\s,{])theme\s*:\s*['"]([^'"]+)['"]/;
const META_CREATED_AT_RE = /(?:^|[\s,{])createdAt\s*:\s*['"]([^'"]+)['"]/;

type ExtractedMeta = { theme: string | null; createdAt: string | null };

function extractMeta(src: string): ExtractedMeta {
  const empty: ExtractedMeta = { theme: null, createdAt: null };
  const metaStart = src.search(/export\s+const\s+meta\b/);
  if (metaStart === -1) return empty;
  const eqIdx = src.indexOf('=', metaStart);
  if (eqIdx === -1) return empty;
  const openBrace = src.indexOf('{', eqIdx);
  if (openBrace === -1) return empty;
  let depth = 0;
  let closeBrace = -1;
  for (let i = openBrace; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        closeBrace = i;
        break;
      }
    }
  }
  if (closeBrace === -1) return empty;
  const body = src.slice(openBrace + 1, closeBrace);
  const themeMatch = body.match(META_THEME_RE);
  const createdAtMatch = body.match(META_CREATED_AT_RE);
  return {
    theme: themeMatch ? themeMatch[1] : null,
    createdAt: createdAtMatch ? createdAtMatch[1] : null,
  };
}

async function readSlideMeta(abs: string): Promise<ExtractedMeta> {
  try {
    const src = await fs.readFile(abs, 'utf8');
    return extractMeta(src);
  } catch {
    return { theme: null, createdAt: null };
  }
}

function parseCreatedAtMs(iso: string | null): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

// Deduped across repeated virtual-module regenerations so dev HMR doesn't
// re-log the same ignored folder on every slide change.
const warnedInvalidSlideIds = new Set<string>();

export async function generateSlidesModule(
  files: string[],
  slidesRoot: string,
  isDev: boolean,
  includeSlides?: string[],
): Promise<{ code: string; ignored: string[] }> {
  const scanned = await Promise.all(
    files.map(async (abs) => {
      const id = toId(abs, slidesRoot);
      const importPath = isDev ? `@fs/${normalizePath(abs).replace(/^\/+/, '')}` : abs;
      const meta = await readSlideMeta(abs);
      return { id, importPath, theme: meta.theme, createdAt: parseCreatedAtMs(meta.createdAt) };
    }),
  );

  // Discovery globs every `slides/*/index.*`, but a slide id is used in URLs,
  // filesystem paths, and the editing routes — all guarded by SLIDE_ID_RE. Drop
  // folders with an unusable id instead of listing them as slides that then fail
  // every folder/edit action; `load` warns about each ignored folder.
  const allowlist = includeSlides ? new Set(includeSlides) : null;
  const entries = scanned.filter(
    (e) => SLIDE_ID_RE.test(e.id) && (!allowlist || allowlist.has(e.id)),
  );
  const ignored = scanned.filter((e) => !SLIDE_ID_RE.test(e.id)).map((e) => e.id);

  const ids = JSON.stringify(entries.map((e) => e.id).sort());
  const themesMap: Record<string, string> = {};
  const createdAtMap: Record<string, number> = {};
  for (const e of entries) {
    if (e.theme) themesMap[e.id] = e.theme;
    if (e.createdAt !== null) createdAtMap[e.id] = e.createdAt;
  }
  const themesJson = JSON.stringify(themesMap);
  const createdAtJson = JSON.stringify(createdAtMap);
  const importTokens = JSON.stringify(Object.fromEntries(entries.map((e) => [e.id, 0])));
  const devRuntime = isDev
    ? `
const slideImportTokens = ${importTokens};
if (import.meta.hot) {
  import.meta.hot.on('open-slide:slide-changed', (data) => {
    const ids = Array.isArray(data?.slideIds) ? data.slideIds : [];
    const token = Date.now();
    for (const id of ids) {
      if (Object.prototype.hasOwnProperty.call(slideImportTokens, id)) slideImportTokens[id] = token;
    }
  });
}
`
    : '';
  const cases = entries
    .map((e) => {
      const importExpr = isDev
        ? `import(/* @vite-ignore */ import.meta.env.BASE_URL + ${JSON.stringify(`${e.importPath}?t=`)} + slideImportTokens[${JSON.stringify(e.id)}])`
        : `import(${JSON.stringify(e.importPath)})`;
      return `    case ${JSON.stringify(e.id)}: return ${importExpr};`;
    })
    .join('\n');

  const code = `// virtual:open-slide/slides — generated
export const slideIds = ${ids};
export const slideThemes = ${themesJson};
export const slideCreatedAt = ${createdAtJson};
${devRuntime}

export async function loadSlide(id) {
  switch (id) {
${cases}
    default: throw new Error('Slide not found: ' + id);
  }
}
`;
  return { code, ignored };
}

export function openSlidePlugin(opts: OpenSlidePluginOptions): Plugin {
  const { userCwd, config, coreVersion } = opts;
  const slidesDir = config.slidesDir ?? 'slides';
  const slidesRoot = path.resolve(userCwd, slidesDir);
  const manifestPath = config.foldersFile
    ? path.resolve(userCwd, config.foldersFile)
    : foldersManifestPath(slidesRoot);

  const localAssetImport = (value: string | undefined, name: string) => {
    if (!value || /^(?:[a-z]+:|\/\/|data:)/i.test(value)) return null;
    return { name, path: path.resolve(userCwd, value) };
  };

  let isDev = false;
  const slideIdForEntry = (p: string): string | null => {
    const rel = path.relative(slidesRoot, p);
    if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
    const parts = rel.split(path.sep);
    if (parts.length !== 2) return null;
    if (!/^index\.(tsx|jsx|ts|js)$/.test(parts[1])) return null;
    return parts[0];
  };
  let slideChangeTimer: ReturnType<typeof setTimeout> | null = null;
  const pendingSlideChanges = new Set<string>();
  const queueSlideChanged = (server: ViteDevServer, id: string) => {
    pendingSlideChanges.add(id);
    if (slideChangeTimer) clearTimeout(slideChangeTimer);
    slideChangeTimer = setTimeout(() => {
      slideChangeTimer = null;
      const mod = server.moduleGraph.getModuleById(resolved(SLIDES_VMOD));
      if (mod) server.moduleGraph.invalidateModule(mod);
      const slideIds = Array.from(pendingSlideChanges);
      pendingSlideChanges.clear();
      server.ws.send({
        type: 'custom',
        event: 'open-slide:slide-changed',
        data: { slideIds },
      });
    }, 100);
  };

  return {
    name: 'open-slide',
    config(_c, env) {
      isDev = env.command === 'serve';
    },
    resolveId(id) {
      if (id === SLIDES_VMOD) return resolved(SLIDES_VMOD);
      if (id === CONFIG_VMOD) return resolved(CONFIG_VMOD);
      if (id === FOLDERS_VMOD) return resolved(FOLDERS_VMOD);
      if (id === ASSETS_VMOD) return resolved(ASSETS_VMOD);
      return null;
    },
    async load(id) {
      if (id === resolved(SLIDES_VMOD)) {
        const files = await findSlides(userCwd, slidesDir);
        const { code, ignored } = await generateSlidesModule(
          files,
          slidesRoot,
          isDev,
          config.includeSlides,
        );
        for (const slideId of ignored) {
          if (warnedInvalidSlideIds.has(slideId)) continue;
          warnedInvalidSlideIds.add(slideId);
          this.warn(
            `Ignoring slide folder "${slideId}": slide ids must match ${SLIDE_ID_RE} (lowercase/uppercase letters, digits, "-", "_"). Rename the folder under "${slidesDir}/" to a kebab-case id so it appears in the browser and can be moved into folders.`,
          );
        }
        return code;
      }
      if (id === resolved(CONFIG_VMOD)) {
        const userBuild = config.build ?? {};
        const buildResolved = isDev
          ? {
              showSlideBrowser: true,
              showSlideUi: true,
              allowHtmlDownload: true,
              viewerOnly: userBuild.viewerOnly ?? false,
              capabilities: {
                themes: userBuild.capabilities?.themes ?? !(userBuild.viewerOnly ?? false),
                assets: userBuild.capabilities?.assets ?? !(userBuild.viewerOnly ?? false),
                sourceEditing:
                  userBuild.capabilities?.sourceEditing ?? !(userBuild.viewerOnly ?? false),
              },
            }
          : {
              showSlideBrowser: userBuild.showSlideBrowser ?? true,
              showSlideUi: userBuild.showSlideUi ?? true,
              allowHtmlDownload: userBuild.allowHtmlDownload ?? true,
              viewerOnly: userBuild.viewerOnly ?? false,
              capabilities: {
                themes: userBuild.capabilities?.themes ?? !(userBuild.viewerOnly ?? false),
                assets: userBuild.capabilities?.assets ?? false,
                sourceEditing:
                  userBuild.capabilities?.sourceEditing ?? !(userBuild.viewerOnly ?? false),
              },
            };
        const resolvedConfig = { ...config, build: buildResolved, version: coreVersion };
        const assets = [
          localAssetImport(config.brand?.logo, '__brandLogo'),
          localAssetImport(config.brand?.mark, '__brandMark'),
          localAssetImport(config.brand?.logoDark, '__brandLogoDark'),
          localAssetImport(config.brand?.favicon, '__brandFavicon'),
        ].filter((asset): asset is { name: string; path: string } => Boolean(asset));
        const imports = assets
          .map((asset) => `import ${asset.name} from ${JSON.stringify(asset.path)};`)
          .join('\n');
        const substitutions = assets
          .map((asset) => {
            const key =
              asset.name === '__brandLogo'
                ? 'logo'
                : asset.name === '__brandMark'
                  ? 'mark'
                  : asset.name === '__brandLogoDark'
                    ? 'logoDark'
                    : 'favicon';
            return `resolvedConfig.brand.${key} = ${asset.name};`;
          })
          .join('\n');
        return `${imports}\nconst resolvedConfig = ${JSON.stringify(resolvedConfig)};\n${substitutions}\nexport default resolvedConfig;\n`;
      }
      if (id === resolved(FOLDERS_VMOD)) {
        const manifest = await readManifest(manifestPath);
        return `export default ${JSON.stringify(manifest)};\n`;
      }
      if (id === resolved(ASSETS_VMOD)) {
        return generateAssetsModule(
          userCwd,
          slidesRoot,
          config.assetsDir ?? 'assets',
          config.includeSlides,
        );
      }
      return null;
    },
    handleHotUpdate(ctx) {
      const slideId = slideIdForEntry(ctx.file);
      if (!slideId) return;
      // A speaker-note save writes the slide file itself. The notes plugin
      // records that write so we can recognise it here and skip the
      // `slide-changed` broadcast, which would otherwise bump the dev
      // cache-bust token and remount the slide canvas. Genuine source edits
      // are never recorded, so they keep full HMR behaviour.
      if (hasRecentWrite(ctx.file)) return [];
      queueSlideChanged(ctx.server, slideId);
      return [];
    },
    configureServer(server) {
      const isSlideEntry = (p: string) => slideIdForEntry(p) !== null;

      let reloadTimer: ReturnType<typeof setTimeout> | null = null;
      const reload = () => {
        if (reloadTimer) clearTimeout(reloadTimer);
        reloadTimer = setTimeout(() => {
          reloadTimer = null;
          const mod = server.moduleGraph.getModuleById(resolved(SLIDES_VMOD));
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }, 150);
      };
      // Vite's `root` is the core app dir, so chokidar doesn't watch the
      // user's slides folder by default. Add it explicitly — and pass the
      // directory itself, since Vite sets `disableGlobbing: true` and would
      // otherwise treat a glob pattern as a literal path.
      if (existsSync(slidesRoot)) server.watcher.add(slidesRoot);
      server.watcher.on('add', (p) => {
        if (isSlideEntry(p)) reload();
      });
      server.watcher.on('unlink', (p) => {
        if (isSlideEntry(p)) reload();
      });

      let foldersTimer: ReturnType<typeof setTimeout> | null = null;
      const invalidateFolders = () => {
        if (foldersTimer) clearTimeout(foldersTimer);
        foldersTimer = setTimeout(() => {
          foldersTimer = null;
          const mod = server.moduleGraph.getModuleById(resolved(FOLDERS_VMOD));
          if (mod) server.moduleGraph.invalidateModule(mod);
        }, 100);
      };
      server.watcher.add(manifestPath);
      server.watcher.on('change', (p) => {
        if (p === manifestPath) invalidateFolders();
      });
      server.watcher.on('add', (p) => {
        if (p === manifestPath) invalidateFolders();
      });
      server.watcher.on('unlink', (p) => {
        if (p === manifestPath) invalidateFolders();
      });
    },
  };
}

export async function loadUserConfig(userCwd: string): Promise<OpenSlideConfig> {
  const file = path.join(userCwd, CONFIG_FILE);
  if (!existsSync(file)) return {};
  const loaded = await loadConfigFromFile(
    { command: 'serve', mode: 'development' },
    file,
    userCwd,
    'silent',
  );
  return (loaded?.config ?? {}) as OpenSlideConfig;
}
