import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Sparkles, Moon, Eye, ShieldPlus, Crosshair, Heart, Shield, Laugh, User, Play, RefreshCw, Volume2, Wand2, Sliders, Mic, ShieldAlert, VolumeX, Ghost, Flame, Bookmark, BookmarkPlus, Crown, RotateCcw, Check, X } from 'lucide-react';
import { ALL_ROLES, PRESET_CONFIGS, DEFAULT_PLAYER_NAMES } from '../data/rolesData';
import { Role, SoundSettings, SavedSquad } from '../types';
import { voiceModerator } from '../audio/voiceModerator';
import { getSavedSquads, saveSquad, deleteSquad, loadActiveGameSession, PersistedGameSession } from '../utils/gameHelpers';

interface SetupViewProps {
  playerNames: string[];
  onUpdatePlayerNames: (names: string[]) => void;
  roleCounts: Record<string, number>;
  onUpdateRoleCounts: (counts: Record<string, number>) => void;
  onStartGame: (mode: 'reveal' | 'direct') => void;
  onResumeGame?: (session: PersistedGameSession) => void;
  onOpenRoleGuide: () => void;
  soundSettings?: SoundSettings;
  onUpdateSettings?: (newSettings: Partial<SoundSettings>) => void;
  onOpenVoiceSettings?: () => void;
}

export const SetupView: React.FC<SetupViewProps> = ({
  playerNames,
  onUpdatePlayerNames,
  roleCounts,
  onUpdateRoleCounts,
  onStartGame,
  onResumeGame,
  onOpenRoleGuide,
  soundSettings,
  onUpdateSettings,
  onOpenVoiceSettings
}) => {
  const [newPlayerName, setNewPlayerName] = useState('');
  const [savedSession, setSavedSession] = useState<PersistedGameSession | null>(null);

  // Saved Squads state
  const [isSquadModalOpen, setIsSquadModalOpen] = useState(false);
  const [squads, setSquads] = useState<SavedSquad[]>([]);
  const [newSquadName, setNewSquadName] = useState('');
  const [squadSaveSuccess, setSquadSaveSuccess] = useState(false);

  useEffect(() => {
    // Check if there is an active saved session
    const existing = loadActiveGameSession();
    if (existing && existing.players && existing.players.length > 0 && existing.phase !== 'SETUP') {
      setSavedSession(existing);
    }
    setSquads(getSavedSquads());
  }, []);

  const totalRoles = Object.values(roleCounts).reduce((acc: number, val: number) => acc + val, 0);
  const totalPlayers = playerNames.length;
  const isCountMatched = totalRoles === totalPlayers;

  const handleAddPlayer = () => {
    if (newPlayerName.trim()) {
      onUpdatePlayerNames([...playerNames, newPlayerName.trim()]);
      setNewPlayerName('');
    }
  };

  const handleRemovePlayer = (index: number) => {
    const updated = playerNames.filter((_, idx) => idx !== index);
    onUpdatePlayerNames(updated);
  };

  const handleNameChange = (index: number, val: string) => {
    const updated = [...playerNames];
    updated[index] = val;
    onUpdatePlayerNames(updated);
  };

  const handleSaveCurrentSquad = () => {
    if (!newSquadName.trim() || playerNames.length === 0) return;
    const updated = saveSquad(newSquadName.trim(), playerNames);
    setSquads(updated);
    setNewSquadName('');
    setSquadSaveSuccess(true);
    setTimeout(() => setSquadSaveSuccess(false), 2000);
  };

  const handleLoadSquad = (squad: SavedSquad) => {
    onUpdatePlayerNames(squad.playerNames);
    setIsSquadModalOpen(false);
  };

  const handleDeleteSquad = (squadId: string) => {
    const updated = deleteSquad(squadId);
    setSquads(updated);
  };

  const applyPreset = (preset: typeof PRESET_CONFIGS[0]) => {
    // Resize player names if needed
    let names = [...playerNames];
    if (names.length < preset.playerCount) {
      while (names.length < preset.playerCount) {
        names.push(`ผู้เล่น ${names.length + 1}`);
      }
    } else if (names.length > preset.playerCount) {
      names = names.slice(0, preset.playerCount);
    }
    onUpdatePlayerNames(names);

    const counts: Record<string, number> = {};
    ALL_ROLES.forEach(r => { counts[r.id] = 0; });
    Object.entries(preset.roles).forEach(([rId, count]) => {
      counts[rId] = count;
    });
    onUpdateRoleCounts(counts);
  };

  const autoBalanceRoles = () => {
    const counts: Record<string, number> = {};
    ALL_ROLES.forEach(r => { counts[r.id] = 0; });
    const count = playerNames.length;

    // Recommended ratios
    let wolves = Math.max(1, Math.floor(count / 4));
    counts['werewolf'] = wolves;
    counts['seer'] = 1;
    counts['doctor'] = 1;

    let remaining = count - (wolves + 2);

    if (count >= 8 && remaining > 0) {
      counts['witch'] = 1;
      remaining--;
    }
    if (count >= 8 && remaining > 0) {
      counts['hunter'] = 1;
      remaining--;
    }
    if (count >= 10 && remaining > 0) {
      counts['cupid'] = 1;
      remaining--;
    }
    if (count >= 10 && remaining > 0) {
      counts['fool'] = 1;
      remaining--;
    }
    if (count >= 11 && remaining > 0) {
      counts['spellcaster'] = 1;
      remaining--;
    }
    if (count >= 12 && remaining > 0) {
      counts['medium'] = 1;
      remaining--;
    }
    if (count >= 12 && remaining > 0) {
      counts['cursed'] = 1;
      remaining--;
    }
    if (count >= 13 && remaining > 0) {
      counts['bodyguard'] = 1;
      remaining--;
    }

    counts['villager'] = Math.max(0, remaining);
    onUpdateRoleCounts(counts);
  };

  const incrementRole = (roleId: string, isUnique: boolean) => {
    const current = roleCounts[roleId] || 0;
    if (isUnique && current >= 1) return;
    onUpdateRoleCounts({ ...roleCounts, [roleId]: current + 1 });
  };

  const decrementRole = (roleId: string) => {
    const current = roleCounts[roleId] || 0;
    if (current <= 0) return;
    onUpdateRoleCounts({ ...roleCounts, [roleId]: current - 1 });
  };

  const getRoleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon': return <Moon className="w-4 h-4" />;
      case 'Eye': return <Eye className="w-4 h-4" />;
      case 'ShieldPlus': return <ShieldPlus className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'Crosshair': return <Crosshair className="w-4 h-4" />;
      case 'Heart': return <Heart className="w-4 h-4" />;
      case 'Shield': return <Shield className="w-4 h-4" />;
      case 'Laugh': return <Laugh className="w-4 h-4" />;
      case 'Ghost': return <Ghost className="w-4 h-4" />;
      case 'Flame': return <Flame className="w-4 h-4" />;
      case 'VolumeX': return <VolumeX className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  return (
    <div id="view-setup" className="max-w-5xl mx-auto space-y-6 pb-12 animate-fade-in">
      
      {/* Resume Active Session Banner if exists */}
      {savedSession && (
        <div className="p-4 sm:p-5 bg-gradient-to-r from-indigo-950/80 to-purple-950/80 backdrop-blur-xl border-2 border-indigo-500/60 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xl animate-fade-in">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/40">
              <RotateCcw className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                พบเซสชันเกมที่เล่นค้างอยู่!
              </div>
              <div className="text-sm font-black text-white mt-0.5">
                รอบที่ {savedSession.round} (ผู้เล่น {savedSession.players.length} คน) • บันทึกล่าสุด {new Date(savedSession.savedAt).toLocaleTimeString('th-TH')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onResumeGame && onResumeGame(savedSession)}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>เล่นต่อจากจุดเดิม</span>
            </button>
            <button
              onClick={() => setSavedSession(null)}
              className="p-2.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl text-xs transition-all"
              title="ปิดการแจ้งเตือน"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-slate-950/80 border border-white/10 p-6 md:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Werewolf Thai Moderator 2.0</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              ตั้งค่าห้อง & จัดการบทบาท
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              ใส่ชื่อเพื่อน ปรับสัดส่วนการ์ดบทบาท หรือเลือกพรีเซ็ตยอดนิยมเพื่อเริ่มเกมทันที
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsSquadModalOpen(true)}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl text-xs font-semibold border border-white/10 backdrop-blur-md flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Bookmark className="w-4 h-4 text-amber-400" />
              <span>แก๊งเพื่อน ({squads.length})</span>
            </button>

            <button
              onClick={onOpenRoleGuide}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl text-xs font-semibold border border-white/10 backdrop-blur-md flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>คู่มือบทบาท</span>
            </button>

            {onOpenVoiceSettings && (
              <button
                onClick={onOpenVoiceSettings}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl text-xs font-semibold border border-white/10 backdrop-blur-md flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
              >
                <Sliders className="w-4 h-4 text-purple-400" />
                <span>ตั้งค่าเสียงพากย์</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Preset Fast Selection & Mayor Toggle */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            พรีเซ็ตจัดบทบาทสำเร็จรูป (Recommended Presets):
          </span>

          {/* Mayor Mode Touch Toggle Switch */}
          {soundSettings && onUpdateSettings && (
            <button
              type="button"
              onClick={() => onUpdateSettings({ enableMayor: !soundSettings.enableMayor })}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border transition-all active:scale-95 ${
                soundSettings.enableMayor
                  ? 'bg-amber-950/60 border-amber-500/50 text-amber-200 shadow-md shadow-amber-950/40'
                  : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
              }`}
            >
              <Crown className={`w-4 h-4 ${soundSettings.enableMayor ? 'text-amber-400' : 'text-slate-500'}`} />
              <span className="text-xs font-bold">ระบบผู้ใหญ่บ้าน (Mayor)</span>
              <div className={`w-9 h-5 rounded-full transition-colors relative p-0.5 ml-1 flex-shrink-0 ${soundSettings.enableMayor ? 'bg-amber-500' : 'bg-slate-700'}`}>
                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${soundSettings.enableMayor ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {PRESET_CONFIGS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => applyPreset(preset)}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-indigo-500/50 text-left transition-all group backdrop-blur-md shadow-sm active:scale-95"
            >
              <div className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 truncate">
                {preset.name}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {preset.playerCount} คน
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Left = Players, Right = Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Player Names Input */}
        <div className="lg:col-span-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              <h3 className="font-bold text-sm text-slate-100">
                รายชื่อผู้เล่น ({playerNames.length} คน)
              </h3>
            </div>
            <button
              onClick={() => onUpdatePlayerNames(DEFAULT_PLAYER_NAMES)}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              รีเซ็ตชื่อ
            </button>
          </div>

          {/* Add New Player Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddPlayer()}
              placeholder="พิมพ์ชื่อผู้เล่นใหม่..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            >
            </input>
            <button
              onClick={handleAddPlayer}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่ม</span>
            </button>
          </div>

          {/* Player Names List */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {playerNames.map((name, index) => (
              <div
                key={index}
                className="flex items-center gap-2 p-2 bg-white/5 border border-white/5 rounded-xl hover:border-white/10 transition-colors"
              >
                <span className="w-5 text-center text-xs font-bold text-slate-500">
                  {index + 1}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  className="flex-1 bg-transparent border-none text-xs text-slate-200 focus:outline-none font-medium"
                />
                <button
                  onClick={() => handleRemovePlayer(index)}
                  className="p-1 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                  title="ลบผู้เล่น"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Role Customization & Balancing */}
        <div className="lg:col-span-7 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-5 space-y-4 shadow-xl">
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-100">เลือกจำนวนบทบาทในเกม</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                รวมบทบาท: <span className={isCountMatched ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>{totalRoles}</span> / ผู้เล่น {totalPlayers} คน
              </p>
            </div>

            <button
              onClick={autoBalanceRoles}
              className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-amber-950/50 transition-all active:scale-95"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>เกลี่ยบทบาทสมดุล</span>
            </button>
          </div>

          {/* Role Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            {ALL_ROLES.map((role) => {
              const count = roleCounts[role.id] || 0;
              return (
                <div
                  key={role.id}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                    count > 0
                      ? 'bg-white/10 border-indigo-500/40 ring-1 ring-indigo-500/20'
                      : 'bg-white/5 border-white/10 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`p-2 rounded-xl bg-gradient-to-br ${role.badgeColor} text-white shadow-sm flex-shrink-0`}>
                      {getRoleIcon(role.iconName)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-xs text-slate-100 truncate">{role.nameTh}</div>
                      <div className="text-[10px] text-slate-400 truncate">{role.teamNameTh}</div>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-xl p-1 flex-shrink-0">
                    <button
                      onClick={() => decrementRole(role.id)}
                      disabled={count === 0}
                      className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-25 text-slate-200 text-xs font-bold flex items-center justify-center transition-colors"
                    >
                      -
                    </button>
                    <span className="w-5 text-center text-xs font-bold text-slate-100">
                      {count}
                    </span>
                    <button
                      onClick={() => incrementRole(role.id, role.isUnique)}
                      disabled={role.isUnique && count >= 1}
                      className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-25 text-slate-200 text-xs font-bold flex items-center justify-center transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Validation Notice if role count mismatch */}
          {!isCountMatched && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-between text-xs text-amber-200 backdrop-blur-md">
              <span>
                ⚠️ จำนวนการ์ดบทบาท ({totalRoles}) ไม่ตรงกับจำนวนผู้เล่น ({totalPlayers})
              </span>
              <button
                onClick={autoBalanceRoles}
                className="underline font-bold text-amber-300 ml-2 hover:text-white"
              >
                แก้ไขให้อัตโนมัติ
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Start Game Action Bar */}
      <div className="sticky bottom-0 sm:static -mx-4 sm:mx-0 p-4 sm:p-6 bg-[#0c0e17]/95 sm:bg-white/5 backdrop-blur-2xl border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 shadow-2xl z-30">
        <div className="text-center sm:text-left hidden sm:block">
          <div className="text-sm font-bold text-slate-100">พร้อมเริ่มสงครามหมู่บ้านแล้วหรือยัง?</div>
          <div className="text-xs text-slate-400 mt-0.5">
            เลือกแจกการ์ดผ่านมือถือ หรือเริ่มดำเนินเกมทันทีหากมีไพ่จริง
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
          <button
            id="btn-start-reveal-mode"
            onClick={() => onStartGame('reveal')}
            className="w-full sm:w-auto px-6 py-4 sm:py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold text-sm sm:text-xs flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 border border-indigo-400/30 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>แจกการ์ดลับในมือถือ (Pass & Play)</span>
          </button>

          <button
            id="btn-start-direct-mode"
            onClick={() => onStartGame('direct')}
            className="w-full sm:w-auto px-5 py-3.5 bg-white/10 hover:bg-white/15 border border-white/10 text-slate-200 rounded-2xl font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
            title="ข้ามการแจกการ์ดและเริ่มคืนที่ 1 ทันที"
          >
            <Play className="w-4 h-4 text-emerald-400" />
            <span>เริ่มเกมเลย (ใช้การ์ดจริง)</span>
          </button>
        </div>
      </div>

      {/* Saved Squads Modal */}
      {isSquadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0f111a] border-t sm:border border-white/15 rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <Bookmark className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black text-white">จัดการแก๊งเพื่อน (Saved Squads)</h3>
              </div>
              <button
                onClick={() => setIsSquadModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Save Current Squad Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300">
                บันทึกรายชื่อผู้เล่นชุดปัจจุบัน ({playerNames.length} คน):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSquadName}
                  onChange={(e) => setNewSquadName(e.target.value)}
                  placeholder="เช่น แก๊งวันศุกร์, เพื่อนที่ทำงาน..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
                <button
                  onClick={handleSaveCurrentSquad}
                  disabled={!newSquadName.trim()}
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all"
                >
                  {squadSaveSuccess ? <Check className="w-4 h-4 text-black" /> : <BookmarkPlus className="w-4 h-4" />}
                  <span>{squadSaveSuccess ? 'บันทึกแล้ว!' : 'บันทึก'}</span>
                </button>
              </div>
            </div>

            {/* Saved Squads List */}
            <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                กลุ่มที่บันทึกไว้ ({squads.length}):
              </div>

              {squads.length === 0 ? (
                <div className="text-xs text-slate-500 italic p-4 text-center bg-white/5 rounded-2xl border border-white/5">
                  ยังไม่มีกลุ่มที่บันทึกไว้ พิมพ์ชื่อกลุ่มด้านบนเพื่อบันทึกรายชื่อปัจจุบัน
                </div>
              ) : (
                squads.map(squad => (
                  <div
                    key={squad.id}
                    className="p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-3 hover:border-white/20 transition-all"
                  >
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate">{squad.name}</h4>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {squad.playerNames.join(', ')} ({squad.playerNames.length} คน)
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => handleLoadSquad(squad)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                      >
                        โหลดใช้
                      </button>
                      <button
                        onClick={() => handleDeleteSquad(squad.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-all"
                        title="ลบกลุ่ม"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
