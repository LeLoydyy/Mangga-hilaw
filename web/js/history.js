// Scan history stored on the device in IndexedDB (works offline, nothing is uploaded).

const DB = 'agrivision';
const STORE = 'scans';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req.result);
    t.onerror = () => reject(t.error);
  });
}

export const saveScan = (scan) => tx('readwrite', (s) => s.add(scan));
export const getScan = (id) => tx('readonly', (s) => s.get(id));
export const deleteScan = (id) => tx('readwrite', (s) => s.delete(id));
export const clearScans = () => tx('readwrite', (s) => s.clear());
export const allScans = async () => (await tx('readonly', (s) => s.getAll())).sort((a, b) => b.time - a.time);
