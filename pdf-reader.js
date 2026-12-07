import {AnnotationEditorType, AnnotationMode, GlobalWorkerOptions, getDocument} from './pdfjs/build/pdf.min.mjs';
import {EventBus, PDFViewer} from './pdfjs/web/pdf_viewer.mjs';

const $ = id => document.getElementById(id);
const {localize, num, t} = LexiBridgeI18n;
localize();
GlobalWorkerOptions.workerSrc = chrome.runtime.getURL('pdfjs/build/pdf.worker.min.mjs');
const eventBus = new EventBus();
const container = $('pdf-scroll');
const viewer = new PDFViewer({
  container,
  viewer: $('pdf-pages'),
  eventBus,
  annotationMode: AnnotationMode.DISABLE,
  annotationEditorMode: AnnotationEditorType.DISABLE,
  enableAutoLinking: false,
});
const status = $('pdf-status');
let loadingTask = null, initialPage = 1;

function showStatus(key, choose = false) {
  $('pdf-message').hidden = false;
  $('pdf-file-picker').hidden = !choose;
  status.textContent = t(key);
}

function pageNumber(page) {
  $('pdf-page').textContent = t('page_pdfPage', num(page), num(viewer.pagesCount));
}
eventBus.on('pagesinit', () => {
  viewer.currentScaleValue = 'auto';
  viewer.currentPageNumber = Math.min(initialPage, viewer.pagesCount);
  pageNumber(viewer.currentPageNumber);
  $('pdf-tools').hidden = false;
  $('pdf-message').hidden = true;
});
eventBus.on('pagechanging', ({pageNumber: page}) => pageNumber(page));
eventBus.on('scalechanging', ({scale}) => {
  $('pdf-fit').textContent = new Intl.NumberFormat(LexiBridgeI18n.lang, {style: 'percent'}).format(scale);
});
$('pdf-zoom-out').addEventListener('click', () => viewer.decreaseScale());
$('pdf-zoom-in').addEventListener('click', () => viewer.increaseScale());
$('pdf-fit').addEventListener('click', () => { viewer.currentScaleValue = 'auto'; });

async function open(input, name, page = 1) {
  initialPage = page;
  $('pdf-title').textContent = name;
  $('pdf-title').title = name;
  document.title = `${name} · LexiBridge`;
  showStatus('page_pdfLoading');
  const task = loadingTask = getDocument({
    ...input,
    cMapUrl: chrome.runtime.getURL('pdfjs/cmaps/'),
    cMapPacked: true,
    iccUrl: chrome.runtime.getURL('pdfjs/iccs/'),
    standardFontDataUrl: chrome.runtime.getURL('pdfjs/standard_fonts/'),
    wasmUrl: chrome.runtime.getURL('pdfjs/wasm/'),
    enableXfa: false,
  });
  try {
    const pdf = await task.promise;
    container.hidden = false;
    viewer.setDocument(pdf);
    await viewer.firstPagePromise;
  } catch(error) {
    container.hidden = true;
    viewer.setDocument(null);
    await task.destroy().catch(() => {});
    loadingTask = null;
    if(error.name === 'PasswordException') showStatus('page_pdfPassword', true);
    else showStatus('page_pdfReadError', true);
  }
}

function fileName(url) {
  const name = url.pathname.split('/').at(-1) || 'PDF';
  try { return decodeURIComponent(name); }
  catch { return name; }
}

async function sourceFromTab() {
  const token = location.hash.slice(1);
  if(!/^[a-f0-9-]{36}$/.test(token)) return null;
  const key = `pdf-reader:${token}`;
  const stored = sessionStorage.getItem(key);
  if(stored) return URL.parse(stored);
  const result = await chrome.storage.session.get(key);
  if(!result[key]) return null;
  sessionStorage.setItem(key, result[key]);
  await chrome.storage.session.remove(key);
  return URL.parse(result[key]);
}

async function openSource() {
  const url = await sourceFromTab();
  if(!url) {
    showStatus('page_pdfReadError', true);
    return;
  }
  const page = Number.parseInt(new URLSearchParams(url.hash.slice(1)).get('page'), 10) || 1;
  if(url.protocol === 'file:') {
    if(!await chrome.extension.isAllowedFileSchemeAccess()) {
      showStatus('page_pdfFileAccess', true);
      return;
    }
    const response = await fetch(url);
    if(!response.ok) throw new Error('Could not read the file');
    await open({data: await response.arrayBuffer()}, fileName(url), Math.max(1, page));
  } else if(url.protocol === 'http:' || url.protocol === 'https:') {
    await open({url: url.href, withCredentials: true}, fileName(url), Math.max(1, page));
  } else {
    showStatus('page_pdfReadError', true);
  }
}

$('pdf-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if(!file || loadingTask) return;
  event.target.value = '';
  showStatus('page_pdfLoading');
  try { await open({data: await file.arrayBuffer()}, file.name); }
  catch { showStatus('page_pdfReadError', true); }
});
addEventListener('pagehide', event => {
  if(!event.persisted) loadingTask?.destroy().catch(() => {});
});
openSource().catch(() => showStatus('page_pdfReadError', true));
