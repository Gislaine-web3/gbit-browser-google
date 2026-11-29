const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gbitBrowser', {
  openNativeTab: (tabId, url) => ipcRenderer.invoke('browser:open-native-tab', { tabId, url }),
  activateNativeTab: tabId => ipcRenderer.invoke('browser:activate-native-tab', tabId),
  closeNativeTab: tabId => ipcRenderer.invoke('browser:close-native-tab', tabId),
  navigateNativeTab: (tabId, url) => ipcRenderer.invoke('browser:navigate-native-tab', { tabId, url }),
  backNativeTab: tabId => ipcRenderer.invoke('browser:back-native-tab', tabId),
  forwardNativeTab: tabId => ipcRenderer.invoke('browser:forward-native-tab', tabId),
  reloadNativeTab: tabId => ipcRenderer.invoke('browser:reload-native-tab', tabId),
  setContentBounds: bounds => ipcRenderer.invoke('browser:set-content-bounds', bounds),
  fetchNews: () => ipcRenderer.invoke('browser:fetch-news'),
  onPageState: callback => ipcRenderer.on('browser:page-state', (_event, state) => callback(state)),
  onNewWindow: callback => ipcRenderer.on('browser:new-window', (_event, data) => callback(data)),
  onLayoutNeeded: callback => ipcRenderer.on('browser:layout-needed', callback)
});
