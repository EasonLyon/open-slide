export function canonicalUrl(
  currentUrl: string,
  canonicalOrigin?: string,
  presentation = false,
): string {
  const source = new URL(currentUrl);
  const current = canonicalOrigin
    ? new URL(`${source.pathname}${source.search}${source.hash}`, canonicalOrigin)
    : source;
  current.hash = '';
  if (presentation) {
    current.searchParams.delete('view');
    current.searchParams.set('present', '1');
  } else current.searchParams.delete('present');
  return current.toString();
}

export async function copyQrImage(dataUrl: string, fallbackUrl: string): Promise<'image' | 'url'> {
  try {
    if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error();
    const blob = await fetch(dataUrl).then((response) => response.blob());
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return 'image';
  } catch {
    await navigator.clipboard.writeText(fallbackUrl);
    return 'url';
  }
}
