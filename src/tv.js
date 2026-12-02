/* GBit Browser TV — M3U/M3U8 playlist controller. */
(() => {
  const $ = (id) => document.getElementById(id);
  const state = {
    channels: [],
    favorites: new Set(JSON.parse(localStorage.getItem('gbit-tv-favorites') || '[]')),
    current: -1,
    hls: null
  };

  const video = $('tvVideo');
  const status = $('tvStatus');
  const list = $('tvChannels');
  const search = $('tvSearch');

  const safeText = (s) => String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function setStatus(message, kind = '') {
    if (status) {
      status.textContent = message;
      status.dataset.kind = kind;
    }
  }

  function parseM3U(text) {
    const lines = String(text).replace(/^\uFEFF/, '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    const result = [];
    let meta = { name: 'Canal sem nome', logo: '', group: 'Geral' };

    for (const line of lines) {
      if (line.startsWith('#EXTINF')) {
        const name = line.split(',').slice(1).join(',').trim() || 'Canal sem nome';
        const attr = (key) => {
          const m = line.match(new RegExp(key + '="([^"]*)"', 'i'));
          return m ? m[1] : '';
        };
        meta = {
          name,
          logo: attr('tvg-logo'),
          group: attr('group-title') || 'Geral'
        };
      } else if (!line.startsWith('#') && /^https?:\/\//i.test(line)) {
        result.push({ ...meta, url: line });
        meta = { name: 'Canal sem nome', logo: '', group: 'Geral' };
      }
    }
    return result;
  }

  function renderChannels() {
    if (!list) return;
    const q = (search?.value || '').toLocaleLowerCase('pt-BR');
    const rows = state.channels
      .map((c, i) => ({ ...c, index: i }))
      .filter(c => `${c.name} ${c.group}`.toLocaleLowerCase('pt-BR').includes(q));

    list.innerHTML = rows.length
      ? rows.map(c => `
          <button class="tv-channel ${c.index === state.current ? 'playing' : ''}" data-index="${c.index}">
            <span class="tv-channel-logo">${c.logo ? `<img src="${safeText(c.logo)}" alt="" loading="lazy" onerror="this.parentElement.textContent='▶'">` : '▶'}</span>
            <span class="tv-channel-copy">
              <b>${safeText(c.name)}</b>
              <small>${safeText(c.group)}</small>
            </span>
            <span class="tv-fav" data-fav="${c.index}" title="Favoritar">${state.favorites.has(c.url) ? '★' : '☆'}</span>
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
        const c = state.channels[Number(btn.dataset.fav)];
        if (!c) return;
        if (state.favorites.has(c.url)) state.favorites.delete(c.url);
        else state.favorites.add(c.url);
        localStorage.setItem('gbit-tv-favorites', JSON.stringify([...state.favorites]));
        renderChannels();
      });
    });
  }

  function play(index) {
    const channel = state.channels[index];
    if (!channel) return;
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
      state.hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      state.hls.loadSource(url);
      state.hls.attachMedia(video);
      state.hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => setStatus('Canal carregado. Pressione reproduzir.', 'info'));
      });
      state.hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setStatus('Fluxo bloqueado pelo servidor (CORS, token ou restrição de origem).', 'error');
        }
      });
    } else {
      video.src = url;
      video.play().catch(() => setStatus('Canal selecionado. Pressione reproduzir.', 'info'));
    }

    setStatus(`Reproduzindo: ${channel.name}`, 'success');
    const label = $('tvNowPlaying');
    if (label) label.textContent = channel.name;
  }

  function addPlaylist(text, label = 'Playlist') {
    const channels = parseM3U(text);
    if (!channels.length) {
      setStatus('Não encontrei canais válidos nesta playlist M3U.', 'error');
      return false;
    }
    state.channels = channels;
    state.current = -1;
    renderChannels();
    setStatus(`${channels.length} canais carregados — ${label}`, 'success');
    const count = $('tvChannelCount');
    if (count) count.textContent = channels.length;
    return true;
  }

  async function fetchTextWithCorsFallback(url) {
    // 1. Tentativa direta
    try {
      const res = await fetch(url);
      if (res.ok) return await res.text();
    } catch (_) {}

    // 2. Fallback via corsproxy.io
    try {
      const res = await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`);
      if (res.ok) return await res.text();
    } catch (_) {}

    // 3. Fallback via allorigins
    const res = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  }

  async function loadUrl() {
    const input = $('tvPlaylistUrl');
    const url = input?.value.trim();
    if (!url) return setStatus('Cole o endereço da playlist.', 'error');
    if (!/^https?:\/\//i.test(url)) return setStatus('Use um endereço HTTP ou HTTPS.', 'error');

    try {
      setStatus('Carregando playlist…');
      const text = await fetchTextWithCorsFallback(url);
      if (/^#EXTM3U/im.test(text) || /#EXTINF/im.test(text)) {
        addPlaylist(text, url);
        return;
      }
      addPlaylist(`#EXTM3U\n#EXTINF:-1,Stream M3U8\n${url}`, 'link M3U8');
    } catch (_) {
      setStatus('Playlist bloqueada por CORS mesmo com fallback. Baixe o arquivo e use “＋ Arquivo M3U”.', 'error');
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
    if (!url) return setStatus('Informe o link M3U8.', 'error');
    if (!/^https?:\/\//i.test(url)) return setStatus('Use um link HTTP ou HTTPS.', 'error');
    addPlaylist(`#EXTM3U\n#EXTINF:-1,Stream direto\n${url}`, 'stream direto');
    play(0);
  });

  $('tvFullscreen')?.addEventListener('click', () => {
    if (video.requestFullscreen) video.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  });

  $('tvClose')?.addEventListener('click', () => {
    document.getElementById('tvOverlay')?.classList.remove('open');
    if (state.hls) {
      state.hls.destroy();
      state.hls = null;
    }
    video.pause();
    window.dispatchEvent(new Event('gbit-tv-close'));
  });

  $('tvClear')?.addEventListener('click', () => {
    state.channels = [];
    state.current = -1;
    video.pause();
    video.removeAttribute('src');
    video.load();
    renderChannels();
    setStatus('Playlist limpa.');
    const count = $('tvChannelCount');
    if (count) count.textContent = '0';
  });

  window.GBitTV = {
    open() {
      document.getElementById('tvOverlay')?.classList.add('open');
    },
    addPlaylist,
    play
  };
})();