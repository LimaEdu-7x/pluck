import { describe, it, expect, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  initSidePanel,
  resetToInitialState,
  selectMode,
  setState,
  DEFAULT_SCROLL_LIMIT_CHOICE,
  getActiveAutoscrollOptions,
  setScrollLimitChoice,
  runRealAutoscrollInTab
} from './sidepanel';
import { formatFichaStamp } from './ui-helpers';
import { generateExitWarningHtml } from './exit-warning';

describe('Release 0.9.0 UI: Versão, i18n, Ajuda (?), Checkboxes e Aviso de Saída', () => {
  const htmlPath = path.resolve(__dirname, '../../sidepanel.html');
  const fullHtml = fs.readFileSync(htmlPath, 'utf-8');

  function setupDom(browserLang = 'pt-BR') {
    vi.restoreAllMocks();
    localStorage.clear();
    Object.defineProperty(navigator, 'language', { value: browserLang, configurable: true });
    document.body.innerHTML = fullHtml;

    (globalThis as any).chrome = {
      runtime: {
        id: 'pluck-test-ext',
        getManifest: () => ({ version: '0.9.1' }),
        sendMessage: vi.fn()
      },
      tabs: {
        query: vi.fn().mockResolvedValue([{ id: 10, url: 'https://exemplo.com', title: 'Exemplo', active: true }]),
        get: vi.fn().mockResolvedValue({ id: 10, url: 'https://exemplo.com', title: 'Exemplo', active: true }),
        onActivated: { addListener: vi.fn() },
        onUpdated: { addListener: vi.fn(), removeListener: vi.fn() }
      },
      windows: {
        getCurrent: vi.fn().mockResolvedValue({ id: 1 }),
        onFocusChanged: { addListener: vi.fn() }
      },
      permissions: {
        contains: vi.fn().mockResolvedValue(true),
        request: vi.fn().mockResolvedValue(true),
        remove: vi.fn().mockResolvedValue(true)
      }
    };

    initSidePanel();
  }

  afterEach(() => {
    resetToInitialState();
    localStorage.clear();
  });

  describe('(1) Versão completa X.Y.Z no cabeçalho, manifest, package e lock', () => {
    it('exibe v0.9.1 completo no #brandTag lido do manifest', () => {
      setupDom('pt-BR');
      const brandTag = document.getElementById('brandTag');
      expect(brandTag?.textContent).toBe('v0.9.1');
    });

    it('manifest.json, package.json e package-lock.json estão na versão 0.9.1', () => {
      const appRoot = path.resolve(__dirname, '../..');
      const manifest = JSON.parse(fs.readFileSync(path.join(appRoot, 'manifest.json'), 'utf-8'));
      const pkg = JSON.parse(fs.readFileSync(path.join(appRoot, 'package.json'), 'utf-8'));
      const lock = JSON.parse(fs.readFileSync(path.join(appRoot, 'package-lock.json'), 'utf-8'));

      expect(manifest.version).toBe('0.9.1');
      expect(pkg.version).toBe('0.9.1');
      expect(lock.version).toBe('0.9.1');
      expect(lock.packages[''].version).toBe('0.9.1');
    });
  });

  describe('(2) i18n PT/EN + _locales + engrenagem no cabeçalho', () => {
    it('manifest usa __MSG_extName__ / __MSG_extDescription__ com default_locale en e _locales pt_BR, pt_PT e en dentro dos limites', () => {
      const appRoot = path.resolve(__dirname, '../..');
      const manifest = JSON.parse(fs.readFileSync(path.join(appRoot, 'manifest.json'), 'utf-8'));
      const ptBrMsg = JSON.parse(fs.readFileSync(path.join(appRoot, 'public/_locales/pt_BR/messages.json'), 'utf-8'));
      const ptPtMsg = JSON.parse(fs.readFileSync(path.join(appRoot, 'public/_locales/pt_PT/messages.json'), 'utf-8'));
      const enMsg = JSON.parse(fs.readFileSync(path.join(appRoot, 'public/_locales/en/messages.json'), 'utf-8'));

      expect(manifest.name).toBe('__MSG_extName__');
      expect(manifest.description).toBe('__MSG_extDescription__');
      expect(manifest.default_locale).toBe('en');

      expect(ptBrMsg.extName.message).toBe('Pluck - Baixar Sites');
      expect(ptPtMsg.extName.message).toBe('Pluck - Baixar Sites');
      expect(enMsg.extName.message).toBe('Pluck - Website Downloader');
      expect(ptBrMsg.extName.message.length).toBeLessThanOrEqual(45);
      expect(ptPtMsg.extName.message.length).toBeLessThanOrEqual(45);
      expect(enMsg.extName.message.length).toBeLessThanOrEqual(45);

      expect(ptBrMsg.extDescription.message).toContain('abrir.bat');
      expect(ptPtMsg.extDescription.message).toContain('abrir.bat');
      expect(enMsg.extDescription.message).toContain('abrir.bat');
      expect(ptBrMsg.extDescription.message.length).toBeLessThanOrEqual(132);
      expect(ptPtMsg.extDescription.message.length).toBeLessThanOrEqual(132);
      expect(enMsg.extDescription.message.length).toBeLessThanOrEqual(132);

      setupDom('pt-BR');
      expect(document.querySelector('#panelHeader .brand-name')?.textContent).toBe('Pluck');
    });

    it('navegador pt usa português; qualquer outro idioma (ex: fr-FR, en-US) usa inglês', () => {
      setupDom('pt-BR');
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.getElementById('originTitle')?.textContent).toBe('Como deseja arquivar?');

      setupDom('fr-FR');
      expect(document.documentElement.lang).toBe('en');
      expect(document.getElementById('originTitle')?.textContent).toBe('How do you want to archive?');
      expect(document.getElementById('btnMainAction')?.textContent).toContain('Start archiving');
    });

    it('engrenagem no cabeçalho alterna e salva Automático / Português / English com teclado', () => {
      setupDom('en-US');
      const btnSettings = document.getElementById('btnSettings') as HTMLButtonElement;
      const popover = document.getElementById('settingsPopover') as HTMLElement;
      expect(btnSettings).not.toBeNull();
      expect(popover.hidden).toBe(true);

      btnSettings.click();
      expect(popover.hidden).toBe(false);
      expect(btnSettings.getAttribute('aria-expanded')).toBe('true');

      const ptOpt = popover.querySelector('[data-lang="pt"]') as HTMLButtonElement;
      ptOpt.click();
      expect(localStorage.getItem('pluck_lang')).toBe('pt');
      expect(document.documentElement.lang).toBe('pt-BR');
      expect(document.getElementById('originTitle')?.textContent).toBe('Como deseja arquivar?');
      expect(popover.hidden).toBe(true);

      // Escape fecha o popover
      btnSettings.click();
      expect(popover.hidden).toBe(false);
      popover.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(popover.hidden).toBe(true);
    });
  });

  describe('(3) Botão ? nos 4 modos abre 2ª tela sem mudar a seleção', () => {
    it('abre detalhes de cada modo com Captura / Não captura / Limites gerais / Voltar preservando seleção', () => {
      setupDom('pt-BR');
      selectMode('html');
      const modeHtml = document.getElementById('mode-html');
      expect(modeHtml?.getAttribute('aria-checked')).toBe('true');

      // Clica no ? de "Site inteiro" sem mudar a seleção de "Só HTML"
      const btnHelpSite = document.getElementById('btnHelpSite') as HTMLButtonElement;
      btnHelpSite.click();

      const viewAjuda = document.getElementById('view-ajuda');
      expect(viewAjuda?.classList.contains('active')).toBe(true);
      expect(document.getElementById('helpViewTitle')?.textContent).toBe('Site inteiro');
      expect(document.querySelectorAll('#helpCapturesList li').length).toBeGreaterThan(0);
      expect(document.querySelectorAll('#helpNotCapturesList li').length).toBeGreaterThan(0);
      expect(document.querySelectorAll('#helpLimitsList li').length).toBeGreaterThan(0);

      // Volta e garante que Só HTML continua selecionado
      const btnBack = document.getElementById('btnBackFromHelp') as HTMLButtonElement;
      btnBack.click();
      expect(document.getElementById('view-inicio')?.classList.contains('active')).toBe(true);
      expect(modeHtml?.getAttribute('aria-checked')).toBe('true');
      expect(document.getElementById('mode-site')?.getAttribute('aria-checked')).toBe('false');
    });

    it('todos os 4 botões ? existem e respondem em EN também', () => {
      setupDom('en-US');
      for (const id of ['btnHelpZip', 'btnHelpHtml', 'btnHelpSite', 'btnHelpImages']) {
        const btn = document.getElementById(id) as HTMLButtonElement | null;
        expect(btn).not.toBeNull();
      }
      (document.getElementById('btnHelpImages') as HTMLButtonElement).click();
      expect(document.getElementById('helpViewTitle')?.textContent).toBe('Media only');
    });
  });

  describe('(4) Checkboxes com Transitions.dev (.t-check) e canto cortado laranja', () => {
    it('media checkboxes e consentCheck usam .t-check, aria-checked e SVG path do Transitions.dev', () => {
      setupDom('pt-BR');
      const css = fs.readFileSync(path.resolve(__dirname, 'style.css'), 'utf-8');
      expect(css).toContain('.t-check[aria-checked="true"]');
      expect(css).toContain('#FF6B3D');
      expect(css).toContain('clip-path:');
      expect(css).toContain('prefers-reduced-motion: reduce');

      const consentChk = document.getElementById('consentCheck') as HTMLInputElement;
      const consentVisual = document.getElementById('consentCheckVisual') as HTMLElement;
      expect(consentVisual.classList.contains('t-check')).toBe(true);
      expect(consentVisual.getAttribute('aria-checked')).toBe('true');

      setState('login');
      consentChk.checked = false;
      consentChk.dispatchEvent(new Event('change', { bubbles: true }));
      expect(consentVisual.getAttribute('aria-checked')).toBe('false');
    });
  });

  describe('(5) Módulo exit-warning.ts autocontido PT/EN', () => {
    it('gera HTML autocontido sem rede, escapa destino e traz botões na mesma aba', () => {
      const target = 'https://exemplo.com/rota?q=<script>alert(1)</script>&a=1';
      const htmlPt = generateExitWarningHtml({
        targetUrl: target,
        lang: 'pt',
        capturedTitle: '<b>Minha Página</b>',
        backUrl: './index.html'
      });

      expect(htmlPt).toContain('Content-Security-Policy');
      expect(htmlPt).toContain("default-src 'none'");
      expect(htmlPt).toContain('Você está saindo da página capturada');
      expect(htmlPt).toContain('Voltar à página capturada');
      expect(htmlPt).toContain('Abrir no site original');
      expect(htmlPt).toContain('requer conexão com a internet');
      expect(htmlPt).not.toContain('target="_blank"');
      expect(htmlPt).not.toContain('<script>alert(1)</script>');
      expect(htmlPt).toContain('https://exemplo.com/rota?q=%3Cscript%3Ealert(1)%3C/script%3E&amp;a=1');
      expect(htmlPt).toContain('&lt;b&gt;Minha Página&lt;/b&gt;');

      const htmlEn = generateExitWarningHtml({ targetUrl: 'https://example.org', lang: 'en' });
      expect(htmlEn).toContain('lang="en"');
      expect(htmlEn).toContain('You are leaving the captured page');
      expect(htmlEn).toContain('Back to captured page');
      expect(htmlEn).toContain('Open on original site');
      expect(htmlEn).toContain('requires an internet connection');
    });

    it('rejeita URLs fora de http/https (javascript:, data:, file:, vazia)', () => {
      expect(() => generateExitWarningHtml({ targetUrl: 'javascript:alert(1)' })).toThrow();
      expect(() => generateExitWarningHtml({ targetUrl: 'data:text/html,hi' })).toThrow();
      expect(() => generateExitWarningHtml({ targetUrl: 'file:///C:/test.html' })).toThrow();
      expect(() => generateExitWarningHtml({ targetUrl: '' })).toThrow();
    });
  });

  describe('(6) Opções de rolagem acessíveis + Sem limite (finita longa, lazy curto, infinita)', () => {
    it('padrão é Sem limite e botão de rolagem mostra escolha em PT/EN no início e em Opções de Site inteiro', () => {
      expect(DEFAULT_SCROLL_LIMIT_CHOICE).toBe('unlimited');
      setupDom('pt-BR');

      const btnMain = document.getElementById('btnConfigScroll') as HTMLButtonElement;
      const btnSite = document.getElementById('btnSiteScrollOptions') as HTMLButtonElement;
      expect(btnMain).not.toBeNull();
      expect(btnSite).not.toBeNull();
      expect(btnMain.textContent).toBe('Rolagem: Sem limite →');

      // Abre pelo teclado (Enter) e troca para 10 telas
      btnMain.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      expect(document.getElementById('view-opcoes')?.classList.contains('active')).toBe(true);
      expect((document.getElementById('subview-opcoes-rolagem') as HTMLElement).style.display).toBe('flex');

      const cardScreens = document.getElementById('scrollCardScreens') as HTMLElement;
      cardScreens.click();
      expect(btnMain.textContent).toBe('Rolagem: 10 telas →');
      expect(btnSite.textContent).toBe('Rolagem: 10 telas →');

      // Troca idioma para EN -> rótulo acompanha
      (document.querySelector('#settingsPopover [data-lang="en"]') as HTMLButtonElement).click();
      expect(btnMain.textContent).toBe('Scroll: 10 screens →');

      setScrollLimitChoice(DEFAULT_SCROLL_LIMIT_CHOICE);
    });

    it('caso 1 — página finita longa (16000 px): Sem limite rola até o fim sem aviso de rolagem infinita', async () => {
      setupDom('pt-BR');
      const scrolledYs: number[] = [];
      (globalThis as any).chrome.scripting = {
        executeScript: vi.fn().mockImplementation(async ({ args }: any) => {
          if (!args) return [{ result: { h: 16000, y: 0, imgs: 5 } }];
          const targetY = args[0] as number;
          scrolledYs.push(targetY);
          return [{ result: { totalH: 16000, actualY: targetY, imgs: 5 } }];
        })
      };

      setScrollLimitChoice('unlimited');
      await runRealAutoscrollInTab(10, { ...getActiveAutoscrollOptions(), intervalMs: 1 });
      expect(Math.max(...scrolledYs)).toBe(16000);
      expect((document.getElementById('scrollInfiniteWarning') as HTMLElement).style.display).toBe('none');
    });

    it('caso 2 — lazy-load que cresce pouco (2 vezes): não dispara aviso e rola até o fim real (10400 px)', async () => {
      setupDom('pt-BR');
      let currentDocH = 6000;
      let growths = 0;
      const scrolledYs: number[] = [];
      (globalThis as any).chrome.scripting = {
        executeScript: vi.fn().mockImplementation(async ({ args }: any) => {
          if (!args) return [{ result: { h: currentDocH, y: 0, imgs: 5 } }];
          const targetY = args[0] as number;
          scrolledYs.push(targetY);
          if (targetY >= currentDocH - 800 && growths < 2) {
            growths++;
            currentDocH += 2200; // 6000 -> 8200 -> 10400 e para
          }
          return [{ result: { totalH: currentDocH, actualY: targetY, imgs: 5 } }];
        })
      };

      setScrollLimitChoice('unlimited');
      await runRealAutoscrollInTab(10, { ...getActiveAutoscrollOptions(), intervalMs: 1 });
      expect(Math.max(...scrolledYs)).toBe(10400);
      expect((document.getElementById('scrollInfiniteWarning') as HTMLElement).style.display).toBe('none');
    });

    it('caso 3 — rolagem infinita: cai para limite de 10 telas, para e exibe aviso PT/EN no progresso e no Pronto', async () => {
      setupDom('pt-BR');
      let currentDocH = 4000;
      const scrolledYs: number[] = [];
      (globalThis as any).chrome.scripting = {
        executeScript: vi.fn().mockImplementation(async ({ args }: any) => {
          if (!args) return [{ result: { h: currentDocH, y: 0, imgs: 5 } }];
          const targetY = args[0] as number;
          scrolledYs.push(targetY);
          if (targetY >= currentDocH - 800) {
            currentDocH += 1600; // continua crescendo indefinidamente
          }
          return [{ result: { totalH: currentDocH, actualY: targetY, imgs: 5 } }];
        })
      };

      setScrollLimitChoice('unlimited');
      await runRealAutoscrollInTab(10, { ...getActiveAutoscrollOptions(), intervalMs: 1 });

      // Parou assim que passou de 10 telas (8000 px) + detecção, sem ir ao infinito
      const maxY = Math.max(...scrolledYs);
      expect(maxY).toBeGreaterThanOrEqual(8000);
      expect(maxY).toBeLessThan(15000);

      const scrollWarn = document.getElementById('scrollInfiniteWarning') as HTMLElement;
      expect(scrollWarn.style.display).toBe('block');
      expect(scrollWarn.textContent).toContain('Rolagem infinita detectada');

      setState('baixando');
      const downWarn = document.getElementById('downInfiniteWarning') as HTMLElement;
      expect(downWarn.style.display).toBe('block');

      setState('pronto', { filename: 'site-fiel.zip' });
      const prontoWarn = document.getElementById('prontoZipInfiniteWarning') as HTMLElement;
      expect(prontoWarn.style.display).toBe('block');

      // Em EN também traduz o aviso
      (document.querySelector('#settingsPopover [data-lang="en"]') as HTMLButtonElement).click();
      expect(prontoWarn.textContent).toContain('Infinite scroll detected');

      setScrollLimitChoice(DEFAULT_SCROLL_LIMIT_CHOICE);
    });
  });

  describe('(7) Cobertura total de EN: nenhum texto em português sobra em nenhum estado', () => {
    function collectVisibleText(): string {
      const root = document.getElementById('sidePanelRoot');
      if (!root) return '';
      const clone = root.cloneNode(true) as HTMLElement;
      // Remove seletor de idioma ("Português") e tags de pasta reais (/IMAGENS, /VETORES, /VIDEOS, /AUDIOS)
      clone.querySelectorAll('#settingsPopover, .folder-tag, [style*="display: none"], [hidden]').forEach((el) => el.remove());
      clone.querySelectorAll('.view-state:not(.active)').forEach((el) => el.remove());
      return (clone.textContent || '').replace(/\s+/g, ' ').trim();
    }

    function assertNoPortuguese(label: string) {
      const txt = collectVisibleText();
      // Acentos PT ou termos PT-only comuns
      const ptPattern = /[áéíóúãõçÁÉÍÓÚÃÕÇ]|\b(ARQUIVADO|CONCLUÍDO|Tamanho do arquivo|Sem página|página|páginas|recursos|passos|segundos|Voltar|Recomeçar|Cancelar|Nenhum|FECHADA|ALTERADA)\b/;
      expect(txt, `Texto PT vazou no estado "${label}": ${txt}`).not.toMatch(ptPattern);
    }

    it('formata data da ficha em EN (FEB/MAY/AUG/OCT/DEC) e atualiza tela Pronto ao trocar idioma na engrenagem', () => {
      expect(formatFichaStamp(new Date(2026, 1, 10, 9, 5), 'en')).toBe('10 FEB 2026 · 09:05');
      expect(formatFichaStamp(new Date(2026, 1, 10, 9, 5), 'pt')).toBe('10 FEV 2026 · 09:05');

      setupDom('pt-BR');
      (window as any).__pluck.setTargetTab({ tabId: 10, url: 'https://example.com', title: 'Example' });
      setState('pronto', { filename: 'site.zip', sizeText: '1.5 MB', pages: 1, elapsedTime: '2.0' });
      expect(document.getElementById('prontoZipStamp')?.textContent).toContain('ARQUIVADO');
      expect(document.getElementById('prontoZipMeta')?.textContent).toContain('Tamanho do arquivo:');

      // Troca idioma pela engrenagem -> atualiza na hora
      (document.querySelector('#settingsPopover [data-lang="en"]') as HTMLButtonElement).click();
      expect(document.getElementById('prontoZipStamp')?.textContent).toContain('ARCHIVED');
      expect(document.getElementById('prontoZipMeta')?.textContent).toContain('File size:');
    });

    it('renderiza todos os estados da UI em EN sem vazar nenhum texto em português', () => {
      setupDom('en-US');
      (window as any).__pluck.setTargetTab({ tabId: 10, url: 'https://example.com', title: 'Example' });

      setState('inicio');
      assertNoPortuguese('inicio');

      for (const mode of ['zip', 'html', 'site', 'images'] as const) {
        setState('ajuda', { mode });
        assertNoPortuguese(`ajuda-${mode}`);
      }

      for (const subview of ['site', 'midias', 'rolagem'] as const) {
        setState('opcoes', { subview });
        assertNoPortuguese(`opcoes-${subview}`);
      }

      setState('rolando', { currentY: 1200, maxY: 4000, step: 3, intervalMs: 150, imagesCount: 8 });
      assertNoPortuguese('rolando');

      setState('analisando', { pages: 2, resources: 15 });
      assertNoPortuguese('analisando');

      setState('baixando', { pct: 50, currentItem: 'style.css', pagesDone: 1, pagesTotal: 2, loaded: 5, total: 10, mb: '1.2 MB' });
      assertNoPortuguese('baixando');

      setState('gravando');
      assertNoPortuguese('gravando');

      setState('gravacao_erro', { isInterrupted: false });
      assertNoPortuguese('gravacao_erro');

      setState('gravacao_erro', { isInterrupted: true, reason: 'tab_closed', retainedText: '5 ITEMS' });
      assertNoPortuguese('gravacao_erro_interrupted');

      selectMode('zip');
      setState('pronto', { filename: 'site.zip', sizeText: '2.1 MB', pages: 1, cssCount: 3, fontsCount: 2, imagesCount: 5, elapsedTime: '3.2' });
      assertNoPortuguese('pronto-zip');

      selectMode('html');
      setState('pronto', { filename: 'page.html', sizeText: '420 KB', inlinedStyles: 2, inlinedImages: 4, inlinedFonts: 1, elapsedTime: '1.1' });
      assertNoPortuguese('pronto-html');

      selectMode('zip');
      setState('erro', { url: 'chrome://settings' });
      assertNoPortuguese('erro');

      setState('sem_acesso');
      assertNoPortuguese('sem_acesso');

      setState('permissao');
      assertNoPortuguese('permissao');

      setState('login');
      assertNoPortuguese('login');
    });
  });
});
