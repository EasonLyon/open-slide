import {
  ArrowDown,
  ArrowUp,
  FolderPlus,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { descendantFolderIds, foldersAt } from '@/lib/folder-tree';
import type { Folder, FolderIcon } from '@/lib/sdk';
import { useLocale } from '@/lib/use-locale';
import { cn } from '@/lib/utils';
import { FolderIconChip } from './folder-item';
import { IconPicker, PRESET_COLORS } from './icon-picker';

type EditorState = { folder?: Folder; parentId: string | null } | null;

export function FolderManagerDialog({
  open,
  onOpenChange,
  folders,
  assignments,
  onCreate,
  onUpdate,
  onDelete,
  onReorder,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: Folder[];
  assignments: Record<string, string>;
  onCreate: (name: string, icon: FolderIcon, parentId: string | null) => Promise<Folder>;
  onUpdate: (
    id: string,
    patch: { name?: string; icon?: FolderIcon; parentId?: string | null },
  ) => Promise<void> | void;
  onDelete: (id: string) => Promise<void>;
  onReorder: (parentId: string | null, ids: string[]) => Promise<void>;
}) {
  const t = useLocale();
  const [editor, setEditor] = useState<EditorState>(null);
  const [deleteTarget, setDeleteTarget] = useState<Folder | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const rows = useMemo(() => flattenFolders(folders), [folders]);

  const reorder = async (folder: Folder, direction: -1 | 1) => {
    const parentId = folder.parentId ?? null;
    const siblings = foldersAt(folders, parentId);
    const index = siblings.findIndex((candidate) => candidate.id === folder.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= siblings.length) return;
    const ids = siblings.map((candidate) => candidate.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    await onReorder(parentId, ids);
  };

  const moveFolder = async (id: string, parentId: string | null) => {
    const folder = folders.find((candidate) => candidate.id === id);
    if (!folder || (folder.parentId ?? null) === parentId) return;
    if (parentId && descendantFolderIds(folders, id).includes(parentId)) return;
    await onUpdate(id, { parentId });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[680px]">
          <DialogHeader>
            <span className="eyebrow">{t.home.folders}</span>
            <DialogTitle>{t.home.manageFolders}</DialogTitle>
            <DialogDescription>{t.home.manageFoldersDescription}</DialogDescription>
          </DialogHeader>

          <div
            role="tree"
            className="rounded-[8px] border border-hairline bg-background p-2"
            onDragOver={(event) => {
              if (dragId) event.preventDefault();
            }}
            onDrop={(event) => {
              event.preventDefault();
              if (dragId)
                moveFolder(dragId, null).catch(() => toast.error(t.home.toastFolderReorderFailed));
              setDragId(null);
            }}
          >
            <div className="mb-2 flex items-center justify-between px-1 py-1">
              <p className="text-[11.5px] text-muted-foreground">{t.home.moveFolderHint}</p>
              <Button size="sm" variant="outline" onClick={() => setEditor({ parentId: null })}>
                <FolderPlus className="size-3.5" />
                {t.home.newRootFolder}
              </Button>
            </div>
            <div className="max-h-[420px] space-y-1 overflow-y-auto">
              {rows.map(({ folder, depth }) => {
                const siblings = foldersAt(folders, folder.parentId ?? null);
                const siblingIndex = siblings.findIndex((candidate) => candidate.id === folder.id);
                const hasChildren = folders.some((candidate) => candidate.parentId === folder.id);
                const hasSlides = Object.values(assignments).includes(folder.id);
                const empty = !hasChildren && !hasSlides;
                return (
                  <div
                    key={folder.id}
                    role="treeitem"
                    tabIndex={-1}
                    draggable
                    onDragStart={(event) => {
                      event.stopPropagation();
                      setDragId(folder.id);
                      event.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => setDragId(null)}
                    onDragOver={(event) => {
                      if (dragId && dragId !== folder.id) {
                        event.preventDefault();
                        event.stopPropagation();
                      }
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      if (dragId && dragId !== folder.id) {
                        moveFolder(dragId, folder.id).catch(() =>
                          toast.error(t.home.toastFolderReorderFailed),
                        );
                      }
                      setDragId(null);
                    }}
                    className={cn(
                      'group flex items-center gap-2 rounded-[6px] border border-transparent py-1.5 pr-1.5 text-[12.5px] hover:border-hairline hover:bg-muted/55',
                      dragId === folder.id && 'opacity-45',
                    )}
                    style={{ paddingLeft: `${8 + depth * 18}px` }}
                  >
                    <GripVertical className="size-3.5 cursor-grab text-muted-foreground/50" />
                    <FolderIconChip icon={folder.icon} />
                    <span className="min-w-0 flex-1 truncate font-medium">{folder.name}</span>
                    <button
                      type="button"
                      disabled={siblingIndex === 0}
                      onClick={() => {
                        reorder(folder, -1).catch(() =>
                          toast.error(t.home.toastFolderReorderFailed),
                        );
                      }}
                      className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-background hover:text-foreground disabled:opacity-25"
                      aria-label={`${t.common.move} ${folder.name} up`}
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={siblingIndex === siblings.length - 1}
                      onClick={() => {
                        reorder(folder, 1).catch(() =>
                          toast.error(t.home.toastFolderReorderFailed),
                        );
                      }}
                      className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-background hover:text-foreground disabled:opacity-25"
                      aria-label={`${t.common.move} ${folder.name} down`}
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <button
                            type="button"
                            className="grid size-7 place-items-center rounded text-muted-foreground hover:bg-background hover:text-foreground"
                            aria-label={t.home.folderActions}
                          >
                            <MoreHorizontal className="size-3.5" />
                          </button>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setEditor({ folder, parentId: folder.parentId ?? null })}
                        >
                          <Pencil />
                          {t.home.editFolder}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setEditor({ parentId: folder.id })}>
                          <Plus />
                          {t.home.newSubfolder}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={!empty}
                          title={!empty ? t.home.folderNotEmpty : undefined}
                          onClick={() => setDeleteTarget(folder)}
                        >
                          <Trash2 />
                          {t.common.delete}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <FolderEditorDialog
        state={editor}
        folders={folders}
        onOpenChange={(next) => !next && setEditor(null)}
        onSubmit={async ({ name, icon, parentId }) => {
          if (editor?.folder) await onUpdate(editor.folder.id, { name, icon, parentId });
          else await onCreate(name, icon, parentId);
          setEditor(null);
        }}
      />

      <Dialog open={deleteTarget !== null} onOpenChange={(next) => !next && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.home.deleteFolderConfirm}</DialogTitle>
            <DialogDescription>{deleteTarget?.name}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={async () => {
                if (!deleteTarget) return;
                try {
                  await onDelete(deleteTarget.id);
                  setDeleteTarget(null);
                } catch {
                  toast.error(t.home.toastFolderDeleteFailed);
                }
              }}
            >
              {t.common.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function FolderEditorDialog({
  state,
  folders,
  onOpenChange,
  onSubmit,
}: {
  state: EditorState;
  folders: Folder[];
  onOpenChange: (open: boolean) => void;
  onSubmit: (value: { name: string; icon: FolderIcon; parentId: string | null }) => Promise<void>;
}) {
  const t = useLocale();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<FolderIcon>({ type: 'color', value: PRESET_COLORS[0] });
  const [parentId, setParentId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!state) return;
    setName(state.folder?.name ?? '');
    setIcon(
      state.folder?.icon ?? {
        type: 'color',
        value: PRESET_COLORS[folders.length % PRESET_COLORS.length],
      },
    );
    setParentId(state.parentId);
    setError('');
  }, [state, folders.length]);

  if (!state) return null;
  const unavailable = state.folder
    ? new Set([state.folder.id, ...descendantFolderIds(folders, state.folder.id)])
    : new Set<string>();

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const duplicate = folders.some(
      (folder) =>
        folder.id !== state.folder?.id &&
        (folder.parentId ?? null) === parentId &&
        folder.name.localeCompare(trimmed, undefined, { sensitivity: 'base' }) === 0,
    );
    if (duplicate) {
      setError(t.home.duplicateFolderName);
      return;
    }
    setSaving(true);
    try {
      await onSubmit({ name: trimmed, icon, parentId });
    } catch {
      setError(t.home.toastFolderCreateFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{state.folder ? t.home.editFolder : t.home.newFolder}</DialogTitle>
          <DialogDescription>{t.home.manageFoldersDescription}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <label className="block space-y-1.5 text-[12.5px] font-medium">
            <span>{t.home.folderName}</span>
            <input
              autoFocus
              value={name}
              maxLength={40}
              onChange={(event) => {
                setName(event.target.value);
                setError('');
              }}
              className="h-9 w-full rounded-[6px] border border-border bg-background px-3 outline-none focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </label>
          <div className="space-y-1.5 text-[12.5px] font-medium">
            <span>{t.home.pickIcon}</span>
            <Popover>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    className="flex h-9 w-full items-center gap-2 rounded-[6px] border border-border bg-background px-3 text-left"
                  >
                    <FolderIconChip icon={icon} />
                    <span>{t.home.changeIcon}</span>
                  </button>
                }
              />
              <PopoverContent align="start" className="w-auto p-2">
                <IconPicker value={icon} onChange={setIcon} />
              </PopoverContent>
            </Popover>
          </div>
          <label className="block space-y-1.5 text-[12.5px] font-medium">
            <span>{t.home.parentFolder}</span>
            <select
              value={parentId ?? ''}
              onChange={(event) => setParentId(event.target.value || null)}
              className="h-9 w-full rounded-[6px] border border-border bg-background px-3 outline-none focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/30"
            >
              <option value="">{t.home.rootLibrary}</option>
              {flattenFolders(folders)
                .filter(({ folder }) => !unavailable.has(folder.id))
                .map(({ folder, depth }) => (
                  <option key={folder.id} value={folder.id}>
                    {`${'— '.repeat(depth)}${folder.name}`}
                  </option>
                ))}
            </select>
          </label>
          {error && <p className="text-[12px] text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            {t.common.cancel}
          </Button>
          <Button size="sm" disabled={saving || !name.trim()} onClick={submit}>
            {t.common.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function flattenFolders(folders: Folder[]): Array<{ folder: Folder; depth: number }> {
  const rows: Array<{ folder: Folder; depth: number }> = [];
  const visit = (parentId: string | null, depth: number) => {
    for (const folder of foldersAt(folders, parentId)) {
      rows.push({ folder, depth });
      visit(folder.id, depth + 1);
    }
  };
  visit(null, 0);
  return rows;
}
