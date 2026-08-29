import React, { useState, useEffect, useRef } from 'react';
import { Player, Role, NightState, SoundSettings } from '../types';
import { ALL_ROLES } from '../data/rolesData';
import { Moon, Volume2, ArrowRight, Eye, Shield, Skull, Heart, Sparkles, User, RefreshCw, Sun, VolumeX, Ghost, Flame, AlertCircle } from 'lucide-react';
import { voiceModerator } from '../audio/voiceModerator';
import { soundSynth } from '../audio/soundSynthesizer';

interface NightPhaseViewProps {
  round: number;
  players: Player[];
  activeStepRoleIds: string[];
  settings: SoundSettings;
  nightState: NightState;
  onUpdateNightState: (updater: (prev: NightState) => NightState) => void;
  onCompleteNight: (finalState: NightState) => void;
}

export const NightPhaseView: React.FC<NightPhaseViewProps> = ({
  round,
  players,
  activeStepRoleIds,
  settings,
  nightState,
  onUpdateNightState,
  onCompleteNight
}) => {
  // Step index: -1 is Night Intro, 0..N-1 are roles, N is Night Outro
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(-1);
  const [countdown, setCountdown] = useState<number>(settings.stepTimerSeconds);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [isWakeSpeaking, setIsWakeSpeaking] = useState<boolean>(false);
  const [isSleeping, setIsSleeping] = useState<boolean>(false);
  const [isStealthActive, setIsStealthActive] = useState<boolean>(settings.nightStealthMode);
  const [subtitles, setSubtitles] = useState<string>('');
  const [seerRevealedInfo, setSeerRevealedInfo] = useState<{ name: string; roleNameTh: string; isWolf: boolean } | null>(null);
  const [mediumRevealedInfo, setMediumRevealedInfo] = useState<{ name: string; isWolf: boolean; roleNameTh: string } | null>(null);
  const [loverStepSubPhase, setLoverStepSubPhase] = useState<'pick' | 'wake_lovers'>('pick');

  const timerRef = useRef<number | null>(null);
  const fallbackTimeoutRef = useRef<number | null>(null);
  const isTransitioningRef = useRef<boolean>(false);
  const nightStateRef = useRef<NightState>(nightState);
  const lastSpokenNightRoundRef = useRef<number | null>(null);

  useEffect(() => {
    nightStateRef.current = nightState;
  }, [nightState]);

  // Strictly exclude Cupid from night steps if round > 1
  const effectiveNightSteps = activeStepRoleIds.filter(rId => !(rId === 'cupid' && round > 1));
  const currentRoleId = currentStepIdx >= 0 && currentStepIdx < effectiveNightSteps.length ? effectiveNightSteps[currentStepIdx] : null;
  const currentRole = currentRoleId ? ALL_ROLES.find(r => r.id === currentRoleId) : null;
  const isIntro = currentStepIdx === -1;
  const isOutro = currentStepIdx >= effectiveNightSteps.length;

  // Start night ambient music on mount & speak intro for the current round
  useEffect(() => {
    soundSynth.startNightAmbient();
    soundSynth.playWolfHowl();
    
    // Narrate Night Intro
    const introText = 'ทุกคนโปรดหลับตาลง... ค่ำคืนอันมืดมิด ได้มาถึงแล้ว';
    setSubtitles(introText);
    setIsWakeSpeaking(true);

    voiceModerator.speak(introText, {
      voiceoverId: 'night_intro',
      engine: settings.voiceEngine,
      aiVoicePersona: settings.aiVoicePersona,
      rate: settings.voiceRate,
      pitch: settings.voicePitch,
      volume: settings.voiceVolume,
      voiceURI: settings.selectedVoiceURI,
      onEnd: () => {
        setIsWakeSpeaking(false);
        // Automatically start the first role once intro narration finishes!
        setCurrentStepIdx(0);
      }
    });

    return () => {
      voiceModerator.stop();
      if (timerRef.current) clearInterval(timerRef.current);
      if (fallbackTimeoutRef.current) clearTimeout(fallbackTimeoutRef.current);
    };
  }, [round]);

  // When step changes, narrate the role instructions
  useEffect(() => {
    if (fallbackTimeoutRef.current) {
      clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    isTransitioningRef.current = false;
    setIsSleeping(false);

    if (isIntro) return;

    if (isOutro) {
      // Transition directly to Day Dawn without playing duplicate morning narration
      soundSynth.playVillageBell();
      setSubtitles('ค่ำคืนสิ้นสุดลง... รุ่งอรุณกำลังมาเยือน');
      const outroTimer = setTimeout(() => {
        onCompleteNight(nightStateRef.current);
      }, 800);
      return () => clearTimeout(outroTimer);
    }

    if (currentRole) {
      setCountdown(settings.stepTimerSeconds);
      setIsTimerRunning(false); // Wait until wake speech ends before counting down!
      setIsWakeSpeaking(true);
      setSeerRevealedInfo(null);

      const textToSpeak = currentRole.wakeScriptTh;

      setSubtitles(textToSpeak);
      voiceModerator.speak(textToSpeak, {
        voiceoverId: `${currentRoleId}_wake`,
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI,
        onEnd: () => {
          setIsWakeSpeaking(false);
          setIsTimerRunning(true); // Start countdown timer after narrator finishes wake speech!
        }
      });
    }
  }, [currentStepIdx]);

  // Countdown timer interval
  useEffect(() => {
    if (isIntro || isOutro || !isTimerRunning || isSleeping) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          return 0;
        }
        if (prev <= 4) {
          soundSynth.playCountdownTick(prev === 1);
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentStepIdx, isTimerRunning, isIntro, isOutro, isSleeping]);

  // When countdown hits 0, trigger step timeout and sleep narration
  useEffect(() => {
    if (!isIntro && !isOutro && isTimerRunning && countdown === 0 && !isSleeping) {
      handleStepTimeout();
    }
  }, [countdown, isIntro, isOutro, isTimerRunning, isSleeping]);

  const handleStepTimeout = () => {
    if (isTransitioningRef.current || isSleeping) return;
    setIsTimerRunning(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Special Cupid transition: from pick to extended wake_lovers
    if (currentRoleId === 'cupid' && loverStepSubPhase === 'pick' && nightState.cupidLover1Id && nightState.cupidLover2Id) {
      goToNextStep();
      return;
    }

    if (!currentRole) {
      goToNextStep();
      return;
    }

    // Speak sleep script and wait for it to finish before proceeding!
    const sleepText = currentRole.sleepScriptTh ? currentRole.sleepScriptTh.trim() : '';

    if (!sleepText) {
      goToNextStep();
      return;
    }

    isTransitioningRef.current = true;
    setIsSleeping(true);
    setIsWakeSpeaking(false);
    setSubtitles(sleepText);

    // Guaranteed fallback timer to advance even if speech fails, errors, or gets muted
    if (fallbackTimeoutRef.current) clearTimeout(fallbackTimeoutRef.current);
    fallbackTimeoutRef.current = window.setTimeout(() => {
      goToNextStep();
    }, Math.max(4000, sleepText.length * 160));

    voiceModerator.speak(sleepText, {
      voiceoverId: `${currentRoleId}_sleep`,
      engine: settings.voiceEngine,
      aiVoicePersona: settings.aiVoicePersona,
      rate: settings.voiceRate,
      pitch: settings.voicePitch,
      volume: settings.voiceVolume,
      voiceURI: settings.selectedVoiceURI,
      onEnd: () => {
        goToNextStep();
      }
    });
  };

  const handleManualNextStep = () => {
    if (isIntro) {
      voiceModerator.stop();
      setCurrentStepIdx(0);
      return;
    }
    if (isOutro) {
      voiceModerator.stop();
      onCompleteNight(nightStateRef.current);
      return;
    }
    if (isSleeping) {
      // Already playing sleep script, please wait
      return;
    }

    // When manual next is clicked, trigger sleep narration first and wait for it to finish!
    handleStepTimeout();
  };

  const goToNextStep = () => {
    if (fallbackTimeoutRef.current) {
      clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsTimerRunning(false);
    setIsSleeping(false);
    setIsWakeSpeaking(false);
    isTransitioningRef.current = false;

    if (isOutro) {
      voiceModerator.stop();
      onCompleteNight(nightStateRef.current);
      return;
    }
    
    // Special Cupid lovers wake sub-phase: Extended generous duration for eye-contact
    if (currentRoleId === 'cupid' && loverStepSubPhase === 'pick' && nightState.cupidLover1Id && nightState.cupidLover2Id) {
      setLoverStepSubPhase('wake_lovers');
      const loverText = 'กามเทพ ทำหน้าที่เสร็จสิ้นแล้ว หลับตาลงได้... ตอนนี้ ขอให้คู่รักที่ถูกผูกดวงใจทั้งสองคน ลืมตาขึ้นมา สบตากันอย่างเงียบๆ และจดจำคนรักของคุณไว้... คู่รักทั้งสองคน รับทราบแล้ว หลับตาลงได้';
      setSubtitles(loverText);

      // Extended countdown of 15 seconds so lovers have plenty of time
      setCountdown(15);
      setIsTimerRunning(false);
      setIsWakeSpeaking(true);

      voiceModerator.speak(loverText, {
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
      return;
    }

    if (loverStepSubPhase === 'wake_lovers') {
      setLoverStepSubPhase('pick');
    }

    setCurrentStepIdx(prev => prev + 1);
  };

  const handleReplayVoice = () => {
    if (subtitles) {
      voiceModerator.speak(subtitles, {
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
    }
  };

  // Seer investigation handler
  const handleSeerCheck = (target: Player) => {
    const role = ALL_ROLES.find(r => r.id === target.roleId);
    const isWolf = role?.team === 'WEREWOLF' || !!target.isCursedTurned;
    soundSynth.playMagicSpell();
    setSeerRevealedInfo({
      name: target.name,
      roleNameTh: role?.nameTh || 'ชาวบ้าน',
      isWolf
    });
    onUpdateNightState(prev => ({
      ...prev,
      seerCheckTargetId: target.id,
      seerResultTeam: role?.team || 'VILLAGE'
    }));
  };

  // Medium investigation handler
  const handleMediumCheck = (deadPlayer: Player) => {
    const role = ALL_ROLES.find(r => r.id === deadPlayer.roleId);
    const isWolf = role?.team === 'WEREWOLF' || !!deadPlayer.isCursedTurned;
    soundSynth.playMagicSpell();
    setMediumRevealedInfo({
      name: deadPlayer.name,
      isWolf,
      roleNameTh: role?.nameTh || 'ชาวบ้าน'
    });
    onUpdateNightState(prev => ({
      ...prev,
      mediumCheckDeadPlayerId: deadPlayer.id,
      mediumResultIsWolf: isWolf
    }));
  };

  // Werewolf target kill handler
  const handleWerewolfKill = (targetId: string) => {
    soundSynth.playHeartbeat();
    onUpdateNightState(prev => ({
      ...prev,
      targetKillId: prev.targetKillId === targetId ? null : targetId
    }));
  };

  // Doctor / Bodyguard protect handler
  const handleDoctorProtect = (targetId: string) => {
    soundSynth.playMagicSpell();
    if (currentRoleId === 'bodyguard') {
      onUpdateNightState(prev => ({
        ...prev,
        targetBodyguardProtectId: prev.targetBodyguardProtectId === targetId ? null : targetId
      }));
    } else {
      onUpdateNightState(prev => ({
        ...prev,
        targetProtectId: prev.targetProtectId === targetId ? null : targetId
      }));
    }
  };

  // Witch revive handler
  const handleWitchRevive = () => {
    soundSynth.playMagicSpell();
    onUpdateNightState(prev => ({
      ...prev,
      targetSave: !prev.targetSave
    }));
  };

  // Witch poison handler
  const handleWitchPoison = (targetId: string) => {
    soundSynth.playHeartbeat();
    onUpdateNightState(prev => ({
      ...prev,
      targetPoisonId: prev.targetPoisonId === targetId ? null : targetId
    }));
  };

  // Cupid pick lovers
  const handleCupidPick = (playerId: string) => {
    soundSynth.playMagicSpell();
    onUpdateNightState(prev => {
      if (prev.cupidLover1Id === playerId) return { ...prev, cupidLover1Id: null };
      if (prev.cupidLover2Id === playerId) return { ...prev, cupidLover2Id: null };
      if (!prev.cupidLover1Id) return { ...prev, cupidLover1Id: playerId };
      if (!prev.cupidLover2Id) return { ...prev, cupidLover2Id: playerId };
      return { ...prev, cupidLover2Id: playerId };
    });
  };

  // Spellcaster silence handler
  const handleSpellcasterSilence = (playerId: string) => {
    soundSynth.playMagicSpell();
    onUpdateNightState(prev => ({
      ...prev,
      targetSilenceId: prev.targetSilenceId === playerId ? null : playerId
    }));
  };

  const alivePlayers = players.filter(p => p.isAlive);

  return (
    <div id="view-night-phase" className="relative max-w-4xl mx-auto space-y-6 pb-12 animate-fade-in">
      
      {/* Stealth Night Mode Fullscreen Overlay if active */}
      {isStealthActive && (
        <div
          id="stealth-overlay"
          onClick={() => setIsStealthActive(false)}
          className="fixed inset-0 z-50 bg-[#06070a] flex flex-col items-center justify-between p-8 text-center cursor-pointer select-none"
        >
          <div className="text-slate-600 text-xs font-mono tracking-wider">
            🌙 โหมดจอมืด (Stealth Night) • ป้องกันแสงสะท้อนตา
          </div>

          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto animate-pulse">
              <Moon className="w-8 h-8 text-indigo-400" />
            </div>
            <div className="text-slate-400 text-sm font-medium">
              {currentRole ? `${currentRole.nameTh} กำลังทำหน้าที่...` : 'ค่ำคืนกำลังดำเนินไป...'}
            </div>
            <div className="text-slate-200 text-4xl font-mono font-black">
              {countdown > 0 ? countdown : '...'}
            </div>
          </div>

          <div className="text-slate-600 text-xs flex items-center gap-2">
            <span>แตะหน้าจอเพื่อแสดงแผงควบคุม</span>
          </div>
        </div>
      )}

      {/* Top Header Card */}
      <div className="p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-inner">
            <Moon className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              ค่ำคืนที่ {round} • NIGHT PHASE
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
              {isIntro
                ? 'เริ่มต้นค่ำคืนอันมืดมิด'
                : isOutro
                ? 'รุ่งอรุณกำลังมาเยือน'
                : `ถึงเวลาตื่นของ: ${currentRole?.nameTh}`}
            </h2>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setIsStealthActive(true)}
              className="p-2.5 sm:px-3.5 sm:py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-slate-300 flex items-center gap-1.5 backdrop-blur-md transition-all active:scale-95 shadow-sm"
              title="เปิดโหมดจอมืดเพื่อไม่ให้แสงสะท้อนตา"
            >
              <Moon className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">โหมดจอมืด</span>
            </button>

            <button
              onClick={handleReplayVoice}
              className="p-2.5 sm:px-3.5 sm:py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-slate-300 flex items-center gap-1.5 backdrop-blur-md transition-all active:scale-95 shadow-sm"
              title="พูดเสียงพากย์ประโยคนี้ซ้ำ"
            >
              <Volume2 className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">พูดซ้ำ</span>
            </button>
          </div>

          <button
            id="btn-next-night-step"
            onClick={handleManualNextStep}
            disabled={isSleeping}
            className={`flex-1 sm:flex-initial px-5 py-3 sm:py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all active:scale-95 shadow-lg ${
              isSleeping
                ? 'bg-slate-800/80 text-slate-400 border-slate-700 cursor-not-allowed opacity-80'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25 border-indigo-400/30'
            }`}
          >
            <span>
              {isIntro
                ? 'เริ่มบทแรก'
                : isOutro
                ? 'ตื่นยามเช้า'
                : isSleeping
                ? '🌙 สั่งให้หลับตา... (รอเสียงจบ)'
                : 'ขั้นตอนถัดไป (หลับตา)'}
            </span>
            <ArrowRight className={`w-3.5 h-3.5 ${isSleeping ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Moderator Narration Subtitle Banner */}
      <div className={`p-5 rounded-2xl flex items-center gap-3 backdrop-blur-xl shadow-xl transition-all border ${
        isSleeping
          ? 'bg-purple-950/40 border-purple-500/40'
          : isWakeSpeaking
          ? 'bg-indigo-600/20 border-indigo-500/40 ring-1 ring-indigo-500/30'
          : 'bg-indigo-600/10 border-indigo-500/20'
      }`}>
        <div className={`p-2.5 rounded-xl flex-shrink-0 border ${
          isSleeping
            ? 'bg-purple-500/30 text-purple-300 border-purple-500/40 animate-pulse'
            : isWakeSpeaking
            ? 'bg-indigo-500/30 text-indigo-300 border-indigo-500/40 animate-bounce'
            : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
        }`}>
          <Volume2 className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-indigo-300 font-semibold uppercase tracking-wider">
              เสียงผู้ดำเนินเกม (Moderator Speech)
            </span>
            {isWakeSpeaking && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 animate-pulse">
                🎙️ กำลังบรรยาย...
              </span>
            )}
            {isSleeping && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/30 text-purple-200 border border-purple-400/30 animate-pulse">
                🌙 สั่งให้หลับตา...
              </span>
            )}
          </div>
          <div className="text-sm font-medium text-slate-100 italic mt-0.5">
            "{subtitles || 'กำลังดำเนินเกม...'}"
          </div>
        </div>

        {/* Step Countdown Gauge */}
        {!isIntro && !isOutro && (
          <div className="flex flex-col items-center justify-center px-3.5 py-1.5 bg-black/40 rounded-xl border border-white/10">
            <span className="text-[10px] text-slate-400 font-medium">
              {isWakeSpeaking ? 'รอเสียงพากย์' : isSleeping ? 'กำลังหลับ' : 'เหลือเวลา'}
            </span>
            <span className={`text-base font-black font-mono ${
              isWakeSpeaking
                ? 'text-indigo-300'
                : countdown <= 3
                ? 'text-rose-400 animate-ping'
                : 'text-slate-100'
            }`}>
              {isWakeSpeaking ? '🎙️' : isSleeping ? '🌙' : `${countdown}s`}
            </span>
          </div>
        )}
      </div>

      {/* Step Sequence Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
          isIntro ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 border border-indigo-400/30' : 'bg-white/5 text-slate-500 border border-white/10'
        }`}>
          1. หลับตาทุกคน
        </span>

        {effectiveNightSteps.map((rId, idx) => {
          const role = ALL_ROLES.find(r => r.id === rId);
          const isCurrent = currentStepIdx === idx;
          const isPassed = currentStepIdx > idx;
          return (
            <span
              key={rId}
              className={`px-3.5 py-1.5 rounded-xl font-medium transition-all whitespace-nowrap flex items-center gap-1 ${
                isCurrent
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 ring-1 ring-indigo-400/50'
                  : isPassed
                  ? 'bg-white/5 text-slate-400 border border-white/10 line-through opacity-60'
                  : 'bg-white/5 text-slate-500 border border-white/10'
              }`}
            >
              {role?.nameTh}
            </span>
          );
        })}

        <span className={`px-3.5 py-1.5 rounded-xl font-medium transition-all ${
          isOutro ? 'bg-amber-600 text-white shadow-md shadow-amber-600/25' : 'bg-white/5 text-slate-500 border border-white/10'
        }`}>
          รุ่งอรุณ
        </span>
      </div>

      {/* Role Action Interactive Panels */}
      {!isIntro && !isOutro && currentRole && (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl">
          
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>{currentRole.nameTh}</span>
                <span className="text-xs font-normal text-slate-400">({currentRole.teamNameTh})</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                เลือกเป้าหมายบนหน้าจออย่างเงียบๆ หรือใช้วิธีชี้มือในวงแล้วผู้ดำเนินเกมเป็นคนกดบันทึก
              </p>
            </div>
          </div>

          {/* WEREWOLF ACTION */}
          {currentRoleId === 'werewolf' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Skull className="w-4 h-4" />
                  เลือกเหยื่อที่จะสังหารในคืนนี้:
                </span>
                {nightState.targetKillId && (
                  <span className="text-xs font-bold text-rose-300 bg-rose-950/60 px-3 py-1 rounded-xl border border-rose-800/60 backdrop-blur-md">
                    เหยื่อที่เลือก: {players.find(p => p.id === nightState.targetKillId)?.name}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {alivePlayers.map(p => {
                  const isSelected = nightState.targetKillId === p.id;
                  const isWolf = ALL_ROLES.find(r => r.id === p.roleId)?.team === 'WEREWOLF';
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleWerewolfKill(p.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all relative backdrop-blur-md ${
                        isSelected
                          ? 'bg-rose-950/70 border-rose-500 ring-2 ring-rose-500/40 shadow-lg shadow-rose-950/60'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-100 truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 mt-1">{isWolf ? '🐺 หมาป่าด้วยกัน' : 'ชาวบ้าน/ผู้พิทักษ์'}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SEER ACTION */}
          {currentRoleId === 'seer' && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                เลือกผู้เล่น 1 คนเพื่อตรวจสอบสถานะฝ่าย:
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {alivePlayers.map(p => {
                  const isChecked = nightState.seerCheckTargetId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSeerCheck(p)}
                      className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-md ${
                        isChecked
                          ? 'bg-indigo-950/70 border-indigo-500 ring-2 ring-indigo-500/40 shadow-lg shadow-indigo-950/60'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-100 truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 mt-1">แตะเพื่อส่องจิต</div>
                    </button>
                  );
                })}
              </div>

              {/* Seer Inspection Secret Result */}
              {seerRevealedInfo && (
                <div className={`p-4 rounded-2xl border animate-fade-in flex items-center justify-between backdrop-blur-md ${
                  seerRevealedInfo.isWolf
                    ? 'bg-rose-950/60 border-rose-600/60 text-rose-200'
                    : 'bg-emerald-950/60 border-emerald-600/60 text-emerald-200'
                }`}>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      ผลการตรวจสอบดวงวิญญาณ:
                    </div>
                    <div className="text-base font-black mt-0.5">
                      {settings.revealRoleToSeer ? (
                        <span>{seerRevealedInfo.name} คือบทบาท <strong>"{seerRevealedInfo.roleNameTh}"</strong> ({seerRevealedInfo.isWolf ? '🐺 ฝ่ายหมาป่า' : '🛡️ ฝ่ายชาวบ้าน'})</span>
                      ) : (
                        <span>{seerRevealedInfo.name} คือ <strong>"{seerRevealedInfo.isWolf ? '🐺 ฝ่ายมนุษย์หมาป่า (อันตราย!)' : '🛡️ ฝ่ายชาวบ้าน (ผู้บริสุทธิ์)'}"</strong></span>
                      )}
                    </div>
                  </div>
                  <span className="text-2xl">{seerRevealedInfo.isWolf ? '🐺' : '🛡️'}</span>
                </div>
              )}
            </div>
          )}

          {/* DOCTOR / BODYGUARD ACTION */}
          {(currentRoleId === 'doctor' || currentRoleId === 'bodyguard') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-4 h-4" />
                  {currentRoleId === 'bodyguard' ? 'บอดี้การ์ด' : 'คุณหมอ'} เลือกผู้เล่น 1 คนที่คุณต้องการปกป้องในคืนนี้:
                </span>
                {(currentRoleId === 'bodyguard' ? nightState.targetBodyguardProtectId : nightState.targetProtectId) && (
                  <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 px-3 py-1 rounded-xl border border-emerald-800/60 backdrop-blur-md">
                    กำลังคุ้มกัน: {players.find(p => p.id === (currentRoleId === 'bodyguard' ? nightState.targetBodyguardProtectId : nightState.targetProtectId))?.name}
                  </span>
                )}
              </div>

              {currentRoleId === 'bodyguard' && nightState.lastBodyguardTargetId && (
                <div className="text-[11px] text-amber-300 bg-amber-950/40 border border-amber-500/30 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>กฎบอดี้การ์ด: คืนนี้<strong>ห้าม</strong>เลือกคุ้มกัน <strong>{players.find(p => p.id === nightState.lastBodyguardTargetId)?.name}</strong> ซ้ำจากเมื่อคืน</span>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {alivePlayers.map(p => {
                  const isProtected = (currentRoleId === 'bodyguard' ? nightState.targetBodyguardProtectId : nightState.targetProtectId) === p.id;
                  const isConsecutiveRestricted = currentRoleId === 'bodyguard' && nightState.lastBodyguardTargetId === p.id;

                  return (
                    <button
                      key={p.id}
                      disabled={isConsecutiveRestricted}
                      onClick={() => handleDoctorProtect(p.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-md ${
                        isConsecutiveRestricted
                          ? 'bg-amber-950/10 border-amber-500/20 text-slate-500 opacity-40 cursor-not-allowed'
                          : isProtected
                          ? 'bg-emerald-950/70 border-emerald-500 ring-2 ring-emerald-500/40 shadow-lg'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-100 truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {isConsecutiveRestricted ? '⚠️ ห้ามซ้ำเมื่อคืน' : isProtected ? '🛡️ คุ้มกันอยู่' : 'แตะเพื่อคุ้มกัน'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MEDIUM (คนทรงวิญญาณ) ACTION */}
          {currentRoleId === 'medium' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Ghost className="w-4 h-4" />
                  เลือกดวงวิญญาณผู้เสียชีวิต 1 คนเพื่อสื่อสารและตรวจหาความจริง:
                </span>
                {nightState.mediumCheckDeadPlayerId && (
                  <span className="text-xs font-bold text-teal-300 bg-teal-950/60 px-3 py-1 rounded-xl border border-teal-800/60 backdrop-blur-md">
                    วิญญาณ: {players.find(p => p.id === nightState.mediumCheckDeadPlayerId)?.name}
                  </span>
                )}
              </div>

              {players.filter(p => !p.isAlive).length === 0 ? (
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl text-xs text-slate-400 italic text-center">
                  ยังไม่มีผู้เล่นคนใดเสียชีวิตในเกมนี้ จึงไม่มีดวงวิญญาณให้สื่อสาร
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {players.filter(p => !p.isAlive).map(p => {
                    const isChecked = nightState.mediumCheckDeadPlayerId === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => handleMediumCheck(p)}
                        className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-md ${
                          isChecked
                            ? 'bg-teal-950/70 border-teal-500 ring-2 ring-teal-500/40 shadow-lg shadow-teal-950/60'
                            : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-100 truncate">{p.name}</div>
                        <div className="text-[10px] text-slate-400 mt-1">👻 สื่อสารดวงวิญญาณ</div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Medium Inspection Secret Result */}
              {mediumRevealedInfo && (
                <div className={`p-4 rounded-2xl border animate-fade-in flex items-center justify-between backdrop-blur-md ${
                  mediumRevealedInfo.isWolf
                    ? 'bg-rose-950/60 border-rose-600/60 text-rose-200'
                    : 'bg-teal-950/60 border-teal-600/60 text-teal-200'
                }`}>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      เสียงกระซิบจากดวงวิญญาณ:
                    </div>
                    <div className="text-base font-black mt-0.5">
                      <span>วิญญาณของ {mediumRevealedInfo.name} คือ <strong>"{mediumRevealedInfo.isWolf ? '🐺 มนุษย์หมาป่า (แท้จริงแล้วคือปีศาจ)' : '🕊️ ฝ่ายชาวบ้านผู้บริสุทธิ์'}"</strong></span>
                    </div>
                  </div>
                  <span className="text-2xl">{mediumRevealedInfo.isWolf ? '🐺' : '🕊️'}</span>
                </div>
              )}
            </div>
          )}

          {/* WITCH ACTION */}
          {currentRoleId === 'witch' && (
            <div className="space-y-5">
              {/* Heal Option */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-purple-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      ขวดยาชุบชีวิต (Revive Potion)
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {nightState.witchUsedHeal && !nightState.targetSave ? (
                        <span className="text-amber-400 font-medium">⚠️ ใช้ขวดยาชุบชีวิตไปแล้วในคืนก่อนหน้า (ใช้ได้ 1 ครั้งตลอดทั้งเกม)</span>
                      ) : nightState.targetKillId ? (
                        `เหยื่อที่กำลังจะถูกหมาป่าสังหารคืนนี้: ${players.find(p => p.id === nightState.targetKillId)?.name}`
                      ) : (
                        'คืนนี้ไม่มีใครถูกหมาป่าโจมตี'
                      )}
                    </p>
                  </div>

                  <button
                    onClick={handleWitchRevive}
                    disabled={(!nightState.targetKillId && !nightState.targetSave) || (nightState.witchUsedHeal && !nightState.targetSave)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                      nightState.targetSave
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 border border-emerald-400/30'
                        : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 disabled:opacity-30'
                    }`}
                  >
                    {nightState.targetSave ? '✨ ช่วยชีวิตแล้ว!' : nightState.witchUsedHeal ? 'ใช้ไปแล้ว' : 'ใช้ยาชุบชีวิต'}
                  </button>
                </div>
              </div>

              {/* Poison Option */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-rose-300 flex items-center gap-1.5">
                    <Skull className="w-4 h-4" />
                    ขวดยาพิษสังหาร (Poison Potion)
                  </h4>
                  {nightState.targetPoisonId ? (
                    <span className="text-xs text-rose-400 font-bold">
                      วางยากับ: {players.find(p => p.id === nightState.targetPoisonId)?.name}
                    </span>
                  ) : nightState.witchUsedPoison ? (
                    <span className="text-xs text-amber-400 font-medium">
                      ⚠️ ขวดยาพิษถูกใช้ไปแล้วในคืนก่อนหน้า
                    </span>
                  ) : null}
                </div>

                {nightState.witchUsedPoison && !nightState.targetPoisonId ? (
                  <div className="text-xs text-slate-400 italic py-2">
                    แม่มดได้ใช้ขวดยาพิษไปแล้วในคืนก่อนหน้า ไม่สามารถวางยาผู้เล่นเพิ่มได้
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {alivePlayers.map(p => (
                      <button
                        key={p.id}
                        onClick={() => handleWitchPoison(p.id)}
                        className={`p-3 rounded-xl border text-left text-xs transition-all ${
                          nightState.targetPoisonId === p.id
                            ? 'bg-rose-950/80 border-rose-500 text-rose-200 font-bold'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/20'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CUPID ACTION */}
          {currentRoleId === 'cupid' && (
            <div className="space-y-4">
              {loverStepSubPhase === 'wake_lovers' ? (
                /* Extended Lovers Wake Subphase */
                <div className="p-6 rounded-3xl bg-gradient-to-br from-pink-950/80 via-purple-950/70 to-slate-900 border border-pink-500/50 text-center space-y-4 shadow-2xl animate-fade-in backdrop-blur-xl">
                  <div className="w-16 h-16 mx-auto rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-300 shadow-lg shadow-pink-500/30 animate-pulse">
                    <Heart className="w-8 h-8 text-pink-400 fill-pink-500/40" />
                  </div>
                  <div>
                    <h4 className="text-xl font-extrabold text-pink-200 tracking-tight flex items-center justify-center gap-2">
                      <span>💖 ช่วงเวลาให้คู่รักสบตากัน</span>
                    </h4>
                    <p className="text-xs text-pink-300/80 mt-1 max-w-md mx-auto leading-relaxed">
                      คู่รักทั้งสองคน ({players.find(p => p.id === nightState.cupidLover1Id)?.name} & {players.find(p => p.id === nightState.cupidLover2Id)?.name}) ลืมตาขึ้นมามองหน้าและสบตากันอย่างเงียบๆ เพื่อจดจำคู่ของตนไว้
                    </p>
                  </div>

                  {/* Extended Countdown Clock */}
                  <div className="flex flex-col items-center justify-center py-2">
                    <div className="text-3xl font-black font-mono text-pink-300 tracking-wider">
                      {countdown}s
                    </div>
                    <span className="text-[10px] text-pink-400/80 mt-0.5">เวลานับถอยหลังช่วงสบตา</span>
                  </div>

                  <div className="flex justify-center items-center gap-3 pt-1">
                    <button
                      onClick={goToNextStep}
                      className="px-6 py-3 bg-pink-600 hover:bg-pink-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-pink-600/30 border border-pink-400/30 transition-all active:scale-95 flex items-center gap-2"
                    >
                      <span>คู่รักสบตากันเรียบร้อยแล้ว • ข้ามไปยังบทบาทถัดไป</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Pick Lovers Phase */
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-pink-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="w-4 h-4" />
                      เลือกผู้เล่น 2 คนผูกเป็นคู่รักแห่งชะตากรรม:
                    </span>
                    {nightState.cupidLover1Id && nightState.cupidLover2Id && (
                      <button
                        onClick={goToNextStep}
                        className="px-3.5 py-1.5 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-bold shadow-md shadow-pink-600/25 border border-pink-400/30 transition-all active:scale-95 flex items-center gap-1.5"
                      >
                        <span>ยืนยันคู่รัก & ให้ลืมตาสบตากัน</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {players.map(p => {
                      const isLover1 = nightState.cupidLover1Id === p.id;
                      const isLover2 = nightState.cupidLover2Id === p.id;
                      const isSelected = isLover1 || isLover2;
                      return (
                        <button
                          key={p.id}
                          onClick={() => handleCupidPick(p.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-md ${
                            isSelected
                              ? 'bg-pink-950/70 border-pink-500 ring-2 ring-pink-500/40 text-pink-200 font-bold shadow-lg'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{p.name}</div>
                          <div className="text-[10px] text-slate-400 mt-1">
                            {isLover1 ? '💖 คู่รักคนที่ 1' : isLover2 ? '💖 คู่รักคนที่ 2' : 'แตะเพื่อเลือก'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* SPELLCASTER ACTION */}
          {currentRoleId === 'spellcaster' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider flex items-center gap-1.5">
                  <VolumeX className="w-4 h-4" />
                  ผู้ร่ายมนตร์ใบ้ เลือกผู้เล่น 1 คนเพื่อสาปไม่ให้พูดในวันพรุ่งนี้:
                </span>
                {nightState.targetSilenceId && (
                  <span className="text-xs font-bold text-violet-300 bg-violet-950/60 px-3 py-1 rounded-xl border border-violet-800/60 backdrop-blur-md">
                    สาปใบ้: {players.find(p => p.id === nightState.targetSilenceId)?.name}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {alivePlayers.map(p => {
                  const isSilenced = nightState.targetSilenceId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSpellcasterSilence(p.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all backdrop-blur-md ${
                        isSilenced
                          ? 'bg-violet-950/70 border-violet-500 ring-2 ring-violet-500/40 shadow-lg shadow-violet-950/60 text-violet-100'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {isSilenced ? '🤐 สาปสะกดใบ้แล้ว' : 'แตะเพื่อสาปใบ้'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Intro Waiting Screen */}
      {isIntro && (
        <div className="text-center py-12 space-y-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
          <Moon className="w-16 h-16 text-indigo-400 mx-auto animate-pulse" />
          <h3 className="text-xl font-bold text-white tracking-tight">ราตรีมืดมิดเริ่มต้นขึ้นแล้ว</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            โปรดให้ผู้เล่นทุกคนหลับตา ก้มหน้า และเงียบเสียง เตรียมฟังคำสั่งจากผู้ดำเนินเกม
          </p>
          <button
            onClick={() => setCurrentStepIdx(0)}
            className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-600/25 border border-indigo-400/30 transition-all active:scale-95"
          >
            เริ่มปลุกบทบาทแรก (Start Night Actions)
          </button>
        </div>
      )}

    </div>
  );
};
