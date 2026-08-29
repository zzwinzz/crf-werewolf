import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RefreshCw, Sparkles, Moon, Sun, Skull, User, Eye, ShieldPlus, Heart, Laugh, Ghost, Flame, Share2, Copy, Check, ListFilter, Calendar } from 'lucide-react';
import { Player, GameStats, Role, GameLogEntry, TimelineEvent } from '../types';
import { ALL_ROLES } from '../data/rolesData';
import { soundSynth } from '../audio/soundSynthesizer';
import { voiceModerator } from '../audio/voiceModerator';

interface GameOverModalProps {
  stats: GameStats;
  players: Player[];
  logs?: GameLogEntry[];
  timelineEvents?: TimelineEvent[];
  onRestartSamePlayers: () => void;
  onNewGameSetup: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  players,
  logs = [],
  timelineEvents = [],
  onRestartSamePlayers,
  onNewGameSetup
}) => {
  const [activeTab, setActiveTab] = useState<'roles' | 'timeline' | 'share'>('roles');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Play fanfare & confetti
    soundSynth.playVictoryFanfare();

    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}

    const isWolf = stats.winner === 'WEREWOLF';
    const isVill = stats.winner === 'VILLAGE';
    const isLover = stats.winner === 'LOVERS';
    const isFool = stats.winner === 'FOOL';

    const winVoiceoverId = isWolf ? 'win_werewolf' : isVill ? 'win_village' : isLover ? 'win_lovers' : isFool ? 'win_fool' : undefined;
    const text = `เกมจบลงแล้ว! ${stats.winnerTitleTh}`;
    voiceModerator.speak(text, {
      voiceoverId: winVoiceoverId
    });
  }, []);

  const getRoleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon': return <Moon className="w-4 h-4" />;
      case 'Eye': return <Eye className="w-4 h-4" />;
      case 'ShieldPlus': return <ShieldPlus className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Heart': return <Heart className="w-4 h-4" />;
      case 'Laugh': return <Laugh className="w-4 h-4" />;
      case 'Ghost': return <Ghost className="w-4 h-4" />;
      case 'Flame': return <Flame className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const isWerewolfWin = stats.winner === 'WEREWOLF';
  const isVillageWin = stats.winner === 'VILLAGE';

  const generateShareText = () => {
    const lines = [
      `🐺 WEREWOLF GAME RECAP 🐺`,
      `🏆 ผลการแข่งขัน: ${stats.winnerTitleTh}`,
      `⏱️ จำนวนรอบ: ${stats.totalRounds} รอบ | รอดชีวิต: ${stats.aliveCount} คน | ตาย: ${stats.deadCount} คน`,
      ``,
      `🎭 บทบาทผู้เล่น:`,
      ...players.map(p => {
        const role = ALL_ROLES.find(r => r.id === p.roleId);
        const status = p.isAlive ? '🟢' : '💀';
        return `${status} ${p.name} - ${role?.nameTh || 'ชาวบ้าน'} (${role?.teamNameTh})`;
      }),
      ``,
      `🎮 เล่นผ่าน Werewolf Thai Moderator App`
    ];
    return lines.join('\n');
  };

  const handleCopyShare = () => {
    const text = generateShareText();
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div id="view-game-over" className="max-w-4xl mx-auto py-6 px-4 space-y-6 animate-fade-in">
      
      {/* Victory Banner */}
      <div className={`p-8 rounded-3xl border-2 shadow-2xl text-center space-y-4 relative overflow-hidden backdrop-blur-xl ${
        isWerewolfWin
          ? 'bg-gradient-to-b from-red-950/80 via-zinc-900/90 to-black border-red-600/80 shadow-red-950/50'
          : isVillageWin
          ? 'bg-gradient-to-b from-indigo-950/80 via-zinc-900/90 to-black border-indigo-500/80 shadow-indigo-950/50'
          : 'bg-gradient-to-b from-amber-950/80 via-zinc-900/90 to-black border-amber-500/80 shadow-amber-950/50'
      }`}>
        <div className="w-20 h-20 rounded-3xl bg-zinc-800/80 border border-zinc-700 flex items-center justify-center mx-auto shadow-inner">
          {isWerewolfWin ? (
            <Moon className="w-10 h-10 text-red-500 animate-pulse" />
          ) : isVillageWin ? (
            <Sun className="w-10 h-10 text-indigo-400 animate-spin-slow" />
          ) : (
            <Trophy className="w-10 h-10 text-amber-400" />
          )}
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300">
            GAME OVER • จบเกม
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-white mt-3 leading-tight">
            {stats.winnerTitleTh}
          </h2>
          <p className="text-sm text-zinc-300 max-w-lg mx-auto mt-2">
            จำนวนรอบ: {stats.totalRounds} รอบ | ผู้รอดชีวิต: {stats.aliveCount} คน | ผู้เสียชีวิต: {stats.deadCount} คน
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2 w-full max-w-lg mx-auto">
          <button
            onClick={onRestartSamePlayers}
            className="w-full sm:w-auto flex-1 px-6 py-4 sm:py-3.5 bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-rose-950/80 transition-all active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            <span>เริ่มเกมใหม่ทันที (ผู้เล่นเดิม)</span>
          </button>

          <button
            onClick={handleCopyShare}
            className="w-full sm:w-auto px-5 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? 'คัดลอกสรุปผลแล้ว!' : 'แชร์ผลสรุป'}</span>
          </button>

          <button
            onClick={onNewGameSetup}
            className="w-full sm:w-auto px-5 py-3.5 bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 rounded-2xl font-semibold text-sm transition-all flex items-center justify-center"
          >
            ตั้งค่าห้องใหม่
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center justify-center gap-2 bg-white/5 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 max-w-md mx-auto">
        <button
          onClick={() => setActiveTab('roles')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'roles' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          เฉลยบทบาท
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'timeline' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          ประวัติเหตุการณ์
        </button>
      </div>

      {/* Role Reveal Table Tab */}
      {activeTab === 'roles' && (
        <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
            <span>🎭</span>
            เฉลยบทบาทที่แท้จริงของผู้เล่นทุกคน
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {players.map(p => {
              const role = ALL_ROLES.find(r => r.id === p.roleId);
              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                    p.isAlive
                      ? 'bg-zinc-800/80 border-zinc-700'
                      : 'bg-zinc-900/60 border-zinc-800/80 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${role?.badgeColor || 'from-zinc-700 to-zinc-900'} text-white shadow-md`}>
                      {getRoleIcon(role?.iconName || 'User')}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-zinc-100 flex items-center gap-1.5">
                        <span>{p.name}</span>
                        {p.isMayor && <span title="ผู้ใหญ่บ้าน">👑</span>}
                        {p.isLover && <span title="คู่รัก">💖</span>}
                        {p.isCursedTurned && <span title="มนุษย์ต้องสาปกลายร่าง">🐺</span>}
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5">
                        {role?.nameTh} • <span className="font-semibold">{p.isCursedTurned ? 'ฝ่ายหมาป่า (กลายร่าง)' : role?.teamNameTh}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      p.isAlive
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-rose-950 text-rose-300 border border-rose-800'
                    }`}>
                      {p.isAlive ? '🟢 รอดชีวิต' : '💀 เสียชีวิต'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Match History Timeline Tab */}
      {activeTab === 'timeline' && (
        <div className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>บันทึกเหตุการณ์ตั้งแต่เริ่มจนจบเกม</span>
          </h3>

          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <div className="text-xs text-slate-500 italic p-4 text-center">ไม่มีบันทึกข้อมูล</div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs gap-3"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-slate-500 font-mono text-[10px]">{log.timestamp}</span>
                    <span className="px-2 py-0.5 rounded-md bg-white/10 text-slate-300 font-bold text-[10px]">
                      รอบที่ {log.round} • {log.phase}
                    </span>
                    <span className="text-slate-200 truncate">{log.message}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
};
