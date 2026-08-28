import config from 'virtual:open-slide/config';
import { type ReactNode, useEffect } from 'react';
import { useLocale } from '@/lib/use-locale';

export function BrandProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale.id;
    if (!config.brand) return;
    document.title = config.brand.name;
    document.documentElement.style.setProperty('--brand', config.brand.accent);
    document.documentElement.style.setProperty('--brand-foreground', config.brand.accentForeground);
    document.documentElement.style.setProperty(
      '--brand-soft',
      `color-mix(in srgb, ${config.brand.accent} 14%, transparent)`,
    );
    if (config.brand.favicon) {
      let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!icon) {
        icon = document.createElement('link');
        icon.rel = 'icon';
        document.head.append(icon);
      }
      icon.href = config.brand.favicon;
      icon.type = config.brand.favicon.startsWith('data:image/png') ? 'image/png' : '';
    }
  }, [locale.id]);

  return children;
}
