<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero2-dark.svg" />
  <img src="assets/hero2-light.svg" alt="Pluck - PageFold — Edição Chrome Web Store com modos Esta página, Só HTML e Somente imagens, barra de progresso, cronômetro e remoção de senhas e tokens." width="100%" />
</picture>

# Pluck - PageFold

Edição do [Pluck](https://github.com/LimaEdu-7x/pluck) para a Chrome Web Store. Salva a página aberta para ver offline, em ZIP completo ou num único arquivo HTML. Tudo acontece no seu navegador: nada é enviado a servidores.

## Diferenças desta edição

Esta edição foi adaptada para as regras da Chrome Web Store e **não** inclui a permissão `debugger` (Chrome DevTools Protocol), o **Modo Fiel** nem o modo **Site inteiro**.

## Como instalar

- **Pela Chrome Web Store** (quando publicada) ou manualmente em modo de desenvolvedor:
  1. Baixe ou clone este repositório.
  2. Abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge).
  3. Ative o **Modo do desenvolvedor**.
  4. Clique em **Carregar sem compactação** e selecione a pasta `extensao/`.

## Modos de captura

- **Esta página:** salva HTML, estilos, fontes e imagens num ZIP para abrir sem internet, com rolagem automática para disparar conteúdo carregado sob demanda.
- **Só HTML:** gera um único arquivo `.html` independente.
- **Somente imagens:** extrai imagens e vetores SVG da página em pastas separadas no ZIP.

## Controles

- **Pular:** avança da etapa de rolagem sem cancelar a captura.
- **Parar e salvar:** encerra a coleta e gera o arquivo com o que já foi capturado.
- **Baixar novamente:** permite baixar o pacote gerado mais uma vez direto da tela de resultado.

## Privacidade

- **100% local:** todo o processamento ocorre localmente no navegador; nada é enviado a servidores.
- **Limpeza automática:** campos de senha, tokens em URLs e dados sensíveis de formulário são removidos antes de salvar.
- Leia a [política de privacidade](PRIVACY.md).

## Permissões e por que cada uma é pedida

- `activeTab` e `tabs`: identificar o endereço, o título e o estado da aba aberta (compatível, processando ou sem acesso).
- `scripting`: executar a rolagem automática e ler o DOM da página capturada.
- `sidePanel`: exibir a interface no painel lateral nativo do navegador.
- `downloads`: salvar o arquivo `.zip` ou `.html` gerado na pasta de downloads.
- Acesso a sites (`*://*/*`, **opcional**): pedido apenas no clique em arquivar, para baixar recursos de origem cruzada (CDNs, fontes, imagens). Não usa `debugger`.

## Edição completa

Cópia fiel via Chrome DevTools Protocol (**Modo Fiel**), **Site inteiro** e download de mídias avançado estão disponíveis no [Pluck](https://github.com/LimaEdu-7x/pluck) (branch `main`).

## Licença

Distribuído sob a [licença Apache 2.0](LICENSE). Avisos de terceiros em [NOTICE](NOTICE).

Fontes usadas no banner: **Oswald** e **Geist**, licenciadas sob a [SIL Open Font License 1.1 (OFL)](https://openfontlicense.org/).
