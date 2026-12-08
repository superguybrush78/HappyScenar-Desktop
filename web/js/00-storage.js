// =========================================================================
// HJStore : persistance IndexedDB (état + images séparées + sauvegardes de secours)
// Chargé AVANT le script principal, qui n'est exécuté qu'une fois l'état lu.
// =========================================================================
window.HJStore = (function () {
    const DB_NAME = 'hj_studio', DB_VER = 1;
    const IMG_PREFIX = 'hjimg:';
    const BLOB_PREFIX = 'hjblob:';
    const MIN_IMG_LEN = 1500;            // les petits SVG d'avatar restent inline
    const EMERGENCY_KEY = 'hj_emergency_v1';
    const MAX_BACKUPS = 4;
    let db = null;
    let ok = false;
    let queue = Promise.resolve();       // sérialise toutes les écritures
    const srcToKey = new Map();          // data-URL -> clé IDB
    const blobUrlToKey = new Map();      // blob:-URL -> clé IDB (médias binaires)
    const keyToBlobUrl = new Map();      // clé IDB -> blob:-URL active
    const stored = new Set();            // clés déjà présentes en IDB
    let lastGC = 0;

    function openDB() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) return reject(new Error('IndexedDB indisponible'));
            const req = indexedDB.open(DB_NAME, DB_VER);
            req.onupgradeneeded = () => {
                const d = req.result;
                if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
                if (!d.objectStoreNames.contains('img')) d.createObjectStore('img');
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
            req.onblocked = () => reject(new Error('IndexedDB bloquée'));
        });
    }
    function run(storeNames, mode, fn) {
        const t = db.transaction(storeNames, mode);
        const txDone = new Promise((resolve, reject) => {
            t.oncomplete = () => resolve();
            t.onerror = () => reject(t.error);
            t.onabort = () => reject(t.error || new Error('Transaction annulée'));
        });
        return Promise.all([txDone, Promise.resolve().then(() => fn(t))]).then(([, result]) => result);
    }
    const req2p = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

    // ---- (dé)hydratation : les gros data:image et médias Blob sortent de l'état ----
    function newKey(prefix = 'i') { return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
    function dehydrate(node, ctx) {
        if (typeof node === 'string') {
            if (node.startsWith('blob:')) {
                const bKey = blobUrlToKey.get(node);
                if (bKey) {
                    if (ctx.onlyStored && !stored.has(bKey)) return '';
                    ctx.used.add(bKey);
                    return BLOB_PREFIX + bKey;
                }
                return node;
            }
            if (node.length > MIN_IMG_LEN && (node.startsWith('data:image/') || node.startsWith('data:audio/') || node.startsWith('data:video/'))) {
                let key = srcToKey.get(node);
                if (!key) {
                    if (ctx.onlyStored) return '';
                    key = newKey('i'); srcToKey.set(node, key);
                }
                if (!stored.has(key)) {
                    if (ctx.onlyStored) return '';
                    ctx.pending.set(key, node);
                }
                ctx.used.add(key);
                return IMG_PREFIX + key;
            }
            return node;
        }
        if (Array.isArray(node)) return node.map(v => dehydrate(v, ctx));
        if (node && typeof node === 'object') {
            const out = {};
            for (const k of Object.keys(node)) out[k] = dehydrate(node[k], ctx);
            return out;
        }
        return node;
    }
    function collectRefs(node, set) {
        if (typeof node === 'string') {
            if (node.startsWith(IMG_PREFIX)) set.add(node.slice(IMG_PREFIX.length));
            else if (node.startsWith(BLOB_PREFIX)) set.add(node.slice(BLOB_PREFIX.length));
        }
        else if (Array.isArray(node)) node.forEach(v => collectRefs(v, set));
        else if (node && typeof node === 'object') Object.keys(node).forEach(k => collectRefs(node[k], set));
        return set;
    }
    async function hydrate(data) {
        const keys = [...collectRefs(data, new Set())];
        const map = new Map();
        if (keys.length) {
            await run(['img'], 'readonly', t => Promise.all(keys.map(async k => {
                const v = await req2p(t.objectStore('img').get(k));
                if (typeof v === 'string') {
                    map.set(k, v); srcToKey.set(v, k); stored.add(k);
                } else if (v instanceof Blob) {
                    let bUrl = keyToBlobUrl.get(k);
                    if (!bUrl) {
                        bUrl = URL.createObjectURL(v);
                        keyToBlobUrl.set(k, bUrl);
                        blobUrlToKey.set(bUrl, k);
                    }
                    map.set(k, bUrl);
                    stored.add(k);
                }
            })));
        }
        const walk = node => {
            if (typeof node === 'string') {
                if (node.startsWith(IMG_PREFIX)) return map.get(node.slice(IMG_PREFIX.length)) || '';
                if (node.startsWith(BLOB_PREFIX)) return map.get(node.slice(BLOB_PREFIX.length)) || '';
                return node;
            }
            if (Array.isArray(node)) return node.map(walk);
            if (node && typeof node === 'object') { const o = {}; Object.keys(node).forEach(k => { o[k] = walk(node[k]); }); return o; }
            return node;
        };
        return walk(data);
    }

    async function init() {
        try {
            db = await openDB();
            ok = true;
            if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
        } catch (e) { console.warn('HJStore indisponible, repli localStorage :', e); ok = false; }
        return ok;
    }

    async function loadState() {
        if (!ok) return null;
        let rec = null, emergency = null;
        rec = await run(['kv'], 'readonly', t => req2p(t.objectStore('kv').get('state')));
        try { const raw = localStorage.getItem(EMERGENCY_KEY); if (raw) emergency = JSON.parse(raw); } catch (e) {}
        let chosen = rec;
        if (emergency && emergency.data && (!rec || emergency.ts > rec.ts)) chosen = emergency;
        if (!chosen || !chosen.data) return null;
        const state = await hydrate(chosen.data);
        window.__HJ_FROM_IDB__ = true;
        return state;
    }

    // Stockage binaire natif (Blob/File) dans IndexedDB — persiste entre rechargements sans surcoût Base64
    function saveBlob(blob) {
        if (!ok || !(blob instanceof Blob)) return Promise.reject(new Error('HJStore indisponible ou Blob invalide'));
        const key = newKey('b');
        const blobUrl = URL.createObjectURL(blob);
        blobUrlToKey.set(blobUrl, key);
        keyToBlobUrl.set(key, blobUrl);
        const result = queue.then(async () => {
            await run(['img'], 'readwrite', t => { t.objectStore('img').put(blob, key); });
            stored.add(key);
            return blobUrl;
        });
        queue = result.catch(() => {
            blobUrlToKey.delete(blobUrl);
            keyToBlobUrl.delete(key);
            try { URL.revokeObjectURL(blobUrl); } catch (e) {}
        });
        return result;
    }

    // Écriture différée : snapshot synchrone, écriture asynchrone sérialisée
    function saveState(state) {
        if (!ok) return Promise.reject(new Error('HJStore indisponible'));
        const ctx = { pending: new Map(), used: new Set(), onlyStored: false };
        const ts = Date.now();
        const snap = dehydrate(state, ctx);
        const result = queue.then(async () => {
            await run(['kv', 'img'], 'readwrite', t => {
                ctx.pending.forEach((src, key) => t.objectStore('img').put(src, key));
                t.objectStore('kv').put({ ts, data: snap }, 'state');
            });
            ctx.pending.forEach((src, key) => stored.add(key));
            try {
                const raw = localStorage.getItem(EMERGENCY_KEY);
                if (raw) { const e = JSON.parse(raw); if (!e.ts || e.ts <= ts) localStorage.removeItem(EMERGENCY_KEY); }
            } catch (e) {}
            if (Date.now() - lastGC > 60000) { lastGC = Date.now(); await gc(ctx.used).catch(() => {}); }
        });
        queue = result.catch(() => {});
        return result;
    }
    // Copie de secours synchrone (pagehide) : texte + références d'images déjà stockées
    function emergencySave(state) {
        try {
            const ctx = { pending: new Map(), used: new Set(), onlyStored: true };
            localStorage.setItem(EMERGENCY_KEY, JSON.stringify({ ts: Date.now(), data: dehydrate(state, ctx) }));
        } catch (e) { /* quota : rien de plus à tenter */ }
    }

    async function gc(usedNow) {
        const used = new Set(usedNow);
        const rec = await run(['kv'], 'readonly', t => req2p(t.objectStore('kv').get('backups')));
        (rec || []).forEach(b => collectRefs(b.state, used));
        const deleted = new Set();
        await run(['img'], 'readwrite', async t => {
            const keys = await req2p(t.objectStore('img').getAllKeys());
            keys.forEach(k => { if (!used.has(k)) { t.objectStore('img').delete(k); stored.delete(k); deleted.add(k); } });
        });
        if (deleted.size) {
            for (const [src, k] of srcToKey.entries()) {
                if (deleted.has(k)) srcToKey.delete(src);
            }
            deleted.forEach(k => {
                const bUrl = keyToBlobUrl.get(k);
                if (bUrl) {
                    keyToBlobUrl.delete(k);
                    blobUrlToKey.delete(bUrl);
                    try { URL.revokeObjectURL(bUrl); } catch (e) {}
                }
            });
        }
    }

    // ---- sauvegardes de secours ----
    function addBackup(entry) {
        if (!ok) return Promise.reject(new Error('HJStore indisponible'));
        const ctx = { pending: new Map(), used: new Set(), onlyStored: false };
        const snapState = dehydrate(entry.state, ctx);
        const rec = Object.assign({}, entry, { state: snapState });
        const result = queue.then(async () => {
            await run(['kv', 'img'], 'readwrite', async t => {
                ctx.pending.forEach((src, key) => t.objectStore('img').put(src, key));
                const cur = (await req2p(t.objectStore('kv').get('backups'))) || [];
                cur.unshift(rec);
                t.objectStore('kv').put(cur.slice(0, MAX_BACKUPS), 'backups');
            });
            ctx.pending.forEach((src, key) => stored.add(key));
        });
        queue = result.catch(() => {});
        return result;
    }
    async function getBackups() {
        if (!ok) return [];
        const recs = (await run(['kv'], 'readonly', t => req2p(t.objectStore('kv').get('backups')))) || [];
        return Promise.all(recs.map(async b => Object.assign({}, b, { state: await hydrate(b.state) })));
    }

    // ---- petit stockage clé/valeur (ex. Markdown local) ----
    function setKV(key, value) {
        if (!ok) return Promise.reject(new Error('HJStore indisponible'));
        const result = queue.then(() => run(['kv'], 'readwrite', t => { t.objectStore('kv').put(value, 'kv:' + key); }));
        queue = result.catch(() => {});
        return result;
    }
    async function getKV(key) {
        if (!ok) return null;
        return run(['kv'], 'readonly', t => req2p(t.objectStore('kv').get('kv:' + key)));
    }

    return {
        init, loadState, saveState, saveBlob, emergencySave, addBackup, getBackups, setKV, getKV,
        isManagedBlobUrl(url) { return blobUrlToKey.has(url); },
        disable() { ok = false; },
        get ok() { return ok; }
    };
})();
