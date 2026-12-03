import { describe, it, expect, vi, afterEach } from 'vitest';
import { captureFaithfulSite } from './faithful-engine';
import { mapUrlToZipPath } from './rewriter';

// Fixture local, sem internet e sem o site real: CSS _astro + chunk JS lazy importado por import() relativo.
// O CDP só viu o HTML e o entry JS; o chunk nunca foi requisitado durante a captura.
const PAGE = 'https://site.exemplo.com/';
const TEXT = (f: Uint8Array | undefined) => (f ? new TextDecoder().decode(f) : '');

const HTML = `<!DOCTYPE html><html><head>
  <link rel="stylesheet" href="/_astro/Base.css">
  <script type="module" src="/_astro/index.js"></script>
  </head><body><h1>Painel</h1></body></html>`;

const SERVIDOR: Record<string, { status: number; body: string }> = {
  'https://site.exemplo.com/_astro/Base.css': { status: 200, body: 'body{margin:0}' },
  'https://site.exemplo.com/_astro/chunk-lazy.js': { status: 200, body: 'export function run(){return 1}' },
  'https://site.exemplo.com/_astro/chunk-404.js': { status: 404, body: '' }
};

function fetchFake() {
  return vi.fn().mockImplementation(async (url: string) => {
    const r = SERVIDOR[url];
    if (!r || r.status !== 200) return { ok: false, status: r?.status ?? 404, url, arrayBuffer: async () => new ArrayBuffer(0) };
    const bytes = new TextEncoder().encode(r.body);
    return { ok: true, status: 200, url, arrayBuffer: async () => bytes.buffer.slice(0), text: async () => r.body };
  }) as any;
}

function entrada(extraImport: string) {
  const js = `import("./chunk-lazy.js").then((m) => m.run());${extraImport}`;
  return {
    url: PAGE,
    html: HTML,
    customResources: [
      { url: PAGE, mimeType: 'text/html', statusCode: 200, data: HTML },
      { url: 'https://site.exemplo.com/_astro/index.js', mimeType: 'application/javascript', statusCode: 200, data: js }
    ]
  };
}

describe('chunk JS lazy referenciado por import relativo dentro de JS', () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('o chunk importado por import() entra no ZIP, e o urlmap só lista o que foi gravado', async () => {
    globalThis.fetch = fetchFake();
    const e = entrada('');
    const r: any = await captureFaithfulSite({ url: e.url, html: e.html, mode: 'page', title: 'L', customResources: e.customResources } as any);
    const zip = mapUrlToZipPath('https://site.exemplo.com/_astro/chunk-lazy.js', PAGE);
    expect(r.files[zip]).toBeDefined();
    const urlmap = JSON.parse(TEXT(r.files['urlmap.json']));
    expect(urlmap['https://site.exemplo.com/_astro/chunk-lazy.js']).toBe(zip);
    for (const v of Object.values(urlmap) as string[]) expect(r.files[v]).toBeDefined();
  });

  it('chunk que falha (404) fica no aviso com o motivo factual, não some em silêncio', async () => {
    globalThis.fetch = fetchFake();
    const e = entrada('import("./chunk-404.js");');
    const r: any = await captureFaithfulSite({ url: e.url, html: e.html, mode: 'page', title: 'L', customResources: e.customResources } as any);
    const falta = (r.warnings?.missing ?? []) as Array<{ url: string; reason: string }>;
    const item = falta.find((m) => m.url.endsWith('/_astro/chunk-404.js'));
    expect(item).toBeDefined();
    expect(item?.reason).toBe('http-404');
  });
});
