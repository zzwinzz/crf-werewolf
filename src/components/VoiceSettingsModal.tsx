import React, { useState, useEffect } from 'react';
import {
  X, Volume2, Mic, Sliders, Moon, Timer, Sparkles,
  UserCheck, ShieldAlert, CheckCircle2,
  Play, Pause, VolumeX, Music, Shield, Crown
} from 'lucide-react';
import { SoundSettings } from '../types';
import {
  voiceModerator, VoiceOption, THAI_VOICE_PROFILES,
  VoiceProfile, VOICEOVER_TRACKS, VoiceoverTrack
} from '../audio/voiceModerator';
import { soundSynth } from '../audio/soundSynthesizer';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SoundSettings;
  onUpdateSettings: (newSettings: Partial<SoundSettings>) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings
}) => {
  const [availableVoices, setAvailableVoices] = useState<VoiceOption[]>([]);
  const [activeTab, setActiveTab] = useState<'VOICEOVER' | 'BROWSER' | 'AUDIO' | 'RULES'>('VOICEOVER');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [browserTestPhrase, setBrowserTestPhrase] = useState<string>('');
  const [isBrowserTesting, setIsBrowserTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const updateVoices = () => {
        const voices = voiceModerator.getAvailableVoices();
        setAvailableVoices(voices);
        if (!settings.selectedVoiceURI && voices.length > 0) {
          const thai = voices.find(v => v.isThai);
          if (thai) {
            onUpdateSettings({ selectedVoiceURI: thai.voiceURI });
          }
        }
      };
      updateVoices();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestTrack = async (track: VoiceoverTrack) => {
    if (playingTrackId === track.id) {
      voiceModerator.stop();
      setPlayingTrackId(null);
      return;
    }

    setPlayingTrackId(track.id);
    await voiceModerator.speak(track.text, {
      engine: 'voiceover',
      voiceoverId: track.id,
      volume: settings.voiceVolume,
      onEnd: () => setPlayingTrackId(null)
    });
  };

  const handleTestBrowserVoice = async () => {
    setIsBrowserTesting(true);
    soundSynth.playVillageBell();
    const textToSpeak = browserTestPhrase || 'อรุณสวัสดิ์ชาวบ้านทุกท่าน ระบบเสียงสังเคราะห์จากเบราว์เซอร์พร้อมทำงานแล้วค่ะ';

    await voiceModerator.speak(textToSpeak, {
      engine: 'browser',
      rate: settings.voiceRate,
      pitch: settings.voicePitch,
      volume: settings.voiceVolume,
      voiceURI: settings.selectedVoiceURI,
      onEnd: () => setIsBrowserTesting(false)
    });
  };

  const categories = [
    { id: 'ALL', label: 'ทั้งหมด (41)' },
    { id: 'ค่ำคืน', label: '🌙 ค่ำคืน' },
    { id: 'บทบาท', label: '🐺 บทบาท' },
    { id: 'รุ่งเช้า', label: '☀️ รุ่งเช้า' },
    { id: 'การโหวต', label: '⚖️ โหวต & ตัดสิน' },
    { id: 'เหตุการณ์', label: '⚡ เหตุการณ์' },
    { id: 'ผลแพ้ชนะ', label: '🏆 ผลแพ้ชนะ' },
  ];

  const filteredTracks = selectedCategory === 'ALL'
    ? VOICEOVER_TRACKS
    : VOICEOVER_TRACKS.filter(t => t.category === selectedCategory);

  return (
    <div id="modal-voice-settings" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f111a] backdrop-blur-2xl border-t sm:border border-white/15 w-full max-w-3xl rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 shadow-2xl text-slate-100 max-h-[92vh] overflow-y-auto flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-inner">
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>ระบบเสียงพากย์ผู้ดำเนินเกม</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black tracking-wider uppercase ${
                  settings.voiceEngine === 'voiceover'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}>
                  {settings.voiceEngine === 'voiceover' ? '🎙️ Studio AI Voiceover' : '🗣️ Browser Synth'}
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">ไฟล์เสียงสตูดิโอ 41 ไฟล์พร้อมใช้งานทันที 100% ออฟไลน์</p>
            </div>
          </div>
          <button
            id="btn-close-voice-settings"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1.5 sm:gap-2 pt-4 pb-2 border-b border-white/10 overflow-x-auto">
          <button
            onClick={() => setActiveTab('VOICEOVER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap backdrop-blur-md ${
              activeTab === 'VOICEOVER'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 border border-emerald-400/40'
                : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>🎙️ เสียงสตูดิโอ (Default Pack)</span>
          </button>

          <button
            onClick={() => setActiveTab('BROWSER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap backdrop-blur-md ${
              activeTab === 'BROWSER'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 border border-indigo-400/30'
                : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10'
            }`}
          >
            <Mic className="w-3.5 h-3.5 text-indigo-300" />
            <span>🗣️ เสียงเบราว์เซอร์ (Browser Engine)</span>
          </button>

          <button
            onClick={() => setActiveTab('AUDIO')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap backdrop-blur-md ${
              activeTab === 'AUDIO'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 border border-indigo-400/30'
                : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-amber-300" />
            <span>🎵 ระดับเสียง</span>
          </button>

          <button
            onClick={() => setActiveTab('RULES')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap backdrop-blur-md ${
              activeTab === 'RULES'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 border border-indigo-400/30'
                : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10'
            }`}
          >
            <Timer className="w-3.5 h-3.5 text-rose-300" />
            <span>⚖️ กฎและเวลา</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="pt-4 pb-2 space-y-4">

          {/* TAB 1: DEFAULT STUDIO VOICEOVER PACK */}
          {activeTab === 'VOICEOVER' && (
            <div className="space-y-4">
              
              {/* Engine Status Banner */}
              <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399] animate-pulse" />
                  <div>
                    <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                      ระบบกำลังใช้งาน: {settings.voiceEngine === 'voiceover' ? 'เสียงพากย์สตูดิโอ (Default Voiceover)' : 'เสียงเบราว์เซอร์'}
                    </div>
                    <div className="text-sm font-black text-white mt-0.5">
                      ไฟล์เสียงสตูดิโอ 41 ไฟล์พร้อมใช้งานทันที 100% ออฟไลน์
                    </div>
                  </div>
                </div>

                {settings.voiceEngine !== 'voiceover' && (
                  <button
                    onClick={() => onUpdateSettings({ voiceEngine: 'voiceover' })}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/30 transition-all active:scale-95 whitespace-nowrap"
                  >
                    เปิดใช้งานเสียงสตูดิโอ
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex gap-1.5 flex-wrap">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 border border-emerald-400/30'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Voiceover Tracks List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[50vh] overflow-y-auto pr-1">
                {filteredTracks.map(track => {
                  const isPlaying = playingTrackId === track.id;
                  return (
                    <div
                      key={track.id}
                      className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 font-mono">
                            {track.category}
                          </span>
                          <span className="text-xs font-bold text-white truncate">
                            {track.titleTh}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-1 font-mono">
                          {track.filename}
                        </p>
                      </div>

                      <button
                        onClick={() => handleTestTrack(track)}
                        className={`p-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 flex-shrink-0 ${
                          isPlaying
                            ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/40 animate-pulse'
                            : 'bg-white/10 hover:bg-emerald-600 text-white hover:shadow-md'
                        }`}
                        title="ฟังตัวอย่างเสียง"
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: BROWSER WEB SPEECH API */}
          {activeTab === 'BROWSER' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    Browser Engine (Web Speech API)
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    ใช้เสียงสังเคราะห์ Text-to-Speech ที่ติดตั้งในอุปกรณ์หรือเบราว์เซอร์ของคุณ
                  </div>
                </div>

                {settings.voiceEngine !== 'browser' ? (
                  <button
                    onClick={() => onUpdateSettings({ voiceEngine: 'browser' })}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all active:scale-95 whitespace-nowrap"
                  >
                    สลับมาใช้เสียงเบราว์เซอร์
                  </button>
                ) : (
                  <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold">
                    กำลังใช้งานอยู่
                  </span>
                )}
              </div>

              {/* Voice Selector Dropdown */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <label className="text-xs font-bold text-slate-200 block">
                  เลือกเสียงในเบราว์เซอร์ (System Voice)
                </label>
                <select
                  value={settings.selectedVoiceURI}
                  onChange={(e) => onUpdateSettings({ selectedVoiceURI: e.target.value, voiceEngine: 'browser' })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-xs focus:outline-none focus:border-indigo-500"
                >
                  {availableVoices.map(v => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.isThai ? '🇹🇭 ' : '🌐 '} {v.name} ({v.lang})
                    </option>
                  ))}
                </select>

                {/* Pitch & Rate Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-300 font-semibold">
                      <span>ความเร็วเสียง (Speed Rate)</span>
                      <span className="text-indigo-400 font-mono">{settings.voiceRate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.6"
                      max="1.4"
                      step="0.05"
                      value={settings.voiceRate}
                      onChange={(e) => onUpdateSettings({ voiceRate: parseFloat(e.target.value) })}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-300 font-semibold">
                      <span>ระดับความสูงเสียง (Pitch)</span>
                      <span className="text-indigo-400 font-mono">{settings.voicePitch.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.05"
                      value={settings.voicePitch}
                      onChange={(e) => onUpdateSettings({ voicePitch: parseFloat(e.target.value) })}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Test Phrase Input */}
                <div className="pt-2 flex gap-2">
                  <input
                    type="text"
                    placeholder="พิมพ์ประโยคทดสอบเสียง..."
                    value={browserTestPhrase}
                    onChange={(e) => setBrowserTestPhrase(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={handleTestBrowserVoice}
                    disabled={isBrowserTesting}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isBrowserTesting ? 'กำลังพูด...' : 'ทดสอบ'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AUDIO VOLUMES */}
          {activeTab === 'AUDIO' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                
                {/* Voice Volume */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Mic className="w-4 h-4 text-emerald-400" />
                      <span>ระดับเสียงผู้ดำเนินเกม (Voiceover Volume)</span>
                    </span>
                    <span className="text-emerald-400 font-mono">{Math.round(settings.voiceVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.voiceVolume}
                    onChange={(e) => onUpdateSettings({ voiceVolume: parseFloat(e.target.value) })}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                {/* Ambient Volume */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="flex justify-between text-xs font-bold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Music className="w-4 h-4 text-indigo-400" />
                      <span>เพลงบรรยากาศกลางวัน/กลางคืน (Ambient Music)</span>
                    </span>
                    <span className="text-indigo-400 font-mono">{Math.round(settings.ambientVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.ambientVolume}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      onUpdateSettings({ ambientVolume: v });
                      soundSynth.setAmbientVolume(v);
                    }}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                {/* SFX Volume */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="flex justify-between text-xs font-bold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-amber-400" />
                      <span>เสียงเอฟเฟกต์ (SFX Volume - ระฆัง, หอน, ปืน, โหวต)</span>
                    </span>
                    <span className="text-amber-400 font-mono">{Math.round(settings.sfxVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.sfxVolume}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      onUpdateSettings({ sfxVolume: v });
                      soundSynth.setSfxVolume(v);
                    }}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: GAME RULES & TIMERS */}
          {activeTab === 'RULES' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
                
                {/* Night Step Timer */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-200">
                    <span>เวลานับถอยหลังแต่ละบทบาทตอนกลางคืน</span>
                    <span className="text-indigo-400 font-mono">{settings.stepTimerSeconds} วินาที</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    value={settings.stepTimerSeconds}
                    onChange={(e) => onUpdateSettings({ stepTimerSeconds: parseInt(e.target.value, 10) })}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                {/* Discussion Timer */}
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <div className="flex justify-between text-xs font-bold text-slate-200">
                    <span>เวลาพูดคุยอภิปรายตอนกลางวัน</span>
                    <span className="text-indigo-400 font-mono">{Math.floor(settings.discussionTimeSeconds / 60)} นาที {settings.discussionTimeSeconds % 60 ? `${settings.discussionTimeSeconds % 60} วินาที` : ''}</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="300"
                    step="30"
                    value={settings.discussionTimeSeconds}
                    onChange={(e) => onUpdateSettings({ discussionTimeSeconds: parseInt(e.target.value, 10) })}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                {/* Defense Timer */}
                <div className="space-y-1.5 pt-2 border-t border-white/5">
                  <div className="flex justify-between text-xs font-bold text-slate-200">
                    <span>เวลาขึ้นแท่นแก้ต่าง (Defense Trial)</span>
                    <span className="text-indigo-400 font-mono">{settings.defenseTimerSeconds} วินาที</span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="90"
                    step="5"
                    value={settings.defenseTimerSeconds}
                    onChange={(e) => onUpdateSettings({ defenseTimerSeconds: parseInt(e.target.value, 10) })}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                {/* Toggles */}
                <div className="pt-2 border-t border-white/5 space-y-3">
                  <label className="flex items-center justify-between cursor-pointer p-2 rounded-xl hover:bg-white/5 transition-all">
                    <div className="flex items-center gap-2">
                      <Crown className="w-4 h-4 text-amber-400" />
                      <div>
                        <div className="text-xs font-bold text-white">ระบบตำแหน่งผู้ใหญ่บ้าน (Mayor Mode)</div>
                        <div className="text-[11px] text-slate-400">เสียงโหวตมีค่า 2 คะแนน และตัดสินเมื่อคะแนนเสมอ</div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.enableMayor}
                      onChange={(e) => onUpdateSettings({ enableMayor: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.enableMayor ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${settings.enableMayor ? 'translate-x-5' : 'translate-x-0'}`} />
                    </div>
                  </label>

                  <label className="flex items-center justify-between cursor-pointer p-2 rounded-xl hover:bg-white/5 transition-all">
                    <div className="flex items-center gap-2">
                      <Moon className="w-4 h-4 text-purple-400" />
                      <div>
                        <div className="text-xs font-bold text-white">โหมดพลบค่ำมืดสนิท (Stealth Night)</div>
                        <div className="text-[11px] text-slate-400">หรี่แสงหน้าจอให้มืดลงตอนกลางคืน เพื่อไม่ให้แสงสะท้อนตา</div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.nightStealthMode}
                      onChange={(e) => onUpdateSettings({ nightStealthMode: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.nightStealthMode ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                      <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${settings.nightStealthMode ? 'translate-x-5' : 'translate-x-0'}`} />
                    </div>
                  </label>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-white/10 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
          >
            เสร็จสิ้น
          </button>
        </div>

      </div>
    </div>
  );
};
