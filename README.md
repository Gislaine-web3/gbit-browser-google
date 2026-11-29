# GBit Browser — protótipo desktop

Aplicativo experimental para Windows, macOS e Linux, feito com Electron/Chromium. A janela oferece abas, endereços e busca Google; a nova guia reúne pesquisa e notícias recentes. Inclui atalhos para sites de desenvolvimento, acesso compacto ao GBit Shell/GITML, bloco de notas local e calculadora.

## Executar o projeto

1. Instale Node.js 22.12.0 ou mais recente (inclui npm).
2. Extraia o ZIP e abra a pasta `gbit-browser-fixed` no terminal.
3. Rode:

```bash
npm install
npm start
```

A primeira instalação baixa o Electron 45.5.0; é necessária conexão à internet. As notícias usam o feed RSS público do Google Notícias Brasil e precisam de conexão para carregar/atualizar.

## Gerar instalador

Para gerar um instalador Windows (`.exe`), execute em um computador Windows:

```bash
npm install
npm run dist:win
```

O resultado vai para `dist/`. Depois de instalado, o aplicativo abre pelo atalho. Alvos adicionais: `npm run dist:linux` no Linux e `npm run dist:mac` no macOS. Assinatura, atualização automática e testes de distribuição ainda precisam ser planejados.

## Recursos nesta versão

- Nova guia única do próprio aplicativo, sem segunda página sobreposta.
- Pesquisa no Google e navegação em abas Chromium.
- Feed de manchetes recentes com atualização manual e automática (intervalo de 10 minutos).
- Atalhos para GitHub, YouTube, VS Code e documentação.
- Um menu compacto para conhecer GBit Shell e GITML.
- Bloco de notas salvo localmente neste dispositivo e calculadora de operações básicas.

A gravação de tela e o botão Privacidade foram removidos conforme o escopo solicitado. Modo privado real, favoritos/histórico gerenciados, downloads, sincronização, atualizações automáticas, testes de segurança e instaladores assinados não fazem parte deste protótipo.

## Arquitetura

- `src/main.js`: janela, abas Chromium e acesso ao feed Google News.
- `src/preload.js`: ponte IPC restrita para a interface.
- `src/index.html`: interface, estilos e lógica da nova guia, controles e ferramentas locais. `src/styles.css` e `src/renderer.js` são arquivos herdados; não são carregados pela interface atual.


## Correções de navegação

O processo principal abre diretamente `src/index.html`; ele não tenta carregar `src/home.html`, que não existe neste projeto. As páginas externas são abas `WebContentsView` do Chromium, separadas da interface do navegador. Isso evita a tag `<webview>` e iframes, melhora a compatibilidade com sites modernos e permite que o conteúdo ocupe toda a área abaixo da barra de navegação. A busca usa resultados do Google em português e os atalhos de vídeo apontam para o YouTube oficial. O User-Agent não anuncia Electron, e a aplicação impede abrir duas instâncias simultâneas com o mesmo perfil.

No Windows, feche qualquer janela antiga do GBit Browser antes de testar esta versão, para liberar os arquivos de cache que ela possa ter deixado abertos. O aviso `Unable to create cache` / `Acesso negado` é do cache local do Chromium; se o navegador abrir e as páginas carregarem, esse aviso isolado não indica falha no projeto. Não apague a pasta de dados do aplicativo como tentativa inicial.

Após extrair, rode `npm install` e `npm start` para testar esta versão.
