import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { cn } from '../../utils/cn';
import { GAME_CONFIG } from '../../data/gameConfig';

export const UnitPanel: React.FC = () => {
    const { units, selectedUnitId, selectUnit, resources, researchedTechIds, isCombatTargeting, toggleCombatTargeting } = useGameStore();

    if (!selectedUnitId) return null;

    const unit = units[selectedUnitId];
    if (!unit) return null;

    return (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-96 bg-slate-900/95 border border-slate-700/50 rounded-xl shadow-2xl p-4 backdrop-blur-md z-30 animate-slide-in-bottom">
            <div className="flex items-start gap-4">
                {/* Unit Portrait */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-3xl shadow-lg border-2 border-indigo-300/30">
                    {unit.type === 'hero' ? '🦸' : '⚔️'}
                </div>

                <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-white leading-none">{unit.name}</h3>
                            <div className="flex gap-2 text-xs font-medium uppercase tracking-wider mt-1">
                                <span className="text-indigo-400">{unit.type}</span>
                                <span className="text-amber-400">• Lvl {unit.level || 1}</span>
                                <span className="text-slate-500">({unit.experience || 0} XP)</span>
                            </div>
                            {/* Stance Selector (Improvement #30) */}
                            <div className="flex gap-1 mt-2">
                                {(['normal', 'aggressive', 'defensive'] as const).map(s => (
                                    <button
                                        key={s}
                                        onClick={() => useGameStore.getState().setStance(unit.id, s)}
                                        className={cn(
                                            "px-2 py-0.5 rounded text-[10px] uppercase border transition-colors",
                                            unit.stance === s
                                                ? (s === 'aggressive' ? "bg-red-900/50 border-red-500 text-red-200" : s === 'defensive' ? "bg-blue-900/50 border-blue-500 text-blue-200" : "bg-slate-700 border-slate-500 text-slate-200")
                                                : "bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600"
                                        )}
                                        title={s === 'aggressive' ? "+20% ATK, -20% DEF" : s === 'defensive' ? "+25% DEF, -10% ATK" : "Standard Stats"}
                                    >
                                        {s.slice(0, 3)}
                                    </button>
                                ))}
                            </div>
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

                    {/* Improvement #14: Unit Promotions */}
                    {(unit.level || 1) > (unit.promotions?.length || 0) + 1 && (
                        <div className="mt-3 bg-indigo-900/40 p-2 rounded border border-indigo-500/30 animate-pulse">
                            <div className="text-xs font-bold text-indigo-300 mb-2 flex justify-between">
                                <span>PROMOTION AVAILABLE!</span>
                                <span>Choose Upgrade:</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                {/* Use constant from Config logic, but here we hardcode the display for MVP or need to import config */}
                                {/* Ideally we import GAME_CONFIG here to map them. */}
                                {/* Let's assume 4 key promotions for now based on config */}
                                <button
                                    onClick={() => useGameStore.getState().promoteUnit(unit.id, 'strength_1')}
                                    className="text-[10px] bg-slate-800 hover:bg-indigo-700 p-1 rounded text-left border border-slate-600 truncate"
                                    title="Might I: +2 Attack"
                                >
                                    ⚔️ Might (+2 Atk)
                                </button>
                                <button
                                    onClick={() => useGameStore.getState().promoteUnit(unit.id, 'toughness_1')}
                                    className="text-[10px] bg-slate-800 hover:bg-indigo-700 p-1 rounded text-left border border-slate-600 truncate"
                                    title="Iron Skin I: +2 Defense"
                                >
                                    🛡️ Iron Skin (+2 Def)
                                </button>
                                <button
                                    onClick={() => useGameStore.getState().promoteUnit(unit.id, 'vitality_1')}
                                    className="text-[10px] bg-slate-800 hover:bg-indigo-700 p-1 rounded text-left border border-slate-600 truncate"
                                    title="Vitality I: +20 HP"
                                >
                                    ❤️ Vitality (+20 HP)
                                </button>
                                <button
                                    onClick={() => useGameStore.getState().promoteUnit(unit.id, 'scout_1')}
                                    className="text-[10px] bg-slate-800 hover:bg-indigo-700 p-1 rounded text-left border border-slate-600 truncate"
                                    title="Pathfinder: +1 Move"
                                >
                                    🦶 Pathfinder (+1 Move)
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Actions Bar */}
            <div className="mt-4 flex gap-2 border-t border-slate-800 pt-3 flex-wrap">
                <ActionButton label="Move" hotkey="M" active={unit.movesLeft > 0} />
                <ActionButton
                    label="Build Road"
                    active={unit.movesLeft > 0 && !useGameStore.getState().tiles[unit.tileId]?.hasRoad}
                    onClick={() => {
                        // Optional: Deduct Gold or Moves
                        useGameStore.getState().buildRoad(unit.tileId);
                    }}
                />
                <ActionButton
                    label={isCombatTargeting ? "Cancel Attack" : "Attack"}
                    hotkey="A"
                    active={true}
                    onClick={() => toggleCombatTargeting()}
                    className={isCombatTargeting ? "bg-red-900 border-red-500 text-red-100 animate-pulse" : ""}
                />
                <ActionButton label="Fortify" hotkey="F" />
                <ActionButton
                    label={unit.isAutoExploring ? "Stop Auto" : "Auto Explore"}
                    hotkey="E"
                    active={true}
                    onClick={() => useGameStore.getState().toggleAutoExplore(unit.id)}
                    className={unit.isAutoExploring ? "bg-indigo-600 hover:bg-indigo-500" : ""}
                />

                {/* Found City button for settlers */}
                {unit.type === 'settler' && (
                    <ActionButton
                        label="🏰 Found City"
                        hotkey="B"
                        active={true}
                        onClick={() => {
                            const success = useGameStore.getState().foundCity(unit.id);
                            if (!success) {
                                // Notification already added in foundCity
                            }
                        }}
                        className="bg-amber-800 hover:bg-amber-700 border-amber-600"
                    />
                )}

                <ActionButton label="Skip" hotkey="Space" />

                {/* Improvement #71: Undo Button */}
                <ActionButton
                    label="Undo"
                    hotkey="Z"
                    active={!!useGameStore.getState().lastMoveHistory}
                    onClick={() => useGameStore.getState().undoLastMove()}
                />

                {/* Improvement #73: Next Unit */}
                <ActionButton
                    label="Next"
                    hotkey="N"
                    active={true}
                    onClick={() => useGameStore.getState().selectNextUnit()}
                />

                {/* Improvement #29: Unit Upgrade */}
                {(() => {
                    const upgradeInfo = (GAME_CONFIG.UNIT_UPGRADES as Record<string, { to: string; cost: number; requiredTech: string }>)[unit.type];
                    if (!upgradeInfo) return null;

                    const hasRequiredTech = researchedTechIds.includes(upgradeInfo.requiredTech);
                    const hasGold = resources.gold >= upgradeInfo.cost;
                    const canUpgrade = hasRequiredTech && hasGold;

                    return (
                        <button
                            onClick={() => {
                                if (canUpgrade) {
                                    useGameStore.getState().upgradeUnit(unit.id);
                                }
                            }}
                            disabled={!canUpgrade}
                            className={cn(
                                "flex-1 py-2 rounded text-xs font-bold transition-all border",
                                canUpgrade
                                    ? "bg-gradient-to-r from-amber-800 to-yellow-700 hover:from-amber-700 hover:to-yellow-600 border-yellow-500 text-yellow-100"
                                    : "bg-slate-800 border-slate-700 opacity-50 cursor-not-allowed text-slate-400"
                            )}
                            title={!hasRequiredTech ? `Requires: ${upgradeInfo.requiredTech}` : !hasGold ? `Need ${upgradeInfo.cost} gold` : `Upgrade to ${upgradeInfo.to}`}
                        >
                            ⬆️ → {upgradeInfo.to.charAt(0).toUpperCase() + upgradeInfo.to.slice(1)} ({upgradeInfo.cost}💰)
                        </button>
                    );
                })()}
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

const ActionButton: React.FC<{ label: string; hotkey?: string; active?: boolean; onClick?: () => void; className?: string }> = ({ label, hotkey, active = true, onClick, className }) => (
    <button
        className={cn(
            "flex-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-600 py-2 rounded text-xs font-bold transition-all border border-slate-700",
            !active && "opacity-50 cursor-not-allowed hover:bg-slate-800",
            className
        )}
        disabled={!active}
        onClick={onClick}
    >
        {label}
        {hotkey && <span className="ml-1 text-slate-500 font-normal">({hotkey})</span>}
    </button>
);
