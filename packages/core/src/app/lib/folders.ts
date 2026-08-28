import config from 'virtual:open-slide/config';
import buildManifest from 'virtual:open-slide/folders';
import { useCallback, useEffect, useState } from 'react';
import type { Folder, FolderIcon, FoldersManifest } from './sdk';

const EMPTY: FoldersManifest = { folders: [], assignments: {} };

const remoteEndpoint = config.folders?.endpoint?.replace(/\/$/, '');

export class FolderConflictError extends Error {}

function notifyConflict(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('open-slide:folder-conflict'));
}

async function parseManifest(res: Response): Promise<FoldersManifest> {
  if (!res.ok) {
    if (res.status === 409) throw new FolderConflictError('Folder manifest changed');
    throw new Error(`${res.url || 'folder request'} ${res.status}`);
  }
  const raw = (await res.json()) as Partial<FoldersManifest>;
  return {
    folders: raw.folders ?? [],
    assignments: raw.assignments ?? {},
    revision: raw.revision,
    permissions: raw.permissions,
  };
}

async function getManifest(): Promise<FoldersManifest> {
  // In dev the manifest is mutable: read live from the plugin endpoint so
  // edits made in the sidebar reflect immediately. In a static build there
  // is no server, so fall back to the bundled snapshot from the virtual
  // module (populated at build time from slides/.folders.json).
  if (import.meta.env.DEV) {
    const res = await fetch('/__folders');
    if (!res.ok) throw new Error(`GET /__folders ${res.status}`);
    return parseManifest(res);
  }
  if (remoteEndpoint) {
    return parseManifest(await fetch(remoteEndpoint, { headers: { accept: 'application/json' } }));
  }
  return {
    folders: buildManifest.folders ?? [],
    assignments: buildManifest.assignments ?? {},
    revision: buildManifest.revision,
    permissions: buildManifest.permissions,
  };
}

async function remoteMutation(
  path: string,
  method: string,
  body: unknown,
  revision?: number,
): Promise<FoldersManifest> {
  if (!remoteEndpoint) throw new Error('Folder endpoint is not configured');
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (revision !== undefined) headers['if-match'] = String(revision);
  return parseManifest(
    await fetch(`${remoteEndpoint}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
}

async function patchSlideName(slideId: string, name: string): Promise<void> {
  const res = await fetch(`/__slides/${slideId}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error(`PATCH /__slides/${slideId} ${res.status}`);
}

async function duplicateSlideReq(slideId: string, newId?: string): Promise<string> {
  const init: RequestInit = { method: 'POST' };
  if (newId !== undefined) {
    init.headers = { 'content-type': 'application/json' };
    init.body = JSON.stringify({ newId });
  }
  const res = await fetch(`/__slides/${slideId}/duplicate`, init);
  if (!res.ok) throw new Error(`POST /__slides/${slideId}/duplicate ${res.status}`);
  const body = (await res.json()) as { slideId?: unknown };
  if (typeof body.slideId !== 'string') throw new Error('duplicate response missing slideId');
  return body.slideId;
}

async function deleteSlideReq(slideId: string): Promise<void> {
  const res = await fetch(`/__slides/${slideId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`DELETE /__slides/${slideId} ${res.status}`);
}

async function postFolder(
  name: string,
  icon: FolderIcon,
  parentId: string | null,
  revision?: number,
): Promise<{ folder: Folder; manifest?: FoldersManifest }> {
  if (!import.meta.env.DEV && remoteEndpoint) {
    const manifest = await remoteMutation('', 'POST', { name, icon, parentId }, revision);
    const folder = manifest.folders.find(
      (candidate) => candidate.name === name && (candidate.parentId ?? null) === parentId,
    );
    if (!folder) throw new Error('Folder create response missing folder');
    return { folder, manifest };
  }
  const res = await fetch('/__folders', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, icon, parentId }),
  });
  if (!res.ok) throw new Error(`POST /__folders ${res.status}`);
  return { folder: (await res.json()) as Folder };
}

async function patchFolder(
  id: string,
  patch: { name?: string; icon?: FolderIcon; parentId?: string | null },
  revision?: number,
): Promise<{ folder?: Folder; manifest?: FoldersManifest }> {
  if (!import.meta.env.DEV && remoteEndpoint) {
    return { manifest: await remoteMutation(`/${id}`, 'PATCH', patch, revision) };
  }
  const res = await fetch(`/__folders/${id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`PATCH /__folders/${id} ${res.status}`);
  return { folder: (await res.json()) as Folder };
}

async function deleteFolder(id: string, revision?: number): Promise<FoldersManifest | undefined> {
  if (!import.meta.env.DEV && remoteEndpoint) {
    return remoteMutation(`/${id}`, 'DELETE', undefined, revision);
  }
  const res = await fetch(`/__folders/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`DELETE /__folders/${id} ${res.status}`);
}

async function putAssign(
  slideId: string,
  folderId: string | null,
  revision?: number,
): Promise<FoldersManifest | undefined> {
  if (!import.meta.env.DEV && remoteEndpoint) {
    return remoteMutation('/assign', 'PUT', { slideId, folderId }, revision);
  }
  const res = await fetch('/__folders/assign', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ slideId, folderId }),
  });
  if (!res.ok) throw new Error(`PUT /__folders/assign ${res.status}`);
}

async function putReorder(
  parentId: string | null,
  ids: string[],
  revision?: number,
): Promise<FoldersManifest | undefined> {
  if (!import.meta.env.DEV && remoteEndpoint) {
    return remoteMutation('/reorder', 'PUT', { parentId, ids }, revision);
  }
  const res = await fetch('/__folders/reorder', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ parentId, ids }),
  });
  if (!res.ok) throw new Error(`PUT /__folders/reorder ${res.status}`);
}

export type UseFoldersResult = {
  manifest: FoldersManifest;
  loading: boolean;
  create: (name: string, icon: FolderIcon, parentId?: string | null) => Promise<Folder>;
  update: (
    id: string,
    patch: { name?: string; icon?: FolderIcon; parentId?: string | null },
  ) => Promise<void>;
  remove: (id: string) => Promise<void>;
  reorder: (parentId: string | null, ids: string[]) => Promise<void>;
  assign: (slideId: string, folderId: string | null) => Promise<void>;
  renameSlide: (slideId: string, name: string) => Promise<void>;
  duplicateSlide: (slideId: string, newId?: string) => Promise<string>;
  deleteSlide: (slideId: string) => Promise<void>;
  refresh: () => Promise<void>;
};

export function useFolders(): UseFoldersResult {
  const [manifest, setManifest] = useState<FoldersManifest>(EMPTY);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const m = await getManifest();
    setManifest(m);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getManifest()
      .then((m) => {
        if (!cancelled) {
          setManifest(m);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!import.meta.hot) return;
    const handler = () => {
      refresh().catch(() => {});
    };
    import.meta.hot.on('open-slide:files-changed', handler);
    return () => {
      import.meta.hot?.off('open-slide:files-changed', handler);
    };
  }, [refresh]);

  const create = useCallback(
    async (name: string, icon: FolderIcon, parentId: string | null = null) => {
      try {
        const { folder, manifest: next } = await postFolder(
          name,
          icon,
          parentId,
          manifest.revision,
        );
        if (next) setManifest(next);
        else await refresh();
        return folder;
      } catch (error) {
        if (error instanceof FolderConflictError) {
          await refresh();
          notifyConflict();
        }
        throw error;
      }
    },
    [manifest.revision, refresh],
  );

  const update = useCallback(
    async (id: string, patch: { name?: string; icon?: FolderIcon; parentId?: string | null }) => {
      try {
        const { manifest: next } = await patchFolder(id, patch, manifest.revision);
        if (next) setManifest(next);
        else await refresh();
      } catch (error) {
        if (error instanceof FolderConflictError) {
          await refresh();
          notifyConflict();
        }
        throw error;
      }
    },
    [manifest.revision, refresh],
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        const next = await deleteFolder(id, manifest.revision);
        if (next) setManifest(next);
        else await refresh();
      } catch (error) {
        if (error instanceof FolderConflictError) {
          await refresh();
          notifyConflict();
        }
        throw error;
      }
    },
    [manifest.revision, refresh],
  );

  const reorder = useCallback(
    async (parentId: string | null, ids: string[]) => {
      const prev = manifest;
      const byId = new Map(prev.folders.map((f) => [f.id, f]));
      const siblings = prev.folders.filter((folder) => (folder.parentId ?? null) === parentId);
      const reordered = ids.map((id) => byId.get(id)).filter((f): f is Folder => Boolean(f));
      if (reordered.length !== siblings.length) return;
      const siblingSet = new Set(ids);
      let index = 0;
      const nextFolders = prev.folders.map((folder) =>
        siblingSet.has(folder.id) ? reordered[index++] : folder,
      );
      setManifest({ ...prev, folders: nextFolders });
      try {
        const next = await putReorder(parentId, ids, prev.revision);
        if (next) setManifest(next);
      } catch (err) {
        setManifest(prev);
        if (err instanceof FolderConflictError) {
          await refresh();
          notifyConflict();
        }
        throw err;
      }
    },
    [manifest, refresh],
  );

  const assign = useCallback(
    async (slideId: string, folderId: string | null) => {
      try {
        const next = await putAssign(slideId, folderId, manifest.revision);
        if (next) setManifest(next);
        else await refresh();
      } catch (error) {
        if (error instanceof FolderConflictError) {
          await refresh();
          notifyConflict();
        }
        throw error;
      }
    },
    [manifest.revision, refresh],
  );

  const renameSlide = useCallback(
    async (slideId: string, name: string) => {
      await patchSlideName(slideId, name);
      await refresh();
    },
    [refresh],
  );

  const duplicateSlide = useCallback(
    async (slideId: string, newId?: string) => {
      const duplicatedId = await duplicateSlideReq(slideId, newId);
      await refresh();
      return duplicatedId;
    },
    [refresh],
  );

  const deleteSlide = useCallback(
    async (slideId: string) => {
      await deleteSlideReq(slideId);
      await refresh();
    },
    [refresh],
  );

  return {
    manifest,
    loading,
    create,
    update,
    remove,
    reorder,
    assign,
    renameSlide,
    duplicateSlide,
    deleteSlide,
    refresh,
  };
}
