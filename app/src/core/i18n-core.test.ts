import { describe, it, expect } from 'vitest';
import { ct, coreLang, CORE_TEXT } from './i18n-core';
import { generateReadmeText, generateOfflineFallbackHtml, generateAbrirPs1, generateAbrirSh } from './faithful/opener-scripts';
import { generateReplayShim } from './faithful/replay-shim';
import { formatNavigationErrorMessage } from './faithful/session-recorder';
import { capturePageHtml } from './capture/capture-engine';

// Palavras e frases do português que não podem sobrar no pacote em inglês
const PT_WORDS = /Página|página|Esta |não |Não |Nao |Navegação|Voltar|Proibido|Servidor|Copia|Diretorio|Pressione|Iniciando|Erro:|Abra |porta|liberada|gravação|Você|Rolagem|Montando|Estilo:|Imagem:|Falha|Redirecionamento|Gerado com|Origem|Vinculad|concluída|Clone Fiel|Site inteiro|Páginas|encerr|recebido|necessário|navegador|Modo Fiel|Conteúdo|vazio|Ele inicia/;

// Comentários de código não aparecem para o usuário; o resto (strings, HTML, README) aparece
const visible = (text: string) => text.split('\n').filter(l => !/^\s*(#(?!!)|\/\/)/.test(l)).join('\n');

describe('idioma do core: saída em inglês não traz português visível', () => {
  const outputs: Record<string, string> = {
    'README.txt': generateReadmeText('Site Teste', 'https://teste.com'),
    'offline-fallback.html': generateOfflineFallbackHtml('ArtCraft', 'https://getartcraft.com'),
    'abrir.ps1': generateAbrirPs1(),
    'abrir.sh': generateAbrirSh(),
    'shim de replay': generateReplayShim({})
  };
  for (const [name, text] of Object.entries(outputs)) {
    it(`${name} em inglês não tem palavra portuguesa`, () => {
      const hit = visible(text).match(PT_WORDS);
      expect(hit, `português em ${name}: ${hit?.[0]}`).toBeNull();
    });
  }
});

describe('idioma do core: português continua quando o idioma é pt', () => {
  it('scripts e README em pt saem em português', () => {
    expect(generateAbrirPs1('pt')).toContain('Servidor ativo em');
    expect(generateAbrirSh('pt')).toContain('Iniciando servidor local');
    expect(generateReadmeText('X', 'https://x.com', 'pt')).toContain('COMO VISUALIZAR');
    expect(generateOfflineFallbackHtml('X', 'https://x.com', 'pt')).toContain('lang="pt-BR"');
  });
  it('mensagem de sessão segue o idioma', () => {
    expect(formatNavigationErrorMessage('https://a.com/x', 'en')).toContain('You left a.com/x.');
    expect(formatNavigationErrorMessage('https://a.com/x', 'pt')).toContain('Você saiu de a.com/x.');
  });
  it('erro de HTML vazio sai no idioma pedido', async () => {
    const raw = { html: '', title: '', url: 'https://a.com', baseURI: 'https://a.com', stylesheets: [], images: [] };
    await expect(capturePageHtml({ ...raw, lang: 'en' })).rejects.toThrow('too short');
    await expect(capturePageHtml({ ...raw, lang: 'pt' })).rejects.toThrow('insuficiente');
  });
});

describe('textos do ZIP: sem nomes fixos de site nem modos que não existem mais', () => {
  const GONE = /FigCraft|EffectCraft|WordCraft|Lineup|Páginas vinculadas|Linked pages/;
  for (const lang of ['pt', 'en'] as const) {
    it(`README e página offline em ${lang} não citam nomes fixos nem o modo removido`, () => {
      expect(generateReadmeText('Site Teste', 'https://teste.com', lang)).not.toMatch(GONE);
      expect(generateOfflineFallbackHtml('Site Teste', 'https://teste.com', lang)).not.toMatch(GONE);
    });
  }
});

describe('ct e coreLang', () => {
  it('coreLang: só pt vira português, qualquer outro valor vira inglês', () => {
    expect(coreLang('pt')).toBe('pt');
    expect(coreLang('en')).toBe('en');
    expect(coreLang(undefined)).toBe('en');
  });
  it('ct troca {0} e {1} pelos argumentos', () => {
    expect(ct('scrollDone', 'en', 10, 20)).toBe('Scroll complete: 10 px of 20 px');
    expect(ct('scrollDone', 'pt', 10, 20)).toBe('Rolagem concluída: 10 px de 20 px');
  });
  it('toda chave existe nos dois idiomas', () => {
    expect(Object.keys(CORE_TEXT.en).sort()).toEqual(Object.keys(CORE_TEXT.pt).sort());
  });
});
