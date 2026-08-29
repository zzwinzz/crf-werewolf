import React, { useState, useEffect } from 'react';
import { GamePhase, Player, NightState, SoundSettings, GameLogEntry, GameStats } from './types';
import { ALL_ROLES, DEFAULT_PLAYER_NAMES, AVATAR_COLORS } from './data/rolesData';
import { assignRolesToPlayers, checkWinCondition, getActiveNightSteps, saveActiveGameSession, clearActiveGameSession, PersistedGameSession } from './utils/gameHelpers';
import { wakeLockService } from './utils/wakeLock';
import { soundSynth } from './audio/soundSynthesizer';
import { voiceModerator } from './audio/voiceModerator';

import { Navbar } from './components/Navbar';
import { SetupView } from './components/SetupView';
import { RoleRevealView } from './components/RoleRevealView';
import { NightPhaseView } from './components/NightPhaseView';
import { DayPhaseView } from './components/DayPhaseView';
import { GameOverModal } from './components/GameOverModal';
import { SoundboardModal } from './components/SoundboardModal';
import { RoleGuideModal } from './components/RoleGuideModal';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { GameLogDrawer } from './components/GameLogDrawer';

export default function App() {
  // Game State
  const [phase, setPhase] = useState<GamePhase>('SETUP');
  const [round, setRound] = useState<number>(1);
  const [playerNames, setPlayerNames] = useState<string[]>(DEFAULT_PLAYER_NAMES);
  const [roleCounts, setRoleCounts] = useState<Record<string, number>>({
    werewolf: 2,
    seer: 1,
    doctor: 1,
    witch: 1,
    hunter: 1,
    villager: 2
  });

  const [players, setPlayers] = useState<Player[]>([]);
  const [nightVictimIds, setNightVictimIds] = useState<string[]>([]);
  const [mayorPlayerId, setMayorPlayerId] = useState<string | null>(null);

  const [gameStats, setGameStats] = useState<GameStats>({
    winner: null,
    winnerTitleTh: '',
    totalRounds: 0,
    aliveCount: 0,
    deadCount: 0
  });

  // Night Step State
  const [nightState, setNightState] = useState<NightState>({
    currentStepIndex: 0,
    steps: [],
    targetKillId: null,
    targetProtectId: null,
    targetBodyguardProtectId: null,
    lastBodyguardTargetId: null,
    targetPoisonId: null,
    targetSilenceId: null,
    targetSave: false,
    seerCheckTargetId: null,
    seerResultTeam: null,
    mediumCheckDeadPlayerId: null,
    mediumResultIsWolf: null,
    cupidLover1Id: null,
    cupidLover2Id: null,
    witchUsedHeal: false,
    witchUsedPoison: false
  });

  // Sound & Moderator Settings (Default: Studio Voiceover Pack)
  const [soundSettings, setSoundSettings] = useState<SoundSettings>({
    voiceEngine: 'voiceover',
    voiceRate: 1.0,
    voicePitch: 1.0,
    voiceVolume: 1.0,
    ambientVolume: 0.35,
    sfxVolume: 0.7,
    selectedVoiceURI: '',
    voiceGender: 'all',
    voiceProfileId: 'male_deep',
    autoSpeak: true,
    stepTimerSeconds: 15,
    discussionTimeSeconds: 180,
    defenseTimerSeconds: 45,
    enableMayor: true,
    nightStealthMode: false,
    revealRoleOnDeath: false,
    revealRoleToSeer: false
  });

  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speakingText, setSpeakingText] = useState<string>('');

  // Modals & Drawers
  const [isSoundboardOpen, setIsSoundboardOpen] = useState<boolean>(false);
  const [isRoleGuideOpen, setIsRoleGuideOpen] = useState<boolean>(false);
  const [isVoiceSettingsOpen, setIsVoiceSettingsOpen] = useState<boolean>(false);
  const [isLogDrawerOpen, setIsLogDrawerOpen] = useState<boolean>(false);
  const [gameLogs, setGameLogs] = useState<GameLogEntry[]>([]);

  // Subscribe to voice synthesis state
  useEffect(() => {
    const unsub = voiceModerator.subscribe((speaking, text) => {
      setIsSpeaking(speaking);
      setSpeakingText(text);
    });

    return () => unsub();
  }, []);

  // Auto-Save Active Session to LocalStorage
  useEffect(() => {
    if (phase !== 'SETUP' && players.length > 0) {
      saveActiveGameSession({
        phase,
        round,
        players,
        playerNames,
        roleCounts,
        nightState,
        nightVictimIds,
        gameStats,
        gameLogs,
        timelineEvents: [],
        mayorPlayerId
      });
    }
  }, [phase, round, players, nightState, nightVictimIds, gameLogs, mayorPlayerId]);

  const addLog = (message: string, type: GameLogEntry['type'] = 'info', currentPhaseName: string = phase) => {
    const newEntry: GameLogEntry = {
      id: `log-${Date.now()}-${Math.random()}`,
      round,
      phase: currentPhaseName,
      message,
      type,
      timestamp: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    };
    setGameLogs(prev => [newEntry, ...prev]);
  };

  // Resume Session Handler
  const handleResumeGame = (session: PersistedGameSession) => {
    setPhase(session.phase);
    setRound(session.round);
    setPlayers(session.players);
    setPlayerNames(session.playerNames);
    setRoleCounts(session.roleCounts);
    setNightState(session.nightState);
    setNightVictimIds(session.nightVictimIds);
    setGameStats(session.gameStats);
    setGameLogs(session.gameLogs);
    setMayorPlayerId(session.mayorPlayerId);
    wakeLockService.requestWakeLock();
    addLog(`กู้คืนเซสชันเกมรอบที่ ${session.round} สำเร็จ!`, 'info', session.phase);
  };

  // Start Game Handler
  const handleStartGame = (mode: 'reveal' | 'direct') => {
    const initialPlayers = assignRolesToPlayers(playerNames, roleCounts, AVATAR_COLORS);
    setPlayers(initialPlayers);
    setRound(1);
    setNightVictimIds([]);
    setMayorPlayerId(null);
    setGameLogs([]);

    // Request screen wake lock
    wakeLockService.requestWakeLock();

    addLog(`เริ่มเกมมนุษย์หมาป่ารอบใหม่! ผู้เล่นทั้งหมด ${initialPlayers.length} คน`, 'info', 'SETUP');

    if (mode === 'reveal') {
      setPhase('ROLE_REVEAL');
    } else {
      startNightPhase(1, initialPlayers);
    }
  };

  const startNightPhase = (nightRound: number, currentPlayers: Player[]) => {
    setRound(nightRound);
    setPhase('NIGHT_STEP');
    setNightState(prev => ({
      ...prev,
      currentStepIndex: 0,
      targetKillId: null,
      targetProtectId: null,
      targetBodyguardProtectId: null,
      targetPoisonId: null,
      targetSilenceId: null,
      targetSave: false,
      seerCheckTargetId: null,
      seerResultTeam: null,
      mediumCheckDeadPlayerId: null,
      mediumResultIsWolf: null
    }));

    addLog(`เข้าสู่ค่ำคืนที่ ${nightRound}`, 'action', 'NIGHT');
  };

  // Handle Night Completion (Resolving victims & cursed transformation)
  const handleCompleteNight = (finalNightState: NightState) => {
    const victims: string[] = [];
    let turnedCursedPlayerId: string | null = null;

    // 1. Werewolf kill check (if protected by doctor or bodyguard, or saved by witch)
    if (finalNightState.targetKillId) {
      const isProtected =
        finalNightState.targetProtectId === finalNightState.targetKillId ||
        finalNightState.targetBodyguardProtectId === finalNightState.targetKillId;
      const isSaved = finalNightState.targetSave;

      if (!isProtected && !isSaved) {
        const victimPlayer = players.find(p => p.id === finalNightState.targetKillId);
        // Check if victim is Cursed and hasn't turned yet
        if (victimPlayer && victimPlayer.roleId === 'cursed' && !victimPlayer.isCursedTurned) {
          turnedCursedPlayerId = victimPlayer.id;
        } else {
          victims.push(finalNightState.targetKillId);
        }
      }
    }

    // 2. Witch poison check
    if (finalNightState.targetPoisonId && !victims.includes(finalNightState.targetPoisonId)) {
      victims.push(finalNightState.targetPoisonId);
    }

    // Update permanent witch potion usage and bodyguard last target
    setNightState(prev => ({
      ...prev,
      lastBodyguardTargetId: finalNightState.targetBodyguardProtectId || null,
      witchUsedHeal: prev.witchUsedHeal || finalNightState.targetSave,
      witchUsedPoison: prev.witchUsedPoison || !!finalNightState.targetPoisonId
    }));

    // Update players' alive status & lover links & silenced state & cursed transformation
    const updatedPlayers = players.map(p => {
      let isLover = p.isLover;
      let loverWithId = p.loverWithId;
      const isSilenced = finalNightState.targetSilenceId === p.id;
      let isCursedTurned = p.isCursedTurned;

      if (turnedCursedPlayerId === p.id) {
        isCursedTurned = true;
      }

      // Update cupid lovers
      if (finalNightState.cupidLover1Id && finalNightState.cupidLover2Id) {
        if (p.id === finalNightState.cupidLover1Id) {
          isLover = true;
          loverWithId = finalNightState.cupidLover2Id;
        } else if (p.id === finalNightState.cupidLover2Id) {
          isLover = true;
          loverWithId = finalNightState.cupidLover1Id;
        }
      }

      if (victims.includes(p.id)) {
        return {
          ...p,
          isAlive: false,
          deathReason: 'NIGHT_KILL',
          deathRound: round,
          deathPhase: 'NIGHT' as const,
          isLover,
          loverWithId,
          isSilenced: false,
          isCursedTurned
        };
      }
      return { ...p, isLover, loverWithId, isSilenced, isCursedTurned };
    });

    // Check if lover of any victim should also die
    const loversToDie: string[] = [];
    victims.forEach(vId => {
      const victim = updatedPlayers.find(p => p.id === vId);
      if (victim?.isLover && victim.loverWithId) {
        const partner = updatedPlayers.find(p => p.id === victim.loverWithId);
        if (partner && partner.isAlive && !victims.includes(partner.id)) {
          loversToDie.push(partner.id);
        }
      }
    });

    const finalPlayersAfterLovers = updatedPlayers.map(p => {
      if (loversToDie.includes(p.id)) {
        return {
          ...p,
          isAlive: false,
          deathReason: 'LOVER_SUICIDE',
          deathRound: round,
          deathPhase: 'NIGHT' as const
        };
      }
      return p;
    });

    const allNightVictims = [...victims, ...loversToDie];
    setPlayers(finalPlayersAfterLovers);
    setNightVictimIds(allNightVictims);

    if (allNightVictims.length > 0) {
      allNightVictims.forEach(vId => {
        const v = finalPlayersAfterLovers.find(p => p.id === vId);
        addLog(`${v?.name} เสียชีวิตในค่ำคืนนี้ (${v?.deathReason === 'LOVER_SUICIDE' ? 'ตรอมใจตายตามคนรัก' : 'ถูกสังหาร'})`, 'death', 'DAWN');
      });
    } else {
      addLog('คืนนี้สงบสุข ไม่มีผู้ใดเสียชีวิต', 'info', 'DAWN');
    }

    if (turnedCursedPlayerId) {
      const cursedP = finalPlayersAfterLovers.find(p => p.id === turnedCursedPlayerId);
      addLog(`มนุษย์ต้องสาป (${cursedP?.name}) ถูกฝูงหมาป่ากัดในคืนนี้ และได้กลายร่างเป็นหมาป่าตัวใหม่!`, 'action', 'DAWN');
    }

    if (finalNightState.targetSilenceId) {
      const silenced = finalPlayersAfterLovers.find(p => p.id === finalNightState.targetSilenceId);
      if (silenced && silenced.isAlive) {
        addLog(`${silenced.name} ถูกผู้ร่ายมนตร์ใบ้สะกด ห้ามพูดคุยตลอดทั้งวันนี้`, 'action', 'DAWN');
      }
    }

    // Check Win Condition
    const winResult = checkWinCondition(finalPlayersAfterLovers, null, round);
    if (winResult.winner) {
      setGameStats(winResult);
      setPhase('GAME_OVER');
      addLog(`เกมจบลง! ${winResult.winnerTitleTh}`, 'victory', 'GAME_OVER');
      return;
    }

    // Transition to Day Phase
    setPhase('DAY_DAWN');
  };

  // Handle Day Execution
  const handleExecutePlayer = (playerId: string | null, reason: string) => {
    if (!playerId) {
      addLog('ชาวบ้านลงมติไม่ประหารชีวิตผู้ใดในวันนี้', 'vote', 'VOTING');
      return;
    }

    const executed = players.find(p => p.id === playerId);
    let loversToDie: string[] = [];

    if (executed?.isLover && executed.loverWithId) {
      const partner = players.find(p => p.id === executed.loverWithId);
      if (partner && partner.isAlive) {
        loversToDie.push(partner.id);
      }
    }

    const updatedPlayers = players.map(p => {
      if (p.id === playerId) {
        return {
          ...p,
          isAlive: false,
          deathReason: 'EXECUTED',
          deathRound: round,
          deathPhase: 'DAY' as const
        };
      }
      if (loversToDie.includes(p.id)) {
        return {
          ...p,
          isAlive: false,
          deathReason: 'LOVER_SUICIDE',
          deathRound: round,
          deathPhase: 'DAY' as const
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    addLog(`${executed?.name} ถูกชาวบ้านโหวตประหารชีวิต`, 'death', 'EXECUTION');
    if (loversToDie.length > 0) {
      const partner = updatedPlayers.find(p => loversToDie.includes(p.id));
      addLog(`${partner?.name} ตรอมใจตายตามคนรัก`, 'death', 'EXECUTION');
    }

    // Check if executed player is Fool
    const winResult = checkWinCondition(updatedPlayers, playerId, round);
    if (winResult.winner) {
      setGameStats(winResult);
      setPhase('GAME_OVER');
      addLog(`เกมจบลง! ${winResult.winnerTitleTh}`, 'victory', 'GAME_OVER');
    }
  };

  // Handle Hunter Shooting
  const handleHunterShoot = (targetPlayerId: string) => {
    const victim = players.find(p => p.id === targetPlayerId);
    let loversToDie: string[] = [];

    if (victim?.isLover && victim.loverWithId) {
      const partner = players.find(p => p.id === victim.loverWithId);
      if (partner && partner.isAlive && partner.id !== targetPlayerId) {
        loversToDie.push(partner.id);
      }
    }

    const updatedPlayers = players.map(p => {
      if (p.id === targetPlayerId) {
        return {
          ...p,
          isAlive: false,
          deathReason: 'HUNTER_SHOT',
          deathRound: round,
          deathPhase: 'DAY' as const
        };
      }
      if (loversToDie.includes(p.id)) {
        return {
          ...p,
          isAlive: false,
          deathReason: 'LOVER_SUICIDE',
          deathRound: round,
          deathPhase: 'DAY' as const
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    addLog(`นายพรานยิงสังหาร ${victim?.name} ก่อนสิ้นใจ!`, 'death', 'HUNTER');
    if (loversToDie.length > 0) {
      const partner = updatedPlayers.find(p => loversToDie.includes(p.id));
      addLog(`${partner?.name} ตรอมใจตายตามคนรัก`, 'death', 'HUNTER');
    }

    const winResult = checkWinCondition(updatedPlayers, null, round);
    if (winResult.winner) {
      setGameStats(winResult);
      setPhase('GAME_OVER');
      addLog(`เกมจบลง! ${winResult.winnerTitleTh}`, 'victory', 'GAME_OVER');
    }
  };

  // Proceed to Next Night
  const handleProceedToNextNight = () => {
    const winResult = checkWinCondition(players);
    if (winResult.winner) {
      setGameStats(winResult);
      setPhase('GAME_OVER');
      return;
    }
    startNightPhase(round + 1, players);
  };

  // Toggle Mute
  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      soundSynth.setVolumes(0, 0);
      voiceModerator.stop();
    } else {
      soundSynth.setVolumes(soundSettings.ambientVolume, soundSettings.sfxVolume);
    }
  };

  // Restart Handlers
  const handleRestartSamePlayers = () => {
    handleStartGame('reveal');
  };

  const handleNewGameSetup = () => {
    soundSynth.stopAmbient();
    voiceModerator.stop();
    clearActiveGameSession();
    setPhase('SETUP');
  };

  const activeNightSteps = getActiveNightSteps(players, round);

  return (
    <div className="min-h-screen bg-[#090a0f] text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white relative overflow-x-hidden">
      
      {/* Lightweight GPU-Accelerated Background (Zero blur lag on mobile) */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at 15% 15%, rgba(49, 46, 129, 0.18) 0%, transparent 40%),
            radial-gradient(circle at 85% 85%, rgba(88, 28, 135, 0.14) 0%, transparent 45%),
            radial-gradient(circle at 80% 20%, rgba(217, 119, 6, 0.07) 0%, transparent 35%),
            radial-gradient(circle at 20% 80%, rgba(190, 18, 60, 0.08) 0%, transparent 35%)
          `
        }}
      />

      {/* Top Navigation */}
      <Navbar
        phase={phase}
        round={round}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenVoiceSettings={() => setIsVoiceSettingsOpen(true)}
        onOpenSoundboard={() => setIsSoundboardOpen(true)}
        onOpenRoleGuide={() => setIsRoleGuideOpen(true)}
        onOpenLog={() => setIsLogDrawerOpen(true)}
        isSpeaking={isSpeaking}
        speakingText={speakingText}
        onResetGame={handleNewGameSetup}
      />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto p-4 md:p-6">
        {phase === 'SETUP' && (
          <SetupView
            playerNames={playerNames}
            onUpdatePlayerNames={setPlayerNames}
            roleCounts={roleCounts}
            onUpdateRoleCounts={setRoleCounts}
            onStartGame={handleStartGame}
            onResumeGame={handleResumeGame}
            onOpenRoleGuide={() => setIsRoleGuideOpen(true)}
            soundSettings={soundSettings}
            onUpdateSettings={(newSettings) => setSoundSettings(prev => ({ ...prev, ...newSettings }))}
            onOpenVoiceSettings={() => setIsVoiceSettingsOpen(true)}
          />
        )}

        {phase === 'ROLE_REVEAL' && (
          <RoleRevealView
            players={players}
            onFinishReveal={() => startNightPhase(1, players)}
          />
        )}

        {phase === 'NIGHT_STEP' && (
          <NightPhaseView
            round={round}
            players={players}
            activeStepRoleIds={activeNightSteps}
            settings={soundSettings}
            nightState={nightState}
            onUpdateNightState={setNightState}
            onCompleteNight={handleCompleteNight}
          />
        )}

        {(phase === 'DAY_DAWN' || phase === 'DAY_DISCUSSION' || phase === 'DAY_VOTING' || phase === 'DAY_EXECUTION') && (
          <DayPhaseView
            round={round}
            players={players}
            nightVictimIds={nightVictimIds}
            settings={soundSettings}
            mayorPlayerId={mayorPlayerId}
            onSetMayor={setMayorPlayerId}
            onExecutePlayer={handleExecutePlayer}
            onHunterShoot={handleHunterShoot}
            onProceedToNextNight={handleProceedToNextNight}
          />
        )}

        {phase === 'GAME_OVER' && (
          <GameOverModal
            stats={gameStats}
            players={players}
            logs={gameLogs}
            onRestartSamePlayers={handleRestartSamePlayers}
            onNewGameSetup={handleNewGameSetup}
          />
        )}
      </main>

      {/* Frosted Glass Footer */}
      <footer className="relative z-10 h-10 px-6 sm:px-8 flex items-center justify-between bg-black/40 backdrop-blur-md border-t border-white/5 text-[11px] text-slate-500">
        <div className="tracking-wider uppercase">Werewolf Thai Moderator • Frosted Glass Edition</div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <span>Thai Voice Active</span>
          </div>
          <div className="hidden sm:block text-slate-600">Auto-Save Active</div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <SoundboardModal
        isOpen={isSoundboardOpen}
        onClose={() => setIsSoundboardOpen(false)}
      />

      <RoleGuideModal
        isOpen={isRoleGuideOpen}
        onClose={() => setIsRoleGuideOpen(false)}
      />

      <VoiceSettingsModal
        isOpen={isVoiceSettingsOpen}
        onClose={() => setIsVoiceSettingsOpen(false)}
        settings={soundSettings}
        onUpdateSettings={(newVals) => setSoundSettings(prev => ({ ...prev, ...newVals }))}
      />

      <GameLogDrawer
        isOpen={isLogDrawerOpen}
        onClose={() => setIsLogDrawerOpen(false)}
        logs={gameLogs}
      />

    </div>
  );
}
