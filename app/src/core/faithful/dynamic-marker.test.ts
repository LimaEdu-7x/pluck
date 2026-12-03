import { describe, it, expect, beforeEach } from 'vitest';
import { DYNAMIC_MARK_HOOK } from './dynamic-marker';
import { serializeLiveDom } from './dom-serializer';

// Simula o contexto do script: document.currentScript aponta para um elemento só durante a execução síncrona
function runAsScript(fn: () => void) {
  Object.defineProperty(document, 'currentScript', { configurable: true, get: () => ({}) as any });
  try { fn(); } finally {
    Object.defineProperty(document, 'currentScript', { configurable: true, get: () => null });
  }
}

describe('marcação de conteúdo criado por script síncrono', () => {
  beforeEach(() => {
    document.body.innerHTML = '<p id="fixo">texto estático</p>';
    new Function(DYNAMIC_MARK_HOOK)();
  });

  it('marca o que o script insere e a serialização não grava esses nós', () => {
    runAsScript(() => {
      const p = document.createElement('p');
      p.id = 'criado-por-script';
      p.textContent = 'criado pelo script';
      document.body.appendChild(p);
    });
    const html = serializeLiveDom();
    expect(html).toContain('texto estático');
    expect(html).not.toContain('criado pelo script');
  });

  it('insertAdjacentHTML feito por script também é marcado', () => {
    runAsScript(() => {
      document.body.insertAdjacentHTML('beforeend', '<p>inserido por html</p>');
    });
    expect(serializeLiveDom()).not.toContain('inserido por html');
  });

  it('conteúdo inserido fora de script (lazy-load, fetch, callbacks) continua gravado', () => {
    document.body.insertAdjacentHTML('beforeend', '<p>veio depois</p>');
    const extra = document.createElement('p');
    extra.textContent = 'lazy';
    document.body.appendChild(extra);
    const html = serializeLiveDom();
    expect(html).toContain('veio depois');
    expect(html).toContain('lazy');
  });
});
