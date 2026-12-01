<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero2-dark.svg" />
  <img src="assets/hero2-light.svg" alt="Pluck — Painel lateral com modos de captura, barra de progresso, cronômetro, saída em ZIP ou HTML único e remoção de senhas e tokens." width="100%" />
</picture>

# Pluck (Nova interface Marine)

Extensão para Chrome e Edge que salva a página aberta para ver offline, em ZIP completo ou num único arquivo HTML. Tudo acontece no seu navegador: nada é enviado a servidores.

Esta branch traz a **nova interface Marine** do Pluck, com tema marinho noturno, tipografia Oswald + Geist e painel lateral redesenhado para acompanhar cada etapa da captura.

## Como instalar

Por usar o depurador do navegador para o Modo Fiel, esta edição é instalada manualmente em modo de desenvolvedor:

1. Baixe ou clone esta branch (`Marine`).
2. Abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge).
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta `extensao/`.

## Modos de captura

- **Esta página (cópia fiel):** salva HTML, estilos, fontes, imagens e recursos dinâmicos em ZIP para abrir offline. Usa o **Modo Fiel via Chrome DevTools Protocol** (`debugger`) e rolagem automática para capturar conteúdo carregado sob demanda.
- **Só HTML:** gera um único arquivo `.html` independente com estilos e imagens embutidos (sem scripts).
- **Site inteiro:** percorre páginas vinculadas da mesma origem e empacota em ZIP, com opções de limite de páginas e teto de tamanho em MB.
- **Somente mídias:** extrai imagens e arquivos de mídia da página em pastas organizadas no ZIP.

## Controles e limites

- **Limites configuráveis:** no modo **Site inteiro**, é possível definir o limite de páginas e o teto de tamanho (MB) antes de iniciar. A rolagem automática também aceita limites de profundidade ou execução contínua até o fim da página.
- **Pular:** avança imediatamente da etapa atual (por exemplo, interrompe a rolagem ou pula a página corrente) sem cancelar a captura.
- **Parar e salvar:** encerra a coleta a qualquer momento e gera o arquivo final com tudo o que já foi capturado até ali.
- **Baixar novamente:** ao concluir, permite baixar o mesmo pacote novamente direto da tela de resultado, sem refazer a captura.

## Privacidade

- **100% local:** todo o processamento, montagem de ZIP e limpeza de HTML ocorre localmente no navegador. Nenhum dado é enviado a servidores externos.
- **Limpeza automática:** campos de senha, tokens em URLs e dados sensíveis de formulário são removidos antes de salvar os arquivos.
- Leia a [política de privacidade](PRIVACY.md).

## Permissões e por que cada uma é pedida

- `activeTab` e `tabs`: identificar o endereço, o título e o estado da aba aberta (indicado no painel como compatível, processando ou sem acesso).
- `scripting`: executar a rolagem automática e ler o DOM da página capturada.
- `sidePanel`: exibir a interface do Pluck no painel lateral nativo do navegador.
- `downloads`: salvar o arquivo `.zip` ou `.html` gerado na pasta de downloads do usuário.
- `debugger`: anexar o Chrome DevTools Protocol durante o **Modo Fiel** para capturar recursos de rede e conteúdo renderizado dinamicamente; desanexado ao fim da captura.
- Acesso a sites (`*://*/*`): necessário para baixar recursos de origem cruzada (CDNs, fontes, imagens) e páginas vinculadas sem bloqueio de CORS.

## Licença

Distribuído sob a [licença Apache 2.0](LICENSE). Avisos de terceiros em [NOTICE](NOTICE).

Fontes usadas no banner: **Oswald** e **Geist**, licenciadas sob a [SIL Open Font License 1.1 (OFL)](https://openfontlicense.org/).
