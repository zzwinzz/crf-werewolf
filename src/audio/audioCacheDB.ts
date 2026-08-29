/**
 * IndexedDB Audio Cache & Downloader for Werewolf Moderator Natural Voices
 * Stores high-definition Microsoft Edge Neural TTS speech offline in the client.
 */

const DB_NAME = 'WerewolfVoiceDB';
const DB_VERSION = 1;
const STORE_NAME = 'audio_cache';

export interface CachedAudioRecord {
  key: string; // `${voiceName}::${textHash}`
  text: string;
  voiceName: string;
  dataUrl: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: number;
}

// Normalize voice name to standard identifier
export function normalizeVoiceName(voiceName?: string): string {
  if (!voiceName) return 'th-TH-PremwadeeNeural';
  const v = voiceName.trim();
  if (v.includes('Premwadee')) return 'th-TH-PremwadeeNeural';
  if (v.includes('Niwat')) return 'th-TH-NiwatNeural';
  if (v.includes('Achara')) return 'th-TH-AcharaNeural';
  return v;
}

// Normalize text for reliable hashing and matching
export function normalizeThaiText(str: string): string {
  return str
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[.]{2,}/g, '.')
    .trim();
}

// Simple deterministic hash for text
export function hashText(str: string): string {
  const normalized = normalizeThaiText(str);
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit int
  }
  return `h_${Math.abs(hash).toString(36)}`;
}

class AudioCacheDB {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this environment'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('voiceName', 'voiceName', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });

    return this.dbPromise;
  }

  /**
   * Robust multi-tier audio retrieval:
   * 1. Exact match with normalized voice name (Hash match)
   * 2. Text hash match across ANY cached voice (Cross-persona exact match)
   * 3. Normalized exact text string match (Whitespace / punctuation tolerant)
   * (Dynamic sentences with variable round numbers & names MUST NOT be loosely matched)
   */
  public async getAudio(text: string, voiceName?: string): Promise<string | null> {
    try {
      const db = await this.getDB();
      const cleanText = normalizeThaiText(text);
      const targetHash = hashText(cleanText);
      const normalizedVoice = normalizeVoiceName(voiceName);

      // Tier 1: Exact Key Match (Voice + Text Hash)
      const exactKey = `${normalizedVoice}::${targetHash}`;
      const exactMatch = await this.getByKey(db, exactKey);
      if (exactMatch && exactMatch.dataUrl?.startsWith('data:audio/mp3;base64,')) {
        return exactMatch.dataUrl;
      }

      // Tier 2: Search cached entries for exact text matches
      const allRecords = await this.getAllCachedEntries();
      if (allRecords.length === 0) return null;

      // Tier 2a: Matching text hash in any voice
      const anyVoiceMatch = allRecords.find(
        r => (r.key.endsWith(`::${targetHash}`) || normalizeThaiText(r.text) === cleanText) &&
             r.dataUrl?.startsWith('data:audio/mp3;base64,')
      );
      if (anyVoiceMatch) {
        return anyVoiceMatch.dataUrl;
      }

      // Exact text match (clean string exact equality)
      const exactTextRecord = allRecords.find(
        r => normalizeThaiText(r.text) === cleanText && r.dataUrl?.startsWith('data:audio/mp3;base64,')
      );
      if (exactTextRecord) {
        return exactTextRecord.dataUrl;
      }

      // No exact match found -> return null so Edge TTS generates the exact dynamic words
      return null;
    } catch (e) {
      console.warn('getAudio error:', e);
      return null;
    }
  }

  private async getByKey(db: IDBDatabase, key: string): Promise<CachedAudioRecord | null> {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  public async saveAudio(
    text: string,
    voiceName: string,
    dataUrl: string,
    mimeType = 'audio/mp3'
  ): Promise<void> {
    try {
      const db = await this.getDB();
      const cleanText = normalizeThaiText(text);
      const normalizedVoice = normalizeVoiceName(voiceName);
      const key = `${normalizedVoice}::${hashText(cleanText)}`;
      const record: CachedAudioRecord = {
        key,
        text: cleanText,
        voiceName: normalizedVoice,
        dataUrl,
        mimeType,
        sizeBytes: dataUrl.length,
        createdAt: Date.now()
      };

      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(record);

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.warn('Failed to save audio to cache:', e);
    }
  }

  public async getCacheCount(voiceName?: string): Promise<number> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        if (voiceName) {
          const normalized = normalizeVoiceName(voiceName);
          const index = store.index('voiceName');
          const req = index.count(normalized);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(0);
        } else {
          const req = store.count();
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(0);
        }
      });
    } catch {
      return 0;
    }
  }

  public async getAllCachedEntries(): Promise<CachedAudioRecord[]> {
    try {
      const db = await this.getDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    } catch {
      return [];
    }
  }

  public async clearAllCache(): Promise<void> {
    try {
      const db = await this.getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      console.error('Failed to clear cache:', e);
    }
  }
}

export const audioCacheDB = new AudioCacheDB();

/**
 * Predefined master list of all Werewolf moderator lines
 * Used for pre-downloading and embedding full speech packs from Microsoft Edge Neural TTS.
 */
export const MASTER_WEREWOLF_SCRIPTS = [
  // Setup & Welcome
  { id: 'welcome_app', category: 'ระบบ', text: 'ยินดีต้อนรับสู่เกมมนุษย์หมาป่า ตั้งค่าผู้เล่นแล้วเริ่มเกมได้เลย' },
  { id: 'voice_test_1', category: 'ระบบ', text: 'อรุณสวัสดิ์ชาวบ้านทุกท่าน ค่ำคืนนี้ผ่านพ้นไปแล้ว เสียงธรรมชาติจาก Microsoft Edge Neural TTS พร้อมดำเนินเกมแล้วค่ะ' },
  { id: 'voice_test_2', category: 'ระบบ', text: 'อรุณสวัสดิ์ชาวบ้านทุกท่าน ค่ำคืนอันมืดมิดได้ผ่านพ้นไปแล้ว ทุกคนลืมตาขึ้นมาได้ค่ะ' },

  // Night phase intros (General universal)
  { id: 'night_intro', category: 'ค่ำคืน', text: 'ทุกคนโปรดหลับตา ค่ำคืนอันมืดมิดได้มาถึงแล้ว' },
  { id: 'night_intro_alt', category: 'ค่ำคืน', text: 'ทุกคนจงหลับตาลง ความมืดมิดเข้าปกคลุมหมู่บ้าน และระวังเสียงกระซิบของมนุษย์หมาป่า' },
  
  // Roles wake & sleep
  { id: 'werewolf_wake', category: 'หมาป่า', text: 'มนุษย์หมาป่าทุกตัว ลืมตาขึ้นมา สบตากัน และส่งสัญญาณเลือกเหยื่อ 1 คนที่ต้องการกำจัดในคืนนี้' },
  { id: 'werewolf_sleep', category: 'หมาป่า', text: 'มนุษย์หมาป่า หลับตาลงได้' },
  
  { id: 'seer_wake', category: 'หมอดู', text: 'ผู้หยั่งรู้ ลืมตาขึ้นมา และชี้เลือกผู้เล่น 1 คนที่คุณต้องการตรวจสอบสถานะ' },
  { id: 'seer_sleep', category: 'หมอดู', text: 'ผู้หยั่งรู้ รับทราบผลแล้ว หลับตาลงได้' },
  
  { id: 'doctor_wake', category: 'หมอ', text: 'หมอผู้พิทักษ์ ลืมตาขึ้นมา และเลือกผู้เล่น 1 คนที่คุณต้องการปกป้องในค่ำคืนนี้' },
  { id: 'doctor_sleep', category: 'หมอ', text: 'หมอผู้พิทักษ์ ได้ทำการรักษาแล้ว หลับตาลงได้' },
  
  { id: 'witch_wake', category: 'แม่มด', text: 'แม่มด ลืมตาขึ้นมา คุณต้องการใช้ยาชุบชีวิต หรือต้องการใช้ยาพิษกับใครหรือไม่' },
  { id: 'witch_sleep', category: 'แม่มด', text: 'แม่มด ตัดสินใจเสร็จสิ้นแล้ว หลับตาลงได้' },
  
  { id: 'cupid_wake', category: 'กามเทพ', text: 'กามเทพ ลืมตาขึ้นมาในคืนแรกนี้ และเลือกผู้เล่น 2 คนให้ตกหลุมรักผูกชะตากรรมร่วมกัน' },
  { id: 'cupid_sleep', category: 'กามเทพ', text: 'กามเทพ ทำหน้าที่เสร็จสิ้นแล้ว หลับตาลงได้' },
  { id: 'lovers_wake_full', category: 'คู่รัก', text: 'กามเทพ ทำหน้าที่เสร็จสิ้นแล้ว หลับตาลงได้... ตอนนี้ ขอให้คู่รักที่ถูกผูกดวงใจทั้งสองคน ลืมตาขึ้นมา สบตากันอย่างเงียบๆ และจดจำคนรักของคุณไว้... คู่รักทั้งสองคน รับทราบแล้ว หลับตาลงได้' },
  { id: 'lovers_wake_short', category: 'คู่รัก', text: 'คู่รักผูกดวงใจทั้งสองคน ลืมตาขึ้นมา สบตากันอย่างเงียบๆ และหลับตาลงได้' },
  
  { id: 'bodyguard_wake', category: 'บอดี้การ์ด', text: 'บอดี้การ์ด ลืมตาขึ้นมา และเลือกผู้เล่น 1 คนที่คุณจะคุ้มกันในคืนนี้' },
  { id: 'bodyguard_sleep', category: 'บอดี้การ์ด', text: 'บอดี้การ์ด หลับตาลงได้' },
  
  { id: 'spellcaster_wake', category: 'ผู้ร่ายมนตร์ใบ้', text: 'ผู้ร่ายมนตร์ใบ้ ลืมตาขึ้นมา และเลือกผู้เล่น 1 คนที่คุณต้องการสาปใบ้ไม่ให้พูดในวันพรุ่งนี้' },
  { id: 'spellcaster_sleep', category: 'ผู้ร่ายมนตร์ใบ้', text: 'ผู้ร่ายมนตร์ใบ้ ร่ายมนตร์เสร็จสิ้นแล้ว หลับตาลงได้' },

  // Night outro
  { id: 'night_outro', category: 'ค่ำคืน', text: 'อรุณสวัสดิ์ชาวบ้านทุกท่าน เช้าวันใหม่มาถึงแล้ว ทุกคนลืมตาได้' },
  { id: 'morning_wake', category: 'รุ่งเช้า', text: 'อรุณสวัสดิ์ เช้าวันใหม่มาถึงแล้ว ทุกคนลืมตาได้' },
  
  // Day phase scripts - Peaceful & Casualty mornings
  { id: 'morning_peaceful', category: 'รุ่งเช้า', text: 'อรุณสวัสดิ์ยามเช้า คืนนี้เงียบสงบ ไม่มีผู้ใดเสียชีวิต หมอหรือแม่มดได้ปกป้องหมู่บ้านไว้สำเร็จ' },
  { id: 'morning_casualty', category: 'รุ่งเช้า', text: 'อรุณสวัสดิ์ยามเช้า เมื่อคืนนี้เกิดเรื่องน่าสลด มีผู้เสียชีวิตในค่ำคืนนี้' },
  
  // Discussion durations
  { id: 'discussion_start', category: 'การอภิปราย', text: 'เริ่มต้นช่วงเวลาพูดคุยอภิปรายและจับพิรุธ ชาวบ้านทุกคน จงช่วยกันค้นหาตัวมนุษย์หมาป่า' },
  { id: 'discussion_warning', category: 'การอภิปราย', text: 'เหลือเวลาอภิปรายอีกเพียง 30 วินาทีสุดท้าย โปรดเตรียมพร้อมสำหรับการลงคะแนนโหวต' },
  { id: 'discussion_end', category: 'การอภิปราย', text: 'หมดเวลาพูดคุยอภิปรายแล้ว ถึงเวลาลงคะแนนโหวตประหารผู้ต้องสงสัย' },
  
  // Voting & Execution
  { id: 'voting_start', category: 'การโหวต', text: 'ถึงเวลาลงคะแนนโหวตประหาร เลือกผู้ต้องสงสัยที่ต้องการนำตัวขึ้นพิจารณาคดี' },
  { id: 'execution_done', category: 'คำตัดสิน', text: 'ผู้ได้รับคะแนนโหวตสูงสุดถูกนำตัวไปประหารชีวิตในวันนี้' },
  { id: 'execution_done_alt1', category: 'คำตัดสิน', text: 'ผู้ได้รับคะแนนโหวตสูงสุด ถูกนำตัวไปประหารชีวิตในวันนี้ คำตัดสินถือเป็นที่สิ้นสุดค่ะ' },
  { id: 'execution_done_alt2', category: 'คำตัดสิน', text: 'ผู้ได้รับคะแนนโหวตสูงสุด และถูกนำตัวไปประหารชีวิตในวันนี้' },
  { id: 'execution_skipped', category: 'คำตัดสิน', text: 'ชาวบ้านลงมติไม่ประหารผู้ใดในวันนี้ หมู่บ้านกำลังเข้าสู่ค่ำคืนถัดไป' },
  { id: 'hunter_shot', category: 'นายพราน', text: 'นายพรานได้ลั่นไกปืนสังหารเป้าหมายก่อนสิ้นใจ' },
  { id: 'hunter_shot_alt', category: 'นายพราน', text: 'นายพรานได้ลั่นไกปืนสังหารก่อนสิ้นใจ!' },

  // Victory & Game Over scripts
  { id: 'gameover_village', category: 'ผลแพ้ชนะ', text: 'เกมจบลงแล้ว! ฝ่ายชาวบ้านและผู้พิทักษ์เป็นผู้ชนะ' },
  { id: 'gameover_werewolf', category: 'ผลแพ้ชนะ', text: 'เกมจบลงแล้ว! ฝ่ายมนุษย์หมาป่าเป็นผู้ชนะ' },
  { id: 'gameover_lovers', category: 'ผลแพ้ชนะ', text: 'เกมจบลงแล้ว! ฝ่ายคู่รักเป็นผู้ชนะ' },
  { id: 'gameover_fool', category: 'ผลแพ้ชนะ', text: 'เกมจบลงแล้ว! ฝ่ายคนบ้าเป็นผู้ชนะ' },
  { id: 'win_village', category: 'ผลแพ้ชนะ', text: 'ยินดีด้วย! ฝ่ายชาวบ้านและผู้พิทักษ์เป็นผู้ชนะ มนุษย์หมาป่าถูกกำจัดจนหมดสิ้นแล้ว' },
  { id: 'win_werewolf', category: 'ผลแพ้ชนะ', text: 'ความมืดมิดครอบงำ! ฝ่ายมนุษย์หมาป่าเป็นผู้ชนะ หมู่บ้านนี้ตกเป็นของพวกมันแล้ว' },
  { id: 'win_solo', category: 'ผลแพ้ชนะ', text: 'ยินดีด้วย! ฝ่ายคู่รักหรือฝ่ายอิสระเป็นผู้ชนะในเกมนี้' }
];
