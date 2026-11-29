const api = window.gbitBrowser;
const tabsEl = document.getElementById('tabs');
const address = document.getElementById('address');
const dialog = document.getElementById('infoDialog');
function submitSearch(value) { const q = value.trim(); if (q) api.navigate(q); }
document.getElementById('searchForm').addEventListener('submit', e => { e.preventDefault(); submitSearch(address.value); });
document.getElementById('heroForm').addEventListener('submit', e => { e.preventDefault(); submitSearch(document.getElementById('heroInput').value); });
document.getElementById('newTab').addEventListener('click', () => api.newTab());
document.getElementById('home').addEventListener('click', () => api.navigate('file://' + window.location.pathname.replace(/index\.html$/, 'home.html')));
document.getElementById('back').addEventListener('click', () => api.back());
document.getElementById('forward').addEventListener('click', () => api.forward());
document.getElementById('reload').addEventListener('click', () => api.reload());
document.querySelectorAll('[data-url]').forEach(el => el.addEventListener('click', () => api.newTab(el.dataset.url)));
api.onTabs(({ tabs, activeId }) => {
  tabsEl.replaceChildren();
  for (const tab of tabs) {
    const button = document.createElement('button'); button.className = `tab ${tab.id === activeId ? 'active' : ''}`;
    const title = document.createElement('span'); title.className = 'tab-title'; title.textContent = tab.title || 'Nova aba';
    const close = document.createElement('span'); close.className = 'tab-close'; close.textContent = '×'; close.title = 'Fechar aba';
    close.addEventListener('click', e => { e.stopPropagation(); api.closeTab(tab.id); });
    button.append(title, close); button.addEventListener('click', () => api.activateTab(tab.id)); tabsEl.append(button);
    if (tab.id === activeId && tab.url && !tab.url.startsWith('file://')) address.value = tab.url;
    if (tab.id === activeId && tab.url?.startsWith('file://')) address.value = '';
  }
});
function info(title, text) { document.getElementById('dialogTitle').textContent = title; document.getElementById('dialogText').textContent = text; dialog.showModal(); }
document.getElementById('privateInfo').addEventListener('click', () => info('Modo privado', 'O modo privado ainda não está implementado neste protótipo. A navegação normal pode manter dados locais. Navegação privada também não torna ninguém anônimo perante sites, rede ou provedor de internet.'));
document.getElementById('recordInfo').addEventListener('click', () => info('Gravação de tela', 'A gravação com permissão explícita, indicador de captura, botão Parar e download está planejada para uma próxima etapa. Este protótipo não grava nem envia sua tela.'));
document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
window.addEventListener('resize', () => api.resize(112));
api.resize(112);
