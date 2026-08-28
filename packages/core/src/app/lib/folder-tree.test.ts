import { describe, expect, it } from 'vitest';
import { descendantFolderIds, folderPath, foldersAt, folderTreeCount } from './folder-tree';
import type { Folder } from './sdk';

const folders: Folder[] = [
  { id: 'f-00000001', name: 'Root', icon: { type: 'color', value: '#ffcc00' } },
  {
    id: 'f-00000002',
    name: 'Child',
    icon: { type: 'color', value: '#aa99ff' },
    parentId: 'f-00000001',
  },
  {
    id: 'f-00000003',
    name: 'Grandchild',
    icon: { type: 'color', value: '#aaddaa' },
    parentId: 'f-00000002',
  },
];

describe('folder tree helpers', () => {
  it('finds roots and direct children', () => {
    expect(foldersAt(folders, null).map((folder) => folder.id)).toEqual(['f-00000001']);
    expect(foldersAt(folders, 'f-00000001').map((folder) => folder.id)).toEqual(['f-00000002']);
  });

  it('walks descendants and the selected path', () => {
    expect(descendantFolderIds(folders, 'f-00000001')).toEqual(['f-00000002', 'f-00000003']);
    expect(folderPath(folders, 'f-00000003').map((folder) => folder.id)).toEqual([
      'f-00000001',
      'f-00000002',
      'f-00000003',
    ]);
  });

  it('counts slides across a folder subtree', () => {
    expect(
      folderTreeCount(
        folders,
        { 'f-00000001': ['cover'], 'f-00000003': ['detail', 'appendix'] },
        'f-00000001',
      ),
    ).toBe(3);
  });
});
