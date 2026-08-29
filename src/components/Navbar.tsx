import React from 'react';
import { Volume2, VolumeX, Moon, BookOpen, ScrollText, Music, Settings, Sun } from 'lucide-react';
import { GamePhase } from '../types';

interface NavbarProps {
  phase: GamePhase;
  round: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenVoiceSettings: () => void;
  onOpenSoundboard: () => void;
  onOpenRoleGuide: () => void;
  onOpenLog: () => void;
  isSpeaking: boolean;
  speakingText: string;
  onResetGame: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  phase,
  round,
  isMuted,
  onToggleMute,
  onOpenVoiceSettings,
  onOpenSoundboard,
  onOpenRoleGuide,
  onOpenLog,
  isSpeaking,
  speakingText,
  onResetGame
}) => {
  const isNight = phase.startsWith('NIGHT');
  const isDay = phase.startsWith('DAY');

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-black/30 backdrop-blur-xl border-b border-white/10 text-slate-100 transition-colors">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        
        {/* Left: Brand & Phase Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 cursor-pointer group" onClick={onResetGame}>
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25 border border-indigo-400/30 group-hover:scale-105 transition-transform">
              <Moon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base md:text-lg leading-tight tracking-tight text-white flex items-center gap-1.5">
                WEREWOLF <span className="text-indigo-400">MODERATOR</span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block tracking-wide">Thai Offline Party Edition</p>
            </div>
          </div>

          {phase !== 'SETUP' && (
            <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full border border-white/10 backdrop-blur-md">
              {isNight ? (
                <>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse shadow-sm shadow-indigo-400" />
                  <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-indigo-300">คืนที่ {round}</span>
                </>
              ) : isDay ? (
                <>
                  <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse shadow-sm shadow-amber-400" />
                  <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-300">วันที่ {round}</span>
                </>
              ) : (
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-300">รอบที่ {round}</span>
              )}
            </div>
          )}
        </div>

        {/* Center: Live Speech Narration Bar (Subtitle) */}
        {isSpeaking && speakingText && (
          <div className="hidden lg:flex flex-1 max-w-md mx-2 items-center gap-2.5 px-3.5 py-1.5 bg-indigo-600/15 border border-indigo-500/30 rounded-full backdrop-blur-md shadow-lg shadow-indigo-950/40 animate-fade-in">
            <div className="flex items-center gap-0.5">
              <span className="w-1 h-3 bg-indigo-400 animate-pulse rounded-full" />
              <span className="w-1 h-4 bg-indigo-300 animate-pulse delay-75 rounded-full" />
              <span className="w-1 h-2 bg-indigo-400 animate-pulse delay-150 rounded-full" />
            </div>
            <span className="text-xs text-indigo-200 truncate font-medium">{speakingText}</span>
          </div>
        )}

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Soundboard Tool */}
          <button
            id="btn-soundboard"
            onClick={onOpenSoundboard}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-amber-300 transition-all active:scale-95 shadow-sm"
            title="ซาวด์บอร์ดเอฟเฟกต์ (Soundboard)"
          >
            <Music className="w-4 h-4" />
          </button>

          {/* Role Encyclopedia */}
          <button
            id="btn-role-guide"
            onClick={onOpenRoleGuide}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-indigo-300 transition-all active:scale-95 shadow-sm"
            title="คู่มือบทบาท & กติกา (Role Guide)"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Event Log */}
          <button
            id="btn-game-log"
            onClick={onOpenLog}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-emerald-300 transition-all active:scale-95 shadow-sm"
            title="บันทึกเหตุการณ์ (Game History)"
          >
            <ScrollText className="w-4 h-4" />
          </button>

          {/* Voice & Moderator Settings */}
          <button
            id="btn-voice-settings"
            onClick={onOpenVoiceSettings}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600/20 to-teal-600/20 hover:from-emerald-600/30 hover:to-teal-600/30 border border-emerald-400/30 text-emerald-200 transition-all active:scale-95 shadow-sm flex items-center gap-1.5 text-xs font-semibold"
            title="ตั้งค่าเสียงผู้ดำเนินเกมและระดับเสียง"
          >
            <Settings className="w-3.5 h-3.5 text-emerald-300" />
            <span className="hidden sm:inline">เสียงผู้บรรยาย</span>
          </button>

          {/* Master Mute Toggle */}
          <button
            id="btn-toggle-mute"
            onClick={onToggleMute}
            className={`p-2 rounded-xl border transition-all active:scale-95 shadow-sm ${
              isMuted
                ? 'bg-rose-950/40 border-rose-500/30 text-rose-400'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title={isMuted ? 'เปิดเสียงทั้งหมด' : 'ปิดเสียงทั้งหมด'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
