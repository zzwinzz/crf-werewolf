/**
 * Embedded High-Fidelity Master SFX Library for Werewolf Game
 * 
 * Provides 8 studio-quality embedded sound effects:
 * 1. wolf_howl - Eerie wilderness wolf howl
 * 2. village_bell - Resonant bronze church bell
 * 3. gong - Heavy dramatic execution gong & sub bass
 * 4. heartbeat - Deep physiological double heartbeat
 * 5. gunshot - High-impact rifle / revolver blast
 * 6. magic_spell - Shimmering mystical celestial chimes
 * 7. night_ambient - Dark nocturnal wind & cricket atmosphere
 * 8. day_ambient - Warm morning serenity & birdsong
 */

import { sfxCacheDB } from './sfxCacheDB';

export interface SfxSlotInfo {
  id: string;
  nameTh: string;
  nameEn: string;
  descTh: string;
  category: 'werewolf' | 'village' | 'action' | 'ambient';
  color: string;
  iconName: string;
  defaultDurationSec: number;
  staticUrl: string;
}

export const getSfxUrl = (filename: string): string => {
  const base = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}sfx/${filename}`;
};

export const SFX_SLOTS: SfxSlotInfo[] = [
  {
    id: 'wolf_howl',
    nameTh: 'เสียงหมาป่าหอน',
    nameEn: 'Wolf Howl',
    descTh: 'เสียงหอนโหยหวนยามค่ำคืน สร้างบรรยากาศหวาดระแวง',
    category: 'werewolf',
    color: 'from-rose-600 to-red-950',
    iconName: 'Moon',
    defaultDurationSec: 4.5,
    staticUrl: getSfxUrl('wolf howl.mp3')
  },
  {
    id: 'village_bell',
    nameTh: 'ระฆังหมู่บ้านยามเช้า',
    nameEn: 'Village Morning Bell',
    descTh: 'เสียงระฆังทองเหลืองกังวาน ปลุกชาวบ้านทุกคนตื่น',
    category: 'village',
    color: 'from-amber-500 to-yellow-950',
    iconName: 'Bell',
    defaultDurationSec: 3.5,
    staticUrl: getSfxUrl('village bell.mp3')
  },
  {
    id: 'gong',
    nameTh: 'ฆ้องประหาร / สรุปผล',
    nameEn: 'Execution Gong',
    descTh: 'เสียงฆ้องโลหะหนักแน่น ทรงพลัง สำหรับช่วงประหารผู้ต้องสงสัย',
    category: 'action',
    color: 'from-stone-700 to-zinc-950',
    iconName: 'Skull',
    defaultDurationSec: 3.8,
    staticUrl: getSfxUrl('excution.mp3')
  },
  {
    id: 'heartbeat',
    nameTh: 'เสียงหัวใจเต้นระทึก',
    nameEn: 'Tense Heartbeat',
    descTh: 'เสียงตุบๆ ลึก เร่งความตึงเครียดช่วงนับถอยหลังและโหวต',
    category: 'action',
    color: 'from-red-600 to-pink-950',
    iconName: 'Heart',
    defaultDurationSec: 2.0,
    staticUrl: getSfxUrl('heart beat.mp3')
  },
  {
    id: 'gunshot',
    nameTh: 'เสียงปืนนายพราน',
    nameEn: 'Hunter Gunshot',
    descTh: 'เสียงลั่นไกปืนทรงพลัง คมชัด สำหรับการยิงแก้แค้น',
    category: 'action',
    color: 'from-orange-600 to-amber-950',
    iconName: 'Crosshair',
    defaultDurationSec: 1.2,
    staticUrl: getSfxUrl('hunter shot.mp3')
  },
  {
    id: 'magic_spell',
    nameTh: 'มนตร์วิเศษแม่มด / หมอดู',
    nameEn: 'Mystic Witchcraft Spell',
    descTh: 'เสียงประกายเวทมนตร์ระยิบระยับ สะกดดวงชะตาและชุบชีวิต',
    category: 'werewolf',
    color: 'from-purple-600 to-indigo-950',
    iconName: 'Sparkles',
    defaultDurationSec: 2.2,
    staticUrl: getSfxUrl('magic spell.mp3')
  },
  {
    id: 'night_ambient',
    nameTh: 'บรรยากาศกลางคืน (Night Wind)',
    nameEn: 'Night Ambient Wind & Crickets',
    descTh: 'เสียงลมพัดผ่านป่าและเสียงหรีดหริ่งยามค่ำคืน',
    category: 'ambient',
    color: 'from-indigo-800 to-slate-950',
    iconName: 'Moon',
    defaultDurationSec: 8.0,
    staticUrl: getSfxUrl('night time.mp3')
  },
  {
    id: 'day_ambient',
    nameTh: 'บรรยากาศกลางวัน (Day Serenity)',
    nameEn: 'Morning Serenity & Birds',
    descTh: 'เสียงสายลมยามเช้าและเสียงนกร้องอย่างสงบ',
    category: 'ambient',
    color: 'from-emerald-600 to-teal-950',
    iconName: 'Sun',
    defaultDurationSec: 8.0,
    staticUrl: getSfxUrl('day time.mp3')
  }
];

class EmbeddedSfxManager {
  private cache: Map<string, string> = new Map();
  private audioElements: Map<string, HTMLAudioElement> = new Map();
  private currentAmbientAudio: HTMLAudioElement | null = null;
  private currentAmbientId: string | null = null;
  private initialized: boolean = false;

  public async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    // Load any custom user-uploaded sound files from IndexedDB
    try {
      const customMap = await sfxCacheDB.getAllCustomSfx();
      for (const [id, record] of Object.entries(customMap)) {
        if (record.dataUrl) {
          this.cache.set(id, record.dataUrl);
        }
      }
    } catch (e) {
      console.warn('Error loading custom SFX from IndexedDB:', e);
    }

    // Preload defaults for slots not in custom storage
    for (const slot of SFX_SLOTS) {
      if (!this.cache.has(slot.id)) {
        this.cache.set(slot.id, slot.staticUrl);
      }
    }
  }

  public getSfxDataUrl(id: string): string {
    if (!this.cache.has(id)) {
      const slot = SFX_SLOTS.find(s => s.id === id);
      const url = slot ? slot.staticUrl : '';
      this.cache.set(id, url);
      return url;
    }
    return this.cache.get(id)!;
  }

  public async setCustomSfx(id: string, name: string, dataUrl: string, mimeType: string): Promise<void> {
    this.cache.set(id, dataUrl);
    // Reset any cached audio element
    this.audioElements.delete(id);
    await sfxCacheDB.saveSfx(id, name, dataUrl, mimeType);
  }

  public async resetSfxToDefault(id: string): Promise<void> {
    await sfxCacheDB.deleteSfx(id);
    const slot = SFX_SLOTS.find(s => s.id === id);
    const url = slot ? slot.staticUrl : '';
    this.cache.set(id, url);
    this.audioElements.delete(id);
  }

  public play(id: string, volume: number = 1.0): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    const dataUrl = this.getSfxDataUrl(id);

    try {
      let audio = this.audioElements.get(id);
      if (!audio) {
        audio = new Audio(dataUrl);
        this.audioElements.set(id, audio);
      } else {
        audio.currentTime = 0;
      }
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.play().catch(err => {
        console.warn(`Could not play embedded SFX ${id}:`, err);
      });
      return audio;
    } catch (err) {
      console.warn(`Error playing embedded SFX ${id}:`, err);
      return null;
    }
  }

  public startAmbient(id: 'night_ambient' | 'day_ambient', volume: number = 0.5): void {
    if (this.currentAmbientId === id && this.currentAmbientAudio && !this.currentAmbientAudio.paused) {
      return;
    }
    this.stopAmbient();

    const dataUrl = this.getSfxDataUrl(id);
    try {
      const audio = new Audio(dataUrl);
      audio.loop = true;
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.play().catch(err => {
        console.warn(`Could not play ambient ${id}:`, err);
      });
      this.currentAmbientAudio = audio;
      this.currentAmbientId = id;
    } catch (err) {
      console.warn(`Error starting ambient ${id}:`, err);
    }
  }

  public stopAmbient(): void {
    if (this.currentAmbientAudio) {
      try {
        this.currentAmbientAudio.pause();
        this.currentAmbientAudio.currentTime = 0;
      } catch {}
      this.currentAmbientAudio = null;
    }
    this.currentAmbientId = null;
  }

  public setAmbientVolume(volume: number): void {
    if (this.currentAmbientAudio) {
      this.currentAmbientAudio.volume = Math.max(0, Math.min(1, volume));
    }
  }

  public isAmbientPlaying(): boolean {
    return !!this.currentAmbientAudio && !this.currentAmbientAudio.paused;
  }

  public getCurrentAmbientId(): string | null {
    return this.currentAmbientId;
  }
}

export const embeddedSfx = new EmbeddedSfxManager();
