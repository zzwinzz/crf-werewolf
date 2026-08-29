import React, { useState, useEffect, useRef } from 'react';
import { X, Moon, Bell, Skull, Heart, Crosshair, Sparkles, Sun, Volume2, Upload, RotateCcw, Play, CheckCircle2, Music2, Sliders } from 'lucide-react';
import { soundSynth } from '../audio/soundSynthesizer';
import { voiceModerator } from '../audio/voiceModerator';
import { embeddedSfx, SFX_SLOTS, SfxSlotInfo } from '../audio/embeddedSfx';
import { sfxCacheDB, SfxRecord } from '../audio/sfxCacheDB';

interface SoundboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SoundboardModal: React.FC<SoundboardModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'board' | 'manager'>('board');
  const [customSfxMap, setCustomSfxMap] = useState<Record<string, SfxRecord>>({});
  const [playingSlotId, setPlayingSlotId] = useState<string | null>(null);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetUploadSlotId, setTargetUploadSlotId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadCustomSfxData();
    }
  }, [isOpen]);

  const loadCustomSfxData = async () => {
    try {
      const records = await sfxCacheDB.getAllCustomSfx();
      setCustomSfxMap(records);
    } catch (e) {
      console.warn('Could not load custom sfx records:', e);
    }
  };

  if (!isOpen) return null;

  const handlePlaySlot = (slotId: string) => {
    setPlayingSlotId(slotId);
    if (slotId === 'night_ambient') {
      soundSynth.startNightAmbient();
    } else if (slotId === 'day_ambient') {
      soundSynth.startDayAmbient();
    } else if (slotId === 'wolf_howl') {
      soundSynth.playWolfHowl();
    } else if (slotId === 'village_bell') {
      soundSynth.playVillageBell();
    } else if (slotId === 'gong') {
      soundSynth.playGong();
    } else if (slotId === 'heartbeat') {
      soundSynth.playHeartbeat();
    } else if (slotId === 'gunshot') {
      soundSynth.playGunshot();
    } else if (slotId === 'magic_spell') {
      soundSynth.playMagicSpell();
    } else {
      embeddedSfx.play(slotId);
    }

    setTimeout(() => {
      setPlayingSlotId(null);
    }, 2500);
  };

  const handleFileUpload = (slotId: string) => {
    setTargetUploadSlotId(slotId);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetUploadSlotId) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        await embeddedSfx.setCustomSfx(targetUploadSlotId, file.name, dataUrl, file.type || 'audio/wav');
        await loadCustomSfxData();
        setUploadStatusMsg(`ฝังไฟล์เสียง "${file.name}" สำหรับช่อง ${targetUploadSlotId} สำเร็จ!`);
        setTimeout(() => setUploadStatusMsg(null), 3500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetSlot = async (slotId: string) => {
    await embeddedSfx.resetSfxToDefault(slotId);
    await loadCustomSfxData();
    setUploadStatusMsg(`รีเซ็ตเสียงช่อง ${slotId} กลับเป็นเสียง Master HQ สำเร็จ`);
    setTimeout(() => setUploadStatusMsg(null), 3000);
  };

  const getSlotIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon': return Moon;
      case 'Bell': return Bell;
      case 'Skull': return Skull;
      case 'Heart': return Heart;
      case 'Crosshair': return Crosshair;
      case 'Sparkles': return Sparkles;
      case 'Sun': return Sun;
      default: return Music2;
    }
  };

  const quickPhrases = [
    { title: 'ทุกคนโปรดหลับตา', text: 'ทุกคนโปรดหลับตา ค่ำคืนอันมืดมิดได้มาถึงแล้ว' },
    { title: 'ทุกคนลืมตาได้', text: 'อรุณสวัสดิ์ เช้าวันใหม่มาถึงแล้ว ทุกคนลืมตาได้' },
    { title: 'เริ่มโหวตประหาร', text: 'หมดเวลาพูดคุย ถึงเวลาลงมติโหวตประหารผู้ต้องสงสัยแล้ว' },
    { title: 'ความเงียบสงบ', text: 'คืนนี้เงียบสงบ ไม่มีผู้ใดเสียชีวิต' }
  ];

  return (
    <div id="modal-soundboard" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f111a] backdrop-blur-2xl border-t sm:border border-white/15 w-full max-w-2xl rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl text-slate-100 max-h-[92vh] flex flex-col">
        {/* Hidden File Input for Custom SFX */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileChange}
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac,.webm"
          className="hidden"
        />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-inner">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>ซาวด์บอร์ดเอฟเฟกต์ (Soundboard & FX)</span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  HD Embedded
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">เล่นและปรับแต่งเสียงประกอบเกมทั้ง 8 ช่องแบบออฟไลน์ 100%</p>
            </div>
          </div>
          <button
            id="btn-close-soundboard"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-2 mt-4 p-1 bg-white/5 rounded-2xl border border-white/10 flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('board')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'board'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Music2 className="w-3.5 h-3.5" />
            <span>ซาวด์บอร์ดด่วน (Instant Board)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manager')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'manager'
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>จัดการเสียง FX ทั้ง 8 ช่อง (Custom FX)</span>
          </button>
        </div>

        {/* Status Notification */}
        {uploadStatusMsg && (
          <div className="mt-3 px-3.5 py-2 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs text-emerald-200 flex items-center gap-2 animate-fade-in flex-shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{uploadStatusMsg}</span>
          </div>
        )}

        {/* Tab Content */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {activeTab === 'board' ? (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SFX_SLOTS.map((slot) => {
                  const Icon = getSlotIcon(slot.iconName);
                  const isCustom = !!customSfxMap[slot.id];
                  const isPlaying = playingSlotId === slot.id;

                  return (
                    <button
                      key={slot.id}
                      id={`btn-sfx-${slot.id}`}
                      onClick={() => handlePlaySlot(slot.id)}
                      className={`flex items-center gap-3.5 p-3 rounded-2xl border transition-all text-left group active:scale-[0.98] backdrop-blur-md relative overflow-hidden ${
                        isPlaying
                          ? 'bg-amber-500/20 border-amber-400/60 shadow-lg shadow-amber-950/40'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className={`p-2.5 rounded-xl bg-gradient-to-br ${slot.color} text-white shadow-md group-hover:scale-105 transition-transform flex-shrink-0`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-sm text-slate-200 group-hover:text-white truncate">
                            {slot.nameTh}
                          </span>
                          {isCustom && (
                            <span className="px-1.5 py-0.2 text-[9px] bg-purple-500/30 text-purple-300 rounded border border-purple-400/30 font-medium">
                              Custom
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 truncate">{slot.descTh}</div>
                      </div>
                      <div className="flex-shrink-0 text-slate-400 group-hover:text-amber-300">
                        <Play className={`w-4 h-4 ${isPlaying ? 'text-amber-400 animate-pulse' : ''}`} />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Ambient Audio Stop Control */}
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => soundSynth.stopAmbient()}
                  className="w-full py-2.5 px-4 bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/30 rounded-2xl text-xs font-semibold text-slate-300 hover:text-rose-200 transition-all flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4 text-rose-400" />
                  <span>หยุดเสียงบรรยากาศต่อเนื่องทั้งหมด (Stop Ambient)</span>
                </button>
              </div>

              {/* Quick Voice Phrases */}
              <div className="mt-6 pt-5 border-t border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  ประโยคสั่งการพากย์เสียงด่วน (Quick Thai Voice)
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {quickPhrases.map((q, i) => (
                    <button
                      key={i}
                      id={`btn-quick-phrase-${i}`}
                      onClick={() => voiceModerator.speak(q.text)}
                      className="p-3 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-xs font-medium text-slate-300 hover:text-rose-200 transition-all text-left truncate backdrop-blur-md active:scale-95 flex items-center gap-2"
                    >
                      <span>🗣️</span>
                      <span className="truncate">{q.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Manager Tab: Custom File Uploads */
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 leading-relaxed">
                ✨ <strong>ระบบฝังเสียง FX อิสระ (8 Slots):</strong> ระบบใช้เสียง Master HD คุณภาพสูงที่ฝังไว้ในตัวเกม หากต้องการเปลี่ยนเป็นไฟล์เสียงของคุณเอง สามารถกดปุ่ม <strong>"อัปโหลดไฟล์เสียง"</strong> (รองรับ .mp3, .wav, .m4a, .ogg) เพื่อบันทึกเก็บใน IndexedDB ได้ทันที
              </div>

              <div className="space-y-2.5">
                {SFX_SLOTS.map((slot) => {
                  const Icon = getSlotIcon(slot.iconName);
                  const custom = customSfxMap[slot.id];

                  return (
                    <div
                      key={slot.id}
                      className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-md"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${slot.color} text-white shadow-md flex-shrink-0`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-200">{slot.nameTh}</span>
                            <span className="text-[10px] text-slate-400">({slot.nameEn})</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                            {custom ? (
                              <span className="text-purple-300 font-medium truncate">
                                📁 ไฟล์ที่กำหนดเอง: {custom.name} ({(custom.sizeBytes / 1024).toFixed(1)} KB)
                              </span>
                            ) : (
                              <span className="text-emerald-400 font-medium">
                                💎 Embedded Master Audio (พร้อมใช้งาน)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-center flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePlaySlot(slot.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-amber-600 text-slate-200 hover:text-white text-xs font-semibold transition-all flex items-center gap-1"
                          title="ทดลองฟังเสียง"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>ทดลองฟัง</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleFileUpload(slot.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 border border-purple-500/40 text-purple-200 hover:text-white text-xs font-semibold transition-all flex items-center gap-1"
                          title="อัปโหลดไฟล์เสียงแทนที่ช่องนี้"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>อัปโหลด</span>
                        </button>

                        {custom && (
                          <button
                            type="button"
                            onClick={() => handleResetSlot(slot.id)}
                            className="p-1.5 rounded-xl bg-white/5 hover:bg-rose-500/30 text-slate-400 hover:text-rose-300 transition-all"
                            title="รีเซ็ตกลับเป็นเสียงเริ่มต้น"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-white/10 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl text-xs font-semibold text-slate-200 backdrop-blur-md transition-all active:scale-95"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  );
};
