/**
 * IndexedDB persistence for Custom & Embedded Sound Effects (SFX)
 */

const DB_NAME = 'werewolf_sfx_store_db';
const DB_VERSION = 1;
const STORE_NAME = 'custom_sfx_blobs';

export interface SfxRecord {
  id: string; // e.g. 'wolf_howl', 'village_bell', etc.
  name: string;
  dataUrl: string; // Base64 or Blob Data URL
  sizeBytes: number;
  mimeType: string;
  updatedAt: number;
}

class SfxCacheDB {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDB(): Promise<IDBDatabase> {
    if (!this.dbPromise) {
      this.dbPromise = new Promise((resolve, reject) => {
        if (typeof window === 'undefined' || !window.indexedDB) {
          reject(new Error('IndexedDB not supported in this environment'));
          return;
        }

        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };

        request.onsuccess = () => {
          resolve(request.result);
        };

        request.onerror = () => {
          reject(request.error);
        };
      });
    }
    return this.dbPromise;
  }

  public async saveSfx(id: string, name: string, dataUrl: string, mimeType: string = 'audio/wav'): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);

        const record: SfxRecord = {
          id,
          name,
          dataUrl,
          sizeBytes: dataUrl.length,
          mimeType,
          updatedAt: Date.now()
        };

        const req = store.put(record);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('Failed to save SFX to IndexedDB:', err);
    }
  }

  public async getSfx(id: string): Promise<string | null> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);

        req.onsuccess = () => {
          const result = req.result as SfxRecord | undefined;
          resolve(result ? result.dataUrl : null);
        };
        req.onerror = () => resolve(null);
      });
    } catch {
      return null;
    }
  }

  public async getAllCustomSfx(): Promise<Record<string, SfxRecord>> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = () => {
          const results = (req.result || []) as SfxRecord[];
          const map: Record<string, SfxRecord> = {};
          results.forEach(r => { map[r.id] = r; });
          resolve(map);
        };
        req.onerror = () => resolve({});
      });
    } catch {
      return {};
    }
  }

  public async deleteSfx(id: string): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('Failed to delete SFX from IndexedDB:', err);
    }
  }
}

export const sfxCacheDB = new SfxCacheDB();
