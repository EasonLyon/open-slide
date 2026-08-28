import config from 'virtual:open-slide/config';
import {
  ChevronRight,
  LibraryBig,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings2,
} from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/brand-logo';
import { IconTooltip } from '@/components/icon-tooltip';
import { LanguageToggle } from '@/components/language-toggle';
import { LogoutButton } from '@/components/logout-button';
import { ThemeToggle } from '@/components/theme-toggle';
import { buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { TooltipTrigger } from '@/components/ui/tooltip';
import { canManageFolders, capabilities } from '@/lib/capabilities';
import { descendantFolderIds, folderPath, foldersAt } from '@/lib/folder-tree';
import type { Folder, FolderIcon } from '@/lib/sdk';
import { format, useLocale } from '@/lib/use-locale';
import { cn } from '@/lib/utils';
import { CommandMenuTrigger } from '../command/command-menu';
import { FolderIconChip, FolderItem } from './folder-item';
import { FolderManagerDialog } from './folder-manager-dialog';
import { IconPicker, PRESET_COLORS } from './icon-picker';
import { SidebarFooter } from './sidebar-footer';

export const ALL_SLIDES_ID = '__all__';
export const DRAFT_ID = 'draft';
export const THEMES_ID = '__themes__';
export const ASSETS_ID = '__assets__';

export const FOLDER_DND_MIME = 'application/x-folder-id';

export function Sidebar({
  folders,
  countFor,
  allCount,
  themesCount,
  assetsCount,
  selectedId,
  onSelect,
  onCreate,
  onUpdate,
  onDelete,
  onDropToFolder,
  onDropToDraft,
  onReorder,
  onOpenCommandMenu,
  assignments,
}: {
  folders: Folder[];
  countFor: (folderId: string | null) => number;
  allCount: number;
  themesCount: number;
  assetsCount: number;
  selectedId: string;
  onSelect: (id: string) => void;
  assignments: Record<string, string>;
  onCreate: (name: string, icon: FolderIcon, parentId?: string | null) => Promise<Folder>;
  onUpdate: (
    id: string,
    patch: { name?: string; icon?: FolderIcon; parentId?: string | null },
  ) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
  onDropToFolder: (folderId: string, slideId: string) => void;
  onDropToDraft: (slideId: string) => void;
  onReorder: (parentId: string | null, ids: string[]) => Promise<void> | void;
  onOpenCommandMenu: () => void;
}) {
  const collapsible = config.navigation?.collapsible ?? false;
  const [collapsed, setCollapsed] = useState(() => {
    if (!collapsible || typeof window === 'undefined') return false;
    try {
      const stored = window.localStorage.getItem('open-slide:sidebar-collapsed-v1');
      return stored === null ? (config.navigation?.defaultCollapsed ?? false) : stored === '1';
    } catch {
      return config.navigation?.defaultCollapsed ?? false;
    }
  });
  const [managerOpen, setManagerOpen] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; before: boolean } | null>(null);

  const finishReorder = (toId: string, before: boolean) => {
    const fromId = dragId;
    setDragId(null);
    setDropTarget(null);
    if (!fromId || fromId === toId) return;
    const ids = folders.map((f) => f.id);
    if (!ids.includes(fromId) || !ids.includes(toId)) return;
    const next = ids.filter((id) => id !== fromId);
    next.splice(next.indexOf(toId) + (before ? 0 : 1), 0, fromId);
    if (next.every((id, i) => id === ids[i])) return;
    onReorder(null, next);
  };
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState<FolderIcon>(() => ({
    type: 'color',
    value: PRESET_COLORS[0],
  }));
  const [iconOpen, setIconOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = useLocale();

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem('open-slide:sidebar-collapsed-v1', next ? '1' : '0');
    } catch {}
  };

  const startCreating = () => {
    const color = PRESET_COLORS[folders.length % PRESET_COLORS.length];
    setNewIcon({ type: 'color', value: color });
    setNewName('');
    setCreating(true);
  };

  useEffect(() => {
    if (creating) inputRef.current?.focus();
  }, [creating]);

  const stateRef = useRef({ name: newName, icon: newIcon, iconOpen });
  stateRef.current = { name: newName, icon: newIcon, iconOpen };

  const exitCreate = () => {
    setCreating(false);
    setNewName('');
    setIconOpen(false);
  };

  const commitCreate = async () => {
    const trimmed = stateRef.current.name.trim();
    const icon = stateRef.current.icon;
    if (!trimmed) {
      exitCreate();
      return;
    }
    exitCreate();
    try {
      const folder = await onCreate(trimmed, icon);
      toast.success(format(t.home.toastFolderCreated, { name: folder?.name ?? trimmed }));
    } catch {
      toast.error(t.home.toastFolderCreateFailed);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: commitCreate reads latest state via stateRef
  useEffect(() => {
    if (!creating) return;
    const onDown = (e: MouseEvent) => {
      if (stateRef.current.iconOpen) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-folder-create]')) return;
      if (target.closest('[data-slot="popover-content"]')) return;
      commitCreate();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [creating]);

  if (collapsed) {
    return (
      <>
        <aside className="relative flex h-full w-[4.25rem] shrink-0 flex-col items-center border-r border-hairline bg-sidebar py-4 text-sidebar-foreground transition-[width] duration-200 motion-reduce:transition-none">
          <BrandLogo mark className="mb-3" />
          <IconTooltip label={t.home.expandSidebar}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={toggleCollapsed}
                  className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'mb-3')}
                  aria-label={t.home.expandSidebar}
                >
                  <PanelLeftOpen className="size-4" />
                </button>
              }
            />
          </IconTooltip>
          <CompactSidebar
            folders={folders}
            countFor={countFor}
            allCount={allCount}
            selectedId={selectedId}
            onSelect={onSelect}
            themesCount={themesCount}
            assetsCount={assetsCount}
          />
          <div className="mt-auto flex flex-col items-center gap-1 border-t border-hairline pt-3">
            {canManageFolders && (
              <IconTooltip label={t.home.manageFolders}>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={() => setManagerOpen(true)}
                      className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                      aria-label={t.home.manageFolders}
                    >
                      <Settings2 className="size-4" />
                    </button>
                  }
                />
              </IconTooltip>
            )}
            <LanguageToggle />
            <ThemeToggle />
            <LogoutButton />
          </div>
        </aside>
        <FolderManagerDialog
          open={managerOpen}
          onOpenChange={setManagerOpen}
          folders={folders}
          assignments={assignments}
          onCreate={(name, icon, parentId) => onCreate(name, icon, parentId)}
          onUpdate={onUpdate}
          onDelete={async (id) => onDelete(id)}
          onReorder={async (parentId, ids) => onReorder(parentId, ids)}
        />
      </>
    );
  }

  return (
    <>
      <aside className="relative flex h-full w-[16.5rem] shrink-0 flex-col border-r border-hairline bg-sidebar text-sidebar-foreground transition-[width] duration-200 motion-reduce:transition-none">
        <div className="flex items-center justify-between px-4 pt-5 pb-4">
          <BrandLogo />
          <div className="-mr-1.5 flex items-center">
            {!config.build.viewerOnly && <CommandMenuTrigger onClick={onOpenCommandMenu} />}
            <LanguageToggle />
            <ThemeToggle />
            {collapsible && (
              <IconTooltip label={t.home.collapseSidebar}>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      onClick={toggleCollapsed}
                      className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
                      aria-label={t.home.collapseSidebar}
                    >
                      <PanelLeftClose className="size-4" />
                    </button>
                  }
                />
              </IconTooltip>
            )}
          </div>
        </div>

        <div className="px-2">
          <FolderItem
            row={{ kind: 'all' }}
            count={allCount}
            selected={selectedId === ALL_SLIDES_ID}
            onSelect={() => onSelect(ALL_SLIDES_ID)}
            onDropSlide={() => {}}
          />
          {capabilities.themes && (
            <FolderItem
              row={{ kind: 'themes' }}
              count={themesCount}
              selected={selectedId === THEMES_ID}
              onSelect={() => onSelect(THEMES_ID)}
              onDropSlide={() => {}}
            />
          )}
          {capabilities.assets && (
            <FolderItem
              row={{ kind: 'assets' }}
              count={assetsCount}
              selected={selectedId === ASSETS_ID}
              onSelect={() => onSelect(ASSETS_ID)}
              onDropSlide={() => {}}
            />
          )}
        </div>

        {folders.length > 0 && (
          <div className="mt-5 flex items-center gap-2 px-4 pb-1.5">
            <span className="eyebrow">{t.home.folders}</span>
            <span className="h-px flex-1 bg-hairline" aria-hidden />
            {canManageFolders && (
              <button
                type="button"
                onClick={() => setManagerOpen(true)}
                className="grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={t.home.manageFolders}
                title={t.home.manageFolders}
              >
                <Settings2 className="size-3.5" />
              </button>
            )}
          </div>
        )}

        {!config.build.viewerOnly ? (
          <div className="flex-1 overflow-y-auto px-2 pb-2">
            <FolderItem
              row={{ kind: 'draft' }}
              count={countFor(null)}
              selected={selectedId === DRAFT_ID}
              onSelect={() => onSelect(DRAFT_ID)}
              onDropSlide={onDropToDraft}
            />
            {folders.map((folder) => {
              const isDropTarget = dropTarget?.id === folder.id;
              const before = isDropTarget && dropTarget.before;
              const after = isDropTarget && !dropTarget.before;
              return (
                // biome-ignore lint/a11y/noStaticElementInteractions: drag-and-drop handle wraps the row
                <div
                  key={folder.id}
                  className={cn(
                    'relative',
                    before &&
                      'before:absolute before:inset-x-2 before:-top-px before:h-[2px] before:rounded-full before:bg-brand',
                    after &&
                      'after:absolute after:inset-x-2 after:-bottom-px after:h-[2px] after:rounded-full after:bg-brand',
                    dragId === folder.id && 'opacity-50',
                  )}
                  draggable={import.meta.env.DEV}
                  onDragStart={(e) => {
                    if (!import.meta.env.DEV) return;
                    e.dataTransfer.setData(FOLDER_DND_MIME, folder.id);
                    e.dataTransfer.effectAllowed = 'move';
                    setDragId(folder.id);
                  }}
                  onDragEnd={() => {
                    setDragId(null);
                    setDropTarget(null);
                  }}
                  onDragOver={(e) => {
                    if (!e.dataTransfer.types.includes(FOLDER_DND_MIME)) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    const rect = e.currentTarget.getBoundingClientRect();
                    const isBefore = e.clientY < rect.top + rect.height / 2;
                    if (
                      !dropTarget ||
                      dropTarget.id !== folder.id ||
                      dropTarget.before !== isBefore
                    ) {
                      setDropTarget({ id: folder.id, before: isBefore });
                    }
                  }}
                  onDragLeave={(e) => {
                    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
                    if (dropTarget?.id === folder.id) setDropTarget(null);
                  }}
                  onDrop={(e) => {
                    const fromId = e.dataTransfer.getData(FOLDER_DND_MIME);
                    if (!fromId) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    const isBefore = e.clientY < rect.top + rect.height / 2;
                    finishReorder(folder.id, isBefore);
                  }}
                >
                  <FolderItem
                    row={{
                      kind: 'folder',
                      folder,
                      onRename: (name) => onUpdate(folder.id, { name }),
                      onChangeIcon: (icon) => onUpdate(folder.id, { icon }),
                      onDelete: () => onDelete(folder.id),
                    }}
                    count={countFor(folder.id)}
                    selected={selectedId === folder.id}
                    onSelect={() => onSelect(folder.id)}
                    onDropSlide={(slideId) => onDropToFolder(folder.id, slideId)}
                  />
                </div>
              );
            })}

            {import.meta.env.DEV &&
              (creating ? (
                <div
                  data-folder-create
                  className="mt-1 flex items-center gap-2.5 rounded-[5px] border border-dashed border-foreground/30 bg-card px-2 py-[5px]"
                >
                  <Popover open={iconOpen} onOpenChange={setIconOpen}>
                    <PopoverTrigger
                      render={
                        <button
                          type="button"
                          className="flex size-5 shrink-0 items-center justify-center rounded transition-transform hover:scale-110"
                          aria-label={t.home.pickIcon}
                        >
                          <FolderIconChip icon={newIcon} />
                        </button>
                      }
                    />
                    <PopoverContent side="right" align="start" className="w-auto p-2">
                      <IconPicker value={newIcon} onChange={setNewIcon} />
                    </PopoverContent>
                  </Popover>
                  <input
                    ref={inputRef}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing) return;
                      if (e.key === 'Enter') commitCreate();
                      if (e.key === 'Escape') exitCreate();
                    }}
                    placeholder={t.home.folderName}
                    maxLength={40}
                    className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground/60"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startCreating}
                  className="mt-1 flex w-full items-center gap-2 rounded-[5px] px-2 py-1.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                >
                  <Plus className="size-3.5" />
                  <span>{t.home.newFolder}</span>
                </button>
              ))}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-2 pb-2">
            <ViewerFolderTree
              folders={folders}
              selectedId={selectedId}
              countFor={countFor}
              onSelect={onSelect}
              onDropToFolder={onDropToFolder}
            />
          </div>
        )}

        {!config.build.viewerOnly && (
          <div className="border-t border-hairline">
            <SidebarFooter />
          </div>
        )}
        {config.build.viewerOnly && config.auth?.logoutUrl && (
          <div className="border-t border-hairline p-2">
            <LogoutButton showLabel />
          </div>
        )}
      </aside>
      <FolderManagerDialog
        open={managerOpen}
        onOpenChange={setManagerOpen}
        folders={folders}
        assignments={assignments}
        onCreate={(name, icon, parentId) => onCreate(name, icon, parentId)}
        onUpdate={onUpdate}
        onDelete={async (id) => onDelete(id)}
        onReorder={async (parentId, ids) => onReorder(parentId, ids)}
      />
    </>
  );
}

function CompactSidebar({
  folders,
  countFor,
  allCount,
  selectedId,
  onSelect,
  themesCount,
  assetsCount,
}: {
  folders: Folder[];
  countFor: (folderId: string | null) => number;
  allCount: number;
  selectedId: string;
  onSelect: (id: string) => void;
  themesCount: number;
  assetsCount: number;
}) {
  const t = useLocale();
  const roots = foldersAt(folders, null);
  const item = (id: string, label: string, icon: FolderIcon, count: number) => (
    <IconTooltip key={id} label={`${label} · ${count.toString().padStart(2, '0')}`}>
      <TooltipTrigger
        render={
          <button
            type="button"
            onClick={() => onSelect(id)}
            aria-label={label}
            className={cn(
              'relative grid size-9 place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
              selectedId === id &&
                'bg-muted text-foreground after:absolute after:-left-2 after:h-4 after:w-0.5 after:rounded-full after:bg-brand',
            )}
          >
            <FolderIconChip icon={icon} />
          </button>
        }
      />
    </IconTooltip>
  );
  return (
    <nav className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto px-2">
      {item(ALL_SLIDES_ID, t.home.slides, { type: 'emoji', value: '🎞️' }, allCount)}
      {capabilities.themes &&
        item(THEMES_ID, t.home.themes, { type: 'emoji', value: '🎨' }, themesCount)}
      {capabilities.assets &&
        item(ASSETS_ID, t.home.assets, { type: 'emoji', value: '🗂️' }, assetsCount)}
      <span className="my-2 h-px w-7 bg-hairline" aria-hidden />
      {roots.map((folder) => {
        const children = foldersAt(folders, folder.id);
        if (children.length === 0)
          return item(folder.id, folder.name, folder.icon, countFor(folder.id));
        return (
          <DropdownMenu key={folder.id}>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label={folder.name}
                  title={folder.name}
                  className={cn(
                    'relative grid size-9 place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                    (selectedId === folder.id ||
                      descendantFolderIds(folders, folder.id).includes(selectedId)) &&
                      'bg-muted text-foreground after:absolute after:-left-2 after:h-4 after:w-0.5 after:rounded-full after:bg-brand',
                  )}
                >
                  <FolderIconChip icon={folder.icon} />
                </button>
              }
            />
            <DropdownMenuContent side="right" align="start" className="min-w-[210px]">
              <DropdownMenuItem onClick={() => onSelect(folder.id)}>
                <LibraryBig className="size-3.5" />
                <span className="flex-1 truncate">{folder.name}</span>
                <span className="folio">{countFor(folder.id).toString().padStart(2, '0')}</span>
              </DropdownMenuItem>
              {flattenCompactChildren(folders, folder.id).map(({ folder: child, depth }) => (
                <DropdownMenuItem
                  key={child.id}
                  onClick={() => onSelect(child.id)}
                  style={{ paddingLeft: `${8 + depth * 14}px` }}
                >
                  <FolderIconChip icon={child.icon} />
                  <span className="flex-1 truncate">{child.name}</span>
                  <span className="folio">{countFor(child.id).toString().padStart(2, '0')}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      })}
    </nav>
  );
}

function flattenCompactChildren(
  folders: Folder[],
  parentId: string,
): Array<{ folder: Folder; depth: number }> {
  const rows: Array<{ folder: Folder; depth: number }> = [];
  const visit = (id: string, depth: number) => {
    for (const folder of foldersAt(folders, id)) {
      rows.push({ folder, depth });
      visit(folder.id, depth + 1);
    }
  };
  visit(parentId, 0);
  return rows;
}

function ViewerFolderTree({
  folders,
  selectedId,
  countFor,
  onSelect,
  onDropToFolder,
}: {
  folders: Folder[];
  selectedId: string;
  countFor: (folderId: string | null) => number;
  onSelect: (id: string) => void;
  onDropToFolder: (folderId: string, slideId: string) => void;
}) {
  const selectedAncestors = useMemo(
    () => new Set(folderPath(folders, selectedId).map((folder) => folder.id)),
    [folders, selectedId],
  );
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(foldersAt(folders, null).map((folder) => folder.id)),
  );

  useEffect(() => {
    setExpanded((current) => new Set([...current, ...selectedAncestors]));
  }, [selectedAncestors]);

  const renderLevel = (parentId: string | null, depth: number): ReactNode =>
    foldersAt(folders, parentId)
      .filter((folder) => canManageFolders || countFor(folder.id) > 0)
      .map((folder) => {
        const children = foldersAt(folders, folder.id).filter(
          (child) => canManageFolders || countFor(child.id) > 0,
        );
        const hasChildren = children.length > 0;
        const isExpanded = expanded.has(folder.id);
        const selected = selectedId === folder.id;
        return (
          <div key={folder.id}>
            <div
              role="treeitem"
              tabIndex={-1}
              className={cn(
                'group relative flex items-center gap-1 rounded-[5px] py-[5px] pr-2 text-[12.5px] transition-colors',
                selected
                  ? 'bg-muted text-foreground before:absolute before:inset-y-1.5 before:-left-0.5 before:w-[2px] before:rounded-full before:bg-brand'
                  : 'text-foreground/70 hover:bg-muted/60 hover:text-foreground',
              )}
              style={{ paddingLeft: `${8 + depth * 14}px` }}
              onDragOver={(event) => {
                if (
                  !canManageFolders ||
                  !event.dataTransfer.types.includes('application/x-slide-id')
                )
                  return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
              }}
              onDrop={(event) => {
                if (!canManageFolders) return;
                const slideId = event.dataTransfer.getData('application/x-slide-id');
                if (!slideId) return;
                event.preventDefault();
                onDropToFolder(folder.id, slideId);
              }}
            >
              <button
                type="button"
                aria-label={
                  hasChildren ? `${isExpanded ? 'Collapse' : 'Expand'} ${folder.name}` : undefined
                }
                className={cn(
                  'flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground',
                  !hasChildren && 'invisible',
                )}
                onClick={() => {
                  if (!hasChildren) return;
                  setExpanded((current) => {
                    const next = new Set(current);
                    if (next.has(folder.id)) next.delete(folder.id);
                    else next.add(folder.id);
                    return next;
                  });
                }}
              >
                <ChevronRight
                  className={cn(
                    'size-3 transition-transform motion-reduce:transition-none',
                    isExpanded && 'rotate-90',
                  )}
                />
              </button>
              <button
                type="button"
                onClick={() => onSelect(folder.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <FolderIconChip icon={folder.icon} />
                <span className="truncate">{folder.name}</span>
              </button>
              <span className="folio ml-auto shrink-0">
                {countFor(folder.id).toString().padStart(2, '0')}
              </span>
            </div>
            {hasChildren && isExpanded && renderLevel(folder.id, depth + 1)}
          </div>
        );
      });

  return <div role="tree">{renderLevel(null, 0)}</div>;
}
