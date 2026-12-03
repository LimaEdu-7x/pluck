import { describe, it, expect } from 'vitest';
import { generateExitWarningHtml } from './ui/exit-warning';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Varredura: nenhum literal em português em app/src pode chegar à tela no idioma EN.
// Fora da varredura: testes, console.* (log de desenvolvedor), comentários e identificadores (sem_acesso, gravacaoErroTitle).
const ROOT = __dirname;
// Dicionários PT/EN e geradores com bloco PT (o EN é conferido pelas saídas EN e pelos testes de dicionário)
// Dicionários PT/EN e geradores com bloco PT (o EN é conferido pelas saídas EN e pelos testes de dicionário)
const ALLOW_FILES = new Set([
  'ui/i18n.ts',
  'core/i18n-core.ts',
  'core/faithful/opener-scripts.ts',
  'ui/exit-warning.ts' // dicionário PT/EN do aviso de saída: conferido pela saída EN no teste abaixo
]);
// Pasta inteira fora da varredura: a UI só chama pageHtmlModule.run; título, descrição e analyze() dos módulos não são desenhados
const ALLOW_DIRS = ['modules/'];
// Texto que nenhuma tela mostra: documentado, não traduzido
const ALLOW_LINES: Array<[string, RegExp]> = [
  ['core/security/url-guard.ts', /reason:/], // motivos vão só para omittedAssets.reasons, que a UI não lê
  ['core/capture/capture-engine.ts', /omittedReasons\.push/], // idem
  ['core/capture/capture-engine.ts', /\/\* Falha ao importar CSS/], // comentário dentro do CSS gerado
  ['core/sanitizer/index.ts', /DOMParser/], // erro de programador (Service Worker)
  ['core/faithful/cdp-recorder.ts', /\[CDP Recorder\]/], // console.warn em várias linhas (log de dev)
  ['ui/sidepanel.ts', /includes\('Download'\)/] // compara com a mensagem em inglês que o Chrome devolve
];

const L = 'A-Za-zÀ-ÿ';
const PT = new RegExp(`(?<![${L}])(Sem|Gravando|gravando|Gravação|gravação|Compactando|Salvar|Parar|Pular|Voltar|Abra|Abrir|Erro|Falha|Página|páginas|não|Não|Aba|Pasta|Próximo|Rolagem|Baixando|Concluído|concluído|concluída|Processando|Analisando|Conexão|Permissão|Depuração|Aguarde|Tente|Clique|Fechar|Opções|Ajuda|Cancelar|Limite|arquivos|mídia|Mídia|Imagens|Vetores|Vídeos|Áudios|segundos|minutos|interações|Galeria|Loja|Domínio|Vinculad|Rastreia|Captura|capturad|Você|você|está|são|pode|seu|sua|Esta|Este|Nenhum|nenhuma|Carregando|Verificando|Permitir|Recurso|recurso|respondeu|durante|Download|Pronto|Gerar|Montar|sem URL)(?![${L}])`);
const IDENT = /^[a-z][A-Za-z0-9_.:-]*$|^[A-Z][A-Za-z]*Error$/;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.ts') && !name.endsWith('.test.ts')) out.push(p);
  }
  return out;
}

function literals(code: string): string[] {
  const out: string[] = [];
  const re = /'([^'\n]*)'|"([^"\n]*)"|`([^`\n]*)`/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) out.push(m[1] ?? m[2] ?? m[3] ?? '');
  return out;
}

export function sweepHits(): string[] {
  const found: string[] = [];
  for (const file of walk(ROOT)) {
    const rel = relative(ROOT, file).split(sep).join('/');
    if (ALLOW_FILES.has(rel) || ALLOW_DIRS.some((d) => rel.startsWith(d))) continue;
    readFileSync(file, 'utf8').split('\n').forEach((raw, i) => {
      const line = raw.endsWith(String.fromCharCode(13)) ? raw.slice(0, -1) : raw;
      const t = line.trim();
      if (!t || t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return;
      if (/console\.(warn|error|log|info|debug)\(/.test(line)) return;
      if (ALLOW_LINES.some(([f, re]) => f === rel && re.test(line))) return;
      const code = line.replace(/\s\/\/.*$/, '');
      for (const lit of literals(code)) {
        if (IDENT.test(lit)) continue;
        if (PT.test(lit)) found.push(`${rel}:${i + 1}: ${lit.slice(0, 90)}`);
      }
    });
  }
  return found;
}

describe('varredura i18n: nenhum português visível em EN', () => {
  it('app/src não tem literal em português fora da lista permitida', () => {
    const found = sweepHits();
    expect(found, found.join('\n')).toEqual([]);
  });
});

describe('aviso de saída: saída EN sem português', () => {
  it('generateExitWarningHtml em en não traz palavra portuguesa', () => {
    const html = generateExitWarningHtml({ targetUrl: 'https://example.com/x', lang: 'en' } as any);
    expect(html.match(new RegExp(`(?<![${'A-Za-zÀ-ÿ'}])(Você|Página|Voltar|Abrir|não|Esta|Este|Saindo)(?![A-Za-zÀ-ÿ])`))).toBeNull();
  });
});
