import React from 'react';
import { X, ScrollText, Skull, CheckCircle2, AlertCircle, Sparkles, Moon, Sun } from 'lucide-react';
import { GameLogEntry } from '../types';

interface GameLogDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  logs: GameLogEntry[];
}

export const GameLogDrawer: React.FC<GameLogDrawerProps> = ({ isOpen, onClose, logs }) => {
  if (!isOpen) return null;

  const getLogIcon = (type: GameLogEntry['type']) => {
    switch (type) {
      case 'death':
        return <Skull className="w-4 h-4 text-rose-400" />;
      case 'action':
        return <Moon className="w-4 h-4 text-indigo-400" />;
      case 'vote':
        return <AlertCircle className="w-4 h-4 text-amber-400" />;
      case 'victory':
        return <Sparkles className="w-4 h-4 text-emerald-400" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-zinc-400" />;
    }
  };

  return (
    <div id="drawer-game-log" className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900/90 backdrop-blur-2xl border-l border-white/10 w-full max-w-md h-full flex flex-col shadow-2xl text-slate-100">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-inner">
              <ScrollText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base text-white tracking-tight">บันทึกประวัติการเล่น (Game Log)</h2>
              <p className="text-xs text-slate-400 mt-0.5">บันทึกเหตุการณ์ทั้งหมดในเกม</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Log List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {logs.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm">
              ยังไม่มีบันทึกเหตุการณ์ เริ่มเกมเพื่อบันทึกประวัติ
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className={`p-3.5 rounded-2xl border transition-all text-xs backdrop-blur-md ${
                  log.type === 'death'
                    ? 'bg-rose-950/40 border-rose-800/60 text-rose-200 shadow-sm'
                    : log.type === 'victory'
                    ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200 shadow-sm'
                    : log.type === 'action'
                    ? 'bg-indigo-950/40 border-indigo-800/50 text-indigo-200 shadow-sm'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5 opacity-80">
                  <span className="font-semibold flex items-center gap-1.5">
                    {getLogIcon(log.type)}
                    {log.phase} (รอบที่ {log.round})
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                </div>
                <div className="font-medium text-sm leading-relaxed">{log.message}</div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl text-xs font-semibold text-slate-200 backdrop-blur-md transition-all active:scale-95"
          >
            ปิด
          </button>
        </div>

      </div>
    </div>
  );
};
