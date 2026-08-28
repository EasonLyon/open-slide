import { File, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AssetView } from '../components/asset-view';
import { useAssets } from '../lib/assets';
import { capabilities } from '../lib/capabilities';
import { useLocale } from '../lib/use-locale';

export function AssetsPage() {
  if (!capabilities.sourceEditing) return <ReadonlyAssetLibrary />;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <AssetView slideId={null} />
    </div>
  );
}

function ReadonlyAssetLibrary() {
  const { assets } = useAssets('@library');
  const [query, setQuery] = useState('');
  const t = useLocale();
  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    return value ? assets.filter((asset) => asset.name.toLowerCase().includes(value)) : assets;
  }, [assets, query]);

  return (
    <section
      className="min-h-0 flex-1 px-5 py-8 md:px-10 md:py-12"
      aria-label={t.asset.sectionAria}
    >
      <header className="mb-8 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1">
          <span className="eyebrow">{t.asset.eyebrow}</span>
          <h1 className="mt-2 font-heading text-[32px] font-semibold leading-none tracking-[-0.025em] md:text-[44px]">
            {t.home.assets}
          </h1>
        </div>
        <span className="folio pb-2">{filtered.length.toString().padStart(2, '0')}</span>
        <label className="relative w-full md:ml-auto md:w-[260px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.asset.assetSearchPlaceholder}
            className="h-8 w-full rounded-[6px] border border-border bg-background pl-8 pr-8 text-[12.5px] outline-none focus-visible:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring/30"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.asset.clearAssetSearch}
              className="absolute right-1.5 top-1/2 grid size-5 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          )}
        </label>
      </header>

      {filtered.length === 0 ? (
        <div className="grid min-h-60 place-items-center rounded-[10px] border border-dashed border-border bg-card/60 text-center">
          <div>
            <p className="font-heading text-sm font-semibold">{t.asset.noMatchingAssets}</p>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              {t.asset.noMatchingAssetsHint}
            </p>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-4">
          {filtered.map((asset) => (
            <li key={asset.name}>
              <a
                href={asset.url}
                target="_blank"
                rel="noreferrer"
                className="group block overflow-hidden rounded-[8px] border border-hairline bg-card shadow-edge transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-floating motion-reduce:transform-none"
              >
                <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-muted/45">
                  {asset.mime.startsWith('image/') ? (
                    <img src={asset.url} alt="" className="h-full w-full object-contain p-4" />
                  ) : asset.mime.startsWith('video/') ? (
                    <video
                      src={asset.url}
                      muted
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : asset.mime.startsWith('font/') ? (
                    <span className="font-serif text-5xl text-foreground/75">Aa</span>
                  ) : (
                    <File className="size-8 text-muted-foreground" />
                  )}
                </div>
                <div className="border-t border-hairline px-3 py-2.5">
                  <p className="truncate text-[12.5px] font-medium" title={asset.name}>
                    {asset.name}
                  </p>
                  <p className="folio mt-1">{formatBytes(asset.size)}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
