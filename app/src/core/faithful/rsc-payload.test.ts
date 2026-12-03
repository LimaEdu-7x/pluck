import { describe, it, expect } from 'vitest';
import { rewriteHtmlDocument } from './rewriter';

// Regressão 0.9.2: o filtro de telemetria apagava blocos self.__next_f.push (dados RSC do Next.js)
// que só mencionam "gtag(" ou "webmcp". Sem a raiz RSC, o app cai em "Connection closed" (React 412).
describe('payload RSC do Next.js não é tratado como telemetria', () => {
  const PAGE = 'https://app.exemplo.com/';

  it('mantém o bloco RSC que contém um trecho de gtag e a raiz html', () => {
    const html = [
      '<html><head></head><body>',
      '<script>self.__next_f.push([1,"2:[\\"$\\",\\"html\\",null,{\\"lang\\":\\"en\\",\\"x\\":\\"webmcp\\"}]"])</script>',
      '<script>self.__next_f.push([1,"18:I[1,[],\\"gtag(\'config\', \'G-1\')\\"]"])</script>',
      '<script>gtag(\'config\', \'G-1\');</script>',
      '<p>conteudo</p>',
      '</body></html>'
    ].join('');
    const out = rewriteHtmlDocument(html, PAGE, 'index.html', new Map(), true);
    expect(out).toContain('self.__next_f.push([1,"2:[');
    expect(out).toContain('18:I[1,[]');
    // telemetria de verdade continua removida
    expect(out).not.toContain("gtag('config', 'G-1');</script>");
  });
});
