import type { ViteDevServer } from 'vite';
import { SLIDE_ID_RE } from '../../editing/slide-ops.ts';
import {
  FOLDER_ID_RE,
  type Folder,
  newFolderId,
  readManifest,
  validateIcon,
  validateName,
  validateReorder,
  writeManifest,
} from '../../files/folders.ts';
import { validateMutationRequest } from '../../http/request-guard.ts';
import { type ApiContext, json, readBody } from './context.ts';

// GET    /__folders            list manifest
// POST   /__folders            create folder { name, icon, parentId? }
// PUT    /__folders/assign     assign slide to folder { slideId, folderId | null }
// PUT    /__folders/reorder    reorder sibling folders { parentId, ids }
// PATCH  /__folders/:id        update folder { name?, icon?, parentId? }
// DELETE /__folders/:id        delete an empty folder

type CreateFolderBody = { name?: unknown; icon?: unknown; parentId?: unknown };
type PatchFolderBody = { name?: unknown; icon?: unknown; parentId?: unknown };
type AssignFolderBody = { slideId?: unknown; folderId?: unknown };
type ReorderFoldersBody = { parentId?: unknown; ids?: unknown };

function parentId(value: unknown): string | null | undefined {
  if (value === null || value === undefined || value === '') return null;
  return typeof value === 'string' && FOLDER_ID_RE.test(value) ? value : undefined;
}

function descendants(folders: Folder[], id: string): Set<string> {
  const result = new Set<string>();
  const visit = (parent: string) => {
    for (const folder of folders.filter((candidate) => candidate.parentId === parent)) {
      result.add(folder.id);
      visit(folder.id);
    }
  };
  visit(id);
  return result;
}

function depthFor(folders: Folder[], parent: string | null): number {
  let depth = 1;
  let current = parent;
  while (current) {
    depth += 1;
    current = folders.find((folder) => folder.id === current)?.parentId ?? null;
  }
  return depth;
}

function duplicateName(folders: Folder[], name: string, parent: string | null, except?: string) {
  return folders.some(
    (folder) =>
      folder.id !== except &&
      (folder.parentId ?? null) === parent &&
      folder.name.localeCompare(name, undefined, { sensitivity: 'base' }) === 0,
  );
}

export function registerFolderRoutes(server: ViteDevServer, ctx: ApiContext): void {
  server.middlewares.use('/__folders', async (req, res, next) => {
    const url = new URL(req.url ?? '/', 'http://local');
    const method = req.method ?? 'GET';

    try {
      if (method === 'GET' && url.pathname === '/') {
        const manifest = await readManifest(ctx.manifestPath);
        return json(res, 200, manifest);
      }

      if (method === 'POST' && url.pathname === '/') {
        const requestCheck = validateMutationRequest(req, { requireJsonBody: true });
        if (!requestCheck.ok) {
          return json(res, requestCheck.status, { error: requestCheck.error });
        }
        const body = (await readBody(req)) as CreateFolderBody;
        const name = validateName(body.name);
        if (!name) return json(res, 400, { error: 'invalid name' });
        const icon = validateIcon(body.icon);
        if (!icon) return json(res, 400, { error: 'invalid icon' });

        const manifest = await readManifest(ctx.manifestPath);
        const parent = parentId(body.parentId);
        if (parent === undefined) return json(res, 400, { error: 'invalid parentId' });
        if (parent && !manifest.folders.some((folder) => folder.id === parent)) {
          return json(res, 404, { error: 'parent not found' });
        }
        if (depthFor(manifest.folders, parent) > 4)
          return json(res, 400, { error: 'folder nesting is too deep' });
        if (duplicateName(manifest.folders, name, parent)) {
          return json(res, 409, { error: 'duplicate folder name' });
        }
        const folder: Folder = {
          id: newFolderId(),
          name,
          icon,
          ...(parent ? { parentId: parent } : {}),
        };
        manifest.folders.push(folder);
        await writeManifest(ctx.manifestPath, manifest);
        return json(res, 200, folder);
      }

      if (method === 'PUT' && url.pathname === '/assign') {
        const requestCheck = validateMutationRequest(req, { requireJsonBody: true });
        if (!requestCheck.ok) {
          return json(res, requestCheck.status, { error: requestCheck.error });
        }
        const body = (await readBody(req)) as AssignFolderBody;
        if (typeof body.slideId !== 'string' || !SLIDE_ID_RE.test(body.slideId)) {
          return json(res, 400, { error: 'invalid slideId' });
        }
        const slideId = body.slideId;
        let folderId: string | null;
        if (body.folderId === null) {
          folderId = null;
        } else if (typeof body.folderId === 'string' && FOLDER_ID_RE.test(body.folderId)) {
          folderId = body.folderId;
        } else {
          return json(res, 400, { error: 'invalid folderId' });
        }

        const manifest = await readManifest(ctx.manifestPath);
        if (folderId && !manifest.folders.some((f) => f.id === folderId)) {
          return json(res, 404, { error: 'folder not found' });
        }
        if (folderId === null) {
          delete manifest.assignments[slideId];
        } else {
          manifest.assignments[slideId] = folderId;
        }
        await writeManifest(ctx.manifestPath, manifest);
        return json(res, 200, { ok: true });
      }

      if (method === 'PUT' && url.pathname === '/reorder') {
        const requestCheck = validateMutationRequest(req, { requireJsonBody: true });
        if (!requestCheck.ok) {
          return json(res, requestCheck.status, { error: requestCheck.error });
        }
        const body = (await readBody(req)) as ReorderFoldersBody;
        const manifest = await readManifest(ctx.manifestPath);
        const parent = parentId(body.parentId);
        if (parent === undefined) return json(res, 400, { error: 'invalid parentId' });
        const siblings = manifest.folders.filter((folder) => (folder.parentId ?? null) === parent);
        const ids = validateReorder(body.ids, siblings);
        if (!ids) return json(res, 400, { error: 'invalid ids' });
        const byId = new Map(manifest.folders.map((f) => [f.id, f]));
        const siblingIds = new Set(ids);
        let index = 0;
        manifest.folders = manifest.folders.map((folder) =>
          siblingIds.has(folder.id) ? (byId.get(ids[index++]) as Folder) : folder,
        );
        await writeManifest(ctx.manifestPath, manifest);
        return json(res, 200, { ok: true });
      }

      const idMatch = url.pathname.match(/^\/([^/]+)$/);
      if (idMatch) {
        const id = idMatch[1];
        if (!FOLDER_ID_RE.test(id)) return json(res, 400, { error: 'invalid id' });

        if (method === 'PATCH') {
          const requestCheck = validateMutationRequest(req, { requireJsonBody: true });
          if (!requestCheck.ok) {
            return json(res, requestCheck.status, { error: requestCheck.error });
          }
          const body = (await readBody(req)) as PatchFolderBody;
          const manifest = await readManifest(ctx.manifestPath);
          const folder = manifest.folders.find((f) => f.id === id);
          if (!folder) return json(res, 404, { error: 'folder not found' });

          if (body.name !== undefined) {
            const name = validateName(body.name);
            if (!name) return json(res, 400, { error: 'invalid name' });
            folder.name = name;
          }
          if (body.icon !== undefined) {
            const icon = validateIcon(body.icon);
            if (!icon) return json(res, 400, { error: 'invalid icon' });
            folder.icon = icon;
          }
          if (body.parentId !== undefined) {
            const parent = parentId(body.parentId);
            if (parent === undefined) return json(res, 400, { error: 'invalid parentId' });
            if (parent === id || descendants(manifest.folders, id).has(parent ?? '')) {
              return json(res, 400, { error: 'invalid parentId' });
            }
            if (parent && !manifest.folders.some((candidate) => candidate.id === parent)) {
              return json(res, 404, { error: 'parent not found' });
            }
            if (depthFor(manifest.folders, parent) > 4) {
              return json(res, 400, { error: 'folder nesting is too deep' });
            }
            if (parent) folder.parentId = parent;
            else delete folder.parentId;
          }
          if (duplicateName(manifest.folders, folder.name, folder.parentId ?? null, id)) {
            return json(res, 409, { error: 'duplicate folder name' });
          }
          await writeManifest(ctx.manifestPath, manifest);
          return json(res, 200, folder);
        }

        if (method === 'DELETE') {
          const requestCheck = validateMutationRequest(req);
          if (!requestCheck.ok) {
            return json(res, requestCheck.status, { error: requestCheck.error });
          }
          const manifest = await readManifest(ctx.manifestPath);
          if (manifest.folders.some((folder) => folder.parentId === id)) {
            return json(res, 409, { error: 'folder contains subfolders' });
          }
          if (Object.values(manifest.assignments).includes(id)) {
            return json(res, 409, { error: 'folder contains slides' });
          }
          const before = manifest.folders.length;
          manifest.folders = manifest.folders.filter((f) => f.id !== id);
          if (manifest.folders.length === before) {
            return json(res, 404, { error: 'folder not found' });
          }
          await writeManifest(ctx.manifestPath, manifest);
          return json(res, 200, { ok: true });
        }
      }

      next();
    } catch (err) {
      json(res, 500, { error: String((err as Error).message ?? err) });
    }
  });
}
