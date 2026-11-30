
/* GBit Browser TV — M3U / M3U8 / HLS */
(() => {
  const $ = (id) => document.getElementById(id);

  const state = {
    channels: [],
    favorites: new Set(
      JSON.parse(localStorage.getItem('gbit-tv-favorites') || '[]')
    ),
    current: -1,
    hls: null
  };

  const video = $('tvVideo');
  const status = $('tvStatus');
  const list = $('tvChannels');
  const search = $('tvSearch');

  const safeText = (s) =>
    String(s || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c]));

  function setStatus(message, kind = '') {
    if (status) {
      status.textContent = message;
      status.dataset.kind = kind;
    }
  }

  function updateCount() {
    const count = $('tvChannelCount');
    if (count) count.textContent = state.channels.length;
  }

  function parseM3U(text) {
    const lines = String(text)
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
      .map(x => x.trim())
      .filter(Boolean);

    const result = [];
    let meta = {
      name: 'Canal sem nome',
      logo: '',
      group: 'Geral'
    };

    for (const line of lines) {
      if (line.startsWith('#EXTINF')) {
        const name =
          line.split(',').slice(1).join(',').trim() ||
          'Canal sem nome';

        const attr = (key) => {
          const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const match = line.match(
            new RegExp(escaped + '="([^"]*)"', 'i')
          );
          return match ? match[1] : '';
        };

        meta = {
          name,
          logo: attr('tvg-logo'),
          group: attr('group-title') || 'Geral'
        };
      } else if (
        !line.startsWith('#') &&
        /^https?:\/\//i.test(line)
      ) {
        result.push({
          ...meta,
          url: line
        });

        meta = {
          name: 'Canal sem nome',
          logo: '',
          group: 'Geral'
        };
      }
    }

    return result;
  }

  function renderChannels() {
    if (!list) return;

    const q = (search?.value || '').toLocaleLowerCase('pt-BR');

    const rows = state.channels
      .map((c, i) => ({ ...c, index: i }))
      .filter(c =>
        `${c.name} ${c.group}`
          .toLocaleLowerCase('pt-BR')
          .includes(q)
      );

    list.innerHTML = rows.length
      ? rows.map(c => `
        <button class="tv-channel ${c.index === state.current ? 'playing' : ''}"
          data-index="${c.index}">
          <span class="tv-channel-logo">
            ${c.logo
              ? `<img src="${safeText(c.logo)}" alt="" loading="lazy"
                   onerror="this.parentElement.textContent='▶'">`
              : '▶'}
          </span>
          <span class="tv-channel-copy">
            <b>${safeText(c.name)}</b>
            <small>${safeText(c.group)}</small>
          </span>
          <span class="tv-fav" data-fav="${c.index}" title="Favoritar">
            ${state.favorites.has(c.url) ? '★' : '☆'}
          </span>
        </button>
      `).join('')
      : '<div class="tv-empty">Nenhum canal encontrado. Importe uma playlist M3U ou adicione um link M3U8.</div>';

    list.querySelectorAll('[data-index]').forEach(btn => {
      btn.addEventListener('click', e => {
        if (e.target.closest('[data-fav]')) return;
        play(Number(btn.dataset.index));
      });
    });

    list.querySelectorAll('[data-fav]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();

        const channel = state.channels[Number(btn.dataset.fav)];
        if (!channel) return;

        if (state.favorites.has(channel.url)) {
          state.favorites.delete(channel.url);
        } else {
          state.favorites.add(channel.url);
        }

        localStorage.setItem(
          'gbit-tv-favorites',
          JSON.stringify([...state.favorites])
        );

        renderChannels();
      });
    });
  }

  function addDirectStream(url, name = 'Canal M3U8') {
    if (!/^https?:\/\//i.test(url)) {
      setStatus('Informe um endereço HTTP ou HTTPS válido.', 'error');
      return false;
    }

    state.channels = [{
      name,
      logo: '',
      group: 'Stream direto',
      url
    }];

    state.current = -1;

    renderChannels();
    updateCount();

    setStatus('Stream M3U8 adicionado. Iniciando reprodução...', 'success');

    play(0);
    return true;
  }

  function play(index) {
    const channel = state.channels[index];
    if (!channel || !video) return;

    state.current = index;
    renderChannels();

    if (state.hls) {
      state.hls.destroy();
      state.hls = null;
    }

    video.pause();
    video.removeAttribute('src');
    video.load();

    const url = channel.url;

    if (window.Hls && window.Hls.isSupported()) {
      state.hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true
      });

      state.hls.loadSource(url);
      state.hls.attachMedia(video);

      state.hls.on(
        window.Hls.Events.MANIFEST_PARSED,
        () => {
          video.play().catch(() => {
            setStatus(
              'Vídeo carregado. Clique em reproduzir no player.',
              'info'
            );
          });
        }
      );

      state.hls.on(window.Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setStatus(
            'Falha na reprodução. Verifique o endereço, CORS ou disponibilidade do stream.',
            'error'
          );

          state.hls?.destroy();
          state.hls = null;
        }
      });

    } else if (
      video.canPlayType('application/vnd.apple.mpegurl')
    ) {
      video.src = url;

      video.play().catch(() => {
        setStatus('Clique em reproduzir no player.', 'info');
      });

    } else {
      setStatus(
        'HLS não está disponível. Verifique se a biblioteca hls.js foi carregada.',
        'error'
      );
      return;
    }

    const label = $('tvNowPlaying');
    if (label) label.textContent = channel.name;

    setStatus(`Carregando: ${channel.name}`, 'success');
  }

  function addPlaylist(text, label = 'Playlist') {
    const channels = parseM3U(text);

    if (!channels.length) {
      setStatus(
        'Não encontrei canais válidos nesta playlist M3U.',
        'error'
      );
      return false;
    }

    state.channels = channels;
    state.current = -1;

    renderChannels();
    updateCount();

    setStatus(
      `${channels.length} canais carregados — ${label}`,
      'success'
    );

    return true;
  }

  async function loadUrl() {
    const input = $('tvPlaylistUrl');
    const url = input?.value.trim();

    if (!url) {
      setStatus('Cole o endereço da playlist.', 'error');
      return;
    }

    if (!/^https?:\/\//i.test(url)) {
      setStatus('Use um endereço HTTP ou HTTPS.', 'error');
      return;
    }

    // M3U8 direto: não tentar interpretar como lista IPTV.
    if (/\.m3u8(?:$|[?#])/i.test(url)) {
      addDirectStream(url, 'Stream M3U8 direto');
      return;
    }

    try {
      setStatus('Baixando playlist M3U...', 'info');

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const text = await response.text();

      if (!/#EXTM3U/i.test(text)) {
        throw new Error('Arquivo não reconhecido como M3U.');
      }

      // Se for manifesto HLS, reproduzir o próprio endereço.
      if (
        /#EXT-X-(?:STREAM-INF|TARGETDURATION|MEDIA-SEQUENCE|PLAYLIST-TYPE)/i.test(text) &&
        !/#EXTINF:/i.test(text)
      ) {
        addDirectStream(url, 'Stream HLS');
        return;
      }

      addPlaylist(text, url);

    } catch (error) {
      setStatus(
        'Não foi possível importar a playlist. O servidor pode bloquear CORS. Tente baixar o arquivo M3U e importá-lo pelo botão Arquivo M3U.',
        'error'
      );
    }
  }

  $('tvFile')?.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;

    addPlaylist(await file.text(), file.name);
    e.target.value = '';
  });

  $('tvLoadUrl')?.addEventListener('click', loadUrl);

  $('tvPlaylistUrl')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') loadUrl();
  });

  $('tvSearch')?.addEventListener('input', renderChannels);

  $('tvDirectPlay')?.addEventListener('click', () => {
    const url = $('tvDirectUrl')?.value.trim();

    if (!url) {
      setStatus('Informe o link M3U8.', 'error');
      return;
    }

    addDirectStream(url, 'Stream direto');
  });

  $('tvFullscreen')?.addEventListener('click', () => {
    if (!video) return;

    if (video.requestFullscreen) {
      video.requestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  });

  $('tvClose')?.addEventListener('click', () => {
    $('tvOverlay')?.classList.remove('open');

    if (state.hls) {
      state.hls.destroy();
      state.hls = null;
    }

    video?.pause();
    window.dispatchEvent(new Event('gbit-tv-close'));
  });

  $('tvClear')?.addEventListener('click', () => {
    state.channels = [];
    state.current = -1;

    if (state.hls) {
      state.hls.destroy();
      state.hls = null;
    }

    video?.pause();
    video?.removeAttribute('src');
    video?.load();

    renderChannels();
    updateCount();
    setStatus('Playlist limpa.');
  });

  window.GBitTV = {
    open() {
      $('tvOverlay')?.classList.add('open');
    },
    addPlaylist,
    addDirectStream,
    play
  };
})();