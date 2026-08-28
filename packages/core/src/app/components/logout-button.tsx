import config from 'virtual:open-slide/config';
import { LogOut } from 'lucide-react';
import { IconTooltip } from '@/components/icon-tooltip';
import { buttonVariants } from '@/components/ui/button';
import { TooltipTrigger } from '@/components/ui/tooltip';
import { useLocale } from '@/lib/use-locale';
import { cn } from '@/lib/utils';

export function LogoutButton({ showLabel = false }: { showLabel?: boolean }) {
  const t = useLocale();
  if (!config.auth?.logoutUrl) return null;

  if (showLabel) {
    return (
      <a
        href={config.auth.logoutUrl}
        className="flex w-full items-center gap-2 rounded-[6px] px-2.5 py-2 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <LogOut className="size-3.5" />
        <span>{t.common.logout}</span>
      </a>
    );
  }

  return (
    <IconTooltip label={t.common.logout}>
      <TooltipTrigger
        render={
          <a
            href={config.auth.logoutUrl}
            aria-label={t.common.logout}
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
              'text-muted-foreground hover:text-foreground',
            )}
          >
            <LogOut className="size-3.5" />
          </a>
        }
      />
    </IconTooltip>
  );
}
