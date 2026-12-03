import { describe, it, expect, vi, afterEach } from 'vitest';
import { captureFaithfulSite } from './faithful-engine';

// Bug do print: o fallback por nome de arquivo trocou o logo do site pelo de outro site (mesmo nome, outro caminho).
// Aqui o site não tem /js/logo.js nem /img/logo.png gravados; outro site tem arquivos com os mesmos nomes.
const PAGE = 'https://site.exemplo.com/';
const TEXT = (f: Uint8Array | undefined) => (f ? new TextDecoder().decode(f) : '');

const HTML = `<!DOCTYPE html><html><head>
  <link rel="stylesheet" href="/css/main.css">
  <script src="/js/logo.js"></script>
  </head><body><h1>Site</h1></body></html>`;

describe('fallback de referencia só por caminho exato (nunca por nome de arquivo)', () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('script e url() do próprio site sem arquivo não apontam para arquivo de outro site de mesmo nome', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 }) as any;
    const css = 'body{background:url(/img/logo.png)}';
    const r: any = await captureFaithfulSite({
      url: PAGE, html: HTML, mode: 'page', title: 'Site',
      customResources: [
        { url: PAGE, mimeType: 'text/html', statusCode: 200, data: HTML },
        { url: 'https://site.exemplo.com/css/main.css', mimeType: 'text/css', statusCode: 200, data: css },
        // outro site (ArtCraft), mesmo nome de arquivo, caminho diferente
        { url: 'https://artcraft.exemplo.net/assets/js/logo.js', mimeType: 'application/javascript', statusCode: 200, data: 'var outro=1;' },
        { url: 'https://artcraft.exemplo.net/assets/img/logo.png', mimeType: 'image/png', statusCode: 200, data: 'PNGOUTRO' }
      ]
    } as any);

    // O shim (URL_MAP) lista URLs exatas capturadas; o que importa é o HTML e o CSS, sem fallback por nome
    const idx = TEXT(r.files['index.html']).replace(/<script id="__pluck_replay_shim__">[\s\S]*?<\/script>/, '');
    const cssOut = TEXT(r.files['css/main.css']);

    // sem correspondência exata: a URL absoluta do próprio site, não o arquivo do outro site
    expect(idx).not.toContain('assets/js/logo.js');
    expect(idx).toContain('https://site.exemplo.com/js/logo.js');
    expect(cssOut).not.toContain('assets/img/logo.png');
    // imagem de CSS sem arquivo segue o placeholder bloqueado (teste antigo: evita 404)
  });
});
