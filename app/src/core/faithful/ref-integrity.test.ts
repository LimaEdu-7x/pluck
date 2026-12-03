import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { captureFaithfulSite, extractStaticAssetCandidates, isPlausibleResourceToken } from './faithful-engine';

// Fixture do defeito do impeccable: referencias locais sem arquivo gravado, colisao arquivo x pasta,
// trecho de JS virando URL e destinos duplicados (aliases legitimos)
const PAGE = 'https://site.exemplo.com/';
const TEXT = (f: Uint8Array | undefined) => (f ? new TextDecoder().decode(f) : '');

// Referencias relativas de HTML/CSS que apontam para algo que nao existe no ZIP
function refsSemArquivo(files: Record<string, Uint8Array>): string[] {
  const out: string[] = [];
  for (const [name, bytes] of Object.entries(files)) {
    if (!/\.(html?|css)$/i.test(name)) continue;
    const txt = TEXT(bytes);
    const refs: string[] = [];
    if (/\.html?$/i.test(name)) {
      // Só atributos reais do DOM (ignora texto de scripts inline, como o shim)
      const doc = new DOMParser().parseFromString(txt, 'text/html');
      doc.querySelectorAll('link[href], script[src], img[src], source[src]').forEach((el) => {
        const v = el.getAttribute('href') ?? el.getAttribute('src') ?? '';
        if (v) refs.push(v);
      });
    } else {
      for (const m of txt.matchAll(/url\(\s*['"]?([^'")#?]+)['"]?\s*\)/gi)) refs.push(m[1]);
    }
    for (const raw of refs) {
      const ref = raw.trim();
      if (!ref || /^(https?:|data:|blob:|mailto:|javascript:|#)/i.test(ref)) continue;
      const base = name.includes('/') ? name.slice(0, name.lastIndexOf('/')) : '';
      const joined = ref.startsWith('/') ? ref.slice(1) : (base ? `${base}/${ref}` : ref);
      const norm = joined.split('/').reduce<string[]>((acc, p) => {
        if (p === '..') acc.pop();
        else if (p && p !== '.') acc.push(p);
        return acc;
      }, []).join('/');
      if (!files[norm]) out.push(`${name} -> ${ref}`);
    }
  }
  return out;
}

describe('integridade de referencias, colisao de nomes, lixo e duplicados', () => {
  const originalFetch = globalThis.fetch;
  beforeEach(() => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 }) as any;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('1) referencia sem arquivo gravado vira URL absoluta (nunca caminho relativo quebrado)', async () => {
    const html = `<!DOCTYPE html><html><head>
      <link rel="stylesheet" href="/astro/Base.C85DQK9e.css">
      <script src="/relay/static/array.js"></script>
      <style>.hero{background:url(/img/fundo.webp)}</style>
      </head><body><img src="/img/a.webp"></body></html>`;
    const r: any = await captureFaithfulSite({
      url: PAGE, html, mode: 'page', title: 'P',
      customResources: [{ url: PAGE, mimeType: 'text/html', statusCode: 200, data: html }]
    } as any);
    const idx = TEXT(r.files['index.html']);
    expect(idx).toContain('https://site.exemplo.com/astro/Base.C85DQK9e.css');
    expect(idx).toContain('https://site.exemplo.com/relay/static/array.js');
    expect(idx).toContain('https://site.exemplo.com/img/a.webp');
    expect(refsSemArquivo(r.files)).toEqual([]);
  });

  it('1b) referencia que tem arquivo gravado continua relativa ao ZIP', async () => {
    const html = `<!DOCTYPE html><html><head><link rel="stylesheet" href="/astro/index.css"></head><body></body></html>`;
    const r: any = await captureFaithfulSite({
      url: PAGE, html, mode: 'page', title: 'P',
      customResources: [
        { url: PAGE, mimeType: 'text/html', statusCode: 200, data: html },
        { url: 'https://site.exemplo.com/astro/index.css', mimeType: 'text/css', statusCode: 200, data: 'body{margin:0}' }
      ]
    } as any);
    expect(TEXT(r.files['index.html'])).toContain('href="astro/index.css"');
    expect(refsSemArquivo(r.files)).toEqual([]);
  });

  it('2) arquivo e pasta com o mesmo nome: o ZIP nao tem caminho que seja arquivo e pasta ao mesmo tempo', async () => {
    const html = `<!DOCTYPE html><html><head><script src="/astro/x.js"></script></head><body></body></html>`;
    const r: any = await captureFaithfulSite({
      url: PAGE, html, mode: 'site', title: 'S',
      limits: { maxPages: 1, includeSubdomains: false } as any,
      customResources: [
        { url: PAGE, mimeType: 'text/html', statusCode: 200, data: html },
        { url: 'https://site.exemplo.com/astro/x.js', mimeType: 'application/javascript', statusCode: 200, data: 'var i=1;' },
        { url: 'https://site.exemplo.com/astro/x.js/vce1.html', mimeType: 'text/html', statusCode: 200, data: '<html>a</html>' }
      ]
    } as any);
    const names = Object.keys(r.files);
    const clash = names.filter((n) => names.some((o) => o.startsWith(n + '/')));
    expect(clash).toEqual([]);
    // o JS foi renomeado de forma fixa e a pagina aponta para o nome novo
    expect(r.files['astro/x.js__arquivo']).toBeDefined();
    expect(TEXT(r.files['index.html'])).toContain('astro/x.js__arquivo');
    expect(refsSemArquivo(r.files)).toEqual([]);
  });

  it('3) trecho de JS (i.href,location.href) nao vira candidato nem URL', () => {
    const html = `<html><body><div style="background:url(i.href,location.href)"></div></body></html>`;
    const cands = extractStaticAssetCandidates(html, PAGE);
    expect(cands.some((c) => c.includes('location.href'))).toBe(false);
    expect(isPlausibleResourceToken('i.href,location.href')).toBe(false);
    expect(isPlausibleResourceToken('astro/Base.css')).toBe(true);
    expect(isPlausibleResourceToken('https://cdn.exemplo.com/a,b.css')).toBe(true);
  });

  it('3b) urlmap so guarda URL http(s) de recurso gravado', async () => {
    const html = `<!DOCTYPE html><html><head></head><body></body></html>`;
    const r: any = await captureFaithfulSite({
      url: PAGE, html, mode: 'page', title: 'P',
      customResources: [
        { url: PAGE, mimeType: 'text/html', statusCode: 200, data: html },
        { url: 'https://site.exemplo.com/a.css', mimeType: 'text/css', statusCode: 200, data: 'a{}' }
      ]
    } as any);
    const map = JSON.parse(TEXT(r.files['urlmap.json']));
    for (const k of Object.keys(map)) expect(k).toMatch(/^https?:\/\//);
    for (const v of Object.values(map) as string[]) expect(r.files[v]).toBeDefined();
  });
});
