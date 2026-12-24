// Files a teacher uploads. They stay in this browser (IndexedDB), because the shared store in store.js only has
// room for text. store.js keeps each file's name and details, and this keeps its contents, by the same id.
// A real API would replace this file.
import { inDemo } from './demo';

const DB = inDemo ? 'cedar-grove-demo-files' : 'cedar-grove-files', STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode), req = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export const putFile = (id: string, blob: Blob) => run('readwrite', (s) => s.put(blob, id));
/** The file's contents, or null when this browser doesn't have them. */
export const getFile = (id: string) => run<Blob | undefined>('readonly', (s) => s.get(id)).then((b) => b ?? null, () => null);
export const removeFile = (id: string) => run('readwrite', (s) => s.delete(id)).catch(() => undefined);
export const clearFiles = () => run('readwrite', (s) => s.clear()).catch(() => undefined);

export const MAX_MB = 10;
export const PHOTO_TYPES = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
export const FILE_TYPES = ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', ...PHOTO_TYPES];
export const accept = (types: string[]) => types.map((t) => '.' + t).join(',');
export const extensionOf = (name: string) => (/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? '').toLowerCase();
/** Why a picked file can't be used, or '' when it can. */
export function problemWith(file: File, types: string[]): string {
  if (!types.includes(extensionOf(file.name))) return file.name + ' is not a type we can take. Use ' + (types === PHOTO_TYPES ? 'a JPG, PNG, WebP or GIF photo.' : 'a PDF, Office file, text file or photo.');
  if (!file.size) return file.name + ' is empty.';
  if (file.size > MAX_MB * 1024 * 1024) return file.name + ' is over ' + MAX_MB + ' MB. Try a smaller copy.';
  return '';
}
export const sizeText = (n: number) => (n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
