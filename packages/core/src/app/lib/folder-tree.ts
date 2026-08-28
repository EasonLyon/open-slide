import type { Folder } from './sdk';

export function foldersAt(folders: Folder[], parentId: string | null): Folder[] {
  const known = new Set(folders.map((folder) => folder.id));
  return folders.filter((folder) => {
    const resolvedParent = folder.parentId && known.has(folder.parentId) ? folder.parentId : null;
    return resolvedParent === parentId;
  });
}

export function descendantFolderIds(folders: Folder[], folderId: string): string[] {
  const result: string[] = [];
  const visited = new Set<string>([folderId]);
  const visit = (parentId: string) => {
    for (const folder of foldersAt(folders, parentId)) {
      if (visited.has(folder.id)) continue;
      visited.add(folder.id);
      result.push(folder.id);
      visit(folder.id);
    }
  };
  visit(folderId);
  return result;
}

export function folderPath(folders: Folder[], folderId: string): Folder[] {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const path: Folder[] = [];
  const visited = new Set<string>();
  let current = byId.get(folderId);
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    path.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return path;
}

export function folderTreeCount(
  folders: Folder[],
  slidesByFolder: Record<string, string[]>,
  folderId: string,
): number {
  return [folderId, ...descendantFolderIds(folders, folderId)].reduce(
    (total, id) => total + (slidesByFolder[id]?.length ?? 0),
    0,
  );
}
