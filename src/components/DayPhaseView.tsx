import React, { useState, useEffect, useRef } from 'react';
import { Player, Role, SoundSettings, GamePhase } from '../types';
import { ALL_ROLES } from '../data/rolesData';
import { Sun, Volume2, Skull, Heart, ShieldAlert, Timer, Play, Pause, Plus, ArrowRight, Gavel, CheckCircle2, XCircle, Crosshair, AlertTriangle, VolumeX, Scale, Crown, Mic, RotateCcw, AlertCircle } from 'lucide-react';
import { voiceModerator } from '../audio/voiceModerator';
import { soundSynth } from '../audio/soundSynthesizer';

interface DayPhaseViewProps {
  round: number;
  players: Player[];
  nightVictimIds: string[];
  settings: SoundSettings;
  mayorPlayerId?: string | null;
  onSetMayor?: (playerId: string) => void;
  onExecutePlayer: (playerId: string | null, reason: string) => void;
  onHunterShoot: (targetPlayerId: string) => void;
  onProceedToNextNight: () => void;
}

export const DayPhaseView: React.FC<DayPhaseViewProps> = ({
  round,
  players,
  nightVictimIds,
  settings,
  mayorPlayerId,
  onSetMayor,
  onExecutePlayer,
  onHunterShoot,
  onProceedToNextNight
}) => {
  const [subPhase, setSubPhase] = useState<'DAWN' | 'DISCUSSION' | 'VOTING' | 'DEFENSE' | 'TIE_BREAK' | 'VERDICT'>('DAWN');
  const [discussionTimer, setDiscussionTimer] = useState<number>(settings.discussionTimeSeconds);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(false);
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  
  // Defense Phase State
  const [defenseTarget, setDefenseTarget] = useState<Player | null>(null);
  const [defenseTimer, setDefenseTimer] = useState<number>(settings.defenseTimerSeconds || 45);
  const [isDefenseTimerRunning, setIsDefenseTimerRunning] = useState<boolean>(false);

  // Tie-Break State
  const [tiedPlayers, setTiedPlayers] = useState<Player[]>([]);
  const [tieBreakMaxVotes, setTieBreakMaxVotes] = useState<number>(0);

  // Mayor Transfer Prompt (if Mayor died)
  const [mayorTransferPending, setMayorTransferPending] = useState<boolean>(false);

  const [hunterPendingPlayer, setHunterPendingPlayer] = useState<Player | null>(null);
  const [selectedHunterTargetId, setSelectedHunterTargetId] = useState<string | null>(null);
  const [executedPlayer, setExecutedPlayer] = useState<Player | null>(null);
  const [voteTally, setVoteTally] = useState<Record<string, number>>({});
  const [subtitles, setSubtitles] = useState<string>('');

  const timerRef = useRef<number | null>(null);
  const defenseTimerRef = useRef<number | null>(null);
  const playMorningAnnouncementSequence = () => {
    const victimPlayers = players.filter(p => nightVictimIds.includes(p.id));
    const silencedPlayers = players.filter(p => p.isSilenced && p.isAlive);

    // Step 1: Morning Wake Up call
    const wakeText = 'อรุณสวัสดิ์ชาวบ้านทุกท่าน... เช้าวันใหม่มาถึงแล้ว ทุกคนลืมตาได้';
    setSubtitles(wakeText);

    voiceModerator.speak(wakeText, {
      voiceoverId: 'morning_wake',
      engine: settings.voiceEngine,
      aiVoicePersona: settings.aiVoicePersona,
      rate: settings.voiceRate,
      pitch: settings.voicePitch,
      volume: settings.voiceVolume,
      voiceURI: settings.selectedVoiceURI,
      onEnd: () => {
        // Step 2: Morning Casualty / Peaceful Report
        const reportVoiceoverId = victimPlayers.length === 0 ? 'morning_peaceful' : 'morning_casualty';
        let reportText = '';

        if (victimPlayers.length === 0) {
          reportText = 'อรุณสวัสดิ์ยามเช้า... ค่ำคืนที่ผ่านมาเงียบสงบ ไม่มีผู้ใดเสียชีวิต ทุกคนในหมู่บ้านยังปลอดภัยดี';
        } else if (victimPlayers.length === 1) {
          reportText = `อรุณสวัสดิ์ยามเช้า... ค่ำคืนอันโหดร้ายได้ผ่านพ้นไป น่าเศร้าที่มีชาวบ้านเคราะห์ร้าย ${victimPlayers[0].name} ได้ถูกสังหารและเสียชีวิตในค่ำคืนนี้`;
        } else {
          const names = victimPlayers.map(p => p.name).join(' และ ');
          reportText = `อรุณสวัสดิ์ยามเช้า... ค่ำคืนอันโหดร้ายได้ผ่านพ้นไป น่าเศร้าที่มีชาวบ้านเคราะห์ร้าย ${names} ต้องจบชีวิตลงในคืนนี้`;
        }

        if (silencedPlayers.length > 0) {
          const silencedNames = silencedPlayers.map(p => p.name).join(' และ ');
          reportText += ` (ผู้เล่น ${silencedNames} ถูกผู้ร่ายมนตร์ใบ้สะกด ห้ามพูดคุยตลอดทั้งวัน)`;
        }

        setSubtitles(reportText);
        voiceModerator.speak(reportText, {
          voiceoverId: reportVoiceoverId,
          engine: settings.voiceEngine,
          aiVoicePersona: settings.aiVoicePersona,
          rate: settings.voiceRate,
          pitch: settings.voicePitch,
          volume: settings.voiceVolume,
          voiceURI: settings.selectedVoiceURI
        });
      }
    });
  };

  // Play morning ambient sound & announce night casualties on mount (for each round)
  useEffect(() => {
    soundSynth.startDayAmbient();
    soundSynth.playVillageBell();

    const victimPlayers = players.filter(p => nightVictimIds.includes(p.id));

    // Play Morning Wake and Report Sequence
    playMorningAnnouncementSequence();

    // Check if mayor died in night casualties
    if (mayorPlayerId && victimPlayers.some(p => p.id === mayorPlayerId)) {
      setMayorTransferPending(true);
    }

    // Check if any night victim is a Hunter
    const hunterVictim = victimPlayers.find(p => p.roleId === 'hunter');
    if (hunterVictim) {
      setHunterPendingPlayer(hunterVictim);
    }

    return () => {
      voiceModerator.stop();
      if (timerRef.current) clearInterval(timerRef.current);
      if (defenseTimerRef.current) clearInterval(defenseTimerRef.current);
    };
  }, [round]);

  // Discussion timer interval
  useEffect(() => {
    if (subPhase === 'DISCUSSION' && isTimerActive) {
      timerRef.current = window.setInterval(() => {
        setDiscussionTimer(prev => {
          if (prev <= 1) {
            return 0;
          }
          if (prev <= 5) {
            soundSynth.playCountdownTick(prev === 1);
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [subPhase, isTimerActive]);

  // When discussion timer hits 0, switch to voting and announce
  useEffect(() => {
    if (subPhase === 'DISCUSSION' && isTimerActive && discussionTimer === 0) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setIsTimerActive(false);
      soundSynth.playGong();
      const endText = 'หมดเวลาพูดคุยอภิปรายแล้ว ถึงเวลาลงคะแนนโหวตประหารผู้ต้องสงสัย';
      setSubtitles(endText);
      voiceModerator.speak(endText, {
        voiceoverId: 'discussion_end',
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
      setSubPhase('VOTING');
    }
  }, [discussionTimer, subPhase, isTimerActive]);

  // Defense timer interval
  useEffect(() => {
    if (subPhase === 'DEFENSE' && isDefenseTimerRunning) {
      defenseTimerRef.current = window.setInterval(() => {
        setDefenseTimer(prev => {
          if (prev <= 1) {
            soundSynth.playGong();
            setIsDefenseTimerRunning(false);
            return 0;
          }
          if (prev <= 5) {
            soundSynth.playCountdownTick(prev === 1);
          } else if (prev % 2 === 0) {
            soundSynth.playHeartbeat();
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (defenseTimerRef.current) {
        clearInterval(defenseTimerRef.current);
        defenseTimerRef.current = null;
      }
    }

    return () => {
      if (defenseTimerRef.current) clearInterval(defenseTimerRef.current);
    };
  }, [subPhase, isDefenseTimerRunning]);

  const startDiscussion = () => {
    setSubPhase('DISCUSSION');
    setIsTimerActive(true);
    const speech = `เริ่มเวลาพูดคุยอภิปรายและจับพิรุธ ${Math.round(settings.discussionTimeSeconds / 60)} นาที ชาวบ้านจงค้นหาตัวมนุษย์หมาป่า`;
    setSubtitles(speech);
    voiceModerator.speak(speech, {
      voiceoverId: 'discussion_start',
      engine: settings.voiceEngine,
      aiVoicePersona: settings.aiVoicePersona,
      rate: settings.voiceRate,
      pitch: settings.voicePitch,
      volume: settings.voiceVolume,
      voiceURI: settings.selectedVoiceURI
    });
  };

  const toggleTimer = () => {
    setIsTimerActive(!isTimerActive);
  };

  const addExtraMinute = () => {
    setDiscussionTimer(prev => prev + 60);
  };

  const startVoting = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsTimerActive(false);
    setSubPhase('VOTING');
    soundSynth.playHeartbeat();
    const speech = 'ถึงเวลาลงคะแนนโหวตประหาร เลือกผู้ต้องสงสัยที่ต้องการนำตัวขึ้นพิจารณาคดี';
    setSubtitles(speech);
    voiceModerator.speak(speech, {
      voiceoverId: 'voting_start',
      engine: settings.voiceEngine,
      aiVoicePersona: settings.aiVoicePersona,
      rate: settings.voiceRate,
      pitch: settings.voicePitch,
      volume: settings.voiceVolume,
      voiceURI: settings.selectedVoiceURI
    });
  };

  // Vote counting (Mayor gets +2 votes if applied, normal gets +1)
  const handleVoteForPlayer = (playerId: string, weight: number = 1) => {
    setVoteTally(prev => ({
      ...prev,
      [playerId]: Math.max(0, (prev[playerId] || 0) + weight)
    }));
  };

  const handleResetVotes = () => {
    setVoteTally({});
  };

  // Start Defense Phase for a suspect
  const handleStartDefense = (suspect: Player) => {
    setDefenseTarget(suspect);
    setDefenseTimer(settings.defenseTimerSeconds || 45);
    setIsDefenseTimerRunning(true);
    setSubPhase('DEFENSE');
    soundSynth.playHeartbeat();

    const speech = `${suspect.name} ขึ้นสู่แท่นไต่สวน คุณมีเวลา ${settings.defenseTimerSeconds || 45} วินาทีเพื่อแก้ต่างความบริสุทธิ์`;
    setSubtitles(speech);
    voiceModerator.speak(speech, {
      engine: settings.voiceEngine,
      aiVoicePersona: settings.aiVoicePersona,
      rate: settings.voiceRate,
      pitch: settings.voicePitch,
      volume: settings.voiceVolume,
      voiceURI: settings.selectedVoiceURI
    });
  };

  // Check Vote Results (TIE-BREAK detection)
  const handleTallyAndCheckVerdict = () => {
    const alive = players.filter(p => p.isAlive);
    let maxVotes = 0;
    
    alive.forEach(p => {
      const v = voteTally[p.id] || 0;
      if (v > maxVotes) {
        maxVotes = v;
      }
    });

    if (maxVotes === 0) {
      // No votes cast -> skip execution
      handleExecute(null);
      return;
    }

    const topVotedPlayers = alive.filter(p => (voteTally[p.id] || 0) === maxVotes);

    if (topVotedPlayers.length === 1) {
      // Clear winner -> start defense or execute directly
      handleExecute(topVotedPlayers[0]);
    } else {
      // TIE-BREAK detected!
      setTiedPlayers(topVotedPlayers);
      setTieBreakMaxVotes(maxVotes);
      setSubPhase('TIE_BREAK');
      soundSynth.playGong();

      const names = topVotedPlayers.map(p => p.name).join(' และ ');
      const speech = `คะแนนโหวตสูงสุดเสมอกันที่ ${maxVotes} คะแนน ระหว่าง ${names} เข้าสู่กระบวนการตัดสินกรณีคะแนนเสมอ`;
      setSubtitles(speech);
      voiceModerator.speak(speech, {
        voiceoverId: 'tie_break_alert',
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
    }
  };

  const handleExecute = (targetPlayer: Player | null) => {
    if (targetPlayer) {
      soundSynth.playGong();
      setExecutedPlayer(targetPlayer);
      setSubPhase('VERDICT');

      // Execute player in game state
      onExecutePlayer(targetPlayer.id, 'VOTED_OUT');

      // If executed player was Mayor, prompt transfer
      if (mayorPlayerId === targetPlayer.id) {
        setMayorTransferPending(true);
      }

      // If executed player is Hunter, trigger retaliatory shot
      if (targetPlayer.roleId === 'hunter') {
        setHunterPendingPlayer(targetPlayer);
      }

      const text = `${targetPlayer.name} ได้รับคะแนนโหวตสูงสุด และถูกนำตัวไปประหารชีวิตในวันนี้`;
      setSubtitles(text);
      voiceModerator.speak(text, {
        voiceoverId: 'execution_done',
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
    } else {
      // Skip execution
      setSubPhase('VERDICT');
      setExecutedPlayer(null);
      onExecutePlayer(null, 'NO_EXECUTION');
      const text = 'ชาวบ้านลงมติไม่ประหารผู้ใดในวันนี้ หมู่บ้านกำลังเข้าสู่ค่ำคืนถัดไป';
      setSubtitles(text);
      voiceModerator.speak(text, {
        voiceoverId: 'execution_skipped',
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
    }
  };

  const handleHunterShootConfirm = () => {
    if (selectedHunterTargetId) {
      soundSynth.playGunshot();
      const victim = players.find(p => p.id === selectedHunterTargetId);
      const text = `นายพรานได้ลั่นไกปืนสังหาร ${victim?.name} ก่อนสิ้นใจ!`;
      setSubtitles(text);
      
      const targetId = selectedHunterTargetId;
      onHunterShoot(targetId);
      setHunterPendingPlayer(null);
      setSelectedHunterTargetId(null);

      // If shot victim was mayor, trigger transfer
      if (mayorPlayerId === targetId) {
        setMayorTransferPending(true);
      }

      voiceModerator.speak(text, {
        voiceoverId: 'hunter_shot',
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
    }
  };

  const handleElectMayor = (playerId: string) => {
    if (onSetMayor) {
      onSetMayor(playerId);
      setMayorTransferPending(false);
      soundSynth.playMagicSpell();
      const mayor = players.find(p => p.id === playerId);
      const text = `ขอแสดงความยินดีกับ ${mayor?.name} ได้รับเลือกเป็นผู้ใหญ่บ้านประจำหมู่บ้าน! (เสียงโหวตมีค่า 2 คะแนน)`;
      setSubtitles(text);
      voiceModerator.speak(text, {
        voiceoverId: 'mayor_elected',
        engine: settings.voiceEngine,
        aiVoicePersona: settings.aiVoicePersona,
        rate: settings.voiceRate,
        pitch: settings.voicePitch,
        volume: settings.voiceVolume,
        voiceURI: settings.selectedVoiceURI
      });
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const alivePlayers = players.filter(p => p.isAlive);
  const deadPlayers = players.filter(p => !p.isAlive);
  const nightVictims = players.filter(p => nightVictimIds.includes(p.id));
  const mayorPlayer = players.find(p => p.id === mayorPlayerId);

  return (
    <div id="view-day-phase" className="max-w-4xl mx-auto space-y-6 pb-12 animate-fade-in">
      
      {/* Top Phase Indicator & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl border border-white/10 p-5 rounded-3xl shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-2xl shadow-inner">
            <Sun className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                รุ่งอรุณ วันที่ {round}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-300 border border-white/10">
                {subPhase === 'DAWN' && 'ประกาศผลยามเช้า'}
                {subPhase === 'DISCUSSION' && 'ช่วงอภิปรายจับพิรุธ'}
                {subPhase === 'VOTING' && 'ช่วงลงคะแนนโหวต'}
                {subPhase === 'DEFENSE' && 'ช่วงแก้ต่างของผู้ต้องสงสัย'}
                {subPhase === 'TIE_BREAK' && '⚖️ ไต่สวนคะแนนเสมอ'}
                {subPhase === 'VERDICT' && 'คำตัดสิน'}
              </span>
              {mayorPlayer && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                  <Crown className="w-3 h-3 text-amber-400" />
                  <span>ผู้ใหญ่บ้าน: {mayorPlayer.name}</span>
                </span>
              )}
            </div>
            <h2 className="text-lg font-black text-white mt-0.5">
              {subPhase === 'DAWN' && 'อรุณสวัสดิ์ชาวบ้านทุกท่าน'}
              {subPhase === 'DISCUSSION' && 'ค้นหาและจับพิรุธมนุษย์หมาป่า'}
              {subPhase === 'VOTING' && 'ลงมติชี้ตัวผู้ต้องสงสัย'}
              {subPhase === 'DEFENSE' && `ผู้ต้องสงสัย (${defenseTarget?.name}) กำลังแก้ตัว`}
              {subPhase === 'TIE_BREAK' && 'คะแนนโหวตสูงสุดเสมอกัน!'}
              {subPhase === 'VERDICT' && 'ผลการลงมติประจำวัน'}
            </h2>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
          <button
            onClick={() => {
              if (subPhase === 'DAWN') {
                playMorningAnnouncementSequence();
              } else if (subtitles) {
                voiceModerator.speak(subtitles, {
                  engine: settings.voiceEngine,
                  volume: settings.voiceVolume
                });
              }
            }}
            className="p-2.5 sm:px-3.5 sm:py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-slate-300 flex items-center gap-1.5 backdrop-blur-md transition-all active:scale-95 shadow-sm"
            title="พูดเสียงพากย์ซ้ำ"
          >
            <Volume2 className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">พูดซ้ำ</span>
          </button>

          {subPhase === 'DAWN' && (
            <button
              onClick={startDiscussion}
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black rounded-xl text-xs font-black flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all active:scale-95"
            >
              <span>เริ่มเปิดวงอภิปราย ({Math.round(settings.discussionTimeSeconds / 60)} นาที)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {subPhase === 'DISCUSSION' && (
            <button
              onClick={startVoting}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-rose-600/25 border border-rose-400/30 transition-all active:scale-95"
            >
              <Gavel className="w-4 h-4" />
              <span>ตัดเข้าสู่การโหวตทันที</span>
            </button>
          )}

          {subPhase === 'VERDICT' && (
            <button
              onClick={onProceedToNextNight}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/25 border border-indigo-400/30 transition-all active:scale-95"
            >
              <span>เข้าสู่ค่ำคืนถัดไป (Night {round + 1})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Subtitles Moderator Narration */}
      <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3 backdrop-blur-xl shadow-xl">
        <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex-shrink-0">
          <Volume2 className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider">
            เสียงผู้ดำเนินเกม (Moderator Speech)
          </div>
          <div className="text-sm font-medium text-amber-100 italic mt-0.5">
            "{subtitles || 'กำลังดำเนินเกม...'}"
          </div>
        </div>
      </div>

      {/* Silenced Player Alert Banner */}
      {players.some(p => p.isSilenced && p.isAlive) && (
        <div className="p-4 rounded-2xl bg-violet-950/60 border border-violet-700/60 flex items-center gap-3.5 text-violet-200 backdrop-blur-xl shadow-xl animate-fade-in">
          <div className="p-2.5 rounded-xl bg-violet-500/20 border border-violet-500/40 text-violet-300 flex-shrink-0">
            <VolumeX className="w-5 h-5" />
          </div>
          <div className="text-xs sm:text-sm">
            <span className="font-bold text-violet-300">คำสาปใบ้ทำงาน!</span>{' '}
            ผู้เล่น: <strong className="text-white underline">{players.filter(p => p.isSilenced && p.isAlive).map(p => p.name).join(', ')}</strong> ถูกสาปสะกดใบ้ ห้ามพูดคุย ออกเสียง หรือเปิดไมค์ตลอดทั้งวัน (ยังสามารถร่วมยกมือโหวตได้ตามปกติ)
          </div>
        </div>
      )}

      {/* Mayor Election / Transfer Prompt */}
      {((settings.enableMayor && !mayorPlayerId && round === 1) || mayorTransferPending) && (
        <div className="p-5 bg-amber-950/50 backdrop-blur-xl border border-amber-500/50 rounded-3xl space-y-3 shadow-2xl animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-black">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-amber-200">
                {mayorTransferPending ? 'ผู้ใหญ่บ้านเสียชีวิต! กรุณาแต่งตั้งผู้ใหญ่บ้านคนใหม่' : 'เลือกตั้งผู้ใหญ่บ้านประจำหมู่บ้าน (Mayor Election)'}
              </h4>
              <p className="text-xs text-amber-300/80 mt-0.5">
                ผู้ใหญ่บ้านจะมีสิทธิ์พิเศษในการโหวต 2 เสียง และใช้ชี้ขาดกรณีคะแนนเสมอกัน
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {alivePlayers.map(p => (
              <button
                key={p.id}
                onClick={() => handleElectMayor(p.id)}
                className="p-3 bg-white/5 hover:bg-amber-500 hover:text-black text-slate-200 border border-amber-500/30 rounded-xl text-xs font-bold transition-all text-left flex items-center justify-between"
              >
                <span className="truncate">{p.name}</span>
                <Crown className="w-3.5 h-3.5 opacity-60" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hunter Retaliation Prompt if Hunter Died */}
      {hunterPendingPlayer && (
        <div className="p-6 bg-amber-950/60 backdrop-blur-xl border-2 border-amber-500 rounded-3xl space-y-4 shadow-2xl animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500 text-black shadow-lg">
              <Crosshair className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-amber-200">
                นายพราน ({hunterPendingPlayer.name}) กำลังจะสิ้นใจ!
              </h3>
              <p className="text-xs text-amber-300/80 mt-0.5">
                นายพรานมีสิทธิ์เลือกยิงสังหารผู้เล่นอื่น 1 คนทันทีก่อนตาย เลือกเป้าหมาย:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {players.filter(p => p.isAlive && p.id !== hunterPendingPlayer.id).map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedHunterTargetId(p.id)}
                className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition-all backdrop-blur-md ${
                  selectedHunterTargetId === p.id
                    ? 'bg-amber-500 text-black border-white shadow-xl scale-[1.02]'
                    : 'bg-white/5 border-amber-600/40 text-amber-200 hover:bg-white/10'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleHunterShootConfirm}
              disabled={!selectedHunterTargetId}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-black rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg active:scale-95"
            >
              <Crosshair className="w-4 h-4" />
              <span>ลั่นไกสังหาร</span>
            </button>
          </div>
        </div>
      )}

      {/* DAWN SUMMARY CARDS */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Skull className="w-4 h-4 text-rose-400" />
          สรุปรายงานผู้เคราะห์ร้ายยามค่ำคืน
        </h3>

        {nightVictims.length === 0 ? (
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/60 flex items-center gap-3 text-emerald-200 backdrop-blur-md">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div className="text-sm font-semibold">
              ไม่มีผู้เสียชีวิตในค่ำคืนนี้! หมอหรือแม่มดได้ปกป้องชาวบ้านไว้ได้
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {nightVictims.map(victim => {
              const role = ALL_ROLES.find(r => r.id === victim.roleId);
              return (
                <div
                  key={victim.id}
                  className="p-4 rounded-2xl bg-rose-950/50 border border-rose-800/60 flex items-center justify-between backdrop-blur-md"
                >
                  <div>
                    <span className="text-xs font-semibold text-rose-400 uppercase tracking-wider">เสียชีวิตในคืนนี้</span>
                    <h4 className="text-base font-bold text-white mt-0.5">{victim.name}</h4>
                    <span className="text-xs text-slate-300 font-medium">
                      {settings.revealRoleOnDeath ? (
                        <>บทบาท: <strong className="text-rose-300">{role?.nameTh || 'ชาวบ้าน'}</strong> ({role?.teamNameTh})</>
                      ) : (
                        <>ฝ่าย: <strong className="text-amber-300">{role?.teamNameTh || 'ฝ่ายชาวบ้าน'}</strong></>
                      )}
                    </span>
                  </div>
                  <span className="text-2xl">💀</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DISCUSSION TIMER & PANEL */}
      {subPhase === 'DISCUSSION' && (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 space-y-6 shadow-2xl text-center">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
              เวลาพูดคุยจับพิรุธ (Discussion Time)
            </span>
            <div className="text-6xl md:text-7xl font-black font-mono text-white tracking-tight drop-shadow-md">
              {formatTime(discussionTimer)}
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2.5 bg-white/5 border border-white/10 rounded-full overflow-hidden max-w-md mx-auto p-0.5 backdrop-blur-md">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-rose-600 rounded-full transition-all duration-300 shadow-sm shadow-amber-500"
              style={{ width: `${(discussionTimer / settings.discussionTimeSeconds) * 100}%` }}
            />
          </div>

          {/* Timer Controls */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={toggleTimer}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-200 flex items-center gap-2 border border-white/10 backdrop-blur-md transition-all active:scale-95 shadow-sm"
            >
              {isTimerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isTimerActive ? 'หยุดชั่วคราว' : 'เดินเวลาต่อ'}</span>
            </button>

            <button
              onClick={addExtraMinute}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-semibold text-slate-200 flex items-center gap-2 border border-white/10 backdrop-blur-md transition-all active:scale-95 shadow-sm"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>เพิ่มเวลา 1 นาที</span>
            </button>

            <button
              onClick={startVoting}
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 rounded-xl text-xs font-bold text-white flex items-center gap-2 shadow-lg shadow-rose-600/25 border border-rose-400/30 transition-all active:scale-95"
            >
              <Gavel className="w-4 h-4" />
              <span>เริ่มโหวตเลย</span>
            </button>
          </div>
        </div>
      )}

      {/* DEFENSE TRIAL PHASE */}
      {subPhase === 'DEFENSE' && defenseTarget && (
        <div className="bg-white/5 backdrop-blur-xl border-2 border-rose-500/60 rounded-3xl p-8 space-y-6 shadow-2xl text-center animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-950/80 border border-rose-500/50 rounded-full text-xs font-bold text-rose-300">
            <Mic className="w-3.5 h-3.5 animate-pulse text-rose-400" />
            <span>ช่วงแก้ต่างความบริสุทธิ์ (Stand Trial)</span>
          </div>

          <div className="space-y-1">
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              {defenseTarget.name} กำลังแก้ต่าง
            </h3>
            <p className="text-xs text-slate-300">
              จงตั้งใจฟังและจับพิรุธ ผู้ต้องสงสัยมีเวลาจำกัดในการชี้แจง
            </p>
          </div>

          <div className="text-6xl md:text-7xl font-black font-mono text-rose-400 tracking-tight drop-shadow-md">
            {formatTime(defenseTimer)}
          </div>

          {/* Progress bar */}
          <div className="w-full h-2.5 bg-white/5 border border-white/10 rounded-full overflow-hidden max-w-md mx-auto p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-rose-600 rounded-full transition-all duration-300"
              style={{ width: `${(defenseTimer / (settings.defenseTimerSeconds || 45)) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-center gap-3 pt-3 flex-wrap">
            <button
              onClick={() => setIsDefenseTimerRunning(!isDefenseTimerRunning)}
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              {isDefenseTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isDefenseTimerRunning ? 'หยุดเวลา' : 'เดินเวลาต่อ'}</span>
            </button>

            <button
              onClick={() => handleExecute(defenseTarget)}
              className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black shadow-lg shadow-rose-600/30 flex items-center gap-1.5"
            >
              <Gavel className="w-4 h-4" />
              <span>ยืนยันประหาร {defenseTarget.name}</span>
            </button>

            <button
              onClick={() => setSubPhase('VOTING')}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-semibold border border-white/10"
            >
              กลับไปโหวตใหม่
            </button>
          </div>
        </div>
      )}

      {/* TIE-BREAK RESOLUTION PHASE */}
      {subPhase === 'TIE_BREAK' && (
        <div className="bg-white/5 backdrop-blur-xl border-2 border-amber-500/60 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-fade-in">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="p-3 rounded-2xl bg-amber-500 text-black font-black">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-amber-200">
                คะแนนโหวตเสมอกันที่ {tieBreakMaxVotes} คะแนน! (TIE-BREAK)
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                มีผู้ต้องสงสัยที่ได้คะแนนสูงสุดเท่ากัน {tiedPlayers.length} คน: {tiedPlayers.map(p => p.name).join(', ')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tiedPlayers.map(p => (
              <div
                key={p.id}
                className="p-4 bg-amber-950/40 border border-amber-500/40 rounded-2xl flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-white">{p.name}</h4>
                  <span className="text-xs text-amber-300">คะแนนโหวต: {voteTally[p.id] || tieBreakMaxVotes}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleStartDefense(p)}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>ให้แก้ตัว</span>
                  </button>
                  <button
                    onClick={() => handleExecute(p)}
                    className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-black shadow-md"
                  >
                    ประหารคนนี้!
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tie-break actions */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-400">
              {mayorPlayer ? (
                <span>👑 <strong>ผู้ใหญ่บ้าน ({mayorPlayer.name})</strong> สามารถชี้ขาดเลือกประหารคนใดคนหนึ่ง หรือเลือกยกเลิกการประหาร</span>
              ) : (
                <span>มติหมู่บ้านไม่ลงตัว สามารถเลือก <strong>"โหวตซ้ำ (Runoff)"</strong> หรือ <strong>"ยกเลิกการประหารในวันนี้"</strong></span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-end">
              <button
                onClick={() => {
                  setVoteTally({});
                  setSubPhase('VOTING');
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>โหวตซ้ำเฉพาะคู่ที่เสมอ</span>
              </button>

              <button
                onClick={() => handleExecute(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-slate-300 rounded-xl text-xs font-semibold border border-white/10"
              >
                ยกเลิกการประหาร (สงบสุข)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VOTING PHASE (INTERACTIVE VOTE TALLY BOARD) */}
      {subPhase === 'VOTING' && (
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 space-y-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Gavel className="w-5 h-5 text-rose-400" />
                <span>ลงมติโหวตประหารชีวิต (Live Vote Tally)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                แตะเพื่อบวก/ลบคะแนนโหวต หรือกดปุ่ม <strong>"สรุปผลคะแนนโหวต"</strong> เพื่อประเมินผล
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleResetVotes}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-semibold border border-white/10 transition-all"
              >
                รีเซ็ตคะแนน
              </button>
              <button
                onClick={() => handleExecute(null)}
                className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-xs font-semibold border border-white/10 backdrop-blur-md transition-all active:scale-95"
              >
                ข้ามการประหาร
              </button>
            </div>
          </div>

          {/* Voting Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {alivePlayers.map(p => {
              const votes = voteTally[p.id] || 0;
              const isMayor = p.id === mayorPlayerId;

              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 backdrop-blur-md ${
                    votes > 0
                      ? 'bg-rose-950/60 border-rose-500/80 ring-1 ring-rose-500/40 shadow-lg'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                        <span>{p.name}</span>
                        {isMayor && (
                          <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold flex items-center gap-1">
                            <Crown className="w-3 h-3 text-amber-400" />
                            <span>ผู้ใหญ่บ้าน</span>
                          </span>
                        )}
                        {p.isSilenced && (
                          <span className="px-1.5 py-0.5 rounded-md bg-violet-950/90 text-violet-300 border border-violet-700/60 text-[10px] font-bold flex items-center gap-1">
                            <VolumeX className="w-3 h-3" />
                            <span>ถูกสาปใบ้</span>
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {p.isSilenced ? '🤐 ห้ามพูดคุยเด็ดขาด (โหวตได้)' : isMayor ? '👑 มี 2 คะแนนโหวต' : 'ผู้มีสิทธิ์ถูกโหวต'}
                      </div>
                    </div>

                    <div className="w-9 h-9 rounded-full bg-rose-600/30 border border-rose-500/40 text-rose-300 font-black text-sm flex items-center justify-center backdrop-blur-md shadow-inner">
                      {votes}
                    </div>
                  </div>

                  {/* Vote button controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleVoteForPlayer(p.id, 1)}
                      className="flex-1 py-2 bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all active:scale-95"
                    >
                      <span>+1 โหวต</span>
                    </button>
                    {votes > 0 && (
                      <button
                        onClick={() => handleVoteForPlayer(p.id, -1)}
                        className="px-2.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 rounded-xl text-xs font-bold transition-all active:scale-95"
                      >
                        -1
                      </button>
                    )}
                    <button
                      onClick={() => handleStartDefense(p)}
                      title="ให้ผู้ต้องสงสัยขึ้นแท่นแก้ตัว 45 วินาที"
                      className="py-2 px-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1 transition-all active:scale-95"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>แก้ตัว</span>
                    </button>
                    <button
                      onClick={() => handleExecute(p)}
                      className="py-2 px-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/25 border border-rose-400/30 transition-all active:scale-95"
                    >
                      ประหาร!
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Tally & Decision Button (Sticky on Mobile) */}
          <div className="sticky bottom-0 sm:static -mx-6 sm:mx-0 p-4 sm:p-0 bg-[#0c0e17]/95 sm:bg-transparent backdrop-blur-2xl sm:backdrop-blur-none border-t sm:border-0 border-white/15 rounded-t-3xl sm:rounded-none z-30 flex items-center justify-between sm:justify-end gap-3">
            <div className="text-xs text-slate-400 font-medium sm:hidden">
              โหวตทั้งหมด {Object.values(voteTally).reduce((a: number, b: number) => a + b, 0)} เสียง
            </div>
            <button
              onClick={handleTallyAndCheckVerdict}
              className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-xl shadow-rose-600/30 transition-all active:scale-95"
            >
              <Scale className="w-4 h-4" />
              <span>สรุปผลคะแนนโหวต (ตรวจคะแนน & ชี้ขาด)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* VERDICT ANNOUNCEMENT */}
      {subPhase === 'VERDICT' && (
        <div className="p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 rounded-3xl bg-rose-600/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto shadow-inner">
            <Gavel className="w-8 h-8" />
          </div>
          <div>
            <span className="text-xs font-semibold text-rose-400 uppercase tracking-widest">
              คำตัดสินประหารชีวิต
            </span>
            <h3 className="text-2xl md:text-3xl font-black text-white mt-1 tracking-tight">
              {executedPlayer ? `${executedPlayer.name} ถูกประหารชีวิตแล้ว` : 'ไม่มีการประหารชีวิตในวันนี้'}
            </h3>
            {executedPlayer && (
              <p className="text-xs text-slate-300 mt-1">
                {settings.revealRoleOnDeath ? (
                  <>บทบาทที่แท้จริงคือ: <strong className="text-rose-300">{ALL_ROLES.find(r => r.id === executedPlayer.roleId)?.nameTh}</strong> ({ALL_ROLES.find(r => r.id === executedPlayer.roleId)?.teamNameTh})</>
                ) : (
                  <>ผู้เล่นคนนี้อยู่: <strong className="text-amber-300">{ALL_ROLES.find(r => r.id === executedPlayer.roleId)?.teamNameTh || 'ฝ่ายชาวบ้าน'}</strong></>
                )}
              </p>
            )}
          </div>

          <div className="pt-3">
            <button
              onClick={onProceedToNextNight}
              className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-600/25 border border-indigo-400/30 transition-all active:scale-95"
            >
              เข้าสู่ค่ำคืนที่ {round + 1}
            </button>
          </div>
        </div>
      )}

      {/* ALIVE PLAYERS STATUS STRIP */}
      <div className="p-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl space-y-2">
        <div className="flex justify-between text-xs text-slate-400 font-semibold">
          <span>ผู้เล่นที่มีชีวิตอยู่ ({alivePlayers.length} คน)</span>
          <span>ผู้เสียชีวิตแล้ว ({deadPlayers.length} คน)</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {players.map(p => (
            <span
              key={p.id}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 backdrop-blur-md ${
                p.isAlive
                  ? 'bg-white/5 text-slate-200 border border-white/10'
                  : 'bg-black/30 text-slate-500 border border-white/5 line-through opacity-50'
              }`}
            >
              <span>{p.isAlive ? (p.id === mayorPlayerId ? '👑' : '🟢') : '💀'}</span>
              <span>{p.name}</span>
            </span>
          ))}
        </div>
      </div>

    </div>
  );
};
