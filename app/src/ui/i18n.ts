export type LangCode = 'pt' | 'en';
export type LangPreference = 'auto' | 'pt' | 'en';

export const LANG_STORAGE_KEY = 'pluck_lang';

export function detectBrowserLang(): LangCode {
  let raw = '';
  try {
    if (typeof navigator !== 'undefined' && navigator.language) {
      raw = navigator.language;
    } else if (typeof chrome !== 'undefined' && chrome.i18n?.getUILanguage) {
      raw = chrome.i18n.getUILanguage();
    }
  } catch {
    // fallback below
  }
  return raw.trim().toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function getLangPreference(): LangPreference {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'pt' || saved === 'en' || saved === 'auto') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function setLangPreference(pref: LangPreference): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, pref);
  } catch {
    // ignore storage errors
  }
}

export function resolveLang(pref: LangPreference = getLangPreference()): LangCode {
  if (pref === 'pt' || pref === 'en') return pref;
  return detectBrowserLang();
}

export interface ModeHelpContent {
  title: string;
  badge: string;
  captures: string[];
  doesNotCapture: string[];
  limits: string[];
}

export const MODE_HELP_CONTENT: Record<LangCode, Record<'zip' | 'html' | 'site' | 'images', ModeHelpContent>> = {
  pt: {
    zip: {
      title: 'Esta página (cópia fiel)',
      badge: 'PADRÃO',
      captures: [
        'HTML da página após rolagem automática ou gravação manual, estilos CSS, fontes, imagens, vetores SVG, áudios e vídeos carregados.',
        'Inclui abrir.bat, abrir.ps1 e abrir.sh para abrir localmente, além de aviso ao clicar em links externos fora do ZIP.'
      ],
      doesNotCapture: [
        'Alguns sites com animações montadas por script ficam parados na cópia (animações de rolagem e elementos 3D podem não reproduzir).',
        'Áreas com login, busca, formulários, pagamentos e recursos que dependem de servidor.',
        'O modo Automático recarrega a página antes de capturar (use Gravação manual para manter menus e abas abertos); conteúdo da sua sessão montado por script pode não ir.'
      ],
      limits: [
        'Rolagem padrão Sem limite; se detectar rolagem infinita, para em 10 telas e avisa.',
        'Teto técnico: até 2.000 recursos e 150 MB por captura (ou o teto configurado na sessão).'
      ]
    },
    html: {
      title: 'Só HTML',
      badge: 'ARQUIVO ÚNICO',
      captures: [
        'Um único arquivo .html com a estrutura e o texto da página atual.',
        'Estrutura limpa sem scripts embutidos.'
      ],
      doesNotCapture: [
        'Animações, rolagem interativa, elementos 3D/WebGL e conteúdo da sua sessão montado por script.',
        'Arquivos locais de CSS, fontes, imagens ou vídeos (links continuam apontando para o site original e precisam de internet).',
        'Áreas com login, busca, formulários, pagamentos e ações de servidor.'
      ],
      limits: [
        'Captura apenas a página atual; rolagem automática padrão Sem limite para em 10 telas em rolagem infinita.',
        'Sujeito ao limite de memória da aba aberta.'
      ]
    },
    site: {
      title: 'Site inteiro',
      badge: 'CRAWLER',
      captures: [
        'A página inicial e páginas internas ligadas por links do mesmo site, com estilos, fontes, imagens e scripts.',
        'Inclui abrir.bat, abrir.ps1 e abrir.sh no ZIP, além de aviso ao clicar em links externos.'
      ],
      doesNotCapture: [
        'Alguns sites com animações montadas por script ficam parados na cópia (rolagem e elementos 3D podem não reproduzir).',
        'Login, busca, formulários, pagamentos e qualquer recurso dependente de servidor.',
        'O modo Automático recarrega a página; conteúdo da sua sessão montado por script e domínios externos não confirmados podem não ir.'
      ],
      limits: [
        'Padrão: até 20 páginas em 2 níveis (configurável em Opções até Sem limite); rolagem infinita para em 10 telas.',
        'Teto técnico do crawler: até 2.000 recursos e 200 MB.'
      ]
    },
    images: {
      title: 'Somente mídias',
      badge: 'EXTRAÇÃO',
      captures: [
        'Imagens (PNG, JPG, WebP, GIF, AVIF), vetores SVG, vídeos (MP4, WebM) e áudios (MP3, WAV, OGG, M4A).',
        'Organiza os arquivos em pastas separadas (/IMAGENS, /VETORES, /VIDEOS, /AUDIOS) dentro de um ZIP.'
      ],
      doesNotCapture: [
        'O HTML, layout, fontes, animações por script ou elementos 3D da página.',
        'Vídeos com DRM/streaming segmentado, nem áreas atrás de login, busca, formulários ou pagamentos.',
        'O modo Automático recarrega a página (use Gravação manual para manter menus/abas abertos); mídia montada por script na sessão pode não ir.'
      ],
      limits: [
        'Padrão: até 200 arquivos e 50 MB por arquivo (configurável em Filtros até Sem limite).',
        'Rolagem infinita para em 10 telas e avisa.'
      ]
    }
  },
  en: {
    zip: {
      title: 'This page (faithful copy)',
      badge: 'DEFAULT',
      captures: [
        'Page HTML after automatic scrolling or manual recording, CSS stylesheets, fonts, images, SVG vectors, audio, and loaded videos.',
        'Includes abrir.bat, abrir.ps1, and abrir.sh for local viewing, plus an exit warning when clicking external links outside the ZIP.'
      ],
      doesNotCapture: [
        'Some sites with script-built animations stay static in the copy (scroll-linked animations and 3D elements may not replay).',
        'Login areas, search, forms, payments, and server-dependent features.',
        'Automatic mode reloads the page before capturing (use Manual recording to keep menus/tabs open); script-built session content may not be included.'
      ],
      limits: [
        'Default scroll is Unlimited; if infinite scroll is detected, it stops at 10 screens and warns.',
        'Technical cap: up to 2,000 resources and 150 MB per capture (or the configured session cap).'
      ]
    },
    html: {
      title: 'HTML only',
      badge: 'SINGLE FILE',
      captures: [
        'A single .html file with the structure and text of the current page.',
        'Clean markup with embedded scripts removed.'
      ],
      doesNotCapture: [
        'Animations, interactive scroll, 3D/WebGL elements, and script-built session content.',
        'Local copies of CSS, fonts, images, or videos (links remain pointing to the original site and require internet).',
        'Login areas, search, forms, payments, and server-side actions.'
      ],
      limits: [
        'Captures only the current page; default Unlimited scroll stops at 10 screens on infinite scroll.',
        'Subject to the open tab memory limit.'
      ]
    },
    site: {
      title: 'Entire site',
      badge: 'CRAWLER',
      captures: [
        'The starting page and internal pages reached via same-site links, with styles, fonts, images, and scripts.',
        'Includes abrir.bat, abrir.ps1, and abrir.sh in the ZIP, plus an exit warning on external links.'
      ],
      doesNotCapture: [
        'Some sites with script-built animations stay static in the copy (scroll and 3D elements may not replay).',
        'Login, search, forms, payments, and any server-dependent feature.',
        'Automatic mode reloads the page; script-built session content and unconfirmed external domains may not be included.'
      ],
      limits: [
        'Default: up to 20 pages across 2 levels (configurable in Options up to Unlimited); infinite scroll stops at 10 screens.',
        'Technical crawler cap: up to 2,000 resources and 200 MB.'
      ]
    },
    images: {
      title: 'Media only',
      badge: 'EXTRACTION',
      captures: [
        'Images (PNG, JPG, WebP, GIF, AVIF), SVG vectors, videos (MP4, WebM), and audio (MP3, WAV, OGG, M4A).',
        'Organizes files into separate folders (/IMAGENS, /VETORES, /VIDEOS, /AUDIOS) inside a ZIP.'
      ],
      doesNotCapture: [
        'Page HTML, layout, fonts, script-driven animations, or 3D elements.',
        'DRM-protected videos/segmented streams, or areas behind login, search, forms, or payments.',
        'Automatic mode reloads the page (use Manual recording to keep menus/tabs open); script-built session media may not be included.'
      ],
      limits: [
        'Default: up to 200 items and 50 MB per file (configurable in Filters up to Unlimited).',
        'Infinite scroll stops at 10 screens and warns.'
      ]
    }
  }
};

const DICT = {
  pt: {
    pageTitle: 'Pluck — Painel Lateral',
    panelAria: 'Pluck Painel Lateral',
    githubAria: 'Abrir o repositório no GitHub',
    settingsAria: 'Configurações de idioma',
    settingsTitle: 'IDIOMA',
    langAuto: 'Automático',
    langPt: 'Português',
    langEn: 'English',
    chipAria: 'Status da aba ativa',
    noPage: 'Sem página',
    incompatible: 'Incompatível',
    hidden: 'Oculto',
    heroTitle: 'Como deseja arquivar?',
    heroSub: 'Escolha o modo de captura para salvar esta página.',
    modeGroupAria: 'Modo de extração',
    modeZipTitle: 'Esta página (cópia fiel)',
    modeZipBadge: 'PADRÃO',
    modeZipDesc: 'Baixa a página visível com estilos, fontes, imagens e animações para abrir sem internet.',
    modeZipNote: 'Captura o que carregou na aba aberta; tudo fica no seu navegador.',
    modeHtmlTitle: 'Só HTML',
    modeHtmlBadge: 'ARQUIVO ÚNICO',
    modeHtmlDesc: 'Um arquivo .html leve. Imagens e vídeos continuam no site, então precisa de internet.',
    modeSiteTitle: 'Site inteiro',
    modeSiteDesc: 'Segue links internos do site (padrão: até 20 páginas em 2 níveis).',
    btnConfigSite: 'OPÇÕES →',
    btnConfigSiteAria: 'Opções do site inteiro',
    modeImagesTitle: 'Somente mídias',
    modeImagesDesc: 'Imagens, vídeos, áudios e vetores SVG em pastas separadas.',
    btnConfigMidias: 'FILTROS →',
    btnConfigMidiasAria: 'Filtros de mídias',
    helpBtnZipAria: 'O que Esta página captura?',
    helpBtnHtmlAria: 'O que Só HTML captura?',
    helpBtnSiteAria: 'O que Site inteiro captura?',
    helpBtnImagesAria: 'O que Somente mídias captura?',
    webglNotice: 'Esta página usa WebGL/3D: o HTML único fica estático/incompleto; use Esta página (cópia fiel)',
    captureMethodLabel: 'FORMA DE CAPTURA',
    captureAutoTitle: 'Automático',
    captureAutoBadge: 'RECOMENDADO',
    captureAutoDesc: 'Recarrega e rola a página sozinho para carregar todo o conteúdo.',
    captureRecTitle: 'Gravação manual',
    captureRecBadge: 'INTERATIVO',
    captureRecDesc: 'Você clica e rola na página; o Pluck salva tudo o que aparecer até você parar.',
    helpSecCaptures: 'CAPTURA',
    helpSecNotCaptures: 'NÃO CAPTURA',
    helpSecLimits: 'LIMITES GERAIS',
    helpBtnBack: 'Voltar',
    optionsDetected: '+ DETECTADO NA PÁGINA',
    optionsSiteTitle: 'Opções de Site inteiro',
    optionsSiteSub: 'Defina até onde o Pluck segue os links internos do site.',
    optionsMediaTitle: 'Opções de Mídias',
    optionsMediaSub: 'Escolha os tipos e limites de mídia a extrair.',
    optionsScrollTitle: 'Opções de Rolagem',
    optionsScrollSub: 'Defina até onde o Pluck deve rolar a página.',
    scrollBtnPrefix: 'Rolagem:',
    scrollChoice10: '10 telas',
    scrollChoice30: '30 s',
    scrollChoiceUnlimited: 'Sem limite',
    scrollConfigAria: 'Configurar limite de rolagem',
    scrollCard10Title: 'Rolar até 10 telas',
    scrollCard10Desc: 'Ideal para a maioria dos sites, cobrindo os posts e seções principais.',
    scrollCard30Title: 'Rolar por tempo (30 segundos)',
    scrollCard30Desc: 'Continua rolando por 30 segundos e depois inicia o salvamento.',
    scrollCardUnlimTitle: 'Sem limite (até o fim)',
    scrollCardUnlimDesc: 'Rola até não haver mais conteúdo novo ou até você clicar em Parar.',
    scrollSiteRowTitle: 'Limite de rolagem por página',
    infiniteScrollWarning: 'Rolagem infinita detectada: captura limitada a 10 telas para evitar travamento.',
    optMaxPages: 'QUANTIDADE MÁXIMA DE PÁGINAS',
    optDepth: 'PROFUNDIDADE DE LINKS',
    optSubdomains: 'Incluir subdomínios',
    optSubdomainsDesc: 'Segue também endereços como blog.site.com',
    optMediaTypes: 'TIPOS DE MÍDIA A EXTRAIR',
    mediaImgTitle: 'Imagens',
    mediaSvgTitle: 'Vetores SVG',
    mediaSvgSub: 'Ícones e ilustrações',
    mediaVidTitle: 'Vídeos',
    mediaVidSub: 'MP4, WebM (sem DRM)',
    mediaAudTitle: 'Áudios',
    optMediaMaxCount: 'QUANTIDADE MÁXIMA',
    optMediaMaxSize: 'TAMANHO MÁXIMO POR ARQUIVO',
    pagesSuffix: 'pág',
    level1: '1 nível',
    levelsN: '2 níveis',
    unlimited: 'Sem limite',
    btnSaveOptions: 'Salvar e voltar',
    downStarting: 'Iniciando captura…',
    lblPages: 'Páginas:',
    lblResources: 'Recursos:',
    lblVolume: 'Volume transferido:',
    lblElapsed: 'Tempo decorrido:',
    scrollNote: 'Rolando a página para carregar o conteúdo…',
    lblScrollPos: 'Posição vertical:',
    lblScrollImgs: 'Imagens ativadas:',
    lblScrollSteps: 'Passos de rolagem:',
    analisandoTitle: 'Varrendo',
    analisandoSub: 'Mapeando páginas e recursos…',
    lblDiscoveredPages: 'Páginas descobertas:',
    lblFoundRes: 'Recursos encontrados:',
    recActiveEyebrow: 'GRAVAÇÃO ATIVA NA PÁGINA',
    recActiveTitle: 'Interaja com a página',
    recActiveDesc: 'Abra menus, clique nas abas da própria página e role. O que aparecer entra na cópia.',
    recTimeLabel: 'TEMPO GRAVADO',
    recInteractionsSub: 'Interações e cliques capturados ao vivo',
    recOnlyThisPageStrong: 'Só nesta página:',
    recOnlyThisPageBody: ' se você mudar de endereço ou de aba, a gravação para e você escolhe entre salvar o que já gravou ou recomeçar.',
    recErrEyebrow: 'PÁGINA ALTERADA',
    recErrTitle: 'Você saiu da página',
    recErrPreserved: 'Gravação preservada:',
    recErrSub: 'Salve o que já gravou ou recomece na página original.',
    prontoSuper: 'ARQUIVAMENTO CONCLUÍDO',
    prontoTitle: 'Página arquivada!',
    prontoZipDesc: 'O arquivo ZIP foi gerado e está pronto para uso offline.',
    prontoZipBadge: 'CÓPIA FIEL',
    prontoZipExpl: 'Abre com dois cliques em qualquer navegador sem precisar de internet ou programas especiais.',
    prontoHtmlDesc: 'O arquivo HTML foi gerado e já pode ser aberto.',
    prontoHtmlBadge: 'ARQUIVO ÚNICO',
    prontoHtmlExpl: 'Abre com dois cliques em qualquer navegador. As imagens são carregadas do site original, então precisa de internet.',
    prontoAvailStrong: 'Disponível nesta janela:',
    prontoAvailBody: ' O arquivo fica guardado enquanto o painel estiver aberto.',
    erroTitle: 'Esta página não pode ser arquivada',
    erroSub: 'O navegador não deixa extensões lerem páginas internas, como configurações e lojas de extensões.',
    erroProtocol: 'Abra um site comum nesta aba (http, https ou um arquivo local) para arquivar.',
    semAcessoTitle: 'Endereço da aba oculto',
    semAcessoDetail: 'O navegador não informou o endereço desta aba ao Pluck.',
    permTitle: 'Permissão necessária',
    permScopeDefault: 'Para o modo Site inteiro',
    loginTitle: 'Área com login',
    loginSub: 'O Pluck apaga senhas e dados de formulário antes de salvar.',
    loginConsent: 'Estou ciente e autorizo o salvamento do conteúdo visível.',
    btnStartArchiving: 'Começar a arquivar',
    btnDownloadHtml: 'Baixar HTML Autossuficiente',
    btnDownloadSite: 'Baixar Site Completo',
    btnDownloadMedia: 'Baixar Galeria de Mídias',
    btnStartRecording: 'Iniciar gravação manual',
    btnStopRecording: 'Parar gravação e salvar',
    btnSaveRecorded: 'Salvar o que já gravei',
    btnRestart: 'Recomeçar',
    btnRetry: 'Tentar de novo',
    btnBack: 'Voltar',
    btnBackToStart: 'Voltar ao início (descarta o arquivo)',
    btnDownloadAgain: 'Baixar novamente',
    btnStopScroll: 'Parar rolagem',
    btnCancel: 'Cancelar',
    btnGrantPerm: 'Permitir e continuar',
    btnLoginContinue: 'Continuar e arquivar',
    btnOpenFolder: 'Abrir pasta de downloads',
    footerNote: 'Processamento 100% local no seu navegador'
  },
  en: {
    pageTitle: 'Pluck — Side Panel',
    panelAria: 'Pluck Side Panel',
    githubAria: 'Open repository on GitHub',
    settingsAria: 'Language settings',
    settingsTitle: 'LANGUAGE',
    langAuto: 'Automatic',
    langPt: 'Português',
    langEn: 'English',
    chipAria: 'Active tab status',
    noPage: 'No page',
    incompatible: 'Incompatible',
    hidden: 'Hidden',
    heroTitle: 'How do you want to archive?',
    heroSub: 'Choose a capture mode to save this page.',
    modeGroupAria: 'Extraction mode',
    modeZipTitle: 'This page (faithful copy)',
    modeZipBadge: 'DEFAULT',
    modeZipDesc: 'Downloads the visible page with styles, fonts, images and animations to open offline.',
    modeZipNote: 'Captures what loaded in the open tab; everything stays in your browser.',
    modeHtmlTitle: 'HTML only',
    modeHtmlBadge: 'SINGLE FILE',
    modeHtmlDesc: 'A lightweight .html file. Images and videos stay on the site, so it needs internet.',
    modeSiteTitle: 'Entire site',
    modeSiteDesc: 'Follows internal site links (default: up to 20 pages across 2 levels).',
    btnConfigSite: 'OPTIONS →',
    btnConfigSiteAria: 'Entire site options',
    modeImagesTitle: 'Media only',
    modeImagesDesc: 'Images, videos, audio and SVG vectors in separate folders.',
    btnConfigMidias: 'FILTERS →',
    btnConfigMidiasAria: 'Media filters',
    helpBtnZipAria: 'What does This page capture?',
    helpBtnHtmlAria: 'What does HTML only capture?',
    helpBtnSiteAria: 'What does Entire site capture?',
    helpBtnImagesAria: 'What does Media only capture?',
    webglNotice: 'This page uses WebGL/3D: single HTML will be static/incomplete; use This page (faithful copy)',
    captureMethodLabel: 'CAPTURE METHOD',
    captureAutoTitle: 'Automatic',
    captureAutoBadge: 'RECOMMENDED',
    captureAutoDesc: 'Reloads and scrolls the page automatically to load all content.',
    captureRecTitle: 'Manual recording',
    captureRecBadge: 'INTERACTIVE',
    captureRecDesc: 'You click and scroll on the page; Pluck saves everything that appears until you stop.',
    helpSecCaptures: 'CAPTURES',
    helpSecNotCaptures: 'DOES NOT CAPTURE',
    helpSecLimits: 'GENERAL LIMITS',
    helpBtnBack: 'Back',
    optionsDetected: '+ DETECTED ON PAGE',
    optionsSiteTitle: 'Entire site options',
    optionsSiteSub: 'Set how far Pluck follows internal links on the site.',
    optionsMediaTitle: 'Media options',
    optionsMediaSub: 'Choose which media types and limits to extract.',
    optionsScrollTitle: 'Scroll options',
    optionsScrollSub: 'Set how far Pluck should scroll the page.',
    scrollBtnPrefix: 'Scroll:',
    scrollChoice10: '10 screens',
    scrollChoice30: '30 s',
    scrollChoiceUnlimited: 'Unlimited',
    scrollConfigAria: 'Configure scroll limit',
    scrollCard10Title: 'Scroll up to 10 screens',
    scrollCard10Desc: 'Ideal for most sites, covering main sections and posts.',
    scrollCard30Title: 'Scroll by time (30 seconds)',
    scrollCard30Desc: 'Keeps scrolling for 30 seconds and then starts saving.',
    scrollCardUnlimTitle: 'Unlimited (to the bottom)',
    scrollCardUnlimDesc: 'Scrolls until no new content loads or until you click Stop.',
    scrollSiteRowTitle: 'Scroll limit per page',
    infiniteScrollWarning: 'Infinite scroll detected: capture capped at 10 screens to prevent freezing.',
    optMaxPages: 'MAXIMUM NUMBER OF PAGES',
    optDepth: 'LINK DEPTH',
    optSubdomains: 'Include subdomains',
    optSubdomainsDesc: 'Also follows addresses like blog.site.com',
    optMediaTypes: 'MEDIA TYPES TO EXTRACT',
    mediaImgTitle: 'Images',
    mediaSvgTitle: 'SVG Vectors',
    mediaSvgSub: 'Icons and illustrations',
    mediaVidTitle: 'Videos',
    mediaVidSub: 'MP4, WebM (no DRM)',
    mediaAudTitle: 'Audio',
    optMediaMaxCount: 'MAXIMUM COUNT',
    optMediaMaxSize: 'MAX FILE SIZE',
    pagesSuffix: 'pages',
    level1: '1 level',
    levelsN: '2 levels',
    unlimited: 'Unlimited',
    btnSaveOptions: 'Save and go back',
    downStarting: 'Starting capture…',
    lblPages: 'Pages:',
    lblResources: 'Resources:',
    lblVolume: 'Transferred:',
    lblElapsed: 'Elapsed time:',
    scrollNote: 'Scrolling the page to load content…',
    lblScrollPos: 'Vertical position:',
    lblScrollImgs: 'Activated images:',
    lblScrollSteps: 'Scroll steps:',
    analisandoTitle: 'Scanning',
    analisandoSub: 'Mapping pages and resources…',
    lblDiscoveredPages: 'Discovered pages:',
    lblFoundRes: 'Resources found:',
    recActiveEyebrow: 'RECORDING ACTIVE ON PAGE',
    recActiveTitle: 'Interact with the page',
    recActiveDesc: 'Open menus, click tabs on the page and scroll. Everything loaded enters the copy.',
    recTimeLabel: 'RECORDED TIME',
    recInteractionsSub: 'Live interactions and clicks captured',
    recOnlyThisPageStrong: 'Only on this page:',
    recOnlyThisPageBody: ' if you change address or tab, recording stops and you can save what was recorded or restart.',
    recErrEyebrow: 'PAGE CHANGED',
    recErrTitle: 'You left the page',
    recErrPreserved: 'Preserved recording:',
    recErrSub: 'Save what you already recorded or restart on the original page.',
    prontoSuper: 'ARCHIVING COMPLETE',
    prontoTitle: 'Page archived!',
    prontoZipDesc: 'The ZIP file was generated and is ready for offline use.',
    prontoZipBadge: 'FAITHFUL COPY',
    prontoZipExpl: 'Opens with a double-click in any browser without internet or special software.',
    prontoHtmlDesc: 'The HTML file was generated and is ready to open.',
    prontoHtmlBadge: 'SINGLE FILE',
    prontoHtmlExpl: 'Opens with a double-click in any browser. Images load from the original site, so internet is required.',
    prontoAvailStrong: 'Available in this window:',
    prontoAvailBody: ' The file stays in memory while this panel remains open.',
    erroTitle: 'This page cannot be archived',
    erroSub: 'The browser does not allow extensions to read internal pages, such as settings and extension stores.',
    erroProtocol: 'Open a regular website in this tab (http, https or a local file) to archive.',
    semAcessoTitle: 'Tab address hidden',
    semAcessoDetail: 'The browser did not share this tab address with Pluck.',
    permTitle: 'Permission required',
    permScopeDefault: 'For Entire site mode',
    loginTitle: 'Login area',
    loginSub: 'Pluck removes passwords and form data before saving.',
    loginConsent: 'I understand and authorize saving the visible content.',
    btnStartArchiving: 'Start archiving',
    btnDownloadHtml: 'Download Self-Contained HTML',
    btnDownloadSite: 'Download Entire Site',
    btnDownloadMedia: 'Download Media Gallery',
    btnStartRecording: 'Start recording',
    btnStopRecording: 'Stop recording and save',
    btnSaveRecorded: 'Save what I recorded',
    btnRestart: 'Restart',
    btnRetry: 'Try again',
    btnBack: 'Back',
    btnBackToStart: 'Back to start (discards file)',
    btnDownloadAgain: 'Download again',
    btnStopScroll: 'Stop scrolling',
    btnCancel: 'Cancel',
    btnGrantPerm: 'Allow and continue',
    btnLoginContinue: 'Continue and archive',
    btnOpenFolder: 'Open downloads folder',
    footerNote: '100% local processing in your browser'
  }
} as const;

export type I18nKey = keyof typeof DICT.pt;

export function t(key: I18nKey, lang: LangCode = resolveLang()): string {
  return DICT[lang][key] ?? DICT.pt[key];
}

export function applyDomTranslations(lang: LangCode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.title = t('pageTitle', lang);

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n') as I18nKey | null;
    if (key && key in DICT[lang]) {
      el.textContent = t(key, lang);
    }
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria') as I18nKey | null;
    if (key && key in DICT[lang]) {
      el.setAttribute('aria-label', t(key, lang));
    }
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title') as I18nKey | null;
    if (key && key in DICT[lang]) {
      el.setAttribute('title', t(key, lang));
    }
  });
}
