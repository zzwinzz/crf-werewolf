export type Team = 'VILLAGE' | 'WEREWOLF' | 'SOLO';

export interface Role {
  id: string;
  nameTh: string;
  nameEn: string;
  team: Team;
  teamNameTh: string;
  badgeColor: string;
  iconName: string;
  descriptionTh: string;
  nightOrder: number; // 0 means no night action
  hasNightAction: boolean;
  isUnique: boolean; // Only 1 can exist in a game
  defaultCount: number;
  wakeScriptTh: string;
  actionScriptTh: string;
  sleepScriptTh: string;
}

export interface Player {
  id: string;
  name: string;
  avatarColor: string;
  roleId: string;
  isAlive: boolean;
  isProtected: boolean;
  isPoisoned: boolean;
  isSaved: boolean;
  isLover: boolean;
  isMayor?: boolean;
  isCursedTurned?: boolean;
  isSilenced?: boolean;
  loverWithId?: string;
  investigatedRole?: string;
  deathReason?: string;
  deathRound?: number;
  deathPhase?: 'NIGHT' | 'DAY';
}

export type GamePhase =
  | 'SETUP'
  | 'ROLE_REVEAL'
  | 'NIGHT_START'
  | 'NIGHT_STEP'
  | 'NIGHT_END'
  | 'DAY_DAWN'
  | 'DAY_DISCUSSION'
  | 'DAY_VOTING'
  | 'DAY_EXECUTION'
  | 'GAME_OVER';

export interface NightState {
  currentStepIndex: number;
  steps: string[]; // Role IDs active this night in order
  targetKillId: string | null;
  targetProtectId: string | null;
  targetBodyguardProtectId: string | null;
  lastBodyguardTargetId?: string | null;
  targetPoisonId: string | null;
  targetSilenceId: string | null;
  targetSave: boolean;
  seerCheckTargetId: string | null;
  seerResultTeam: Team | null;
  mediumCheckDeadPlayerId?: string | null;
  mediumResultIsWolf?: boolean | null;
  cupidLover1Id: string | null;
  cupidLover2Id: string | null;
  witchUsedHeal: boolean;
  witchUsedPoison: boolean;
}

export interface GameLogEntry {
  id: string;
  round: number;
  phase: string;
  message: string;
  type: 'info' | 'death' | 'action' | 'vote' | 'victory';
  timestamp: string;
}

export interface TimelineEvent {
  id: string;
  round: number;
  phase: 'NIGHT' | 'DAY';
  actionType: 'KILL' | 'EXECUTE' | 'SAVE' | 'POISON' | 'HUNTER' | 'CURSED_TURN' | 'MAYOR_ELECT' | 'MAYOR_TRANSFER' | 'SUICIDE';
  targetPlayerName: string;
  description: string;
  timestamp: string;
}

export interface SavedSquad {
  id: string;
  name: string;
  playerNames: string[];
  createdAt: number;
}

export interface SoundSettings {
  voiceEngine: 'voiceover' | 'browser'; // 'voiceover' (Default Pre-recorded Studio AI Voiceover) or 'browser' (Browser Web Speech API)
  aiVoicePersona?: string;
  voiceRate: number;
  voicePitch: number;
  voiceVolume: number;
  ambientVolume: number;
  sfxVolume: number;
  selectedVoiceURI: string;
  voiceGender: 'all' | 'male' | 'female';
  voiceProfileId: string;
  autoSpeak: boolean;
  stepTimerSeconds: number;
  discussionTimeSeconds: number;
  defenseTimerSeconds: number;
  enableMayor: boolean;
  nightStealthMode: boolean; // Dims screen during night
  revealRoleOnDeath: boolean; // false = บอกแค่ฝ่าย (Team Only), true = แสดงบทบาทเต็ม (Exact Role)
  revealRoleToSeer: boolean; // false = หมอดูรู้แค่ฝ่าย (Team Only), true = หมอดูรู้บทบาทเต็ม
  isAudioPackDownloaded?: boolean;
  cachedAudioCount?: number;
}

export interface GameStats {
  winner: Team | null;
  winnerTitleTh: string;
  totalRounds: number;
  aliveCount: number;
  deadCount: number;
}
