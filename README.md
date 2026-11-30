<p align="center">
  <img src="assets/browser.png" alt="GITML — navegador com tv" width="960">
</p>



🌐 GBit Browser 0.3.0

<p align="center">
  <strong>GBit Browser — Navegue. Descubra. Conecte.</strong>
</p>

<p align="center">
  Um navegador moderno com experiência Desktop e Web Edition, pesquisa na internet, produtividade e central integrada de TV Online.
</p>

<p align="center">
  ![Version](https://img.shields.io/badge/version-0.3.0-blue)
  ![Electron](https://img.shields.io/badge/Electron-45-47848F)
  ![Node](https://img.shields.io/badge/Node.js-22%2B-green)
  ![License](https://img.shields.io/badge/license-MIT-brightgreen)
</p>

## ✨ Sobre o projeto

O **GBit Browser** é um navegador experimental desenvolvido para oferecer uma experiência digital prática, moderna e integrada.

O projeto possui duas edições:

- **Desktop Edition:** aplicativo para Windows, Linux e macOS, desenvolvido com Electron e Chromium.
- **Web Edition:** versão acessível pelo navegador, preparada para publicação na Vercel.

Além da navegação e pesquisa, o GBit Browser possui uma central de TV Online compatível com playlists M3U e transmissões HLS M3U8.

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

A versão web oferece:

- Página inicial moderna.
- Pesquisa na internet.
- Atalhos para sites.
- Favoritos locais.
- Central de TV Online.
- Reprodução de playlists M3U e M3U8.

A versão Web Edition abre os sites externos em novas abas do navegador. A navegação nativa em múltiplas abas do Electron é exclusiva da Desktop Edition.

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

## 📦 Instalação

### Requisitos

- Node.js 22.12 ou superior.
- npm.
- Windows, Linux ou macOS.

Clone o repositório:

```bash
git clone https://github.com/Gislaine-web3/gbit-browser-google.git
```

Entre na pasta:

```bash
cd gbit-browser-google
```

Instale as dependências:

```bash
npm install
```

Inicie o navegador:

```bash
npm start
```

## 🖥️ Gerar instalador Desktop

Para gerar o instalador do Windows:

```bash
npm run dist:win
```

O instalador será criado na pasta:

```text
dist/
```

Para Linux:

```bash
npm run dist:linux
```

Para macOS:

```bash
npm run dist:mac
```

Depois de instalado, o usuário poderá abrir o GBit Browser pelo atalho criado no sistema operacional.

## ☁️ Publicação na Vercel

A versão Web Edition está localizada em:

```text
web/
```

O projeto possui configuração `vercel.json` com a pasta de saída `web`.

Para publicar:

1. Entre na Vercel.
2. Importe o repositório `Gislaine-web3/gbit-browser-google`.
3. Selecione a branch `main`.
4. Utilize a raiz do repositório.
5. Configure o projeto como aplicação estática, sem comando de build.
6. Utilize `web` como diretório de saída.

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

O navegador utiliza isolamento de contexto e integração restrita entre a interface e o processo principal do Electron.

As informações locais, como favoritos e notas, são armazenadas no dispositivo.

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
  <a href="https://github.com/Gislaine-web3/gbit-browser-google">Repositório do projeto</a>
</p>