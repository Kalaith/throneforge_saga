import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { cn } from '../../utils/cn';

export const UnitPanel: React.FC = () => {
    const { units, selectedUnitId, selectUnit } = useGameStore();

    if (!selectedUnitId) return null;

    const unit = units[selectedUnitId];
    if (!unit) return null;

    return (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-96 bg-slate-900/95 border border-slate-700/50 rounded-xl shadow-2xl p-4 backdrop-blur-md z-30 animate-in slide-in-from-bottom-10 fade-in duration-300">
            <div className="flex items-start gap-4">
                {/* Unit Portrait */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-3xl shadow-lg border-2 border-indigo-300/30">
                    {unit.type === 'hero' ? '🦸' : '⚔️'}
                </div>

                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-white leading-none">{unit.name}</h3>
                            <p className="text-xs text-indigo-400 font-medium uppercase tracking-wider mt-1">{unit.type}</p>
                        </div>
                        <button onClick={() => selectUnit(null)} className="text-slate-500 hover:text-white transition-colors">✕</button>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                        <StatBadge label="ATK" value={unit.stats.attack} icon="⚔️" />
                        <StatBadge label="DEF" value={unit.stats.defense} icon="🛡️" />
                        <StatBadge label="HP" value={`${unit.stats.health}/${unit.stats.maxHealth}`} icon="❤️" />
                        <StatBadge label="MOV" value={`${unit.movesLeft}/${unit.stats.movement}`} icon="🦶" />
                    </div>
                </div>
            </div>

            {/* Actions Bar */}
            <div className="mt-4 flex gap-2 border-t border-slate-800 pt-3">
                <ActionButton label="Move" hotkey="M" active={unit.movesLeft > 0} />
                <ActionButton
                    label="Attack"
                    hotkey="A"
                    active={true}
                    onClick={() => useGameStore.getState().startCombat(unit.id)}
                />
                <ActionButton label="Fortify" hotkey="F" />
                <ActionButton label="Skip" hotkey="Space" />
            </div>
        </div>
    );
};

const StatBadge: React.FC<{ label: string; value: string | number; icon: string }> = ({ label, value, icon }) => (
    <div className="bg-slate-800/50 rounded p-1 flex flex-col items-center justify-center">
        <span className="text-[10px] text-slate-400 flex items-center gap-1">{icon} {label}</span>
        <span className="font-mono font-bold text-slate-200">{value}</span>
    </div>
);

const ActionButton: React.FC<{ label: string; hotkey?: string; active?: boolean; onClick?: () => void }> = ({ label, hotkey, active = true, onClick }) => (
    <button
        className={cn(
            "flex-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 py-2 rounded text-xs font-bold transition-all border border-slate-700",
            !active && "opacity-50 cursor-not-allowed hover:bg-slate-800"
        )}
        disabled={!active}
        onClick={onClick}
    >
        {label}
        {hotkey && <span className="ml-1 text-slate-500 font-normal">({hotkey})</span>}
    </button>
);
