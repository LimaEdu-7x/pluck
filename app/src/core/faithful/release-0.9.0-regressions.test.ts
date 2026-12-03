import { describe, it, expect } from 'vitest';
import { mapUrlToZipPath, rewriteHtmlDocument, rewriteCssContent } from './rewriter';
import { isSpaFallbackHtml } from './cdp-recorder';
import { performAutoscroll } from './autoscroll';

// Regressões da QA 0.9.0 (pesquisa/QA-0.9.0.md) no motor de captura fiel
const PAGE = 'https://landonorris.com/';

describe('QA 0.9.0 · dupla reescrita de <img> e <source>', () => {
  it('img já reescrito para caminho local continua local (não vira https://site/_external/...)', () => {
    const map = new Map<string, string>([
      ['https://cdn.prod.website-files.com/a/hero.jpg?v=4', '_external/cdn.prod.website-files.com/a/hero.jpg'],
    ]);
    const html = '<!DOCTYPE html><html><head></head><body><img src="https://cdn.prod.website-files.com/a/hero.jpg?v=4"></body></html>';
    const out = rewriteHtmlDocument(html, PAGE, 'index.html', map, true, false);
    expect(out).toContain('src="_external/cdn.prod.website-files.com/a/hero.jpg"');
    expect(out).not.toContain('https://landonorris.com/_external');
  });

  it('img externo sem arquivo gravado vira imagem bloqueada, não URL https que a CSP recusa', () => {
    const out = rewriteHtmlDocument(
      '<!DOCTYPE html><html><head></head><body><img src="https://externo.com/x.png"></body></html>',
      PAGE, 'index.html', new Map(), true, false
    );
    expect(out).not.toContain('https://externo.com/x.png');
  });
});

describe('QA 0.9.0 · dupla reescrita de CSS', () => {
  it('reescrever o mesmo CSS duas vezes estraga a URL (motivo da regra de passar uma vez)', () => {
    const map = new Map<string, string>([
      ['https://fonts.gstatic.com/s/geist/v1.woff2', '_external/fonts.gstatic.com/s/geist/v1.woff2'],
    ]);
    const css = 'src: url(https://fonts.gstatic.com/s/geist/v1.woff2) format("woff2");';
    const once = rewriteCssContent(css, 'https://fonts.googleapis.com/css2?family=Geist', '_external/fonts.googleapis.com/css2.css', map);
    expect(once).toContain('../fonts.gstatic.com/s/geist/v1.woff2');
    const twice = rewriteCssContent(once, 'https://fonts.googleapis.com/css2?family=Geist', '_external/fonts.googleapis.com/css2.css', map);
    expect(twice).toContain('https://fonts.googleapis.com/fonts.gstatic.com');
  });
});

describe('QA 0.9.0 · script sem extensão não vira .html', () => {
  it('beacon.min.js/<versão> é gravado como .js', () => {
    const p = mapUrlToZipPath('https://static.cloudflareinsights.com/beacon.min.js/vce701823e4ab', PAGE);
    expect(p.endsWith('.js')).toBe(true);
    expect(p).not.toMatch(/\.html$/);
  });
  it('a página HTML sem extensão continua .html', () => {
    expect(mapUrlToZipPath('https://landonorris.com/sobre', PAGE)).toMatch(/\.html$/);
  });
});

describe('QA 0.9.0 · fallback HTML de SPA não é recurso', () => {
  it('HTML pedido por fetch/script (a.href) é descartado', () => {
    expect(isSpaFallbackHtml('text/html', 'Fetch')).toBe(true);
    expect(isSpaFallbackHtml('text/html', 'Script')).toBe(true);
  });
  it('navegação de documento e não-HTML continuam', () => {
    expect(isSpaFallbackHtml('text/html', 'Document')).toBe(false);
    expect(isSpaFallbackHtml('application/javascript', 'Script')).toBe(false);
    expect(isSpaFallbackHtml('text/html', undefined)).toBe(false);
  });
});

describe('QA 0.9.0 · estado pós-rolagem (ArtCraft)', () => {
  it('após a rolagem a página volta ao topo e espera a acomodação padrão (>= 1,5 s) antes de capturar', async () => {
    const t0 = Date.now();
    const res = await performAutoscroll({ intervalMs: 1, step: 100000, maxScreens: 1 });
    expect(Date.now() - t0).toBeGreaterThanOrEqual(1400);
    expect(res.totalScrolled).toBeGreaterThanOrEqual(0);
  });
});

describe('QA 0.9.0 · aviso de saída nos links para fora do ZIP', () => {
  it('link externo em página de subpasta aponta para _saida/ relativo e o aviso volta para a página capturada', () => {
    const exits = new Map<string, string>();
    const out = rewriteHtmlDocument(
      '<!DOCTYPE html><html><head></head><body><a href="https://github.com/x/y">GH</a></body></html>',
      'https://site.exemplo.com/sobre/', 'sobre/index.html', new Map(), false, false, exits
    );
    const m = out.match(/href="(\.\.\/_saida\/[0-9a-f]{8}\.html)"/);
    expect(m).not.toBeNull();
    const exitPath = '_saida/' + m![1].split('_saida/')[1];
    const exitHtml = exits.get(exitPath);
    expect(exitHtml).toBeDefined();
    expect(exitHtml).toContain('href="../sobre/index.html"'); // "Voltar" para a página capturada, relativa ao _saida/
    expect(exitHtml).toContain('https://github.com/x/y');
    expect(exitHtml).not.toMatch(/<script/i);
  });

  it('só http e https passam pelo aviso; outros esquemas ficam como estão', () => {
    const exits = new Map<string, string>();
    const out = rewriteHtmlDocument(
      '<!DOCTYPE html><html><head></head><body><a href="ftp://arquivo.exemplo.com/x">F</a></body></html>',
      'https://site.exemplo.com/', 'index.html', new Map(), false, false, exits
    );
    expect(exits.size).toBe(0);
    expect(out).toContain('href="ftp://arquivo.exemplo.com/x"');
  });

  it('página gravada no ZIP continua apontando para o arquivo (não para o aviso)', () => {
    const map = new Map<string, string>([['https://site.exemplo.com/sobre', 'sobre/index.html']]);
    const exits = new Map<string, string>();
    const out = rewriteHtmlDocument(
      '<!DOCTYPE html><html><head></head><body><a href="/sobre">S</a></body></html>',
      'https://site.exemplo.com/', 'index.html', map, false, false, exits
    );
    expect(out).toContain('href="sobre/index.html"');
    expect(exits.size).toBe(0);
  });
});

describe('QA 0.9.0 · motor grava os avisos de saída no ZIP', () => {
  it('captureFaithfulSite põe _saida/*.html no ZIP e o link da página aponta para ele', async () => {
    const { captureFaithfulSite } = await import('./faithful-engine');
    const PAGE = 'https://site.exemplo.com/';
    const HTML = '<!DOCTYPE html><html><head></head><body><a href="https://github.com/x/y">GH</a></body></html>';
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () => ({ ok: false, status: 404 })) as any;
    try {
      const r: any = await captureFaithfulSite({
        url: PAGE, html: HTML, mode: 'page', title: 'Site',
        customResources: [{ url: PAGE, mimeType: 'text/html', statusCode: 200, data: HTML }]
      } as any);
      const names = Object.keys(r.files).filter((n) => n.startsWith('_saida/'));
      expect(names.length).toBe(1);
      const idx = new TextDecoder().decode(r.files['index.html']);
      expect(idx).toContain(`href="${names[0]}"`);
      expect(new TextDecoder().decode(r.files[names[0]])).toContain('https://github.com/x/y');
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
