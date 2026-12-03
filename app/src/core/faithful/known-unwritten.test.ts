import { describe, it, expect, vi, afterEach } from 'vitest';
import { captureFaithfulSite } from './faithful-engine';

// Folha conhecida (CDP viu, corpo ok) que não entra no ZIP: o teto de bytes corta antes dela.
// Antes: sumia com um contador (skippedAssets) e sem URL no aviso. Depois: a URL aparece em warnings.missing com o motivo.
const PAGE = 'https://site.exemplo.com/';
const MB = 1024 * 1024;
const TEXT = (f: Uint8Array | undefined) => (f ? new TextDecoder().decode(f) : '');

function bin(n: number, seed: number): Uint8Array {
  const u = new Uint8Array(n);
  for (let i = 0; i < n; i++) u[i] = (i * 31 + seed) & 255;
  return u;
}

describe('folha conhecida no mapa com corpo ok não pode sumir em silêncio', () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('a folha cortada pelo teto aparece em warnings.missing com o motivo e não entra no urlmap', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 }) as any;
    const html = `<!DOCTYPE html><html><head><link rel="stylesheet" href="/_astro/Base.C85DQK9e.css"></head><body><h1>x</h1></body></html>`;
    const customResources: any[] = [
      { url: PAGE, mimeType: 'text/html', statusCode: 200, data: html }
    ];
    for (let i = 0; i < 12; i++) {
      customResources.push({ url: `https://site.exemplo.com/media/v${i}.webp`, mimeType: 'image/webp', statusCode: 200, data: bin(1.5 * MB, i) });
    }
    // a folha vem por último na ordem de captura: é ela que o teto corta
    customResources.push({ url: 'https://site.exemplo.com/_astro/Base.C85DQK9e.css', mimeType: 'text/css', statusCode: 200, data: 'body{margin:0}' });

    const r: any = await captureFaithfulSite({
      url: PAGE, html, mode: 'page', title: 'K', customResources, limits: { maxBytes: 4 * MB } as any
    } as any);

    const urlmap = JSON.parse(TEXT(r.files['urlmap.json']));
    const folha = 'https://site.exemplo.com/_astro/Base.C85DQK9e.css';
    expect(urlmap[folha]).toBeUndefined();
    const aviso = (r.warnings?.missing ?? []) as Array<{ url: string; reason: string }>;
    const item = aviso.find((m) => m.url === folha);
    expect(item).toBeDefined();
    expect(item?.reason).toBe('teto-bytes');
  });
});
