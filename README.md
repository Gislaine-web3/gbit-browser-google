# GBit Browser 0.3.0

Navegador experimental com duas experiências: desktop (Electron) e Web Edition (Vercel). Inclui central de TV Online com importação de playlists M3U e reprodução de streams M3U8.

## Desktop

Requisitos: Node.js 22.12+ e Windows/Linux/macOS.

```bash
npm install
npm start
```

Gerar instaladores:

```bash
npm run dist:win
# ou
npm run dist:linux
npm run dist:mac
```

Após instalar o pacote gerado em `dist/`, o usuário abre o GBit Browser pelo atalho/menu do sistema, sem precisar executar `npm start`.

## Web Edition / Vercel

A versão estática fica na pasta `web/`. Importe o repositório no Vercel e mantenha a raiz do projeto como `./`; o arquivo `vercel.json` publica a pasta `web`. Não há etapa de build necessária.

Para testar localmente, abra `web/index.html` em um navegador ou use um servidor estático.

**Limitação importante:** navegadores web não podem incorporar qualquer site externo livremente em iframe, pois muitos sites bloqueiam esse recurso. Na Web Edition, pesquisas e atalhos abrem os sites em nova aba. A versão desktop usa o Chromium do Electron para navegação em abas.

## TV Online

- Importar playlist `.m3u`/`.m3u8` a partir de arquivo local.
- Carregar playlist por URL (se o servidor permitir CORS).
- Reproduzir URL direta HLS `.m3u8`.
- Buscar canais, favoritar e usar tela cheia.
- HLS é reproduzido com Hls.js; compatibilidade depende do navegador, codec, origem e permissões do stream.

Use somente playlists e streams que você tenha autorização para acessar. O projeto não fornece listas de canais.

## Estrutura

```text
src/       # aplicativo Electron
shared/    # módulo compartilhado da TV
web/       # versão Web Edition para Vercel
```

Licença MIT.



