// The native viewer keeps the source URL in the tab. Detect the main document
// and hand that URL to our reader only when the user requests it.
(() => {
  const session = chrome.storage.session;
  const keyFor = tabId => `pdf-tab:${tabId}`;
  const sourceKey = token => `pdf-reader:${token}`;
  function sourceURL(value) {
    const url = URL.parse(value ?? '');
    if(url && ['file:', 'http:', 'https:'].includes(url.protocol) && !url.username && !url.password) return url;
    return null;
  }
  function documentURL(url) {
    const copy = new URL(url);
    copy.hash = '';
    return copy.href;
  }

  async function pdfSource(tab) {
    const url = sourceURL(tab.url);
    if(!url) return null;
    if(url.protocol === 'file:') return /(?:\.|%2e)pdf$/i.test(url.pathname) ? url.href : null;
    const key = keyFor(tab.id);
    const stored = await session.get(key);
    return stored[key] === documentURL(url) ? url.href : null;
  }

  async function updateBadge(tab) {
    if(tab.status !== 'complete') return;
    const source = await pdfSource(tab);
    if(!source || (await chrome.tabs.get(tab.id)).url !== tab.url) return;
    await chrome.action.setBadgeText({tabId: tab.id, text: 'PDF'});
  }

  chrome.webRequest.onHeadersReceived.addListener(details => {
    const {tabId, statusCode} = details;
    const url = sourceURL(details.url);
    if(!url || tabId < 0 || (statusCode >= 300 && statusCode < 400)) return;
    const header = name => details.responseHeaders?.find(entry => entry.name.toLowerCase() === name)?.value;
    const type = header('content-type')?.split(';', 1)[0].trim().toLowerCase();
    const isPdf = statusCode >= 200 && statusCode < 300 && type === 'application/pdf' &&
      !/^\s*attachment\b/i.test(header('content-disposition') ?? '');
    const key = keyFor(tabId);
    const change = isPdf ? session.set({[key]: documentURL(url)}) : session.remove(key);
    change.catch(() => {});
  }, {urls: ['http://*/*', 'https://*/*'], types: ['main_frame']}, ['responseHeaders']);

  chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
    if(change.status === 'complete' || change.url) updateBadge(tab).catch(() => {});
  });
  chrome.tabs.onActivated.addListener(({tabId}) => chrome.tabs.get(tabId).then(updateBadge).catch(() => {}));
  chrome.tabs.onRemoved.addListener(tabId => session.remove(keyFor(tabId)).catch(() => {}));

  async function openReader(tab, source) {
    const token = crypto.randomUUID();
    const key = sourceKey(token);
    await session.set({[key]: source});
    try {
      await chrome.tabs.create({url: chrome.runtime.getURL(`pdf-reader.html#${token}`), windowId: tab.windowId, index: tab.index + 1});
    } catch(error) {
      await session.remove(key);
      throw error;
    }
  }

  chrome.runtime.onMessage.addListener((request, sender, respond) => {
    if(request.action === 'pdf-native' && sender.tab && sender.frameId === 0) {
      const source = sourceURL(sender.url);
      if(!source) return;
      const tabId = sender.tab.id;
      session.set({[keyFor(tabId)]: documentURL(source)})
        .then(() => chrome.tabs.get(tabId)).then(updateBadge).catch(() => {});
      return;
    }
    if(!['pdf-status', 'pdf-open'].includes(request.action) || !sender.url?.startsWith(chrome.runtime.getURL(''))) return;
    chrome.tabs.get(request.tabId).then(async tab => {
      const source = await pdfSource(tab);
      if(!source || tab.url !== request.url) return {pdf: false};
      if(request.action === 'pdf-open') await openReader(tab, source);
      return {pdf: true};
    }).then(respond, () => respond({pdf: false}));
    return true;
  });
})();
