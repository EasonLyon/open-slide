import { Menu, Settings2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/brand-logo';
import { LanguageToggle } from '@/components/language-toggle';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAssets } from '@/lib/assets';
import { canManageFolders, capabilities } from '@/lib/capabilities';
import { foldersAt, folderTreeCount } from '@/lib/folder-tree';
import { useFolders } from '@/lib/folders';
import { format, useLocale } from '@/lib/use-locale';
import { cn } from '@/lib/utils';
import { CommandMenuTrigger } from '../components/command/command-menu';
import { HomeCommandMenu } from '../components/command/home-command-menu';
import { FolderIconChip } from '../components/sidebar/folder-item';
import { FolderManagerDialog } from '../components/sidebar/folder-manager-dialog';
import { ALL_SLIDES_ID, ASSETS_ID, Sidebar, THEMES_ID } from '../components/sidebar/sidebar';
import type { FoldersManifest } from '../lib/sdk';
import { slideIds } from '../lib/slides';
import { themes as themeRegistry } from '../lib/themes';

export type HomeOutletContext = {
  manifest: FoldersManifest;
  loading: boolean;
  draftSlides: string[];
  slidesByFolder: Record<string, string[]>;
  /** Selected view id: ALL_SLIDES_ID, DRAFT_ID, a folder id, THEMES_ID, or ASSETS_ID. */
  selectedId: string;
  selectFolder: (id: string) => void;
  reportTitle: (slideId: string, title: string) => void;
  titleMap: Record<string, string>;
  assign: (slideId: string, folderId: string | null) => Promise<void>;
  renameSlide: (slideId: string, name: string) => Promise<void>;
  duplicateSlide: (slideId: string, newId?: string) => Promise<string>;
  deleteSlide: (slideId: string) => Promise<void>;
};

function pathToSelectedId(pathname: string, search: URLSearchParams): string {
  if (pathname === '/themes' || pathname.startsWith('/themes/')) return THEMES_ID;
  if (pathname === '/assets') return ASSETS_ID;
  return search.get('f') ?? ALL_SLIDES_ID;
}

export function HomeShell() {
  const {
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
  } = useFolders();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const t = useLocale();

  useEffect(() => {
    const notify = () => toast.info(t.home.folderConflict);
    window.addEventListener('open-slide:folder-conflict', notify);
    return () => window.removeEventListener('open-slide:folder-conflict', notify);
  }, [t.home.folderConflict]);

  const selectedId = pathToSelectedId(location.pathname, searchParams);

  const [commandOpen, setCommandOpen] = useState(false);
  const [mobileManagerOpen, setMobileManagerOpen] = useState(false);
  const openCommandMenu = useCallback(() => setCommandOpen(true), []);

  const [titleMap, setTitleMap] = useState<Record<string, string>>({});
  const reportTitle = useCallback((slideId: string, slideTitle: string) => {
    setTitleMap((prev) =>
      prev[slideId] === slideTitle ? prev : { ...prev, [slideId]: slideTitle },
    );
  }, []);

  const selectFolder = useCallback(
    (id: string) => {
      if (id === THEMES_ID) navigate('/themes', { replace: true });
      else if (id === ASSETS_ID) navigate('/assets', { replace: true });
      else if (id === ALL_SLIDES_ID) navigate('/', { replace: true });
      else navigate(`/?f=${encodeURIComponent(id)}`, { replace: true });
    },
    [navigate],
  );

  const { assets: libraryAssets } = useAssets(capabilities.sourceEditing ? '@global' : '@library');
  const isAssetsRoute = location.pathname === '/assets';

  const { draftSlides, slidesByFolder } = useMemo(() => {
    const byFolder: Record<string, string[]> = {};
    const draft: string[] = [];
    const known = new Set(manifest.folders.map((f) => f.id));
    for (const id of slideIds) {
      const folderId = manifest.assignments[id];
      if (folderId && known.has(folderId)) {
        byFolder[folderId] ??= [];
        byFolder[folderId].push(id);
      } else {
        draft.push(id);
      }
    }
    return { draftSlides: draft, slidesByFolder: byFolder };
  }, [manifest]);

  const countFor = useCallback(
    (folderId: string | null) =>
      folderId === null
        ? draftSlides.length
        : folderTreeCount(manifest.folders, slidesByFolder, folderId),
    [draftSlides.length, manifest.folders, slidesByFolder],
  );

  const mobileFolders = useMemo(() => {
    const rows: Array<{ folder: (typeof manifest.folders)[number]; depth: number }> = [];
    const visit = (parentId: string | null, depth: number) => {
      for (const folder of foldersAt(manifest.folders, parentId)) {
        if (countFor(folder.id) === 0) continue;
        rows.push({ folder, depth });
        visit(folder.id, depth + 1);
      }
    };
    visit(null, 0);
    return rows;
  }, [manifest.folders, countFor]);

  const moveSlideWithToast = useCallback(
    async (slideId: string, folderId: string | null) => {
      if (manifest.assignments[slideId] === (folderId ?? undefined)) return;
      const slideName = titleMap[slideId] ?? slideId;
      const folderName =
        folderId === null
          ? t.home.draft
          : (manifest.folders.find((f) => f.id === folderId)?.name ?? folderId);
      try {
        await assign(slideId, folderId);
        toast.success(format(t.home.toastSlideMoved, { slide: slideName, folder: folderName }));
      } catch {
        toast.error(t.home.toastSlideMoveFailed);
      }
    },
    [assign, manifest, titleMap, t],
  );

  const ctx: HomeOutletContext = {
    manifest,
    loading,
    draftSlides,
    slidesByFolder,
    selectedId,
    selectFolder,
    reportTitle,
    titleMap,
    assign,
    renameSlide,
    duplicateSlide,
    deleteSlide,
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <div className="hidden md:block">
        <Sidebar
          folders={manifest.folders}
          countFor={countFor}
          allCount={slideIds.length}
          themesCount={themeRegistry.length}
          assetsCount={libraryAssets.length}
          assignments={manifest.assignments}
          selectedId={selectedId}
          onSelect={selectFolder}
          onCreate={(name, icon, parentId) => create(name, icon, parentId)}
          onUpdate={(id, patch) => update(id, patch)}
          onDelete={async (id) => {
            const name = manifest.folders.find((f) => f.id === id)?.name ?? id;
            if (selectedId === id) selectFolder(ALL_SLIDES_ID);
            try {
              await remove(id);
              toast.success(format(t.home.toastFolderDeleted, { name }));
            } catch {
              toast.error(t.home.toastFolderDeleteFailed);
            }
          }}
          onOpenCommandMenu={openCommandMenu}
          onDropToFolder={(folderId, slideId) => moveSlideWithToast(slideId, folderId)}
          onDropToDraft={(slideId) => moveSlideWithToast(slideId, null)}
          onReorder={async (parentId, ids) => {
            try {
              await reorder(parentId, ids);
            } catch {
              toast.error(t.home.toastFolderReorderFailed);
            }
          }}
        />
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col overflow-y-auto bg-canvas">
        <div className="flex items-center justify-between border-b border-hairline bg-sidebar px-4 py-3 md:hidden">
          <BrandLogo />
          <div className="-mr-1.5 flex items-center gap-0.5">
            {capabilities.sourceEditing && <CommandMenuTrigger onClick={openCommandMenu} />}
            <LanguageToggle />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label={t.home.menu}
                    className="flex size-8 items-center justify-center rounded-[6px] text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
                  >
                    <Menu className="size-4" />
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="min-w-[200px]">
                <DropdownMenuItem
                  onClick={() => selectFolder(ALL_SLIDES_ID)}
                  className={cn(
                    selectedId !== THEMES_ID &&
                      selectedId !== ASSETS_ID &&
                      'bg-muted text-foreground',
                  )}
                >
                  <FolderIconChip icon={{ type: 'emoji', value: '🎞️' }} />
                  <span className="flex-1 truncate">{t.home.slides}</span>
                  <span className="folio">{slideIds.length.toString().padStart(2, '0')}</span>
                </DropdownMenuItem>
                {mobileFolders.map(({ folder, depth }) => (
                  <DropdownMenuItem
                    key={folder.id}
                    onClick={() => selectFolder(folder.id)}
                    className={cn(selectedId === folder.id && 'bg-muted text-foreground')}
                    style={{ paddingLeft: `${8 + depth * 16}px` }}
                  >
                    <FolderIconChip icon={folder.icon} />
                    <span className="flex-1 truncate">{folder.name}</span>
                    <span className="folio">{countFor(folder.id).toString().padStart(2, '0')}</span>
                  </DropdownMenuItem>
                ))}
                {capabilities.themes && (
                  <DropdownMenuItem
                    onClick={() => selectFolder(THEMES_ID)}
                    className={cn(selectedId === THEMES_ID && 'bg-muted text-foreground')}
                  >
                    <FolderIconChip icon={{ type: 'emoji', value: '🎨' }} />
                    <span className="flex-1 truncate">{t.home.themes}</span>
                    <span className="folio">
                      {themeRegistry.length.toString().padStart(2, '0')}
                    </span>
                  </DropdownMenuItem>
                )}
                {capabilities.assets && (
                  <DropdownMenuItem
                    onClick={() => selectFolder(ASSETS_ID)}
                    className={cn(selectedId === ASSETS_ID && 'bg-muted text-foreground')}
                  >
                    <FolderIconChip icon={{ type: 'emoji', value: '🗂️' }} />
                    <span className="flex-1 truncate">{t.home.assets}</span>
                    <span className="folio">
                      {libraryAssets.length.toString().padStart(2, '0')}
                    </span>
                  </DropdownMenuItem>
                )}
                {canManageFolders && (
                  <DropdownMenuItem onClick={() => setMobileManagerOpen(true)}>
                    <Settings2 />
                    <span>{t.home.manageFolders}</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div
          className={cn(
            isAssetsRoute
              ? 'flex min-h-0 flex-1 flex-col'
              : 'mx-auto w-full max-w-[1180px] px-5 py-8 md:px-10 md:py-12',
          )}
        >
          <Outlet context={ctx} />
        </div>
      </div>

      {capabilities.sourceEditing && (
        <HomeCommandMenu
          open={commandOpen}
          onOpenChange={setCommandOpen}
          folders={manifest.folders}
          titleMap={titleMap}
          onSelectView={selectFolder}
        />
      )}
      <FolderManagerDialog
        open={mobileManagerOpen}
        onOpenChange={setMobileManagerOpen}
        folders={manifest.folders}
        assignments={manifest.assignments}
        onCreate={(name, icon, parentId) => create(name, icon, parentId)}
        onUpdate={(id, patch) => update(id, patch)}
        onDelete={remove}
        onReorder={reorder}
      />
    </div>
  );
}
