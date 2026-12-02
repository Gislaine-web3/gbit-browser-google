<p align="center">
  <img src="assets/browser.png" alt="GBit Browser — navegador com TV online" width="960">
</p>

<h1 align="center">🌐 GBit Browser 0.3.0</h1>

<p align="center">
  <strong>Navegue. Descubra. Conecte.</strong>
</p>

<p align="center">
  Um navegador moderno com experiência Desktop e Web Edition, pesquisa na internet,
  produtividade e central integrada de TV Online.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.3.0-blue" alt="Version">
  <img src="https://img.shields.io/badge/Electron-45-47848F" alt="Electron">
  <img src="https://img.shields.io/badge/Node.js-22%2B-green" alt="Node">
  <img src="https://img.shields.io/badge/license-MIT-brightgreen" alt="License">
</p>

<p align="center">
  <a href="https://github.com/Gislaine-web3/gbit-browser-google/releases">⬇️ Baixar Desktop</a> ·
  <a href="https://gbit-browser-google-src.vercel.app/">🌐 Abrir versão Web</a>
</p>

---

## ✨ Sobre o projeto

O **GBit Browser** é um navegador experimental criado para oferecer uma experiência digital prática, moderna e integrada. Ele reúne navegação, pesquisa, ferramentas de produtividade e uma central de TV Online em um só lugar.

O projeto possui duas edições:

- **Desktop Edition:** aplicativo para Windows, Linux e macOS, desenvolvido com Electron e Chromium.
- **Web Edition:** versão acessível diretamente pelo navegador, publicada na Vercel, sem necessidade de instalação.

Além da navegação e da pesquisa, o GBit Browser tem uma central de TV Online compatível com playlists M3U e transmissões HLS M3U8.

## 🚀 Modo de uso

Você pode usar o GBit Browser de duas formas:

### Opção 1 — Instalar o app Desktop (Windows)

1. Acesse a página de [Releases](https://github.com/Gislaine-web3/gbit-browser-google/releases).
2. Baixe o instalador `GBit-Browser-Setup-0.3.0.exe`.
3. Dê dois cliques no arquivo para executar a instalação.
4. Se o Windows exibir o aviso "O Windows protegeu seu computador", clique em **Mais informações** e depois em **Executar assim mesmo**.
5. Ao terminar, abra o **GBit Browser** pelo atalho na área de trabalho ou pelo menu Iniciar.
6. Digite um endereço ou uma pesquisa na barra superior e pressione **Enter**.

### Opção 2 — Abrir o GBit Browser pela Web

Não quer instalar nada? Use a **Web Edition**, direto no navegador:

👉 **[https://gbit-browser-google-src.vercel.app/](https://gbit-browser-google-src.vercel.app/)**

1. Acesse o link acima em qualquer navegador, no computador ou no celular.
2. Use a barra de pesquisa ou os atalhos da página inicial.
3. Abra a central de **TV Online** para importar sua playlist `.m3u` ou colar um link `.m3u8`.

> Na Web Edition, os sites externos abrem em novas abas do navegador. A navegação nativa em múltiplas abas é exclusiva da Desktop Edition.

## 🚀 Funcionalidades

### Navegação Desktop

- Navegação em múltiplas abas.
- Pesquisa integrada ao Google.
- Abertura de sites pelo endereço.
- Atalhos para serviços e ferramentas.
- GBit IA e modo leitor.
- Bloco de notas local.
- Calculadora.
- Informações de clima e cotações.
- Manchetes de notícias via RSS.

### 📺 GBit TV Online

Central de reprodução de conteúdo por streaming.

- Importação de arquivos `.m3u`.
- Suporte a links `.m3u8`.
- Reprodução de streams HLS.
- Busca de canais.
- Categorias de canais.
- Favoritos.
- Reprodução em tela cheia.
- Player integrado.

**Importante:** o GBit Browser não fornece listas de canais. Utilize somente playlists e transmissões que você tenha autorização para acessar.

### 🌐 Web Edition

- Página inicial moderna.
- Pesquisa na internet.
- Atalhos para sites.
- Favoritos locais.
- Central de TV Online.
- Reprodução de playlists M3U e M3U8.

## 🛠️ Tecnologias

- Electron
- Chromium
- JavaScript
- HTML5
- CSS3
- Hls.js
- Node.js
- RSS / Google Notícias
- Vercel

## 📦 Instalação para desenvolvedores

### Requisitos

- Node.js 22.12 ou superior.
- npm.
- Windows, Linux ou macOS.

```bash
git clone [https://github.com/Gislaine-web3/gbit-browser-google.git](https://github.com/Gislaine-web3/gbit-browser-google.git)
cd gbit-browser-google
npm install
npm start
```

## 🖥️ Gerar instalador Desktop

```bash
npm run dist:win     # Windows
npm run dist:linux   # Linux
npm run dist:mac     # macOS
```

O instalador será criado na pasta `dist/`.

## ☁️ Publicação na Vercel

A Web Edition está na pasta `web/`, e o projeto tem um `vercel.json` com a pasta de saída `web`.

1. Entre na Vercel.
2. Importe o repositório `Gislaine-web3/gbit-browser-google`.
3. Selecione a branch `main`.
4. Use a raiz do repositório.
5. Configure como aplicação estática, sem comando de build.
6. Use `web` como diretório de saída.

## 📁 Estrutura do projeto

```text
gbit-browser-google/
├── backup-original/
├── shared/
│   └── tv.js
├── src/
│   ├── index.html
│   ├── main.js
│   ├── preload.js
│   └── tv.js
├── web/
│   ├── index.html
│   ├── style.css
│   └── tv.js
├── package.json
├── package-lock.json
├── vercel.json
├── README.md
└── LICENSE
```

## 🔐 Segurança e privacidade

O navegador usa isolamento de contexto e integração restrita entre a interface e o processo principal do Electron.

Favoritos e notas ficam armazenados localmente, no seu dispositivo.

Não utilize playlists, credenciais ou conteúdos sem autorização.

## 🗺️ Próximas evoluções

- Atualização aprimorada de notícias em tempo real.
- Melhorias na experiência de navegação.
- Expansão da central de TV Online.
- Novos recursos de produtividade.
- Melhorias de distribuição e atualização do Desktop.

## 📄 Licença

Distribuído sob a licença MIT. Consulte o arquivo `LICENSE`.

---

<p align="center">
  <strong>GBit Browser</strong><br>
  Desenvolvido por Gislaine Cristina Lopes Fernandes.
</p>

<p align="center">
  <a href="https://github.com/Gislaine-web3">GitHub</a> ·
  <a href="https://github.com/Gislaine-web3/gbit-browser-google">Repositório do projeto</a> ·
  <a href="https://gbit-browser-google-src.vercel.app/">Versão Web</a>
</p>

. mit gislainelophes@gmail.com