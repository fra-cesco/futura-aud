/* =========================================================
   Futura AUD — file dei materiali.
   FA.files: i file caricati dal dispositivo restano nel browser (IndexedDB), uno per materiale.
   FA.drive: materiali collegati a Google Drive (link condiviso o selettore di Google).
   ========================================================= */
window.FA = window.FA || {};

FA.files = (function () {
  'use strict';
  const DB = 'futura_aud_files';
  const STORE = 'files';
  const memory = new Map(); // ripiego se IndexedDB non è disponibile (es. alcune modalità private)
  let dbPromise = null;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (err) { resolve(null); }
    });
    return dbPromise;
  }

  /** Esegue un'operazione su IndexedDB (fnDb) o, se non c'è, sulla memoria (fnMem). */
  function run(mode, fnDb, fnMem) {
    return open().then((db) => new Promise((resolve, reject) => {
      if (!db) { resolve(fnMem()); return; }
      const tx = db.transaction(STORE, mode);
      const req = fnDb(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
    }));
  }

  const MAX_MB = 25;

  return {
    MAX_MB,
    /** Salva un File/Blob con la chiave del materiale. */
    put: (id, blob) => run('readwrite', (st) => st.put(blob, id), () => { memory.set(id, blob); }),
    /** Restituisce il Blob salvato, o undefined. */
    get: (id) => run('readonly', (st) => st.get(id), () => memory.get(id)),
    remove: (id) => run('readwrite', (st) => st.delete(id), () => { memory.delete(id); }),
    clear: () => run('readwrite', (st) => st.clear(), () => { memory.clear(); }),

    /** Come mostrare un file: 'image' | 'pdf' | 'text' | 'video' | 'audio' | 'office' | 'other'. */
    kindOf(name, type) {
      const ext = String(name || '').toLowerCase().split('.').pop();
      type = type || '';
      if (type.startsWith('image/')) return 'image';
      if (type === 'application/pdf' || ext === 'pdf') return 'pdf';
      if (type.startsWith('video/')) return 'video';
      if (type.startsWith('audio/')) return 'audio';
      if (type.startsWith('text/') || ['txt', 'md', 'csv', 'json', 'tex', 'rtf', 'html', 'xml'].includes(ext)) return 'text';
      if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp'].includes(ext)) return 'office';
      return 'other';
    },
    size(bytes) {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
      return (bytes / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
    }
  };
})();

FA.drive = (function () {
  'use strict';
  const KINDS = {
    file: { label: 'File su Drive', icon: '📄' },
    document: { label: 'Documento Google', icon: '📝' },
    spreadsheets: { label: 'Foglio Google', icon: '📊' },
    presentation: { label: 'Presentazione Google', icon: '📽️' },
    folder: { label: 'Cartella di Drive', icon: '📁' }
  };

  /** Riconosce un link di Google Drive/Docs/Sheets/Slides. Restituisce { id, kind } o null. */
  function parse(url) {
    let u;
    try { u = new URL(String(url || '').trim()); } catch (err) { return null; }
    if (!/(^|\.)(drive|docs)\.google\.com$/.test(u.hostname)) return null;
    const path = u.pathname;
    let m = path.match(/\/(document|spreadsheets|presentation)\/d\/([\w-]{10,})/);
    if (m) return { kind: m[1], id: m[2] };
    m = path.match(/\/file\/d\/([\w-]{10,})/);
    if (m) return { kind: 'file', id: m[1] };
    m = path.match(/\/folders\/([\w-]{10,})/);
    if (m) return { kind: 'folder', id: m[1] };
    const id = u.searchParams.get('id'); // drive.google.com/open?id=… e uc?id=…
    if (id && /^[\w-]{10,}$/.test(id)) return { kind: 'file', id };
    return null;
  }

  /** Indirizzo da mettere nell'iframe per l'anteprima. */
  function previewUrl(ref) {
    const id = encodeURIComponent(ref.id);
    switch (ref.kind) {
      case 'document': return `https://docs.google.com/document/d/${id}/preview`;
      case 'spreadsheets': return `https://docs.google.com/spreadsheets/d/${id}/preview`;
      case 'presentation': return `https://docs.google.com/presentation/d/${id}/embed`;
      case 'folder': return `https://drive.google.com/embeddedfolderview?id=${id}#list`;
      default: return `https://drive.google.com/file/d/${id}/preview`;
    }
  }

  /** Indirizzo per aprire (e, con i permessi, modificare) il file su Google. */
  function openUrl(ref) {
    const id = encodeURIComponent(ref.id);
    switch (ref.kind) {
      case 'document': case 'spreadsheets': case 'presentation': return `https://docs.google.com/${ref.kind}/d/${id}/edit`;
      case 'folder': return `https://drive.google.com/drive/folders/${id}`;
      default: return `https://drive.google.com/file/d/${id}/view`;
    }
  }

  /* ---------- Selettore di Google Drive (Google Picker) ----------
     Funziona solo con le chiavi in FA.data.GOOGLE_DRIVE (progetto Google Cloud dell'associazione). */
  const cfg = () => (FA.data && FA.data.GOOGLE_DRIVE) || {};
  const pickerReady = () => !!(cfg().apiKey && cfg().clientId);
  const loaded = {};
  const loadScript = (src) => loaded[src] || (loaded[src] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true; s.onload = resolve; s.onerror = () => reject(new Error('load'));
    document.head.appendChild(s);
  }));
  let token = null;

  /** Apre il selettore di Google. Risolve con { id, kind, name, mimeType } o null se annullato. */
  async function pick() {
    if (!pickerReady()) throw new Error('not-configured');
    await Promise.all([loadScript('https://apis.google.com/js/api.js'), loadScript('https://accounts.google.com/gsi/client')]);
    await new Promise((resolve) => window.gapi.load('picker', resolve));
    if (!token) {
      token = await new Promise((resolve, reject) => {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: cfg().clientId,
          scope: 'https://www.googleapis.com/auth/drive.file',
          callback: (r) => (r && r.access_token ? resolve(r.access_token) : reject(new Error('auth')))
        });
        client.requestAccessToken();
      });
    }
    return new Promise((resolve) => {
      const g = window.google.picker;
      const picker = new g.PickerBuilder()
        .addView(new g.DocsView().setIncludeFolders(true).setSelectFolderEnabled(false))
        .setOAuthToken(token)
        .setDeveloperKey(cfg().apiKey)
        .setAppId(cfg().appId || '')
        .setLocale('it')
        .setCallback((data) => {
          if (data.action === g.Action.PICKED) {
            const doc = data.docs[0];
            const fromUrl = parse(doc.url) || { kind: 'file', id: doc.id };
            resolve({ id: doc.id, kind: fromUrl.kind, name: doc.name, mimeType: doc.mimeType });
          } else if (data.action === g.Action.CANCEL) resolve(null);
        })
        .build();
      picker.setVisible(true);
    });
  }

  return { KINDS, parse, previewUrl, openUrl, pickerReady, pick };
})();
