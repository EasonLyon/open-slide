import { afterEach, describe, expect, it, vi } from 'vitest';
import { canonicalUrl, copyQrImage } from './sharing';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('canonicalUrl', () => {
  it('normalizes the origin and keeps the current page', () => {
    expect(
      canonicalUrl(
        'https://digital-bee-slide.pages.dev/s/digitalbee-ai-ugc?p=7',
        'https://slide.digitalbee.ai',
      ),
    ).toBe('https://slide.digitalbee.ai/s/digitalbee-ai-ugc?p=7');
  });

  it('adds presentation mode for QR links', () => {
    expect(
      canonicalUrl(
        'https://localhost:5173/s/digitalbee-ai-ugc?p=3&view=slides',
        'https://slide.digitalbee.ai',
        true,
      ),
    ).toBe('https://slide.digitalbee.ai/s/digitalbee-ai-ugc?p=3&present=1');
  });
});

describe('copyQrImage', () => {
  it('falls back to copying the URL when image clipboard access is unavailable', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    vi.stubGlobal('ClipboardItem', undefined);

    await expect(copyQrImage('data:image/png;base64,abc', 'https://example.com')).resolves.toBe(
      'url',
    );
    expect(writeText).toHaveBeenCalledWith('https://example.com');
  });
});
