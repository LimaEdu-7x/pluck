import { describe, it, expect, vi, afterEach } from 'vitest';
import { captureFaithfulSite } from './faithful-engine';

// Site inteiro: link entre páginas capturadas aponta para o arquivo do ZIP, em qualquer ordem de captura.
// O aviso de saída é só para o que não está no ZIP.
const ORIGIN = 'https://exemplo.com';
const page = (body: string) => `<!DOCTYPE html><html><head><title>t</title></head><body>${body}</body></html>`;
const PAGES: Record<string, string> = {
  [ORIGIN + '/p1']: page('<a href="/p2#topo">p2 hash</a><a href="https://exemplo.com/p2?x=1">p2 query</a><a href="https://outro.com/">fora</a>'),
  [ORIGIN + '/p2']: page('<a href="/p1">volta</a>')
};

function zipOf(res: any, name: string): string | undefined {
  return Object.keys(res.files).find((f) => f === name + '.html' || f === name + '/index.html');
}
function hrefsOf(res: any, file: string): string[] {
  const html = new TextDecoder().decode(res.files[file]);
  return html.match(/href="[^"]*"/g) || [];
}

describe('Site inteiro: links entre páginas capturadas', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  for (const [ordem, indexHtml] of [
    ['p1 antes de p2', page('<a href="/p1">p1</a><a href="/p2">p2</a>')],
    ['p2 antes de p1', page('<a href="/p2">p2</a><a href="/p1">p1</a>')]
  ] as const) {
    it(`link de p1 para p2 aponta para o ZIP (${ordem})`, async () => {
      globalThis.fetch = vi.fn(async (u: any) => {
        const key = String(u).replace(/[?#].*$/, '');
        const body = PAGES[key];
        if (!body) return new Response('nao', { status: 404 });
        return new Response(body, { headers: { 'content-type': 'text/html' } });
      }) as any;
      const res: any = await captureFaithfulSite({ url: ORIGIN + '/', html: indexHtml, mode: 'site', autoscroll: false });
      const p1 = zipOf(res, 'p1');
      expect(p1, 'p1 deve estar no ZIP').toBeDefined();
      expect(zipOf(res, 'p2'), 'p2 deve estar no ZIP').toBeDefined();

      const hrefs = hrefsOf(res, p1!);
      const paraP2 = hrefs.filter((h) => h.includes('p2'));
      expect(paraP2.length).toBe(2); // link com #hash e link com query
      for (const h of paraP2) expect(h).not.toContain('_saida/');

      // o link externo continua com aviso de saída
      expect(hrefs.some((h) => h.includes('_saida/'))).toBe(true);
    });
  }
});
