import { describe, it, expect } from 'vitest';
import { rewriteHtmlDocument } from './rewriter';

// Link de navegação nunca vai para offline-fallback.html: vai para o arquivo gravado ou para a URL absoluta.
const PAGE = 'https://site.exemplo.com/';

describe('links de navegação sem arquivo gravado', () => {
  it('página interna não capturada no modo Esta página mantém a URL absoluta (não o fallback)', () => {
    const html = `<html><body><a href="/sobre">Sobre</a></body></html>`;
    const out = rewriteHtmlDocument(html, PAGE, 'index.html', new Map(), true);
    expect(out).toContain('href="https://site.exemplo.com/sobre"');
    expect(out).not.toContain('href="offline-fallback.html"');
    expect(out).not.toContain('data-pluck-uncaptured="true"');
  });

  it('página interna capturada aponta para o arquivo gravado', () => {
    const html = `<html><body><a href="/sobre">Sobre</a></body></html>`;
    const map = new Map<string, string>([['https://site.exemplo.com/sobre', 'sobre/index.html']]);
    const out = rewriteHtmlDocument(html, PAGE, 'index.html', map, true);
    expect(out).toContain('href="sobre/index.html"');
    expect(out).not.toContain('href="offline-fallback.html"');
  });

  it('domínio externo sem arquivo (GitHub, como no print) mantém a URL absoluta', () => {
    const html = `<html><body><a href="https://github.com/pbakaus/impeccable">GitHub</a></body></html>`;
    const out = rewriteHtmlDocument(html, PAGE, 'index.html', new Map());
    expect(out).toContain('href="https://github.com/pbakaus/impeccable"');
    expect(out).not.toContain('href="offline-fallback.html"');
  });
});
