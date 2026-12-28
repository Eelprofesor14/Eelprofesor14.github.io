/**
 * WorkSnap — Atomic Local IndexedDB Persistence
 * Isolated from personal photo gallery. Zero cloud, zero login.
 */
const DB_NAME = 'worksnap_offline_db';
const DB_VERSION = 1;

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('projects')) {
        db.createObjectStore('projects', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('photos')) {
        const ps = db.createObjectStore('photos', { keyPath: 'id' });
        ps.createIndex('projectId', 'projectId', { unique: false });
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function txStore(storeName, mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const out = fn(store);
    tx.oncomplete = () => { db.close(); resolve(out?._result ?? out?.result ?? out); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function getAllProjects() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('projects', 'readonly');
    const req = tx.objectStore('projects').getAll();
    req.onsuccess = () => { db.close(); resolve((req.result || []).sort((a, b) => b.createdAt - a.createdAt)); };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}

export async function putProject(project) {
  return txStore('projects', 'readwrite', (s) => s.put(project));
}

export async function deleteProjectWithPhotos(projectId) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['projects', 'photos'], 'readwrite');
    tx.objectStore('projects').delete(projectId);
    const idx = tx.objectStore('photos').index('projectId');
    const req = idx.getAllKeys(projectId);
    req.onsuccess = () => {
      for (const k of (req.result || [])) tx.objectStore('photos').delete(k);
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

export async function getPhotosByProject(projectId) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readonly');
    const req = tx.objectStore('photos').index('projectId').getAll(projectId);
    req.onsuccess = () => {
      db.close();
      resolve((req.result || []).sort((a, b) => (a.order ?? a.createdAt) - (b.order ?? b.createdAt)));
    };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}

export async function putPhoto(photo) {
  return txStore('photos', 'readwrite', (s) => s.put(photo));
}

export async function deletePhoto(photoId) {
  return txStore('photos', 'readwrite', (s) => s.delete(photoId));
}

export async function getMeta(key, fallback = null) {
  const db = await openDb();
  return new Promise((resolve) => {
    const tx = db.transaction('meta', 'readonly');
    const req = tx.objectStore('meta').get(key);
    req.onsuccess = () => { db.close(); resolve(req.result ? req.result.value : fallback); };
    req.onerror = () => { db.close(); resolve(fallback); };
  });
}

export async function setMeta(key, value) {
  return txStore('meta', 'readwrite', (s) => s.put({ key, value }));
}
