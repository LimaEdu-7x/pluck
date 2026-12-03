<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero3-dark.svg" />
  <img src="assets/hero3-light.svg" alt="Pluck 0.9.2 — Painel lateral com modos de captura, ajuda por modo (?), opções de rolagem, idiomas PT/EN e saída em ZIP ou HTML único." width="100%" />
</picture>

<p align="center">
  <a href="https://microsoftedge.microsoft.com/addons/detail/bnpnloioadeaigepcjdnendgpanknkaa" title="Obter para Microsoft Edge">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/edge-addons-dark.svg" />
      <img src="assets/edge-addons-light.svg" alt="Obter para Microsoft Edge" width="420" />
    </picture>
  </a>
</p>

# Pluck (v0.9.2)

Extensão para Chrome e Edge (**Pluck - Baixar Sites** em português / **Pluck - Website Downloader** em inglês) que salva páginas, sites e mídias diretamente no seu navegador, com processamento **100% local**.

## Idiomas (PT / EN)

- **Detecção automática:** navegadores em português (`pt_BR`, `pt_PT`) exibem a interface em português; qualquer outro idioma usa inglês.
- **Engrenagem no cabeçalho:** permite alternar e salvar manualmente entre **Automático**, **Português** e **English**.

## Como instalar

1. **Microsoft Edge Add-ons:** clique no botão **Obter para Microsoft Edge** acima.
2. **Instalação manual (modo desenvolvedor):**
   - Baixe ou clone este repositório.
   - Abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge).
   - Ative o **Modo do desenvolvedor**, clique em **Carregar sem compactação** e selecione a pasta `extensao/`.

## Modos de captura

Cada modo conta com o botão **`?`** no canto inferior direito do cartão para consultar o que captura, o que não captura e os limites gerais antes de iniciar:

- **Esta página (cópia fiel):** baixa a página visível com estilos, fontes, imagens e animações em um pacote ZIP pronto para abrir sem internet.
- **Só HTML:** gera um único arquivo `.html` leve da página atual (imagens e vídeos continuam no site original e exigem internet).
- **Site inteiro:** segue links internos do mesmo site (`OPÇÕES →`) com limites configuráveis de páginas (padrão 20), profundidade (padrão 2 níveis) e opção de subdomínios.
- **Somente mídias:** extrai imagens, vetores SVG, vídeos e áudios (`FILTROS →`) em pastas separadas (`/IMAGENS`, `/VETORES`, `/VIDEOS`, `/AUDIOS`).

## Abrir no computador com `abrir.bat`

Todo ZIP gerado nos modos **Esta página** e **Site inteiro** inclui o **`abrir.bat`** (Windows), além de `abrir.ps1` e `abrir.sh`:

1. Extraia o arquivo `.zip`.
2. Dê dois cliques em `abrir.bat`.
3. Veja o site capturado funcionando localmente no navegador por meio de um servidor HTTP local em `127.0.0.1`, sem precisar configurar nada.

## Controles e proteção de navegação

- **Rolagem configurável:** padrão **Sem limite (até o fim)**, com opções **Rolar até 10 telas** e **Rolar por tempo (30 segundos)**. Se detectar rolagem infinita em modo Sem limite, a captura cai para 10 telas e exibe aviso em PT/EN.
- **Gravação manual:** permite clicar, abrir menus e rolar a página antes de salvar.
- **Pular / Parar e salvar / Baixar novamente:** avança etapas, gera o pacote com o que já foi capturado ou baixa o arquivo gerado novamente direto da tela de conclusão.
- **Tela de aviso ao sair da captura:** ao clicar em um link externo que não faz parte do ZIP, o Pluck exibe um aviso autocontido (sem rede) mostrando o destino, com botão principal **Voltar à página capturada** e botão secundário **Abrir no site original** (na mesma aba, informando que precisa de internet).

## Limitações honestas

- Não acessa páginas internas do navegador (`chrome://`, `edge://`, lojas de extensões).
- Alguns sites com animações montadas por script ficam parados na cópia (animações de rolagem e elementos 3D podem não reproduzir).
- Não captura áreas com login, transmissões com DRM nem recursos dependentes de servidor (busca, formulários, pagamentos e APIs).
- O modo Automático recarrega a página antes de capturar (use **Gravação manual** para manter menus ou abas abertos); conteúdo da sua sessão montado por script pode não ir.
- Em rolagem infinita, a captura para em 10 telas e exibe aviso em PT/EN.

## Privacidade e permissões

- **100% local:** nenhum dado é enviado a servidores externos. Campos de senha e tokens sensíveis são removidos antes de salvar; leia a [política de privacidade](PRIVACY.md).
- `activeTab` e `tabs`: ler endereço, título e estado da aba ativa.
- `scripting`: executar a rolagem e ler o DOM da página capturada.
- `sidePanel`: exibir o painel lateral nativo.
- `downloads`: salvar o `.zip` ou `.html` gerado.
- `debugger`: capturar recursos de rede durante a cópia fiel (desanexado ao final).
- Acesso a sites (`*://*/*`): baixar recursos de origem cruzada (fontes, imagens, CSS) e páginas vinculadas.

## Licença

Distribuído sob a [licença Apache 2.0](LICENSE). Avisos de terceiros em [NOTICE](NOTICE).

Fontes usadas nos banners e interface: **Archivo**, **Geist** e **Oswald** ([SIL OFL 1.1](https://openfontlicense.org/)) e **Special Elite** (Apache 2.0).
