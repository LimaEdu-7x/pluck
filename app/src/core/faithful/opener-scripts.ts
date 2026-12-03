// Utilitários para gerar scripts de abertura local e README offline dentro do pacote ZIP
import { coreLang, type CoreLang } from '../i18n-core';

function readmePt(siteTitle: string, siteUrl: string): string {
  return `========================================================================
CLONE FIEL OFFLINE — ${siteTitle.toUpperCase()}
Origem: ${siteUrl}
Gerado com: Pluck v0.9.1 (Extrator Web 100% Local)
========================================================================

COMO VISUALIZAR ESTE CLONE COM FIDELIDADE TOTAL:

1. POR QUE NÃO DAR DUPLO CLIQUE DIRETAMENTE EM "index.html" (file://)?
   Navegadores modernos (Edge, Chrome, Firefox, Safari) bloqueiam módulos
   JavaScript (<script type="module">), fontes tipográficas (WOFF2) e
   requisições assíncronas por padrão de segurança ao rodar sob o protocolo
   file:// (erro de CORS: "URL scheme must be http or https").
   Se aberto com duplo clique direto, o site pode perder animações,
   interações e fontes.

2. COMO ABRIR NO WINDOWS:
   Dê um duplo clique no arquivo:
   -> "abrir.bat"
   Ele inicia um servidor local ultraleve nativo do próprio Windows vinculado
   estritamente ao loopback 127.0.0.1 em uma porta dinâmica não reservada (sem
   precisar instalar Python, Node.js ou qualquer programa) e abre a página
   no seu navegador padrão.

3. COMO ABRIR NO MAC OU LINUX:
   Abra o terminal nesta pasta e execute:
   -> "sh abrir.sh"
   Ele inicia um servidor HTTP local vinculado a 127.0.0.1 em uma porta dinâmica livre.

4. NAVEGAÇÃO ENTRE PÁGINAS E ROTAS:
   Se este pacote foi gerado no modo "Esta página", subpáginas não capturadas
   exibirão uma página de aviso orientando a captura nos modos "Páginas vinculadas"
   ou "Site inteiro". Nos modos vinculados ou site inteiro, todas as páginas
   capturadas podem ser navegadas normalmente com todas as animações preservadas.

5. PRIVACIDADE E SEGURANÇA:
   Este clone contém uma política de segurança (Content-Security-Policy)
   que neutraliza qualquer chamada de telemetria externa, rastreadores ou
   comunicação com servidores remotos. O servidor local vincula-se apenas ao
   endereço loopback 127.0.0.1 e restringe requisições estritamente aos
   arquivos contidos na pasta deste clone. Todo o processamento é 100% local.
========================================================================
`;
}

export function generateReadmeText(siteTitle: string, siteUrl: string, lang: CoreLang = 'en'): string {
  return coreLang(lang) === 'pt' ? readmePt(siteTitle, siteUrl) : readmeEn(siteTitle, siteUrl);
}

function readmeEn(siteTitle: string, siteUrl: string): string {
  return `========================================================================
FAITHFUL OFFLINE CLONE — ${siteTitle.toUpperCase()}
Source: ${siteUrl}
Generated with: Pluck v0.9.1 (100% Local Web Extractor)
========================================================================

HOW TO VIEW THIS CLONE WITH FULL FIDELITY:

1. WHY NOT DOUBLE-CLICK "index.html" DIRECTLY (file://)?
   Modern browsers (Edge, Chrome, Firefox, Safari) block JavaScript modules
   (<script type="module">), web fonts (WOFF2) and asynchronous requests by
   default under the file:// protocol (CORS error: "URL scheme must be http or https").
   If you open it by double-clicking, the site may lose animations,
   interactions and fonts.

2. HOW TO OPEN ON WINDOWS:
   Double-click the file:
   -> "abrir.bat"
   It starts a lightweight local server built into Windows, bound strictly to
   the loopback address 127.0.0.1 on a free dynamic port (no need to install
   Python, Node.js or any other program), and opens the page in your default browser.

3. HOW TO OPEN ON MAC OR LINUX:
   Open a terminal in this folder and run:
   -> "sh abrir.sh"
   It starts a local HTTP server bound to 127.0.0.1 on a free dynamic port.

4. NAVIGATION BETWEEN PAGES AND ROUTES:
   If this package was made in "This page" mode, uncaptured subpages will show
   a notice telling you to capture in "Linked pages" or "Entire site" mode.
   In those modes, all captured pages can be browsed normally with all animations preserved.

5. PRIVACY AND SECURITY:
   This clone contains a security policy (Content-Security-Policy) that blocks
   any external telemetry, trackers or communication with remote servers. The
   local server binds only to the loopback address 127.0.0.1 and restricts
   requests strictly to the files in this clone's folder. All processing is 100% local.
========================================================================
`;
}

export function generateAbrirBat(): string {
  return `@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0abrir.ps1"
`;
}

// Mensagens que o usuário lê no console de abrir.ps1 / abrir.sh e nas respostas do servidor local
const SCRIPT_MSG = {
  pt: {
    title: 'Pluck - Servidor Local para Clone Fiel',
    active: 'Servidor ativo em',
    bound: 'Vinculado exclusivamente a 127.0.0.1 (sem exposicao na rede)',
    dir: 'Diretorio',
    ctrlHint: 'Pressione Ctrl+C para encerrar quando terminar.',
    ctrlC: 'Ctrl+C recebido. Encerrando servidor e liberando porta...',
    stopped: 'Servidor encerrado e porta liberada.',
    host403: '403 Proibido: Host nao permitido',
    path403: '403 Proibido: Acesso fora do diretorio do clone',
    apiOffline: 'Copia offline: API indisponivel',
    nf404: '404 Nao Encontrado',
    shStart: 'Iniciando servidor local do Pluck vinculado a 127.0.0.1...',
    shNeed: 'Erro: Python ou Node.js necessário para abrir no Linux/macOS.',
    shOpen: 'Abra',
    shOpenEnd: 'no seu navegador.'
  },
  en: {
    title: 'Pluck - Local Server for Faithful Clone',
    active: 'Server running at',
    bound: 'Bound only to 127.0.0.1 (not exposed to the network)',
    dir: 'Folder',
    ctrlHint: 'Press Ctrl+C to stop when you are done.',
    ctrlC: 'Ctrl+C received. Stopping server and releasing the port...',
    stopped: 'Server stopped and port released.',
    host403: '403 Forbidden: Host not allowed',
    path403: '403 Forbidden: Access outside the clone folder',
    apiOffline: 'Offline copy: API unavailable',
    nf404: '404 Not Found',
    shStart: 'Starting local Pluck server bound to 127.0.0.1...',
    shNeed: 'Error: Python or Node.js is required to open on Linux/macOS.',
    shOpen: 'Open',
    shOpenEnd: 'in your browser.'
  }
};

export function generateAbrirPs1(lang: CoreLang = 'en'): string {
  const M = SCRIPT_MSG[coreLang(lang)];
  return `# Servidor HTTP Local Ultraleve e Seguro do Pluck para Clone Fiel
$baseDir = $PSScriptRoot
if (-not $baseDir) {
  $baseDir = (Get-Location).Path
}
$baseDir = [System.IO.Path]::GetFullPath($baseDir)

# Porta dinamica livre vinculada estritamente a 127.0.0.1 (FIEL-01 / FIEL-07)
$tcp = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Parse('127.0.0.1'), 0)
$tcp.Start()
$port = $tcp.LocalEndpoint.Port
$tcp.Stop()

$script:listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:$port/"
$script:listener.Prefixes.Add($prefix)
$script:listener.Start()
$listener = $script:listener

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "${M.title}" -ForegroundColor Cyan
Write-Host "${M.active} http://127.0.0.1:$port/" -ForegroundColor Green
Write-Host "${M.bound}" -ForegroundColor Gray
Write-Host "${M.dir}: $baseDir" -ForegroundColor Gray
Write-Host "${M.ctrlHint}" -ForegroundColor Yellow
Write-Host "===================================================" -ForegroundColor Cyan

if (-not $env:PLUCK_NO_BROWSER) {
  Start-Process "http://127.0.0.1:$port/index.html"
}

$mimeTypes = @{
  '.html'  = 'text/html; charset=utf-8'
  '.css'   = 'text/css; charset=utf-8'
  '.js'    = 'application/javascript; charset=utf-8'
  '.mjs'   = 'application/javascript; charset=utf-8'
  '.json'  = 'application/json; charset=utf-8'
  '.txt'   = 'text/plain; charset=utf-8'
  '.png'   = 'image/png'
  '.jpg'   = 'image/jpeg'
  '.jpeg'  = 'image/jpeg'
  '.webp'  = 'image/webp'
  '.gif'   = 'image/gif'
  '.svg'   = 'image/svg+xml'
  '.woff'  = 'font/woff'
  '.woff2' = 'font/woff2'
  '.ttf'   = 'font/ttf'
  '.wasm'  = 'application/wasm'
  '.glb'   = 'model/gltf-binary'
  '.gltf'  = 'model/gltf+json'
  '.riv'   = 'application/octet-stream'
  '.hdr'   = 'application/octet-stream'
  '.mp4'   = 'video/mp4'
  '.webm'  = 'video/webm'
}

# Deteccao de processo pai para evitar processo orfao se a janela cmd for fechada no X ou receber taskkill
$parentDetectorCode = @"
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;

public class ParentDetector {
    [StructLayout(LayoutKind.Sequential)]
    private struct PROCESS_BASIC_INFORMATION {
        public IntPtr ExitStatus;
        public IntPtr PebBaseAddress;
        public IntPtr AffinityMask;
        public IntPtr BasePriority;
        public UIntPtr UniqueProcessId;
        public IntPtr InheritedFromUniqueProcessId;
    }

    [DllImport("ntdll.dll")]
    private static extern int NtQueryInformationProcess(
        IntPtr processHandle,
        int processInformationClass,
        ref PROCESS_BASIC_INFORMATION processInformation,
        int processInformationLength,
        out int returnLength);

    public static int GetParentPid(int pid) {
        try {
            using (var proc = Process.GetProcessById(pid)) {
                var pbi = new PROCESS_BASIC_INFORMATION();
                int returnLength;
                int status = NtQueryInformationProcess(proc.Handle, 0, ref pbi, Marshal.SizeOf(pbi), out returnLength);
                if (status == 0) {
                    return pbi.InheritedFromUniqueProcessId.ToInt32();
                }
            }
        } catch {}
        return 0;
    }
}
"@
Add-Type -TypeDefinition $parentDetectorCode -ErrorAction SilentlyContinue

$script:parentProcess = $null
try {
  $pPid = [ParentDetector]::GetParentPid($PID)
  if ($pPid -gt 0) {
    $parentCandidate = [System.Diagnostics.Process]::GetProcessById($pPid)
    if ($parentCandidate.ProcessName -eq 'cmd' -and $parentCandidate.StartTime -le (Get-Process -Id $PID).StartTime) {
      $script:parentProcess = $parentCandidate
    }
  }
} catch {}

function Stop-PluckServer {
  if ($script:listener) {
    try {
      if ($script:listener.IsListening) { $script:listener.Stop() }
      $script:listener.Close()
      $script:listener = $null
    } catch {}
  }
}

# 1. Trata fechamento de processo (ProcessExit) garantindo liberacao da porta
[System.AppDomain]::CurrentDomain.add_ProcessExit({
  Stop-PluckServer
})

# 2. Tratamento gracioso e instantaneo de interrupcao por Ctrl+C (< 2s)
$script:running = $true
$cancelHandler = [ConsoleCancelEventHandler]{
  param($sender, $e)
  $e.Cancel = $true
  Write-Host "\`n${M.ctrlC}" -ForegroundColor Yellow
  Stop-PluckServer
  if ($script:parentProcess) {
    try {
      if (-not $script:parentProcess.HasExited -and $script:parentProcess.ProcessName -eq 'cmd') {
        $script:parentProcess.Kill()
      }
    } catch {}
  }
  [System.Diagnostics.Process]::GetCurrentProcess().Kill()
}
try { [Console]::add_CancelKeyPress($cancelHandler) } catch {}

$contextTask = $null

try {
  while ($script:running -and $script:listener -and $script:listener.IsListening) {
    # Monitora processo pai a cada iteracao: se o cmd.exe foi fechado (no 'X' ou taskkill), encerra sem orfao
    if ($script:parentProcess) {
      $parentDead = $false
      try {
        $script:parentProcess.Refresh()
        if ($script:parentProcess.HasExited) { $parentDead = $true }
      } catch {
        $parentDead = $true
      }
      if ($parentDead) {
        Stop-PluckServer
        [System.Diagnostics.Process]::GetCurrentProcess().Kill()
      }
    }

    if ($null -eq $contextTask) {
      $contextTask = $script:listener.GetContextAsync()
    }

    # Aguarda com polling curto de 500 ms permitindo resposta imediata ao Ctrl+C e deteccao de pai
    if (-not $contextTask.Wait(500)) {
      continue
    }

    $ctx = $contextTask.Result
    $contextTask = $null

    $req = $ctx.Request
    $res = $ctx.Response

    try {
      # Anti DNS rebinding: só aceita o Host do próprio loopback nesta porta
      $hostHdr = [string]$req.Headers['Host']
      if ($hostHdr -ne "127.0.0.1:$port" -and $hostHdr -ne "localhost:$port") {
        $res.StatusCode = 403
        $msg = [System.Text.Encoding]::UTF8.GetBytes("${M.host403}")
        $res.OutputStream.Write($msg, 0, $msg.Length)
        continue
      }

      # Sem CORS aberto (FIEL-01)
      $rawPath = $req.Url.LocalPath.TrimStart('/')
      if (-not $rawPath -or $rawPath -eq '/') {
        $rawPath = 'index.html'
      }
      $decoded = [System.Uri]::UnescapeDataString($rawPath)
      $targetPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($baseDir, $decoded))

      # Prevenção rigorosa de Path Traversal (FIEL-01): raiz com separador, para que irmãs como clone-b fiquem de fora
      $root = $baseDir.TrimEnd('\\') + '\\'
      if (-not ($targetPath.Equals($baseDir.TrimEnd('\\'), [System.StringComparison]::OrdinalIgnoreCase) -or $targetPath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase))) {
        $res.StatusCode = 403
        $msg = [System.Text.Encoding]::UTF8.GetBytes("${M.path403}")
        $res.OutputStream.Write($msg, 0, $msg.Length)
        continue
      }

      # 0. Neutraliza requisições de prefetch RSC do Next.js (evita 404 no console)
      $isRsc = $req.Url.Query.Contains('_rsc=') -or $rawPath.Contains('__next._tree.txt') -or $rawPath.Contains('/_next/data/') -or ($req.Headers['RSC']) -or ($req.Headers['Next-Router-Prefetch'])
      if ($isRsc) {
        $res.ContentType = 'text/x-component; charset=utf-8'
        $res.StatusCode = 200
        $bytes = [byte[]]@()
        $res.OutputStream.Write($bytes, 0, 0)
        continue
      }

      # 0b. Caminhos /api/* nunca viram HTML: a copia nao tem o servidor, entao responde 404 JSON
      if ($rawPath.StartsWith('api/', [System.StringComparison]::OrdinalIgnoreCase)) {
        $res.ContentType = 'application/json; charset=utf-8'
        $res.StatusCode = 404
        $apiMsg = [System.Text.Encoding]::UTF8.GetBytes('{"error":"offline","message":"${M.apiOffline}"}')
        $res.OutputStream.Write($apiMsg, 0, $apiMsg.Length)
        continue
      }

      $resolvedFile = $null

      # 1. Arquivo direto
      if ([System.IO.File]::Exists($targetPath)) {
        $resolvedFile = $targetPath
      }
      # 2. Rota limpa com extensao .html (ex: /apps/figcraft -> apps/figcraft.html)
      elseif ([System.IO.File]::Exists("$targetPath.html")) {
        $resolvedFile = "$targetPath.html"
      }
      # 3. Rota de diretorio com index.html (ex: /apps/ -> apps/index.html)
      elseif ([System.IO.File]::Exists([System.IO.Path]::Combine($targetPath, "index.html"))) {
        $resolvedFile = [System.IO.Path]::Combine($targetPath, "index.html")
      }
      # 4. Compatibilidade Next.js: _next <-> next
      elseif ($targetPath.Contains('_next')) {
        $alt = $targetPath.Replace('_next', 'next')
        if ([System.IO.File]::Exists($alt)) { $resolvedFile = $alt }
      }
      elseif ($targetPath.Contains('\\\\next\\\\') -or $targetPath.Contains('/next/')) {
        $alt = $targetPath.Replace('\\\\next\\\\', '\\\\_next\\\\').Replace('/next/', '/_next/')
        if ([System.IO.File]::Exists($alt)) { $resolvedFile = $alt }
      }

      # 5. Rota /login: o app e SPA, entao serve o index (tela de login do proprio app), nao o fallback
      if (-not $resolvedFile -and $rawPath.TrimEnd('/') -eq 'login') {
        $resolvedFile = [System.IO.Path]::Combine($baseDir, 'index.html')
      }

      if ($resolvedFile) {
        $ext = [System.IO.Path]::GetExtension($resolvedFile).ToLower()
        $res.ContentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        $res.StatusCode = 200
        $bytes = [System.IO.File]::ReadAllBytes($resolvedFile)
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
      } else {
        # Fallback offline para rotas/navegacao HTML nao capturadas (NUNCA tela em branco)
        $fallbackPath = [System.IO.Path]::Combine($baseDir, "offline-fallback.html")
        if ([System.IO.File]::Exists($fallbackPath) -and ($rawPath.EndsWith('.html') -or (-not [System.IO.Path]::HasExtension($rawPath)))) {
          $res.ContentType = 'text/html; charset=utf-8'
          $res.StatusCode = 200
          $bytes = [System.IO.File]::ReadAllBytes($fallbackPath)
          $res.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
          $res.StatusCode = 404
          $err = [System.Text.Encoding]::UTF8.GetBytes("${M.nf404}: $rawPath")
          $res.OutputStream.Write($err, 0, $err.Length)
        }
      }
    } catch {
      # Falhas pontuais no socket ou cancelamento pelo cliente nao derrubam o servidor
    } finally {
      try { $res.OutputStream.Close() } catch {}
    }
  }
} catch {
  # Interrupcao ou encerramento
} finally {
  try { [Console]::remove_CancelKeyPress($cancelHandler) } catch {}
  if ($listener) {
    try { $listener.Stop() } catch {}
    try { $listener.Close() } catch {}
  }
  Write-Host "${M.stopped}" -ForegroundColor Green
}
`;
}

export function generateAbrirSh(lang: CoreLang = 'en'): string {
  const M = SCRIPT_MSG[coreLang(lang)];
  return `#!/bin/sh
echo "${M.shStart}"
PORT=$(python3 -c "import socket; s=socket.socket(); s.bind(('127.0.0.1', 0)); print(s.getsockname()[1]); s.close()" 2>/dev/null || echo 8080)
if command -v python3 >/dev/null 2>&1; then
    python3 -c "import http.server, socketserver, os, sys, json
port = int(sys.argv[1])
class Handler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path.split('?')[0].rstrip('/') == '/login': return os.path.join(os.getcwd(), 'index.html')
        p = super().translate_path(path)
        if not os.path.exists(p):
            if os.path.exists(p + '.html'): return p + '.html'
            if '/_next/' in path and os.path.exists(p.replace('/_next/', '/next/')): return p.replace('/_next/', '/next/')
            if '/next/' in path and os.path.exists(p.replace('/next/', '/_next/')): return p.replace('/next/', '/_next/')
            fb = os.path.join(os.getcwd(), 'offline-fallback.html')
            if os.path.exists(fb) and (path.endswith('.html') or '.' not in os.path.basename(path)): return fb
        return p
    def do_GET(self):
        if self.path.split('?')[0].startswith('/api/'):
            body = json.dumps({'error': 'offline', 'message': '${M.apiOffline}'}).encode()
            self.send_response(404)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if '_rsc=' in self.path or '__next._tree.txt' in self.path or self.headers.get('RSC') or self.headers.get('Next-Router-Prefetch'):
            self.send_response(200)
            self.send_header('Content-Type', 'text/x-component; charset=utf-8')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        return super().do_GET()
with socketserver.TCPServer(('127.0.0.1', port), Handler) as httpd:
    httpd.serve_forever()" "$PORT" &
elif command -v python >/dev/null 2>&1; then
    python -m SimpleHTTPServer "$PORT" &
elif command -v npx >/dev/null 2>&1; then
    npx serve -l "$PORT" . &
else
    echo "${M.shNeed}"
    exit 1
fi

sleep 1
URL="http://127.0.0.1:$PORT/index.html"
if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL"
elif command -v open >/dev/null 2>&1; then
    open "$URL"
else
    echo "${M.shOpen} $URL ${M.shOpenEnd}"
fi
`;
}

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FALLBACK_TEXT = {
  pt: {
    htmlLang: 'pt-BR',
    untitled: 'Página',
    docTitle: 'Página não capturada — Pluck Offline',
    pill: 'Pluck · Navegação Offline',
    h1: 'Página não capturada neste pacote',
    p1: (t: string, u: string) => `Esta subpágina ou rota de <strong>${t}</strong> (${u}) não está disponível neste pacote porque a captura foi realizada no modo <strong>Esta página</strong>.`,
    notice: '<strong>Como navegar em todas as páginas deste site?</strong><br>Para navegar entre todas as páginas internas (como <em>FigCraft</em>, <em>EffectCraft</em>, <em>WordCraft</em>, <em>Lineup</em> e demais ferramentas) com 100% de fidelidade e todas as animações preservadas, realize a captura no Pluck utilizando o escopo <strong>Páginas vinculadas</strong> ou <strong>Site inteiro</strong>.',
    back: '← Voltar para a Página Principal'
  },
  en: {
    htmlLang: 'en',
    untitled: 'Page',
    docTitle: 'Page not captured — Pluck Offline',
    pill: 'Pluck · Offline Navigation',
    h1: 'Page not captured in this package',
    p1: (t: string, u: string) => `This subpage or route of <strong>${t}</strong> (${u}) is not available in this package because the capture was made in <strong>This page</strong> mode.`,
    notice: '<strong>How do I browse all pages of this site?</strong><br>To browse all internal pages (such as <em>FigCraft</em>, <em>EffectCraft</em>, <em>WordCraft</em>, <em>Lineup</em> and other tools) with 100% fidelity and all animations preserved, capture in Pluck using the <strong>Linked pages</strong> or <strong>Entire site</strong> scope.',
    back: '← Back to the main page'
  }
};

export function generateOfflineFallbackHtml(siteTitle: string, siteUrl: string, lang: CoreLang = 'en'): string {
  const L = FALLBACK_TEXT[coreLang(lang)];
  const safeTitle = escapeHtml(siteTitle || L.untitled);
  const safeUrl = escapeHtml(siteUrl || '');
  return `<!DOCTYPE html>
<html lang="${L.htmlLang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none';">
  <title>${L.docTitle}</title>
  <style>
    :root {
      --bg: #090a0f;
      --card-bg: #12151f;
      --border: #23283b;
      --text: #f0f3fa;
      --muted: #8b95a8;
      --accent: #3b82f6;
      --accent-hover: #2563eb;
      --badge-bg: rgba(59, 130, 246, 0.15);
      --badge-text: #60a5fa;
    }
    @media (prefers-color-scheme: light) {
      :root {
        --bg: #f8fafc;
        --card-bg: #ffffff;
        --border: #e2e8f0;
        --text: #0f172a;
        --muted: #64748b;
        --accent: #2563eb;
        --accent-hover: #1d4ed8;
        --badge-bg: rgba(37, 99, 235, 0.1);
        --badge-text: #2563eb;
      }
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 40px 32px;
      max-width: 540px;
      width: 100%;
      text-align: center;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--badge-bg);
      color: var(--badge-text);
      font-size: 12px;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 9999px;
      margin-bottom: 20px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }
    h1 {
      font-size: 24px;
      font-weight: 700;
      margin-bottom: 12px;
      line-height: 1.3;
    }
    p {
      color: var(--muted);
      font-size: 15px;
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .notice-box {
      background: rgba(0, 0, 0, 0.2);
      border: 1px dashed var(--border);
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 28px;
      font-size: 13.5px;
      color: var(--muted);
      text-align: left;
      line-height: 1.5;
    }
    .notice-box strong { color: var(--text); }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--accent);
      color: #ffffff;
      font-weight: 600;
      font-size: 14px;
      padding: 12px 24px;
      border-radius: 8px;
      text-decoration: none;
      transition: background 0.15s ease;
      cursor: pointer;
    }
    .btn:hover {
      background: var(--accent-hover);
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="pill"><span class="dot"></span> ${L.pill}</div>
    <h1>${L.h1}</h1>
    <p>${L.p1(safeTitle, safeUrl)}</p>
    <div class="notice-box">
      ${L.notice}
    </div>
    <a href="index.html" class="btn">${L.back}</a>
  </div>
</body>
</html>
`;
}
