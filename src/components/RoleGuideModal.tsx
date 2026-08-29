import React, { useState } from 'react';
import { X, Search, Moon, Eye, ShieldPlus, Sparkles, Crosshair, Heart, Shield, Laugh, User, Volume2, VolumeX, Ghost, Flame } from 'lucide-react';
import { ALL_ROLES } from '../data/rolesData';
import { Role, Team } from '../types';
import { voiceModerator } from '../audio/voiceModerator';

interface RoleGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoleGuideModal: React.FC<RoleGuideModalProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<string>('ALL');
  const [selectedRole, setSelectedRole] = useState<Role>(ALL_ROLES[0]);

  if (!isOpen) return null;

  const getRoleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Moon': return <Moon className="w-5 h-5" />;
      case 'Eye': return <Eye className="w-5 h-5" />;
      case 'ShieldPlus': return <ShieldPlus className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5" />;
      case 'Crosshair': return <Crosshair className="w-5 h-5" />;
      case 'Heart': return <Heart className="w-5 h-5" />;
      case 'Shield': return <Shield className="w-5 h-5" />;
      case 'Laugh': return <Laugh className="w-5 h-5" />;
      case 'Ghost': return <Ghost className="w-5 h-5" />;
      case 'Flame': return <Flame className="w-5 h-5" />;
      case 'VolumeX': return <VolumeX className="w-5 h-5" />;
      default: return <User className="w-5 h-5" />;
    }
  };

  const filteredRoles = ALL_ROLES.filter(r => {
    const matchesSearch = r.nameTh.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          r.descriptionTh.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTeam = selectedTeam === 'ALL' || r.team === selectedTeam;
    return matchesSearch && matchesTeam;
  });

  const testRoleVoice = (role: Role) => {
    if (role.wakeScriptTh) {
      voiceModerator.speak(`${role.wakeScriptTh} ... ${role.sleepScriptTh}`);
    } else {
      voiceModerator.speak(`บทบาท ${role.nameTh}. ${role.descriptionTh}`);
    }
  };

  return (
    <div id="modal-role-guide" className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f111a] backdrop-blur-2xl border-t sm:border border-white/15 w-full max-w-4xl rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl text-slate-100 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2 tracking-tight">
              <span>📖</span> คู่มือบทบาท & กติกาเกมมนุษย์หมาป่า
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">คำอธิบายความสามารถ เงื่อนไขชัยชนะ และลำดับการตื่นในตอนกลางคืน</p>
          </div>
          <button
            id="btn-close-role-guide"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2 py-3 border-b border-white/10 flex-shrink-0">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อบทบาท หรือความสามารถ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500/60 backdrop-blur-md"
            />
          </div>
          <div className="flex gap-1.5">
            {[
              { id: 'ALL', label: 'ทั้งหมด' },
              { id: 'VILLAGE', label: 'ฝ่ายชาวบ้าน' },
              { id: 'WEREWOLF', label: 'ฝ่ายหมาป่า' },
              { id: 'SOLO', label: 'ฝ่ายอิสระ' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTeam(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all backdrop-blur-md ${
                  selectedTeam === t.id
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25 border border-rose-400/30'
                    : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content Split: List on Left, Detail on Right */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 pt-4 overflow-hidden min-h-0">
          {/* Left Column: Role List */}
          <div className="md:col-span-5 overflow-y-auto space-y-2 pr-1">
            {filteredRoles.map(role => {
              const isSelected = selectedRole.id === role.id;
              return (
                <div
                  key={role.id}
                  id={`role-item-${role.id}`}
                  onClick={() => setSelectedRole(role)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 backdrop-blur-md ${
                    isSelected
                      ? 'bg-white/15 border-rose-500/80 shadow-lg ring-1 ring-rose-500/50'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${role.badgeColor} text-white shadow-md`}>
                      {getRoleIcon(role.iconName)}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-100">{role.nameTh}</div>
                      <div className="text-xs text-slate-400">{role.nameEn} • {role.teamNameTh}</div>
                    </div>
                  </div>
                  {role.hasNightAction && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 font-medium">
                      ตื่นคืน {role.nightOrder}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Column: Selected Role Detail */}
          <div className="md:col-span-7 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 overflow-y-auto">
            {selectedRole && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${selectedRole.badgeColor} text-white shadow-xl`}>
                      {getRoleIcon(selectedRole.iconName)}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">{selectedRole.nameTh}</h3>
                      <p className="text-xs text-slate-400">{selectedRole.nameEn} • <span className="text-rose-400 font-semibold">{selectedRole.teamNameTh}</span></p>
                    </div>
                  </div>

                  <button
                    onClick={() => testRoleVoice(selectedRole)}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-rose-300 border border-white/10 flex items-center gap-1.5 text-xs transition-all backdrop-blur-md active:scale-95"
                    title="ทดสอบฟังเสียงพากย์ของบทบาทนี้"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>ฟังเสียงพากย์</span>
                  </button>
                </div>

                <div className="p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-md">
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">ความสามารถ & รายละเอียดบทบาท</h4>
                  <p className="text-sm text-slate-200 leading-relaxed">{selectedRole.descriptionTh}</p>
                </div>

                {selectedRole.hasNightAction ? (
                  <div className="p-4 bg-indigo-950/40 rounded-xl border border-indigo-500/30 space-y-2 backdrop-blur-md">
                    <h4 className="text-xs font-semibold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Moon className="w-3.5 h-3.5" />
                      คำสั่งเสียงผู้ดำเนินเกมในตอนกลางคืน (Night Narration)
                    </h4>
                    <div className="text-xs text-slate-300 space-y-1.5 bg-black/40 p-3 rounded-lg border border-white/5">
                      <p><strong className="text-indigo-400">เมื่อตื่น:</strong> "{selectedRole.wakeScriptTh}"</p>
                      <p><strong className="text-indigo-400">ระหว่างทำหน้าที่:</strong> "{selectedRole.actionScriptTh}"</p>
                      <p><strong className="text-indigo-400">เมื่อหลับตา:</strong> "{selectedRole.sleepScriptTh}"</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3.5 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-400">
                    บทบาทนี้ไม่มีแอ็กชันให้ตื่นในตอนกลางคืน ดำเนินการโหวตและจับพิรุธในตอนกลางวัน
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-slate-400">ลำดับการตื่น</div>
                    <div className="font-bold text-slate-200 mt-0.5">{selectedRole.nightOrder > 0 ? `ลำดับที่ ${selectedRole.nightOrder}` : 'ไม่ต้องตื่น'}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="text-slate-400">จำนวนที่แนะนำ</div>
                    <div className="font-bold text-slate-200 mt-0.5">{selectedRole.isUnique ? '1 คน (ไม่ซ้ำ)' : 'ตามจำนวนผู้เล่น'}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-rose-600/25 border border-rose-400/30 transition-all active:scale-95"
          >
            เข้าใจแล้ว
          </button>
        </div>
      </div>
    </div>
  );
};
