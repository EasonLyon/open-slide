import config from 'virtual:open-slide/config';
import { cn } from '@/lib/utils';

export function BrandLogo({ className, mark = false }: { className?: string; mark?: boolean }) {
  if (!config.brand) {
    return (
      <span className={cn('font-heading text-lg font-bold tracking-tight', className)}>
        open-slide
      </span>
    );
  }

  const source = mark && config.brand.mark ? config.brand.mark : config.brand.logo;
  return (
    <span className={cn('inline-flex min-w-0 items-center', className)}>
      <img
        src={source}
        alt={config.brand.name}
        className={cn(
          mark && config.brand.mark
            ? 'size-7 object-contain'
            : 'h-7 w-auto max-w-[160px] object-contain',
          config.brand.logoDark ? 'dark:hidden' : 'dark:brightness-0 dark:invert',
        )}
      />
      {config.brand.logoDark && (
        <img
          src={config.brand.logoDark}
          alt={config.brand.name}
          className="hidden h-7 w-auto max-w-[160px] object-contain dark:block"
        />
      )}
    </span>
  );
}
