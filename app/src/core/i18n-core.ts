// Textos que o core produz e que chegam à tela (progresso, erros, sessão, página do shim).
// O idioma vem da UI, já resolvido: 'pt' = português; qualquer outro valor = inglês.
export type CoreLang = 'pt' | 'en';

export function coreLang(lang?: string | null): CoreLang {
  return lang === 'pt' ? 'pt' : 'en';
}

const TEXT = {
  pt: {
    emptyHtml: 'Conteúdo HTML da página vazio ou insuficiente para captura (mínimo de 50 caracteres com estrutura <html> válida).',
    styleProgress: 'Estilo: {0}',
    imageProgress: 'Imagem: {0}',
    scrollDone: 'Rolagem concluída: {0} px de {1} px',
    mainDomEmpty: 'Falha crítica no Modo Fiel: DOM da página principal vazio ou inacessível ({0}).',
    zipProgress: 'Montando ZIP: {0}/{1} arquivos ({2})',
    sessionLeft: 'A gravação vale só para a página onde começou. Você saiu de {0}.',
    shimTitle: 'Redirecionamento interrompido',
    shimBlocked: 'Bloqueado recurso externo não mapeado:',
    debuggerApi: 'API chrome.debugger não disponível.',
    attachFail: 'Falha ao anexar depurador CDP: {0}',
    shimBody: 'A copia offline nao tem sessao e o app recarregou a pagina varias vezes em seguida. Feche esta aba e abra a copia de novo.'
  },
  en: {
    emptyHtml: 'Page HTML is empty or too short to capture (minimum 50 characters with a valid <html> structure).',
    styleProgress: 'Style: {0}',
    imageProgress: 'Image: {0}',
    scrollDone: 'Scroll complete: {0} px of {1} px',
    mainDomEmpty: 'Critical failure in Faithful Mode: main page DOM is empty or unreachable ({0}).',
    zipProgress: 'Building ZIP: {0}/{1} files ({2})',
    sessionLeft: 'The recording only covers the page where it started. You left {0}.',
    shimTitle: 'Redirect interrupted',
    shimBlocked: 'Blocked unmapped external resource:',
    debuggerApi: 'chrome.debugger API not available.',
    attachFail: 'Failed to attach CDP debugger: {0}',
    shimBody: 'The offline copy has no session and the app reloaded the page several times in a row. Close this tab and open the copy again.'
  }
};

export type CoreKey = keyof typeof TEXT.pt;

// Substitui {0}, {1}... pelos argumentos. Chave ausente em EN cai para PT só se faltar (o teste garante paridade).
export function ct(key: CoreKey, lang: CoreLang, ...args: Array<string | number>): string {
  let s: string = TEXT[lang][key] ?? TEXT.en[key];
  args.forEach((a, i) => { s = s.split('{' + i + '}').join(String(a)); });
  return s;
}

export const CORE_TEXT = TEXT;
