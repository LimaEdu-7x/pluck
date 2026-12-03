import { safePath } from '../security/safe-path';
import { generateReplayShim } from './replay-shim';
import { isLocalhostPage, isPrivateIpOrHost } from '../security/url-guard';
import { cleanFormValues, cleanAllElementUrlTokens, cleanUrlTokens, isBrowserExtensionUrl, decodeHtmlEntities } from '../security/privacy-cleaner';
import { generateExitWarningHtml, type ExitWarningLang } from '../../ui/exit-warning';
import type { CoreLang } from '../i18n-core';

// Pasta do ZIP com os avisos de saída (um HTML por destino externo)
export const EXIT_WARNING_DIR = '_saida';

export const BLOCKED_IMAGE_DATA =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export const FAITHFUL_META_CSP =
  "default-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; object-src 'none'; connect-src 'self' blob:; img-src 'self' data: blob:; font-src 'self' data: blob:; media-src 'self' data: blob:; worker-src 'self' blob:;";

export interface PathMapping {
  zipPath: string;      // Caminho dentro do ZIP (ex: 'index.html', '_external/cdn.exemplo.com/style.css')
  relativePath: string; // Caminho relativo a partir do arquivo que referencia
}

// Mapeia URL para caminho no ZIP, isolando CDNs em _external/<host>/
export function mapUrlToZipPath(urlStrRaw: string, basePageUrl: string): string {
  // Extensões do navegador nunca entram na cópia; &amp; de atributo vira & antes de normalizar
  if (isBrowserExtensionUrl(urlStrRaw)) return '';
  const urlStr = decodeHtmlEntities(urlStrRaw);
  try {
    const cleanedUrlStr = cleanUrlTokens(urlStr, basePageUrl);
    const isBaseLocal = isLocalhostPage(basePageUrl);
    const url = new URL(cleanedUrlStr, basePageUrl);
    const base = new URL(basePageUrl);

    // [FIEL-09] Bloqueia sub-recursos de loopback ou IPs privados quando a página base é remota
    if (!isBaseLocal && isPrivateIpOrHost(url.hostname, false)) {
      return '';
    }

    // Se a URL aponta para a raiz da página base
    if (url.origin === base.origin && (url.pathname === '/' || url.pathname === '')) {
      return 'index.html';
    }

    const isSameOrigin = url.origin === base.origin;
    let cleanPath = url.pathname.replace(/^\/+/, '');
    if (!cleanPath) cleanPath = 'index.html';

    // Se o pathname não tem extensão e é uma página/rota, adiciona .html ou extensão correta baseada na URL
    const hasExtension = /\.[a-zA-Z0-9]{1,8}$/.test(cleanPath);
    if (!hasExtension) {
      // Script/CSS com versão no caminho (beacon.min.js/vce701823e...): o tipo vem do segmento de pasta, não vira .html
      const typeDir = cleanPath.endsWith('/') ? null : url.pathname.match(/\.(m?js|css)\//i);
      if (typeDir) {
        cleanPath += typeDir[1].toLowerCase() === 'css' ? '.css' : '.js';
      } else if (url.hostname.includes('typekit') || url.pathname.includes('/af/') || url.searchParams.has('fvd')) {
        cleanPath += '.woff2';
      } else if (
        url.pathname.includes('/ss/') ||
        url.pathname.endsWith('/ss') ||
        url.pathname.includes('/css') ||
        url.hostname.includes('fonts.googleapis.com') ||
        url.searchParams.has('family') ||
        urlStr.includes('.css?')
      ) {
        cleanPath += '.css';
      } else if (
        url.pathname.includes('/js/') ||
        url.pathname.includes('/jsbin/') ||
        url.pathname.endsWith('/js') ||
        urlStr.includes('.js?')
      ) {
        cleanPath += '.js';
      } else if (
        url.hostname.includes('ggpht.com') ||
        url.hostname.includes('ytimg.com') ||
        url.pathname.includes('/vi/')
      ) {
        cleanPath += '.jpg';
      } else {
        cleanPath += cleanPath.endsWith('/') ? 'index.html' : '.html';
      }
    }

    // Trata query string adicionando hash leve para evitar colisões
    if (url.search) {
      const qHash = queryHashHex(url.search);
      const extMatch = cleanPath.match(/(\.[a-zA-Z0-9]{1,8})$/);
      if (extMatch) {
        cleanPath = cleanPath.replace(extMatch[1], `.${qHash}${extMatch[1]}`);
      } else {
        cleanPath += `_${qHash}`;
      }
    }

    // Sanitiza cada segmento do caminho para ser seguro em Windows/Linux/Mac,
    // preservando pastas essenciais de frameworks como _next para manter compatibilidade com runtimes
    const segments = cleanPath.split('/').map((s) => {
      if (s === '_next' || s.startsWith('_next')) return s;
      return safePath(s);
    });
    const sanitizedRelative = segments.join('/');

    if (isSameOrigin) {
      return sanitizedRelative;
    } else {
      // Isola domínios externos em _external/<host>/
      const safeHost = safePath(url.hostname);
      return `_external/${safeHost}/${sanitizedRelative}`;
    }
  } catch {
    return `_external/misc/${safePath(urlStr)}`;
  }
}

// FNV-1a de 32 bits, 8 dígitos hex completos. (Antes: 6 primeiros dígitos do hash com sinal: URLs
// que diferem só no final colidiam, e 40 respostas ?_rsc=... caíam em 2 arquivos.)
function queryHashHex(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

// Calcula caminho relativo seguro de um arquivo (fromZipPath) para outro (toZipPath)
export function getRelativePath(fromZipPath: string, toZipPath: string): string {
  const fromParts = fromZipPath.split('/');
  fromParts.pop(); // Remove o nome do arquivo atual para obter o diretório base

  const toParts = toZipPath.split('/');

  // Encontra prefixo comum
  let common = 0;
  while (
    common < fromParts.length &&
    common < toParts.length &&
    fromParts[common] === toParts[common]
  ) {
    common++;
  }

  const upCount = fromParts.length - common;
  const upStr = upCount > 0 ? '../'.repeat(upCount) : '';
  const remaining = toParts.slice(common).join('/');

  return (upStr + remaining) || './';
}

// Remove artefatos de reveal e fecha drawers/overlays de menu capturados abertos,
// permitindo que os scripts reinicializem de forma limpa sem cobrir o hero
export function dropDynamicRevealArtifacts(doc: Document): void {
  const staleReveals = doc.querySelectorAll(
    '.high-line-reveal, .item-reveal, .img-highlight-reveal, .rich-text-line-reveal, .cal-target-reveal'
  );
  for (let i = 0; i < staleReveals.length; i++) {
    staleReveals[i].remove();
  }

  // Garante que menus de navegação capturados em estado aberto comecem fechados (evita tela preta sobre o hero)
  const openMenus = doc.querySelectorAll('.nav-menu-w, [data-nav-m]');
  for (let i = 0; i < openMenus.length; i++) {
    const el = openMenus[i] as HTMLElement;
    if (el && el.style) {
      el.style.display = 'none';
      if (el.style.clipPath && el.style.clipPath.includes('100%')) {
        el.style.clipPath = 'ellipse(120% 0% at 50% 0%)';
      }
    }
  }
}

// Remove restrições de CDN (SRI e CORS) que impedem execução local
export function dropCdnGuards(doc: Document): void {
  const elements = doc.querySelectorAll('[integrity], [crossorigin]');
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    el.removeAttribute('integrity');
    el.removeAttribute('crossorigin');
  }
}

// Helper para selecionar nós no Light DOM e dentro de fragmentos de <template> (Declarative Shadow DOM)
export function queryAllWithTemplates<T extends Element = Element>(
  root: Document | DocumentFragment | Element,
  selector: string
): T[] {
  const result: T[] = Array.from(root.querySelectorAll<T>(selector));
  const templates = root.querySelectorAll('template');
  for (let i = 0; i < templates.length; i++) {
    const tmpl = templates[i] as HTMLTemplateElement;
    if (tmpl.content) {
      result.push(...queryAllWithTemplates<T>(tmpl.content, selector));
    }
  }
  return result;
}

// Normaliza imagens para carregamento imediato offline e corrige srcset
export function normalizeImages(
  doc: Document,
  currentZipPath: string,
  urlToZipMap: Map<string, string>,
  pageUrl?: string
): void {
  const imgs = queryAllWithTemplates<HTMLImageElement>(doc, 'img');
  for (let i = 0; i < imgs.length; i++) {
    const img = imgs[i];

    // Força loading eager para o browser decodificar todas as imagens offline
    if (img.getAttribute('loading') === 'lazy') {
      img.setAttribute('loading', 'eager');
    }

    // Corrige src de imagens (absolutas, protocol-relative ou root-relative)
    const src = img.getAttribute('src');
    if (src && !src.startsWith('data:') && !src.startsWith('blob:') && !src.startsWith('#')) {
      let resolvedUrl = src;
      try {
        resolvedUrl = pageUrl ? new URL(src, pageUrl).href : src;
      } catch {}
      const cleanUrl = resolvedUrl.split('?')[0];
      const targetZip =
        urlToZipMap.get(resolvedUrl) ||
        urlToZipMap.get(src) ||
        urlToZipMap.get(cleanUrl);
      if (targetZip) {
        img.setAttribute('src', getRelativePath(currentZipPath, targetZip));
      } else if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('//')) {
        img.setAttribute('src', BLOCKED_IMAGE_DATA);
      } else if (pageUrl) {
        img.setAttribute('src', resolvedUrl); // relativo sem arquivo gravado: URL absoluta do próprio site
      }
    }

    // Corrige srcset
    const srcset = img.getAttribute('srcset');
    if (srcset) {
      const parts = srcset.split(',');
      const rewrittenParts: string[] = [];
      let firstLocalRel = '';

      for (const part of parts) {
        const trimmed = part.trim();
        const firstSpace = trimmed.indexOf(' ');
        const urlCandidate = firstSpace > -1 ? trimmed.slice(0, firstSpace) : trimmed;
        const descriptor = firstSpace > -1 ? trimmed.slice(firstSpace) : '';

        // Tenta resolver no mapa
        let resolved = false;
        let candFull = urlCandidate;
        try { if (pageUrl) candFull = new URL(urlCandidate, pageUrl).href; } catch {}
        const cleanCand = candFull.split('?')[0];

        const targetZip =
          urlToZipMap.get(candFull) ||
          urlToZipMap.get(urlCandidate) ||
          urlToZipMap.get(cleanCand);

        if (targetZip) {
          const rel = getRelativePath(currentZipPath, targetZip);
          rewrittenParts.push(`${rel}${descriptor}`);
          if (!firstLocalRel) firstLocalRel = rel;
          resolved = true;
        }
        if (!resolved && !urlCandidate.startsWith('http://') && !urlCandidate.startsWith('https://') && !urlCandidate.startsWith('//')) {
          // sem arquivo gravado: URL absoluta, nunca o caminho relativo original
          rewrittenParts.push(/^https?:/.test(candFull) ? `${candFull}${descriptor}` : part);
        }
      }

      if (rewrittenParts.length > 0) {
        img.setAttribute('srcset', rewrittenParts.join(', '));
      } else if (firstLocalRel) {
        img.setAttribute('srcset', `${firstLocalRel} 1x`);
      } else {
        img.removeAttribute('srcset');
      }
    }
  }

  // Normaliza tags <source> em <picture> e <template>
  const sources = queryAllWithTemplates<HTMLSourceElement>(doc, 'source');
  for (let i = 0; i < sources.length; i++) {
    const srcEl = sources[i];
    const src = srcEl.getAttribute('src');
    if (src && !src.startsWith('data:') && !src.startsWith('blob:') && !src.startsWith('#')) {
      let resolvedUrl = src;
      try { resolvedUrl = pageUrl ? new URL(src, pageUrl).href : src; } catch {}
      const cleanUrl = resolvedUrl.split('?')[0];
      const targetZip =
        urlToZipMap.get(resolvedUrl) ||
        urlToZipMap.get(src) ||
        urlToZipMap.get(cleanUrl);
      if (targetZip) {
        srcEl.setAttribute('src', getRelativePath(currentZipPath, targetZip));
      } else if (/^(https?:)?\/\//i.test(src)) {
        srcEl.setAttribute('src', BLOCKED_IMAGE_DATA);
      } else if (pageUrl) {
        srcEl.setAttribute('src', resolvedUrl);
      }
    }
    const srcset = srcEl.getAttribute('srcset');
    if (srcset) {
      const parts = srcset.split(',');
      const rewrittenParts: string[] = [];
      for (const part of parts) {
        const trimmed = part.trim();
        const spaceIdx = trimmed.indexOf(' ');
        const urlCandidate = spaceIdx > -1 ? trimmed.slice(0, spaceIdx) : trimmed;
        const descriptor = spaceIdx > -1 ? trimmed.slice(spaceIdx) : '';
        let resolved = false;
        let candFull = urlCandidate;
        try { if (pageUrl) candFull = new URL(urlCandidate, pageUrl).href; } catch {}
        const cleanCand = candFull.split('?')[0];

        const targetZip =
          urlToZipMap.get(candFull) ||
          urlToZipMap.get(urlCandidate) ||
          urlToZipMap.get(cleanCand);

        if (targetZip) {
          const rel = getRelativePath(currentZipPath, targetZip);
          rewrittenParts.push(`${rel}${descriptor}`);
          resolved = true;
        }
        if (!resolved && !urlCandidate.startsWith('http://') && !urlCandidate.startsWith('https://') && !urlCandidate.startsWith('//')) {
          // sem arquivo gravado: URL absoluta, nunca o caminho relativo original
          rewrittenParts.push(/^https?:/.test(candFull) ? `${candFull}${descriptor}` : part);
        }
      }
      if (rewrittenParts.length > 0) {
        srcEl.setAttribute('srcset', rewrittenParts.join(', '));
      }
    }
  }
}

// Higieniza formulários, campos de senha e dados sensíveis
export function sanitizeSensitiveFields(doc: Document): void {
  // Limpa campos de formulários preenchidos pelo usuário (text, email, tel, textareas, selects, meta tags)
  cleanFormValues(doc);

  // Remove campos de senha
  const passwords = doc.querySelectorAll('input[type="password"]');
  for (let i = 0; i < passwords.length; i++) {
    passwords[i].remove();
  }

  // Limpa tokens e nonces em inputs ocultos
  const hiddens = doc.querySelectorAll('input[type="hidden"]');
  const sensitiveNames = /csrf|token|nonce|authenticity|auth_token|session/i;
  for (let i = 0; i < hiddens.length; i++) {
    const h = hiddens[i];
    const name = h.getAttribute('name') || h.getAttribute('id') || '';
    if (sensitiveNames.test(name)) {
      h.setAttribute('value', '');
    }
  }

  // Remove actions ativas de formulários
  const forms = doc.querySelectorAll('form');
  for (let i = 0; i < forms.length; i++) {
    forms[i].removeAttribute('action');
    forms[i].setAttribute('onsubmit', 'return false;');
  }
}

// Injeta Meta CSP que bloqueia rede externa mas permite scripts e workers locais do framework
export function injectFaithfulCsp(doc: Document): void {
  // Remove CSPs existentes para não conflitar
  const existingCsps = doc.querySelectorAll('meta[http-equiv="Content-Security-Policy"]');
  for (let i = 0; i < existingCsps.length; i++) {
    existingCsps[i].remove();
  }

  let head = doc.head;
  if (!head) {
    head = doc.createElement('head');
    if (doc.documentElement.firstChild) {
      doc.documentElement.insertBefore(head, doc.documentElement.firstChild);
    } else {
      doc.documentElement.appendChild(head);
    }
  }

  const meta = doc.createElement('meta');
  meta.setAttribute('http-equiv', 'Content-Security-Policy');
  meta.setAttribute('content', FAITHFUL_META_CSP);

  if (head.firstChild) {
    head.insertBefore(meta, head.firstChild);
  } else {
    head.appendChild(meta);
  }
}

// Injeta interceptor/shim local de replay para redirecionar chamadas assíncronas dinâmicas a recursos locais
export function injectFetchInterceptor(
  doc: Document,
  currentZipPath: string,
  urlToZipMap: Map<string, string>,
  pageUrl = '',
  lang: CoreLang = 'en'
): void {
  // Mesmo critério do urlmap.json: sem extensão do navegador, sem token. Só entra o que foi gravado no ZIP
  // (o mapa já chega só com o que o próprio site pediu). Não comparar com o HTML reescrito: lá os externos
  // já viraram caminhos locais e o filtro antigo derrubava .glb, .riv, .wasm e texturas do shim.
  const mapObj: Record<string, string> = {};
  const pageOrigin = (() => { try { return new URL(pageUrl).origin; } catch { return ''; } })();
  for (const [origUrl, targetZip] of urlToZipMap.entries()) {
    if (origUrl.startsWith('data:') || origUrl.startsWith('blob:') || isBrowserExtensionUrl(origUrl)) continue;
    const decoded = decodeHtmlEntities(origUrl);
    const cleaned = cleanUrlTokens(decoded, pageUrl || undefined);
    const rel = getRelativePath(currentZipPath, targetZip);
    mapObj[cleaned] = rel;
    const clean = cleaned.split('?')[0];
    if (clean !== cleaned && !mapObj[clean]) {
      mapObj[clean] = rel;
    }
    // Mesma origem da página: também pelo caminho (/ger/capas/x.jpg?v=4), porque o script da página às vezes
    // monta URL relativa; o shim procura esta chave quando a URL chega relativa
    try {
      const u = new URL(cleaned, pageUrl || undefined);
      if (pageOrigin && u.origin === pageOrigin) {
        if (!mapObj[u.pathname + u.search]) mapObj[u.pathname + u.search] = rel;
        if (!mapObj[u.pathname]) mapObj[u.pathname] = rel;
      }
    } catch {}
  }

  let head = doc.head;
  if (!head) {
    head = doc.createElement('head');
    doc.documentElement.appendChild(head);
  }

  const script = doc.createElement('script');
  script.id = '__pluck_replay_shim__';
  script.textContent = generateReplayShim(mapObj, lang);

  if (head.firstChild) {
    head.insertBefore(script, head.firstChild.nextSibling || head.firstChild);
  } else {
    head.appendChild(script);
  }
}

// Reescritor principal de documento HTML
// exitPages recebe os avisos de saída gerados (caminho no ZIP -> HTML); o motor grava esses arquivos no ZIP
export function rewriteHtmlDocument(
  html: string,
  pageUrl: string,
  currentZipPath: string,
  urlToZipMap: Map<string, string>,
  _isSinglePageScope = false,
  disableAppScripts = false,
  exitPages: Map<string, string> = new Map(),
  lang: CoreLang = 'en'
): string {
  // Protege contra bug do parser do happy-dom onde tags <style> aninhadas em <svg> fecham prematuramente o body
  const svgStyleStore: string[] = [];
  const sanitizedHtml = html.replace(/(<svg\b[^>]*>[\s\S]*?)<style\b[^>]*>([\s\S]*?)<\/style>([\s\S]*?<\/svg>)/gi, (_m, before, css, after) => {
    const placeholder = `__pluck_svg_style_${svgStyleStore.length}__`;
    svgStyleStore.push(css);
    return `${before}<!--${placeholder}-->${after}`;
  });

  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitizedHtml, 'text/html');

  dropCdnGuards(doc);
  dropDynamicRevealArtifacts(doc);
  normalizeImages(doc, currentZipPath, urlToZipMap, pageUrl);
  sanitizeSensitiveFields(doc);
  cleanAllElementUrlTokens(doc, pageUrl);
  injectFaithfulCsp(doc);
  injectFetchInterceptor(doc, currentZipPath, urlToZipMap, pageUrl, lang);

  // [FIEL-08] Remove tags de pré-resolução DNS que vazam consultas externas
  const dnsLinks = doc.querySelectorAll('link[rel="dns-prefetch"], link[rel="preconnect"]');
  for (let i = 0; i < dnsLinks.length; i++) {
    dnsLinks[i].remove();
  }

  // Se modo foto fiel estiver ativo para SPAs pesadas (ex: YouTube), desativa scripts da aplicação
  if (disableAppScripts) {
    const scriptsToRemove = doc.querySelectorAll('script:not(#__pluck_replay_shim__)');
    for (let i = 0; i < scriptsToRemove.length; i++) {
      scriptsToRemove[i].remove();
    }
    const preloadsToRemove = doc.querySelectorAll('link[rel="preload"][as="script"]');
    for (let i = 0; i < preloadsToRemove.length; i++) {
      preloadsToRemove[i].remove();
    }
  }

  // Reescreve <link rel="stylesheet">, <link rel="icon">, etc.
  const links = doc.querySelectorAll('link[href]');
  for (let i = 0; i < links.length; i++) {
    const el = links[i];
    const href = el.getAttribute('href');
    if (!href) continue;
    try {
      const resolvedUrl = new URL(href, pageUrl).href;
      const cleanUrl = resolvedUrl.split('?')[0];
      let targetZip =
        urlToZipMap.get(resolvedUrl) ||
        urlToZipMap.get(href) ||
        urlToZipMap.get(cleanUrl);


      if (targetZip) {
        const rel = getRelativePath(currentZipPath, targetZip);
        el.setAttribute('href', rel);
      } else if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('//')) {
        const rel = (el.getAttribute('rel') || '').toLowerCase();
        if (rel.includes('icon')) {
          el.setAttribute('href', BLOCKED_IMAGE_DATA);
        }
      } else if (/stylesheet|preload|icon|manifest/i.test(el.getAttribute('rel') || '')) {
        el.setAttribute('href', resolvedUrl); // sem arquivo gravado: mantém a URL absoluta
      }
    } catch {}
  }

  // Reescreve <script src="..."> e remove trackers
  const scripts = doc.querySelectorAll('script[src]');
  for (let i = 0; i < scripts.length; i++) {
    const el = scripts[i];
    const src = el.getAttribute('src');
    if (!src) continue;
    if (
      src.includes('googletagmanager.com') ||
      src.includes('google-analytics.com') ||
      src.includes('google_tags_first_party') ||
      src.includes('klaviyo') ||
      src.includes('gorgias') ||
      src.includes('9gtb') ||
      src.includes('purpledot') ||
      src.includes('perf-kit') ||
      src.includes('preloads') ||
      src.includes('shop-js') ||
      src.includes('cart-sync') ||
      src.includes('load_feature') ||
      src.includes('origin_trials') ||
      src.includes('shopify_pay') ||
      src.includes('privacy-banner') ||
      src.includes('hotjar') ||
      src.includes('fbevents') ||
      src.includes('facebook') ||
      src.includes('doubleclick') ||
      src.includes('clarity.ms') ||
      src.includes('segment.io') ||
      src.includes('shop.app/checkouts') ||
      src.includes('shopifycloud/checkout-web') ||
      src.includes('shopifycloud/perf-kit') ||
      src.includes('shopifycloud/shop-js') ||
      src.includes('shopifycloud/privacy-banner') ||
      src.includes('shopifycloud/storefront/assets/storefront/load_feature') ||
      src.includes('shopifycloud/storefront/assets/shopify_pay') ||
      src.includes('shopifycloud/storefront/assets/storefront/origin_trials') ||
      src.includes('avljl2rk9q5p') ||
      src.includes('/ga/g/c')
    ) {
      el.remove();
      continue;
    }
    try {
      const resolvedUrl = new URL(src, pageUrl).href;
      const cleanUrl = resolvedUrl.split('?')[0];
      const cleanSrc = src.split('?')[0];
      let targetZip =
        urlToZipMap.get(resolvedUrl) ||
        urlToZipMap.get(src) ||
        urlToZipMap.get(cleanUrl) ||
        urlToZipMap.get(cleanSrc);


      if (targetZip) {
        const rel = getRelativePath(currentZipPath, targetZip);
        el.setAttribute('src', rel);
      } else if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('//')) {
        el.setAttribute('type', 'application/blocked');
        el.removeAttribute('src');
      } else {
        el.setAttribute('src', resolvedUrl); // sem arquivo gravado: mantém a URL absoluta
      }
    } catch {}
  }

  // Remove scripts inline de telemetria/rastreamento (preservando o replay shim)
  const allScripts = doc.querySelectorAll('script');
  for (let i = 0; i < allScripts.length; i++) {
    const s = allScripts[i];
    // shortcut: payload RSC do Next.js (self.__next_f) é dado do app e pode citar gtag/webmcp; nunca é telemetria
    if (s.id === '__pluck_replay_shim__' || s.textContent?.includes('URL_MAP') || s.textContent?.includes('self.__next_f')) continue;
    const text = s.textContent || '';
    if (
      text.includes('google_tags_first_party') ||
      text.includes("gtag('config'") ||
      text.includes('gtag("config"') ||
      text.includes('gtag(') ||
      text.includes('wpmLoader') ||
      text.includes('__TREKKIE_SHIM_QUEUE') ||
      text.includes('ShopifyAnalytics') ||
      text.includes('klaviyo') ||
      text.includes('PurpleDotConfig') ||
      text.includes('h.hj = h.hj') ||
      text.includes('h, o, t, j, a, r') ||
      text.includes('loader.init-shop-cart-sync') ||
      text.includes('Shopify.SignInWithShop') ||
      text.includes('ShopifyPay') ||
      text.includes('portableWalletsFindBuyerConsent') ||
      text.includes('Shopify.PaymentButton') ||
      text.includes('webmcp') ||
      text.includes('customDocumentWrite') ||
      text.includes('initGorgiasChatPromise')
    ) {
      s.remove();
    }
  }

  // Fallback de visibilidade para seletores de moeda usando Choices.js (ex: loja Shopify)
  const currencySelects = doc.querySelectorAll('.currency-selector select[data-choices]');
  if (currencySelects.length > 0 && doc.head) {
    const currencyStyle = doc.createElement('style');
    currencyStyle.textContent = `
      .currency-selector select[data-choices] {
        opacity: 1 !important;
        display: inline-block !important;
        appearance: none;
        -webkit-appearance: none;
        background: transparent !important;
        background-color: transparent !important;
        color: var(--header-color-font, #d2ff00) !important;
        border: none !important;
        outline: none !important;
        box-shadow: none !important;
        font-family: inherit;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        padding-right: 14px;
      }
      .currency-selector .choices {
        display: flex !important;
      }
    `;
    doc.head.appendChild(currencyStyle);
  }

  // Reescreve URLs dentro de tags <style> inline
  const inlineStyles = doc.querySelectorAll('style');
  for (let i = 0; i < inlineStyles.length; i++) {
    const s = inlineStyles[i];
    if (s.textContent) {
      s.textContent = rewriteCssContent(s.textContent, pageUrl, currentZipPath, urlToZipMap);
    }
  }

  // Reescreve atributos style inline em qualquer elemento que contenha url(...)
  const elementsWithStyle = doc.querySelectorAll('[style]');
  for (let i = 0; i < elementsWithStyle.length; i++) {
    const el = elementsWithStyle[i];
    const styleAttr = el.getAttribute('style');
    if (styleAttr && /url\(/i.test(styleAttr)) {
      el.setAttribute('style', rewriteCssContent(styleAttr, pageUrl, currentZipPath, urlToZipMap));
    }
  }

  // Limpa canvas Three.js estáticos pré-existentes de .gl-wrap para evitar colisão/deslocamento
  const glWraps = doc.querySelectorAll('.gl-wrap');
  for (let i = 0; i < glWraps.length; i++) {
    glWraps[i].innerHTML = '';
  }

  // Reescreve <video> e <audio>. <img> e <source> já são tratados por normalizeImages: reprocessar aqui
  // resolvia o caminho local de novo contra a página (https://site/_external/... bloqueado pela CSP)
  const mediaElements = doc.querySelectorAll('video[src], audio[src]');
  for (let i = 0; i < mediaElements.length; i++) {
    const el = mediaElements[i];
    const src = el.getAttribute('src');
    if (!src) continue;
    try {
      const resolvedUrl = new URL(src, pageUrl).href;
      const cleanUrl = resolvedUrl.split('?')[0];
      const targetZip =
        urlToZipMap.get(resolvedUrl) ||
        urlToZipMap.get(src) ||
        urlToZipMap.get(cleanUrl);
      if (targetZip) {
        el.setAttribute('src', getRelativePath(currentZipPath, targetZip));
      } else if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('//')) {
        el.setAttribute('src', BLOCKED_IMAGE_DATA);
      } else {
        el.setAttribute('src', resolvedUrl); // sem arquivo gravado: mantém a URL absoluta
      }
    } catch {}
  }

  // Links <a href>: página gravada aponta para o arquivo. Qualquer outro http(s) (fora do ZIP, em qualquer modo)
  // passa pelo aviso de saída, que volta para a página capturada ou abre o site original.
  const anchors = doc.querySelectorAll('a[href]');
  const exitLang: ExitWarningLang = lang;
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    const href = a.getAttribute('href');
    if (!href) continue;
    // Esquema perigoso: o navegador ignora maiúsculas, espaços e tab/quebra de linha no esquema
    if (/^(javascript|vbscript|data):/i.test(href.replace(/[\s\u0000-\u001f]/g, ''))) {
      a.removeAttribute('href');
      continue;
    }
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    try {
      const resolvedUrl = new URL(href, pageUrl).href;
      // #hash nunca faz parte da chave do mapa: a página é a mesma; ?query é tentada antes de cair para a página sem query
      const noHash = resolvedUrl.split('#')[0];
      const cleanUrl = noHash.split('?')[0];
      const targetZip =
        urlToZipMap.get(resolvedUrl) ||
        urlToZipMap.get(noHash) ||
        urlToZipMap.get(href) ||
        urlToZipMap.get(cleanUrl);
      if (targetZip) {
        a.setAttribute('href', getRelativePath(currentZipPath, targetZip));
        continue;
      }
      const u = new URL(resolvedUrl);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') continue;
      const b = new URL(pageUrl);
      if (u.origin === b.origin && u.pathname === b.pathname) continue; // mesma página (âncora ou query)
      const exitPath = `${EXIT_WARNING_DIR}/${queryHashHex(resolvedUrl)}.html`;
      if (!exitPages.has(exitPath)) {
        exitPages.set(exitPath, generateExitWarningHtml({
          targetUrl: resolvedUrl,
          lang: exitLang,
          backUrl: getRelativePath(exitPath, currentZipPath)
        }));
      }
      a.setAttribute('href', getRelativePath(currentZipPath, exitPath));
    } catch {}
  }

  let outputHtml = '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
  for (let i = 0; i < svgStyleStore.length; i++) {
    outputHtml = outputHtml.replace(`<!--__pluck_svg_style_${i}__-->`, `<style>${svgStyleStore[i]}</style>`);
  }

  return outputHtml;
}

// Reescritor de URLs dentro de arquivos CSS (@import e url(...))
export function rewriteCssContent(
  cssText: string,
  cssUrl: string,
  currentZipPath: string,
  urlToZipMap: Map<string, string>
): string {
  return cssText.replace(/url\(\s*(['"]?)(.*?)\1\s*\)/gi, (match, quote, urlValue) => {
    if (!urlValue || urlValue.startsWith('data:') || urlValue.startsWith('#') || urlValue.startsWith('blob:')) {
      return match;
    }
    try {
      const resolved = new URL(urlValue, cssUrl).href;
      const cleanResolved = resolved.split('?')[0].split('#')[0];
      const decodedResolved = decodeURIComponent(resolved);
      const decodedClean = decodeURIComponent(cleanResolved);

      let targetZip =
        urlToZipMap.get(resolved) ||
        urlToZipMap.get(urlValue) ||
        urlToZipMap.get(cleanResolved) ||
        urlToZipMap.get(decodedResolved) ||
        urlToZipMap.get(decodedClean);


      if (targetZip) {
        const rel = getRelativePath(currentZipPath, targetZip);
        return `url(${quote}${rel}${quote})`;
      } else if (
        cleanResolved.endsWith('.svg') ||
        cleanResolved.endsWith('.png') ||
        cleanResolved.endsWith('.jpg') ||
        cleanResolved.endsWith('.jpeg') ||
        cleanResolved.endsWith('.gif') ||
        cleanResolved.endsWith('.webp')
      ) {
        return `url(${quote}${BLOCKED_IMAGE_DATA}${quote})`;
      }
      if (/^https?:\/\//i.test(resolved)) return `url(${quote}${resolved}${quote})`; // sem arquivo gravado: URL absoluta
    } catch {}
    return match;
  });
}

// Reescritor de URLs estáticas dentro de arquivos JavaScript (preserva integridade de sintaxe/construtores)
export function rewriteJsContent(
  jsText: string,
  _currentZipPath: string,
  _urlToZipMap: Map<string, string>
): string {
  // Bundles JavaScript modernos (Next.js, Webpack, Turbopack, Vite) utilizam construtores nativos
  // como new URL(url) e sistemas de carregamento de chunks internos que quebram com TypeError
  // quando URLs absolutas são substituídas cegamente por caminhos relativos (ex: ../../../_external/...).
  // A interceptação dinâmica de rede (fetch, XHR, Image, Scripts) é assegurada de forma transparente
  // pelo replay-shim.ts através do URL_MAP.
  return jsText;
}
