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
    waitingTab: 'Aguardando aba…',
    webPageFallback: 'Página Web',
    protectedPageShort: 'Página protegida',
    protectedPageReason: 'Esta página não pode ser capturada porque é protegida pelo navegador.',
    localFileShort: 'Arquivo local',
    localFileReason: 'Esta página não pode ser capturada porque arquivos locais não são acessíveis diretamente.',
    pdfShort: 'PDF não suportado',
    pdfReason: 'Arquivos PDF não podem ser capturados pelo Pluck.',
    loading: 'Carregando…',
    httpsSecure: 'HTTPS (Seguro)',
    httpInsecure: 'HTTP (Não seguro)',
    systemPage: 'Sistema',
    hiddenUrlInfo: 'URL oculta pelo navegador · Permissão necessária',
    startingScroll: 'Iniciando a rolagem da página…',
    startingCaptureRes: 'Iniciando captura de recursos…',
    milestoneStart: 'Iniciando captura',
    milestoneDone: 'Captura concluída',
    milestonePct: '{pct}% concluído',
    scrollPctPattern: '{cur} de {max} px ({pct}%)',
    scrollStepNotePattern: 'Passo {step} · {ms} ms por passo de rolagem',
    scrollPosPattern: '{cur} px de {max} px',
    scrollImgsPattern: '{n} imagens carregadas pelo DOM',
    scrollStepsPattern: '{n} passos de rolagem',
    downPctPattern: '{pct}% CONCLUÍDO',
    processingItem: 'Processando: {item}',
    pagRestrita: 'PÁGINA RESTRITA',
    semPaginaCaps: 'SEM PÁGINA',
    paginaProtegidaCaps: 'PÁGINA PROTEGIDA',
    carregandoRecursos: 'CARREGANDO RECURSOS',
    conectadoAba: 'CONECTADO À ABA',
    httpInseguro: 'HTTP INSEGURO',
    recursosSalvos0: '0 RECURSOS SALVOS',
    salvandoHtml: 'Salvando o HTML…',
    processamentoFflate: 'Processamento local fflate',
    arquivoGerado: 'Arquivo gerado',
    entregandoArquivo: 'Entregando arquivo…',
    nenhumaAba: 'Nenhuma aba ativa',
    capturaInterrompidaDepuracao: 'A captura foi interrompida porque a depuração foi encerrada.',
    semPagina: 'Sem página',
    paginaProtegida: 'Página protegida',
    semAcesso: 'Sem acesso',
    navegadorSemAba: 'O navegador não informou o endereço desta aba ao Pluck.',
    paginaProtegidaDetalhe: 'Esta página não pode ser capturada porque é protegida pelo navegador.',
    avisoStatusPagina: 'A página respondeu {status}.',
    avisoFalhas: '{failed} de {total} páginas falharam.',
    avisoConexao: 'A conexão caiu durante a captura.',
    lojaExterna: '(Loja Externa)',
    dominioVinculado: '(Domínio Vinculado)',
    modoDescEsta: 'Captura fiel da aba atual com recursos renderizados no DOM.',
    modoDescVinculadas: 'Rastreia a página atual e páginas internas de primeiro nível.',
    modoDescSite: 'Rastreia todo o domínio com limites de segurança configuráveis.',
    resumoAbaUnica: 'Captura restrita à aba ativa (1 página)',
    resumoLimite: 'Varredura limitada a até {pages} páginas ou {mb} MB',
    abaFechada: 'A aba foi fechada durante a captura.',
    abaOutroSite: 'A aba foi para outro site durante a captura.',
    gravandoNos: 'Gravando nós do DOM e dependências',
    semUrl: 'sem URL',
    docVazio: 'O documento HTML da página ativa está vazio ou inacessível ({url}).',
    compactando: 'Compactando',
    montandoZip: 'Montando ZIP',
    compactandoGravacao: 'Compactando gravação…',
    compactandoItens: 'Compactando…',
    compactandoSessao: 'Compactando recursos capturados na sessão',
    gravandoMidia: 'Gravando mídia…',
    galeriaMidias: 'Galeria de mídias',
    proximoRecurso: 'Próximo recurso',
    processandoGravados: 'Processando recursos gravados…',
    paginaPadrao: 'Página',
    paginaGravada: 'Página Gravada',
    downloadConcluido: 'Download concluído',
    falhaDownload: 'Falha no download',
    falhaIniciarDownload: 'Falha ao iniciar o download: identificador não retornado pelo navegador.',
    gravandoArquivo: 'Gravando arquivo no disco…',
    downloadInterrompido: 'Download interrompido',
    downloadInterrompidoNav: 'Download interrompido pelo navegador.',
    abaAtivaOculta: 'Aba ativa (identificação oculta)',
    urlOcultaPermissao: 'URL oculta pelo navegador · Permissão necessária',
    paginaWeb: 'Página Web',
    depuracaoEncerrada: 'Depuração encerrada',
    countOfTotal: '{cur} de {tot}',
    pagesSingle: '1 página',
    pagesPlural: '{n} páginas',
    mappedResPattern: '{n} recursos mapeados no domínio',
    analyzingCurrentPage: 'Analisando a página atual…',
    analyzingDomain: 'Mapeando links internos do domínio…',
    archivedStampPrefix: 'ARQUIVADO',
    fileSizePrefix: 'Tamanho do arquivo:',
    oneHtmlFile: '1 arquivo .html',
    noneWord: 'Nenhum',
    secondsSuffix: 'segundos',
    secondsElapsedSuffix: 'segundos decorridos',
    extractionDone: 'EXTRAÇÃO CONCLUÍDA',
    mediaExtractedTitle: 'Mídias extraídas!',
    mediaExtractedDesc: 'O arquivo ZIP com as mídias está pronto para download.',
    mediaBadge: 'MÍDIAS',
    mediaExpl: 'Abra o ZIP para ver os arquivos organizados em pastas (imagens, vetores, vídeos e áudios).',
    siteArchivedTitle: 'Site arquivado!',
    siteArchivedDesc: 'O arquivo ZIP do site está pronto para navegação offline.',
    siteExpl: 'Extraia o ZIP e abra o arquivo abrir.bat para navegar pelo site offline.',
    permScopeDomain: 'Para o modo Site inteiro em {host}',
    permBodyPrefix: 'Para seguir os links internos de',
    permDomainDefault: 'este domínio',
    permBodySuffix: ', o navegador precisa liberar o acesso do Pluck a ele. Nada sai do seu navegador.',
    addressPrefix: 'Endereço:',
    internalBrowserPage: 'Esta é uma página interna do navegador.',
    tabClosedSuper: 'ABA FECHADA',
    tabClosedTitle: 'A aba foi fechada',
    tabClosedMsg: 'A aba foi fechada durante a captura.',
    siteChangedSuper: 'SITE ALTERADO',
    siteChangedTitle: 'A aba foi para outro site',
    siteChangedMsg: 'A aba foi para outro site durante a captura.',
    interruptedSub: 'Salve o que já capturou ou recomece.',
    interruptedPreserved: 'Captura preservada:',
    btnStopAndSave: 'Parar e salvar o que já baixou',
    stampGenHtml: 'GERAR HTML',
    stampGenZip: 'GERAR ZIP',
    btnSkipScroll: 'Pular rolagem',
    btnSkipMedia: 'Pular esta mídia',
    btnSkipPage: 'Pular esta página',
    btnOpenHtml: 'Abrir Arquivo HTML',
    btnOpenZip: 'Abrir Arquivo ZIP',
    btnStopAndSaveRec: 'Parar e Salvar',
    btnSaveCaptured: 'Salvar o que já capturei',
    btnRestartOrig: 'Recomeçar na página original',
    btnTabRestricted: 'Acesso à aba restrito',
    noteGrantTabPerm: 'Conceda permissão no navegador para identificar esta aba',
    btnWaitingTab: 'Aguardando aba compatível',
    noteChangeTab: 'Mude de aba ou volte ao início para tentar novamente',
    btnGrantPermFull: 'Conceder Permissão e Continuar',
    btnDenyCancel: 'Recusar e Cancelar',
    btnProceedSanitized: 'Prosseguir com Higienização',
    noteCloseToCancel: 'Para cancelar com segurança, feche este painel',
    errSaveTitle: 'Falha ao salvar arquivo',
    errDownloadInterrupted: 'O download foi interrompido pelo navegador.',
    errNoMediaTitle: 'Nenhuma mídia encontrada',
    errNoMediaDetail: 'Nenhuma mídia encontrada nesta página',
    errDebugDetachedTitle: 'Depuração encerrada',
    errDebugDetachedDetail: 'A captura foi interrompida porque a depuração foi encerrada.',
    errDocCaptureTitle: 'Falha na Captura do Documento',
    errDocCaptureDetail: 'O documento HTML da página não pôde ser obtido ou está vazio.',
    errSaveRecTitle: 'Falha ao Salvar Gravação',
    errSaveRecDetail: 'Não foi possível empacotar os recursos gravados.',
    semAcessoWithTitle: 'O navegador não informou o endereço de "{title}" ao Pluck.',
    semAcessoNeedTabs: 'O Pluck precisa da permissão de abas (tabs) para ler o endereço desta aba.',
    recErrMsgPattern: 'A gravação vale só para a página onde começou. Você saiu de {origin} para outro endereço.',
    recErrOriginFallback: 'endereço original',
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
    prontoHowToOpenLabel: 'O QUE FAZER AGORA',
    prontoFileDetailsLabel: 'DETALHES DO ARQUIVO',
    prontoZipDesc: 'O arquivo ZIP foi gerado e está pronto para uso offline.',
    prontoZipBadge: 'CÓPIA FIEL',
    prontoZipExpl: 'Extraia o ZIP e abra o arquivo abrir.bat para ver a cópia offline no navegador.',
    prontoHtmlDesc: 'O arquivo HTML foi gerado e já pode ser aberto.',
    prontoHtmlBadge: 'ARQUIVO ÚNICO',
    prontoHtmlExpl: 'Abra o arquivo .html direto no navegador. As imagens continuam no site original, então precisa de internet.',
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
    btnBackHome: 'Voltar ao início',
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
    waitingTab: 'Waiting for tab…',
    webPageFallback: 'Web Page',
    protectedPageShort: 'Protected page',
    protectedPageReason: 'This page cannot be captured because it is protected by the browser.',
    localFileShort: 'Local file',
    localFileReason: 'This page cannot be captured because local files are not directly accessible.',
    pdfShort: 'PDF not supported',
    pdfReason: 'PDF files cannot be captured by Pluck.',
    loading: 'Loading…',
    httpsSecure: 'HTTPS (Secure)',
    httpInsecure: 'HTTP (Not secure)',
    systemPage: 'System',
    hiddenUrlInfo: 'URL hidden by browser · Permission required',
    startingScroll: 'Starting page scroll…',
    startingCaptureRes: 'Starting resource capture…',
    milestoneStart: 'Starting capture',
    milestoneDone: 'Capture complete',
    milestonePct: '{pct}% complete',
    scrollPctPattern: '{cur} of {max} px ({pct}%)',
    scrollStepNotePattern: 'Step {step} · {ms} ms per scroll step',
    scrollPosPattern: '{cur} px of {max} px',
    scrollImgsPattern: '{n} images loaded in DOM',
    scrollStepsPattern: '{n} scroll steps',
    downPctPattern: '{pct}% COMPLETE',
    processingItem: 'Processing: {item}',
    pagRestrita: 'RESTRICTED PAGE',
    semPaginaCaps: 'NO PAGE',
    paginaProtegidaCaps: 'PROTECTED PAGE',
    carregandoRecursos: 'LOADING RESOURCES',
    conectadoAba: 'CONNECTED TO TAB',
    httpInseguro: 'INSECURE HTTP',
    recursosSalvos0: '0 RESOURCES SAVED',
    salvandoHtml: 'Saving HTML…',
    processamentoFflate: 'Local fflate processing',
    arquivoGerado: 'File generated',
    entregandoArquivo: 'Delivering file…',
    nenhumaAba: 'No active tab',
    capturaInterrompidaDepuracao: 'The capture was interrupted because debugging ended.',
    semPagina: 'No page',
    paginaProtegida: 'Protected page',
    semAcesso: 'No access',
    navegadorSemAba: 'The browser did not share this tab address with Pluck.',
    paginaProtegidaDetalhe: 'This page cannot be captured because the browser protects it.',
    avisoStatusPagina: 'The page responded {status}.',
    avisoFalhas: '{failed} of {total} pages failed.',
    avisoConexao: 'The connection dropped during the capture.',
    lojaExterna: '(External store)',
    dominioVinculado: '(Linked domain)',
    modoDescEsta: 'Faithful capture of the current tab, with resources rendered in the DOM.',
    modoDescVinculadas: 'Tracks the current page and first-level internal pages.',
    modoDescSite: 'Tracks the whole domain, with configurable safety limits.',
    resumoAbaUnica: 'Capture limited to the active tab (1 page)',
    resumoLimite: 'Scan limited to up to {pages} pages or {mb} MB',
    abaFechada: 'The tab was closed during the capture.',
    abaOutroSite: 'The tab moved to another site during the capture.',
    gravandoNos: 'Recording DOM nodes and dependencies',
    semUrl: 'no URL',
    docVazio: 'The HTML document of the active page is empty or inaccessible ({url}).',
    compactando: 'Compressing',
    montandoZip: 'Building ZIP',
    compactandoGravacao: 'Compressing recording…',
    compactandoItens: 'Compressing…',
    compactandoSessao: 'Compressing resources captured in the session',
    gravandoMidia: 'Recording media…',
    galeriaMidias: 'Media gallery',
    proximoRecurso: 'Next resource',
    processandoGravados: 'Processing recorded resources…',
    paginaPadrao: 'Page',
    paginaGravada: 'Recorded page',
    downloadConcluido: 'Download complete',
    falhaDownload: 'Download failed',
    falhaIniciarDownload: 'Could not start the download: the browser returned no identifier.',
    gravandoArquivo: 'Writing file to disk…',
    downloadInterrompido: 'Download interrupted',
    downloadInterrompidoNav: 'Download interrupted by the browser.',
    abaAtivaOculta: 'Active tab (identity hidden)',
    urlOcultaPermissao: 'URL hidden by the browser · Permission needed',
    paginaWeb: 'Web page',
    depuracaoEncerrada: 'Debugging ended',
    countOfTotal: '{cur} of {tot}',
    pagesSingle: '1 page',
    pagesPlural: '{n} pages',
    mappedResPattern: '{n} resources mapped on domain',
    analyzingCurrentPage: 'Analyzing current page…',
    analyzingDomain: 'Mapping internal domain links…',
    archivedStampPrefix: 'ARCHIVED',
    fileSizePrefix: 'File size:',
    oneHtmlFile: '1 .html file',
    noneWord: 'None',
    secondsSuffix: 'seconds',
    secondsElapsedSuffix: 'seconds elapsed',
    extractionDone: 'EXTRACTION COMPLETE',
    mediaExtractedTitle: 'Media extracted!',
    mediaExtractedDesc: 'The media ZIP file is ready to download.',
    mediaBadge: 'MEDIA',
    mediaExpl: 'Open the ZIP to view files organized into folders (images, vectors, videos, and audio).',
    siteArchivedTitle: 'Site archived!',
    siteArchivedDesc: 'The site ZIP file is ready for offline browsing.',
    siteExpl: 'Extract the ZIP and open abrir.bat to browse the captured site offline.',
    permScopeDomain: 'For Entire site mode on {host}',
    permBodyPrefix: 'To follow internal links on',
    permDomainDefault: 'this domain',
    permBodySuffix: ', the browser needs to grant Pluck access to it. Nothing leaves your browser.',
    addressPrefix: 'Address:',
    internalBrowserPage: 'This is an internal browser page.',
    tabClosedSuper: 'TAB CLOSED',
    tabClosedTitle: 'The tab was closed',
    tabClosedMsg: 'The tab was closed during capture.',
    siteChangedSuper: 'SITE CHANGED',
    siteChangedTitle: 'The tab navigated to another site',
    siteChangedMsg: 'The tab navigated to another site during capture.',
    interruptedSub: 'Save what was captured or restart.',
    interruptedPreserved: 'Preserved capture:',
    btnStopAndSave: 'Stop and save downloaded files',
    stampGenHtml: 'BUILD HTML',
    stampGenZip: 'BUILD ZIP',
    btnSkipScroll: 'Skip scrolling',
    btnSkipMedia: 'Skip this media',
    btnSkipPage: 'Skip this page',
    btnOpenHtml: 'Open HTML File',
    btnOpenZip: 'Open ZIP File',
    btnStopAndSaveRec: 'Stop and Save',
    btnSaveCaptured: 'Save what I captured',
    btnRestartOrig: 'Restart on original page',
    btnTabRestricted: 'Tab access restricted',
    noteGrantTabPerm: 'Grant browser permission to identify this tab',
    btnWaitingTab: 'Waiting for compatible tab',
    noteChangeTab: 'Switch tabs or go back to start to try again',
    btnGrantPermFull: 'Grant Permission and Continue',
    btnDenyCancel: 'Decline and Cancel',
    btnProceedSanitized: 'Proceed with Sanitization',
    noteCloseToCancel: 'To cancel safely, close this panel',
    errSaveTitle: 'Failed to save file',
    errDownloadInterrupted: 'The download was interrupted by the browser.',
    errNoMediaTitle: 'No media found',
    errNoMediaDetail: 'No media found on this page',
    errDebugDetachedTitle: 'Debugging detached',
    errDebugDetachedDetail: 'Capture was interrupted because debugging was detached.',
    errDocCaptureTitle: 'Document Capture Failed',
    errDocCaptureDetail: 'The page HTML document could not be retrieved or is empty.',
    errSaveRecTitle: 'Failed to Save Recording',
    errSaveRecDetail: 'Could not package the recorded resources.',
    semAcessoWithTitle: 'The browser did not share the address of "{title}" with Pluck.',
    semAcessoNeedTabs: 'Pluck needs the tabs permission to read this tab address.',
    recErrMsgPattern: 'Recording only applies to the page where it started. You left {origin} for another address.',
    recErrOriginFallback: 'original address',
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
    prontoHowToOpenLabel: 'WHAT TO DO NOW',
    prontoFileDetailsLabel: 'FILE DETAILS',
    prontoZipDesc: 'The ZIP file was generated and is ready for offline use.',
    prontoZipBadge: 'FAITHFUL COPY',
    prontoZipExpl: 'Extract the ZIP and open abrir.bat to view the offline copy in your browser.',
    prontoHtmlDesc: 'The HTML file was generated and is ready to open.',
    prontoHtmlBadge: 'SINGLE FILE',
    prontoHtmlExpl: 'Open the .html file directly in your browser. Images load from the original site, so internet is required.',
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
    btnBackHome: 'Back to start',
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

export function tf(
  key: I18nKey,
  vars: Record<string, string | number>,
  lang: LangCode = resolveLang()
): string {
  let text = t(key, lang);
  for (const [k, v] of Object.entries(vars)) {
    text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
  }
  return text;
}

export function formatLocaleNumber(n: number, lang: LangCode = resolveLang()): string {
  return n.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US');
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

// Chaves de texto que a UI compara com o próprio texto gerado (vale em qualquer idioma)
export function isZipStageText(text: string): boolean {
  return ['montandoZip', 'compactando'].some((k) => (['pt', 'en'] as LangCode[]).some((l) => text.includes(t(k as I18nKey, l))));
}
