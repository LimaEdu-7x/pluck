export type ExitWarningLang = 'pt' | 'en';

export interface ExitWarningOptions {
  /** Destination URL (only http:// and https:// are allowed). */
  targetUrl: string;
  /** Display language ('pt' or 'en'). Defaults to 'pt'. */
  lang?: ExitWarningLang;
  /** Optional title of the captured page the user is leaving. */
  capturedTitle?: string;
  /** Optional relative or http(s) URL to return to the captured page. Defaults to './index.html'. */
  backUrl?: string;
}

const EXIT_COPY = {
  pt: {
    htmlLang: 'pt-BR',
    pageTitle: 'Saindo da cópia capturada — Pluck',
    heading: 'Você está saindo da página capturada',
    lead: 'Este link aponta para fora dos arquivos salvos localmente.',
    fromLabel: 'Página capturada',
    destLabel: 'Destino externo',
    backBtn: 'Voltar à página capturada',
    openBtn: 'Abrir no site original',
    internetNote: 'Abre na mesma aba e requer conexão com a internet.'
  },
  en: {
    htmlLang: 'en',
    pageTitle: 'Leaving captured copy — Pluck',
    heading: 'You are leaving the captured page',
    lead: 'This link points outside the files saved locally.',
    fromLabel: 'Captured page',
    destLabel: 'External destination',
    backBtn: 'Back to captured page',
    openBtn: 'Open on original site',
    internetNote: 'Opens in the same tab and requires an internet connection.'
  }
} as const;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function validateHttpUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    throw new Error('Exit warning targetUrl is required.');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Exit warning targetUrl must be a valid http or https URL.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported protocol "${parsed.protocol}": only http and https are allowed.`);
  }
  return parsed.href;
}

function sanitizeBackUrl(rawBackUrl?: string): string {
  const trimmed = (rawBackUrl || '').trim();
  if (!trimmed) return './index.html';
  // Allow safe relative paths or http/https URLs; block javascript:, data:, vbscript:, etc.
  if (
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    // fall through to safe default
  }
  return './index.html';
}

/**
 * Generates a self-contained (zero-network) HTML page warning the user
 * before leaving a captured offline copy to an external http/https URL.
 */
export function generateExitWarningHtml(options: ExitWarningOptions): string {
  const validatedTarget = validateHttpUrl(options.targetUrl);
  const lang: ExitWarningLang = options.lang === 'en' ? 'en' : 'pt';
  const copy = EXIT_COPY[lang];

  const safeTarget = escapeHtml(validatedTarget);
  const safeBack = escapeHtml(sanitizeBackUrl(options.backUrl));
  const safeCapturedTitle = options.capturedTitle ? escapeHtml(options.capturedTitle.trim()) : '';

  const capturedContextBlock = safeCapturedTitle
    ? `<div class="meta-row">
        <span class="meta-label">${copy.fromLabel}</span>
        <span class="meta-value">${safeCapturedTitle}</span>
      </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="${copy.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none';">
  <title>${escapeHtml(copy.pageTitle)}</title>
  <style>
    :root {
      --bg: #121316;
      --surface: #18191E;
      --surface-inset: #101115;
      --border: rgba(242, 241, 238, 0.16);
      --border-strong: rgba(242, 241, 238, 0.28);
      --text: #F2F1EE;
      --text-muted: rgba(242, 241, 238, 0.72);
      --accent: #FF6B3D;
      --btn-primary-bg: #FFFFFF;
      --btn-primary-fg: #0B0B0C;
      --btn-primary-hover: #E6E5E1;
      --focus: #FFFFFF;
      color-scheme: dark;
    }
    @media (prefers-color-scheme: light) {
      :root {
        --bg: #F2F1EE;
        --surface: #FFFFFF;
        --surface-inset: #F6F5F2;
        --border: rgba(18, 19, 22, 0.16);
        --border-strong: rgba(18, 19, 22, 0.3);
        --text: #121316;
        --text-muted: rgba(18, 19, 22, 0.72);
        --btn-primary-bg: #121316;
        --btn-primary-fg: #FFFFFF;
        --btn-primary-hover: #26282E;
        --focus: #121316;
        color-scheme: light;
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::selection { background: rgba(255, 107, 61, 0.32); }
    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background-color: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .panel {
      width: 100%;
      max-width: 520px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 28px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .brand-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .brand-name {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
    .heading-block {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: -0.02em;
      text-wrap: balance;
    }
    .lead {
      font-size: 15px;
      color: var(--text-muted);
      max-width: 60ch;
    }
    .dest-box {
      background: var(--surface-inset);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .meta-row {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .meta-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
    }
    .meta-value {
      font-size: 14px;
      color: var(--text);
      word-break: break-word;
    }
    .dest-url {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 13px;
      color: var(--text);
      word-break: break-all;
      line-height: 1.45;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: background-color 140ms ease, border-color 140ms ease, transform 140ms ease;
    }
    .btn:focus-visible {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }
    .btn:active {
      transform: scale(0.99);
    }
    .btn-primary {
      background: var(--btn-primary-bg);
      color: var(--btn-primary-fg);
      border: 1px solid var(--btn-primary-bg);
    }
    .btn-primary:hover {
      background: var(--btn-primary-hover);
      border-color: var(--btn-primary-hover);
    }
    .btn-secondary {
      background: transparent;
      color: var(--text);
      border: 1px solid var(--border-strong);
    }
    .btn-secondary:hover {
      background: rgba(255, 107, 61, 0.12);
      border-color: var(--accent);
    }
    .internet-note {
      font-size: 13px;
      color: var(--text-muted);
      text-align: center;
    }
    @media (prefers-reduced-motion: reduce) {
      .btn { transition: none; }
      .btn:active { transform: none; }
    }
  </style>
</head>
<body>
  <main class="panel" role="main" aria-labelledby="exitWarningTitle">
    <div class="brand-row">
      <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
        <path fill-rule="evenodd" d="M80 44H152L212 104V176A36 36 0 0 1 176 212H80A36 36 0 0 1 44 176V80A36 36 0 0 1 80 44Z M84 82h26a13 13 0 0 1 13 13v70a13 13 0 0 1-13 13H97a13 13 0 0 1-13-13zM150 78a34 34 0 1 1 0 68a34 34 0 1 1 0-68zM150 98a14 14 0 1 0 0 28a14 14 0 1 0 0-28z"/>
        <path fill="#FF6B3D" d="M170 30H214A12 12 0 0 1 226 42V86A12 12 0 0 1 206 94L162 50A12 12 0 0 1 170 30Z"/>
      </svg>
      <span class="brand-name">Pluck</span>
    </div>

    <div class="heading-block">
      <h1 id="exitWarningTitle">${escapeHtml(copy.heading)}</h1>
      <p class="lead">${escapeHtml(copy.lead)}</p>
    </div>

    <div class="dest-box">
      ${capturedContextBlock}
      <div class="meta-row">
        <span class="meta-label">${escapeHtml(copy.destLabel)}</span>
        <code class="dest-url" id="exitTargetUrl">${safeTarget}</code>
      </div>
    </div>

    <div class="actions">
      <a href="${safeBack}" class="btn btn-primary" id="btnBackToCapture">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
        <span>${escapeHtml(copy.backBtn)}</span>
      </a>
      <a href="${safeTarget}" class="btn btn-secondary" id="btnOpenOriginal" rel="noopener noreferrer">
        <span>${escapeHtml(copy.openBtn)}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>
      </a>
      <p class="internet-note">${escapeHtml(copy.internetNote)}</p>
    </div>
  </main>
</body>
</html>`;
}
