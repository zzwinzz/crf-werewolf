import { Player, Role, Team, GameStats, SavedSquad, GamePhase, NightState, GameLogEntry, TimelineEvent } from '../types';
import { ALL_ROLES } from '../data/rolesData';

const GAME_SESSION_KEY = 'crf_werewolf_game_session_v1';
const SQUADS_STORAGE_KEY = 'crf_werewolf_squads_v1';

export interface PersistedGameSession {
  phase: GamePhase;
  round: number;
  players: Player[];
  playerNames: string[];
  roleCounts: Record<string, number>;
  nightState: NightState;
  nightVictimIds: string[];
  gameStats: GameStats;
  gameLogs: GameLogEntry[];
  timelineEvents: TimelineEvent[];
  mayorPlayerId: string | null;
  savedAt: number;
}

/**
 * Saves current active game state to LocalStorage
 */
export function saveActiveGameSession(sessionData: Omit<PersistedGameSession, 'savedAt'>): void {
  try {
    const payload: PersistedGameSession = {
      ...sessionData,
      savedAt: Date.now()
    };
    localStorage.setItem(GAME_SESSION_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to save game session to localStorage', err);
  }
}

/**
 * Loads persisted game session from LocalStorage
 */
export function loadActiveGameSession(): PersistedGameSession | null {
  try {
    const data = localStorage.getItem(GAME_SESSION_KEY);
    if (!data) return null;
    const parsed = JSON.parse(data) as PersistedGameSession;
    if (!parsed || !parsed.players || parsed.players.length === 0) return null;
    return parsed;
  } catch (err) {
    console.warn('Failed to load game session from localStorage', err);
    return null;
  }
}

/**
 * Clears saved game session
 */
export function clearActiveGameSession(): void {
  try {
    localStorage.removeItem(GAME_SESSION_KEY);
  } catch (err) {
    console.warn('Failed to clear game session', err);
  }
}

/**
 * Retrieves saved squads from LocalStorage
 */
export function getSavedSquads(): SavedSquad[] {
  try {
    const data = localStorage.getItem(SQUADS_STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data) as SavedSquad[];
  } catch {
    return [];
  }
}

/**
 * Saves a new squad or updates existing
 */
export function saveSquad(name: string, playerNames: string[]): SavedSquad[] {
  try {
    const current = getSavedSquads();
    const cleanNames = playerNames.map(n => n.trim()).filter(Boolean);
    if (cleanNames.length === 0) return current;

    const existingIndex = current.findIndex(s => s.name.toLowerCase() === name.trim().toLowerCase());
    const newSquad: SavedSquad = {
      id: `squad-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: name.trim(),
      playerNames: cleanNames,
      createdAt: Date.now()
    };

    let updated: SavedSquad[];
    if (existingIndex >= 0) {
      updated = [...current];
      updated[existingIndex] = newSquad;
    } else {
      updated = [newSquad, ...current];
    }

    localStorage.setItem(SQUADS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return getSavedSquads();
  }
}

/**
 * Deletes a squad
 */
export function deleteSquad(squadId: string): SavedSquad[] {
  try {
    const current = getSavedSquads();
    const updated = current.filter(s => s.id !== squadId);
    localStorage.setItem(SQUADS_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return getSavedSquads();
  }
}

/**
 * Shuffles an array in-place (Fisher-Yates)
 */
export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Assigns selected roles randomly to players
 */
export function assignRolesToPlayers(
  playerNames: string[],
  selectedRoleCounts: Record<string, number>,
  avatarColors: string[]
): Player[] {
  const rolePool: string[] = [];
  Object.entries(selectedRoleCounts).forEach(([roleId, count]) => {
    for (let i = 0; i < count; i++) {
      rolePool.push(roleId);
    }
  });

  // If role count < player count, fill with villager
  while (rolePool.length < playerNames.length) {
    rolePool.push('villager');
  }

  const shuffledRoles = shuffleArray(rolePool);

  return playerNames.map((name, idx) => ({
    id: `p-${idx + 1}-${Date.now()}`,
    name: name.trim() || `ผู้เล่น ${idx + 1}`,
    avatarColor: avatarColors[idx % avatarColors.length],
    roleId: shuffledRoles[idx],
    isAlive: true,
    isProtected: false,
    isPoisoned: false,
    isSaved: false,
    isLover: false,
    isMayor: false,
    isCursedTurned: false
  }));
}

/**
 * Checks win conditions:
 * 1. Fool executed: Fool wins (SOLO)
 * 2. Lovers: if only 2 lovers alive and from different teams, Lovers win
 * 3. All werewolves dead: Villagers win
 * 4. Werewolves >= alive non-werewolves: Werewolves win
 */
export function checkWinCondition(
  players: Player[],
  foolExecutedPlayerId?: string | null,
  currentRound: number = 1
): GameStats {
  const alivePlayers = players.filter(p => p.isAlive);
  const deadPlayers = players.filter(p => !p.isAlive);

  // 1. Check if fool was executed
  if (foolExecutedPlayerId) {
    const foolPlayer = players.find(p => p.id === foolExecutedPlayerId && p.roleId === 'fool');
    if (foolPlayer) {
      return {
        winner: 'SOLO',
        winnerTitleTh: `คนบ้า (${foolPlayer.name}) ชนะเกมคนเดียว! เพราะถูกโหวตประหารตามเป้าหมาย`,
        totalRounds: currentRound,
        aliveCount: alivePlayers.length,
        deadCount: deadPlayers.length
      };
    }
  }

  // 2. Check Lovers win (if only 2 lovers alive and all others dead)
  const aliveLovers = alivePlayers.filter(p => p.isLover);
  if (alivePlayers.length === 2 && aliveLovers.length === 2) {
    return {
      winner: 'SOLO',
      winnerTitleTh: `คู่รักผูกวิญญาณ (${aliveLovers.map(l => l.name).join(' & ')}) ชนะเกมด้วยพลังแห่งรัก!`,
      totalRounds: currentRound,
      aliveCount: alivePlayers.length,
      deadCount: deadPlayers.length
    };
  }

  const aliveWerewolves = alivePlayers.filter(p => {
    if (p.isCursedTurned) return true;
    const role = ALL_ROLES.find(r => r.id === p.roleId);
    return role?.team === 'WEREWOLF';
  });

  const aliveVillagers = alivePlayers.filter(p => {
    if (p.isCursedTurned) return false;
    const role = ALL_ROLES.find(r => r.id === p.roleId);
    return role?.team === 'VILLAGE' || role?.team === 'SOLO';
  });

  if (aliveWerewolves.length === 0) {
    return {
      winner: 'VILLAGE',
      winnerTitleTh: 'ฝ่ายชาวบ้านและผู้พิทักษ์ เป็นฝ่ายชนะ! กวาดล้างหมาป่าได้สำเร็จ',
      totalRounds: currentRound,
      aliveCount: alivePlayers.length,
      deadCount: deadPlayers.length
    };
  }

  if (aliveWerewolves.length >= aliveVillagers.length) {
    return {
      winner: 'WEREWOLF',
      winnerTitleTh: 'ฝ่ายมนุษย์หมาป่า เป็นฝ่ายชนะ! ฝูงหมาป่ายึดครองหมู่บ้านได้แล้ว',
      totalRounds: currentRound,
      aliveCount: alivePlayers.length,
      deadCount: deadPlayers.length
    };
  }

  return {
    winner: null,
    winnerTitleTh: '',
    totalRounds: currentRound,
    aliveCount: alivePlayers.length,
    deadCount: deadPlayers.length
  };
}

/**
 * Get active night action role IDs for current game in correct night sequence
 */
export function getActiveNightSteps(players: Player[], currentRound: number): string[] {
  const presentRoleIds = new Set<string>();
  const deadPlayersCount = players.filter(p => !p.isAlive).length;
  
  players.forEach(p => {
    // Cupid ONLY acts in Night 1 (strictly currentRound === 1)
    if (p.roleId === 'cupid') {
      if (currentRound === 1 && p.isAlive) {
        presentRoleIds.add('cupid');
      }
    } else if (p.roleId === 'medium') {
      // Medium only acts if alive AND there is at least one dead player to investigate
      if (p.isAlive && deadPlayersCount > 0) {
        presentRoleIds.add('medium');
      }
    } else if (p.roleId === 'cursed') {
      // Cursed has no night wake action
    } else if (p.isAlive) {
      const role = ALL_ROLES.find(r => r.id === p.roleId);
      if (role && role.hasNightAction) {
        presentRoleIds.add(role.id);
      }
    }
  });

  // Sort roles by nightOrder and ensure Cupid is never present after round 1
  return Array.from(presentRoleIds)
    .filter(rId => !(rId === 'cupid' && currentRound > 1))
    .sort((a, b) => {
      const roleA = ALL_ROLES.find(r => r.id === a);
      const roleB = ALL_ROLES.find(r => r.id === b);
      return (roleA?.nightOrder || 0) - (roleB?.nightOrder || 0);
    });
}
