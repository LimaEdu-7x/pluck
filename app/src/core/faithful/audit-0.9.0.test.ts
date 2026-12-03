import { describe, it, expect, afterEach } from 'vitest';
import { CdpNetworkRecorder } from './cdp-recorder';
import { generateAbrirPs1 } from './opener-scripts';
import { rewriteHtmlDocument } from './rewriter';
import { generateReplayShim } from './replay-shim';
import { collectMissing } from './faithful-engine';

// Auditoria 0.9.0, item 1: o hook de marcação precisa sair antes do detach
describe('auditoria 0.9.0 item 1: remoção do init script antes do detach', () => {
  afterEach(() => { delete (globalThis as any).chrome; });

  it('addInitScript guarda o identificador e stop envia Page.removeScriptToEvaluateOnNewDocument antes do detach', async () => {
    const order: string[] = [];
    (globalThis as any).chrome = {
      debugger: {
        attach: async () => { order.push('attach'); },
        detach: async () => { order.push('detach'); },
        sendCommand: async (_t: unknown, method: string, params?: any) => {
          order.push(method + (params?.identifier ? ':' + params.identifier : ''));
          if (method === 'Page.addScriptToEvaluateOnNewDocument') return { identifier: 'ID-HOOK' };
          return {};
        },
        onEvent: { addListener() {}, removeListener() {} },
        onDetach: { addListener() {}, removeListener() {} }
      }
    };
    const rec = new CdpNetworkRecorder(5);
    await rec.start();
    await rec.addInitScript('window.x = 1');
    await rec.stop();
    const removeAt = order.indexOf('Page.removeScriptToEvaluateOnNewDocument:ID-HOOK');
    const detachAt = order.indexOf('detach');
    expect(removeAt).toBeGreaterThan(-1);
    expect(removeAt).toBeLessThan(detachAt);
  });

  it('sem addInitScript, stop não envia remoção', async () => {
    const sent: string[] = [];
    (globalThis as any).chrome = {
      debugger: {
        attach: async () => {},
        detach: async () => {},
        sendCommand: async (_t: unknown, method: string) => { sent.push(method); return {}; },
        onEvent: { addListener() {}, removeListener() {} },
        onDetach: { addListener() {}, removeListener() {} }
      }
    };
    const rec = new CdpNetworkRecorder(6);
    await rec.start();
    await rec.stop();
    expect(sent).not.toContain('Page.removeScriptToEvaluateOnNewDocument');
  });
});

// Auditoria item 2: abrir.ps1 com raiz com separador e allowlist de Host
describe('auditoria 0.9.0 item 2: abrir.ps1 traversal e Host', () => {
  const ps1 = generateAbrirPs1('pt');

  it('compara a raiz com separador final, então clone-b não passa como irmã de clone', () => {
    expect(ps1).toContain(String.raw`$root = $baseDir.TrimEnd('\') + '\'`);
    expect(ps1).toContain('$targetPath.StartsWith($root');
  });

  it('recusa Host diferente de 127.0.0.1:porta e localhost:porta', () => {
    expect(ps1).toContain('$hostHdr -ne "127.0.0.1:$port" -and $hostHdr -ne "localhost:$port"');
    expect(ps1).toContain('Host nao permitido');
  });
});

// Auditoria item 3: esquema perigoso em âncoras, sem depender de maiúsculas, espaços ou tab
describe('auditoria 0.9.0 item 3: filtro de esquema em âncoras', () => {
  const PAGE = 'https://site.exemplo.com/';
  const cases = [
    '<a href="JaVaScRiPt:alert(1)">x</a>',
    '<a href="  javascript:alert(1)">x</a>',
    '<a href="java\tscript:alert(1)">x</a>',
    '<a href="VBSCRIPT:msgbox">x</a>',
    '<a href="DATA:text/html,<h1>x</h1>">x</a>'
  ];
  for (const html of cases) {
    it(`remove href de ${JSON.stringify(html.slice(0, 40))}`, () => {
      const out = rewriteHtmlDocument(`<html><body>${html}</body></html>`, PAGE, 'index.html', new Map(), true);
      const tag = out.match(/<a\b[^>]*>x<\/a>/i);
      expect(tag).not.toBeNull();
      expect(tag![0]).not.toMatch(/href/i);
    });
  }
});

// Auditoria item 4: aspas no valor reescrito de src, quando o shim reescreve no innerHTML
describe('auditoria 0.9.0 item 4: escape de aspas em rewriteMarkupSrc', () => {
  it('valor reescrito com apóstrofo, em src entre aspas simples, não quebra o atributo', () => {
    // O caminho gravado contém ' e o delimitador do atributo também é ': sem escape, o atributo fechava antes
    const rel = new URL('a.png', location.href).pathname;
    new Function(generateReplayShim({ [rel]: "_external/a'b.png" }))();
    const div = document.createElement('div');
    div.innerHTML = "<img src='a.png'>";
    const img = div.querySelector('img');
    expect(img).not.toBeNull();
    expect(img!.getAttribute('src')).toBe("_external/a'b.png");
  });
});

// Auditoria item 5: warnings.missing não leva query/token da URL
describe('auditoria 0.9.0 item 5: warnings.missing sanitizado', () => {
  it('a URL listada em missing não contém o token da query', () => {
    const pageUrl = 'https://site.exemplo.com/';
    const html = '<html><body><script src="https://site.exemplo.com/app.js?token=SEGREDO123"></script></body></html>';
    const files: Record<string, Uint8Array> = { 'index.html': new TextEncoder().encode(html) };
    const missing = collectMissing(new Map(), new Map(), files, pageUrl);
    const joined = JSON.stringify(missing);
    expect(joined).not.toContain('SEGREDO123');
  });
});
