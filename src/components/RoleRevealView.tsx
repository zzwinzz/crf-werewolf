import React, { useState } from 'react';
import { Player, Role } from '../types';
import { ALL_ROLES } from '../data/rolesData';
import { Eye, EyeOff, Moon, ShieldPlus, Sparkles, Crosshair, Heart, Shield, Laugh, User, ChevronRight, Lock, VolumeX, Ghost, Flame } from 'lucide-react';
import { soundSynth } from '../audio/soundSynthesizer';

interface RoleRevealViewProps {
  players: Player[];
  onFinishReveal: () => void;
}

export const RoleRevealView: React.FC<RoleRevealViewProps> = ({ players, onFinishReveal }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  const currentPlayer = players[currentIndex];
  const currentRole = ALL_ROLES.find(r => r.id === currentPlayer?.roleId) || ALL_ROLES[0];
  const isLastPlayer = currentIndex === players.length - 1;

  const handleToggleReveal = () => {
    if (!isRevealed) {
      soundSynth.playMagicSpell();
    }
    setIsRevealed(!isRevealed);
  };

  const handleNextPlayer = () => {
    setIsRevealed(false);
    if (isLastPlayer) {
      onFinishReveal();
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const getRoleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon': return <Moon className="w-10 h-10" />;
      case 'Eye': return <Eye className="w-10 h-10" />;
      case 'ShieldPlus': return <ShieldPlus className="w-10 h-10" />;
      case 'Sparkles': return <Sparkles className="w-10 h-10" />;
      case 'Crosshair': return <Crosshair className="w-10 h-10" />;
      case 'Heart': return <Heart className="w-10 h-10" />;
      case 'Shield': return <Shield className="w-10 h-10" />;
      case 'Laugh': return <Laugh className="w-10 h-10" />;
      case 'Ghost': return <Ghost className="w-10 h-10" />;
      case 'Flame': return <Flame className="w-10 h-10" />;
      case 'VolumeX': return <VolumeX className="w-10 h-10" />;
      default: return <User className="w-10 h-10" />;
    }
  };

  return (
    <div id="view-role-reveal" className="max-w-xl mx-auto py-4 px-3 space-y-6 animate-fade-in text-center">
      
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-slate-400 font-medium">
          <span>แจกการ์ดลับเฉพาะตัว</span>
          <span>ผู้เล่น {currentIndex + 1} จาก {players.length} คน</span>
        </div>
        <div className="w-full h-2 bg-white/5 border border-white/10 rounded-full overflow-hidden p-0.5 backdrop-blur-md">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 shadow-sm shadow-indigo-500"
            style={{ width: `${((currentIndex + 1) / players.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Pass Phone Notice */}
      <div className="p-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-xl">
        <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">
          กรุณาส่งโทรศัพท์ให้
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1 tracking-tight">
          {currentPlayer.name}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          อย่าให้เพื่อนรอบข้างเห็นหน้าจอของคุณ!
        </p>
      </div>

      {/* Secret Card Component */}
      <div className="perspective-1000">
        {!isRevealed ? (
          /* Card Back / Hidden */
          <div
            id="card-hidden"
            onClick={handleToggleReveal}
            className="relative cursor-pointer min-h-[350px] rounded-3xl bg-white/5 backdrop-blur-2xl border border-white/15 p-8 flex flex-col items-center justify-center space-y-4 shadow-2xl hover:border-indigo-500/60 hover:bg-white/10 transition-all group active:scale-95"
          >
            <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 group-hover:scale-110 transition-all shadow-inner backdrop-blur-md">
              <Lock className="w-10 h-10" />
            </div>
            <div>
              <div className="text-lg font-bold text-white tracking-wide">แตะเพื่อเปิดการ์ดลับของคุณ</div>
              <div className="text-xs text-slate-400 mt-1">Tap to reveal your secret role</div>
            </div>
            <span className="px-4 py-2 rounded-full bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md animate-pulse">
              <Eye className="w-3.5 h-3.5" />
              <span>แตะเพื่อดูบทบาท</span>
            </span>
          </div>
        ) : (
          /* Card Front / Revealed */
          <div
            id="card-revealed"
            className="relative min-h-[350px] rounded-3xl bg-white/10 backdrop-blur-2xl border border-indigo-500/40 p-6 flex flex-col items-center justify-between space-y-4 shadow-2xl animate-flip-in"
          >
            <div className="w-full flex justify-between items-center text-xs">
              <span className="px-3 py-1 rounded-full bg-white/10 text-slate-200 font-medium border border-white/10">
                {currentPlayer.name}
              </span>
              <span className={`px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                currentRole.team === 'WEREWOLF'
                  ? 'bg-rose-950/60 text-rose-300 border border-rose-800/60'
                  : currentRole.team === 'SOLO'
                  ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60'
                  : 'bg-indigo-950/60 text-indigo-300 border border-indigo-800/60'
              }`}>
                {currentRole.teamNameTh}
              </span>
            </div>

            {/* Role Icon & Name */}
            <div className="flex flex-col items-center space-y-2 py-2">
              <div className={`p-4 rounded-3xl bg-gradient-to-br ${currentRole.badgeColor} text-white shadow-xl ring-4 ring-white/10`}>
                {getRoleIcon(currentRole.iconName)}
              </div>
              <h3 className="text-2xl font-black text-white tracking-tight">{currentRole.nameTh}</h3>
              <p className="text-xs text-slate-400 font-medium">{currentRole.nameEn}</p>
            </div>

            {/* Role Description */}
            <div className="p-4 bg-black/40 border border-white/10 rounded-2xl text-xs text-slate-300 text-left leading-relaxed backdrop-blur-md">
              {currentRole.descriptionTh}
            </div>

            {/* Hide & Confirm */}
            <button
              onClick={handleToggleReveal}
              className="text-xs text-slate-400 hover:text-indigo-300 underline flex items-center gap-1.5 transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>ซ่อนการ์ดเพื่อส่งต่อ</span>
            </button>
          </div>
        )}
      </div>

      {/* Next / Confirm Buttons */}
      <div className="space-y-2">
        {isRevealed ? (
          <button
            id="btn-confirm-pass"
            onClick={handleNextPlayer}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/25 border border-indigo-400/30 transition-all active:scale-95"
          >
            <span>{isLastPlayer ? 'ทุกคนดูการ์ดครบแล้ว! เริ่มค่ำคืนแรก' : 'ฉันจำบทบาทได้แล้ว • ส่งต่อคนถัดไป'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onFinishReveal}
            className="text-xs text-slate-500 hover:text-slate-300 underline transition-colors"
          >
            ข้ามการดูการ์ดและเข้าสู่เกมทันที
          </button>
        )}
      </div>

    </div>
  );
};
