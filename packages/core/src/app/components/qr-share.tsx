import config from 'virtual:open-slide/config';
import { QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { copyQrImage } from '@/lib/sharing';
import { useLocale } from '@/lib/use-locale';

function QrContent({ url, dataUrl }: { url: string; dataUrl: string }) {
  const t = useLocale();

  const copy = async () => {
    const result = await copyQrImage(dataUrl, url);
    toast.success(result === 'image' ? t.slide.toastQrCopySuccess : t.slide.toastQrCopyFallback);
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={copy}
        className="group block w-full rounded-[10px] bg-white p-3 outline-none ring-brand/35 transition-transform active:scale-[0.985] focus-visible:ring-2"
        title={t.slide.shareQrHint}
      >
        <img src={dataUrl} alt={t.slide.shareQr} className="aspect-square w-full" />
      </button>
      <p className="text-[12px] leading-[1.45] text-muted-foreground">{t.slide.shareQrHint}</p>
    </div>
  );
}

export function QrShareButton({ url }: { url: string }) {
  const t = useLocale();
  const [dataUrl, setDataUrl] = useState('');
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || focused || pinned;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, { width: 1024, margin: 3, errorCorrectionLevel: 'M' }).then((next) => {
      if (active) setDataUrl(next);
    });
    return () => {
      active = false;
    };
  }, [url]);

  return (
    <fieldset
      className="relative hidden md:block"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <button
        type="button"
        aria-label={t.slide.shareQr}
        title={t.slide.shareQr}
        aria-expanded={open}
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        onClick={() => setPinned((value) => !value)}
      >
        <QrCode className="size-4" />
      </button>
      {open && dataUrl && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[320px] origin-top-right rounded-[12px] border border-border bg-popover p-4 text-popover-foreground shadow-overlay transition-[transform,opacity]">
          <QrContent url={url} dataUrl={dataUrl} />
        </div>
      )}
    </fieldset>
  );
}

export function QrShareDialog({
  open,
  onOpenChange,
  url,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
}) {
  const t = useLocale();
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(url, { width: 1024, margin: 3, errorCorrectionLevel: 'M' }).then(setDataUrl);
  }, [open, url]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[360px]">
        <DialogHeader>
          <DialogTitle>{t.slide.shareQr}</DialogTitle>
          <DialogDescription className="sr-only">{t.slide.shareQrHint}</DialogDescription>
        </DialogHeader>
        {dataUrl && <QrContent url={url} dataUrl={dataUrl} />}
      </DialogContent>
    </Dialog>
  );
}

export const qrSharingEnabled = config.sharing?.qrEnabled ?? false;
