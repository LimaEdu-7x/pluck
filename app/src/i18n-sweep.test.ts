import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { generateExitWarningHtml } from './ui/exit-warning';

// Varredura estrutural: todo texto que pode chegar à tela no idioma EN precisa passar por t()/tf().
// Não se adivinha idioma por palavra: marca-se todo literal com letras que (a) é valor de propriedade
// de tela (title, label, currentItem, retainedText...), (b) é argumento de chamada de tela (textContent=,
// new Error(, onProgress(, setState(...) ou (c) é texto com espaço em arquivo da UI.
// Fora da varredura: testes, console.*, comentários, dicionários (têm PT e EN por desenho) e modules/
// (a UI só chama run; título, descrição e analyze() não são desenhados).
const ROOT = __dirname;
const ALLOW_FILES = new Set(['ui/i18n.ts', 'core/i18n-core.ts', 'core/faithful/opener-scripts.ts', 'ui/exit-warning.ts']);
const ALLOW_DIRS = ['modules/'];
// Linhas que não vão para a tela (documentado): motivos que só vão para omittedAssets.reasons, lidos por nenhuma tela
const ALLOW_LINES: Array<[string, RegExp]> = [
  ['core/security/url-guard.ts', /reason:/],
  ['core/sanitizer/index.ts', /DOMParser/],
  ['core/faithful/cdp-recorder.ts', /\[CDP Recorder\]/],
  ['ui/sidepanel.ts', /includes\('Download'\)/], // compara com a mensagem em inglês que o Chrome devolve
  ['ui/sidepanel.ts', /Debugger was detached/], // comparação com a mensagem em inglês do Chrome
  ['background/index.ts', /PONG/], // resposta de protocolo entre scripts, não é tela
  ['core/faithful/replay-shim.ts', /.*/] // runtime da cópia: respostas falsas para a página copiada, não é tela do Pluck
];

const NL = String.fromCharCode(10);
const LET = 'A-Za-zÀ-ÿ';
const LITERAL = new RegExp("'([^'" + NL + "]*)'|\"([^\"" + NL + "]*)\"|`([^`" + NL + "]*)`", 'g');
const HAS_LETTERS = new RegExp('[' + LET + ']{3,}');
const IDENTIFIER = /^[a-z][a-zA-Z0-9_.-]*$/; // um só token em minúsculas ou camelCase: chave, id ou nome de evento
const TOKEN_TECH = /^([#.][A-Za-z0-9_.#:-]*|#[0-9A-Fa-f]+|-?[0-9.]+(px|s|ms|%|em|rem)?|[a-z0-9#.:_(),%\/-]+)$/; // seletor CSS, cor, medida
const SAME_IN_BOTH = new Set(['Localhost']); // mesma palavra em PT e EN
const isTechnical = (val: string) => val.split(' ').filter(Boolean).every((tok) => TOKEN_TECH.test(tok));
const NOT_TEXT = /[<>{}=]/; // HTML, código ou atribuição
const SINK_PROP = new RegExp('(^|[ ,{(])(currentItem|nextItem|nextDesc|errorTitle|errorDetail|errorMsg|retainedText|statusText|title|label|text|message|msg|reason|description|subtitle|placeholder|shortLabel|fullText|badge|sumText|heading|detail|hint|status)[ ]*:(?!:)');
const SINK_CALL = new RegExp("textContent[ ]*=(?!=)|innerHTML[ ]*=(?!=)|innerText[ ]*=(?!=)|[.]title[ ]*=(?!=)|createTextNode[(]|new Error[(]|warningParts[.]push[(]|onProgress[(]|cleanup[(]|setState[(]|setAttribute[(]'(title|aria-label|placeholder)'");
const T_FIRST_ARG = new RegExp('(^|[^A-Za-z_.])(t|tf|ct)[(][ ]*$');

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.ts') && !name.endsWith('.test.ts')) out.push(p);
  }
  return out;
}

export function sweepHits(): string[] {
  const found: string[] = [];
  for (const file of walk(ROOT)) {
    const rel = relative(ROOT, file).split(sep).join('/');
    if (ALLOW_FILES.has(rel) || ALLOW_DIRS.some((d) => rel.startsWith(d))) continue;
    const isUi = rel.startsWith('ui/');
    readFileSync(file, 'utf8').split(NL).forEach((raw, i) => {
      const line = raw.endsWith(String.fromCharCode(13)) ? raw.slice(0, -1) : raw;
      const t = line.trim();
      if (!t || t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return;
      if (/console[.](warn|error|log|info|debug)[(]/.test(line)) return;
      if (ALLOW_LINES.some(([f, re]) => f === rel && re.test(line))) return;
      const code = line.replace(/[ ]\/\/.*$/, '');
      const sink = SINK_PROP.test(code) || SINK_CALL.test(code);
      LITERAL.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = LITERAL.exec(code))) {
        const val = m[1] ?? m[2] ?? m[3] ?? '';
        if (!HAS_LETTERS.test(val) || IDENTIFIER.test(val) || NOT_TEXT.test(val) || val.includes('://')) continue;
        if (SAME_IN_BOTH.has(val) || isTechnical(val)) continue;
        if (T_FIRST_ARG.test(code.slice(0, m.index))) continue;
        const spaced = isUi && val.includes(' ');
        if (sink || spaced) found.push(`${rel}:${i + 1}: ${val.slice(0, 90)}`);
      }
    });
  }
  return found;
}

describe('varredura i18n: todo texto de tela passa por t() ou tf()', () => {
  it('nenhum literal visível e não traduzido em app/src', () => {
    const found = sweepHits();
    expect(found, found.join(NL)).toEqual([]);
  });
});

describe('aviso de saída: saída EN sem português', () => {
  it('generateExitWarningHtml em en não traz palavra portuguesa', () => {
    const html = generateExitWarningHtml({ targetUrl: 'https://example.com/x', lang: 'en' } as any);
    expect(html).not.toMatch(new RegExp('(Você|Página|Voltar|Abrir|não|Esta|Este|Saindo)'));
  });
});
