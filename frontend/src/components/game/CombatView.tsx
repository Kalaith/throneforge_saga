import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { hexToPixel } from '../../utils/hexUtils';
import { cn } from '../../utils/cn';

export const CombatView: React.FC = () => {
    const { combat, endCombat, combatAction, performAiTurn, resolveCombat } = useGameStore();
    const [selectedTargetId, setSelectedTargetId] = React.useState<string | null>(null);

    // AI Turn Handler
    React.useEffect(() => {
        if (!combat || !combat.isActive) return;
        const currentUnit = combat.units.find(u => u.id === combat.currentUnitId);

        if (currentUnit && currentUnit.playerId === 'ai') {
            const timer = setTimeout(() => {
                performAiTurn();
            }, 1000); // 1-second delay for pacing
            return () => clearTimeout(timer);
        }
    }, [combat?.currentUnitId, combat?.turn, combat?.isActive, performAiTurn]);

    // Win/Loss Check
    React.useEffect(() => {
        if (!combat || !combat.isActive) return;

        // Check if player units correspond to 'ai' or 'player'
        // Ideally we track by teams. 
        // Simple check: do we have any 'player_1' units left?
        const playerUnits = combat.units.filter(u => u.playerId === 'player_1');
        const enemyUnits = combat.units.filter(u => u.playerId !== 'player_1');

        if (playerUnits.length === 0) {
            // Defeat
            setTimeout(() => {
                alert("Defeat!");
                resolveCombat('loss', combat.units);
            }, 500);
        } else if (enemyUnits.length === 0) {
            // Victory
            setTimeout(() => {
                alert("Victory!");
                resolveCombat('win', combat.units);
            }, 500);
        }

    }, [combat?.units, combat?.isActive, resolveCombat]);

    // Reset target when turn changes
    React.useEffect(() => {
        if (combat?.currentUnitId) {
            setSelectedTargetId(null);
        }
    }, [combat?.currentUnitId]);

    if (!combat || !combat.isActive) return null;

    // Terrain Colors
    const TERRAIN_COLORS: Record<string, string> = {
        plains: 'bg-green-800/50 border-green-700/30',
        forest: 'bg-emerald-900/70 border-emerald-800/30',
        mountain: 'bg-stone-700/70 border-stone-600/30',
        water: 'bg-blue-900/50 border-blue-800/30',
        desert: 'bg-yellow-900/50 border-yellow-800/30',
        snow: 'bg-slate-100/50 border-slate-200/30',
    };

    return (
        <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center backdrop-blur-sm animate-in fade-in duration-500">
            <div className="relative w-full max-w-4xl h-[80vh] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col">

                {/* Combat Header */}
                <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-red-500 flex items-center gap-2">⚔️ Combat Encounter</h2>
                    <button onClick={endCombat} className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-sm text-white">Retreat</button>
                </div>

                {/* Combat Arena */}
                <div className="flex-1 relative bg-slate-950 overflow-hidden cursor-crosshair">
                    <div className="absolute left-1/2 top-1/2 w-0 h-0 transition-transform duration-500">
                        {Object.values(combat.tiles).map((tile) => {
                            const { x, y } = hexToPixel(tile.coordinates);
                            return (
                                <div
                                    key={tile.id}
                                    className={cn(
                                        "absolute w-[104px] h-[120px] clip-hex flex items-center justify-center hover:bg-white/10 transition-colors",
                                        TERRAIN_COLORS[tile.terrain.type] || 'bg-slate-800/50 border-slate-700/30'
                                    )}
                                    style={{ left: x - 52, top: y - 60, clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
                                >
                                    <div className="flex flex-col items-center">
                                        <span className="text-[8px] text-white/50">{tile.coordinates.q},{tile.coordinates.r}</span>
                                        {tile.terrain.defenseBonus > 0 && <span className="text-[8px] text-blue-300">🛡️+{tile.terrain.defenseBonus}</span>}
                                        {tile.terrain.movementCost > 1 && <span className="text-[8px] text-yellow-300">👣{tile.terrain.movementCost}</span>}
                                    </div>
                                </div>
                            )
                        })}

                        {/* Render Combat Units */}
                        {combat.units.map(unit => {
                            const { x, y } = hexToPixel(unit.position || { q: 0, r: 0, s: 0 });
                            const isCurrent = unit.id === combat.currentUnitId;

                            return (
                                <div
                                    key={unit.id}
                                    className={cn(
                                        "absolute w-16 h-16 -ml-8 -mt-20 flex flex-col items-center justify-center transition-all duration-500 ease-in-out z-10",
                                        isCurrent && "scale-110 z-20"
                                    )}
                                    style={{ left: x, top: y }}
                                    onClick={() => setSelectedTargetId(unit.id)}
                                >
                                    {isCurrent && <div className="absolute -bottom-2 w-10 h-2 bg-yellow-500/50 blur-sm rounded-full animate-pulse"></div>}
                                    {selectedTargetId === unit.id && <div className="absolute -inset-2 border-2 border-red-500 rounded-full animate-ping pointer-events-none"></div>}
                                    <div className={cn(
                                        "w-12 h-12 rounded-full border-2 flex items-center justify-center text-2xl shadow-xl",
                                        unit.playerId === 'ai' ? "bg-red-900 border-red-500" : "bg-indigo-900 border-indigo-500"
                                    )}>
                                        {unit.type === 'hero' ? '🦸' : unit.playerId === 'ai' ? '👹' : '⚔️'}
                                    </div>

                                    {/* HP Bar */}
                                    <div className="mt-1 w-12 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                                        <div className="h-full bg-green-500" style={{ width: `${(unit.stats.health / unit.stats.maxHealth) * 100}%` }}></div>
                                    </div>
                                    <div className="text-[10px] bg-black/50 px-1 rounded text-white mt-0.5">{unit.name}</div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Combat Log / Controls */}
                <div className="h-40 bg-slate-900 border-t border-slate-800 flex">
                    <div className="w-1/4 p-2 border-r border-slate-800 overflow-y-auto font-mono text-[10px] text-slate-400 space-y-1">
                        {combat.log.map((entry, i) => <div key={i}>&gt; {entry}</div>)}
                    </div>
                    <div className="flex-1 p-4 flex flex-col gap-2">
                        {/* Current Unit Info */}
                        <div className="flex justify-between items-center text-xs text-slate-300">
                            <div>
                                Turn: <span className="font-bold text-white">{combat.units.find(u => u.id === combat.currentUnitId)?.name}</span>
                                <span className="ml-2 text-indigo-400">AP: {combat.units.find(u => u.id === combat.currentUnitId)?.currentActionPoints}</span>
                                <span className="ml-2 text-blue-400">Mana: {combat.units.find(u => u.id === combat.currentUnitId)?.currentMana}</span>
                            </div>
                            <div>Target: {selectedTargetId ? combat.units.find(u => u.id === selectedTargetId)?.name : 'None'}</div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 items-center justify-center">
                            <CombatBtn
                                label="Attack (1 AP)"
                                icon="⚔️"
                                onClick={() => selectedTargetId && combatAction('attack', selectedTargetId)}
                                disabled={!selectedTargetId}
                            />
                            <CombatBtn
                                label="Move (1 AP)"
                                icon="🦶"
                                onClick={() => combatAction('move')}
                            />

                            {/* Dynamic Abilities */}
                            {combat.units.find(u => u.id === combat.currentUnitId)?.abilities.map(ability => (
                                <CombatBtn
                                    key={ability.id}
                                    label={`${ability.name} (${ability.manaCost} MP)`}
                                    icon="✨"
                                    onClick={() => selectedTargetId && combatAction('useAbility', selectedTargetId, ability.id)}
                                    disabled={!selectedTargetId || (combat.units.find(u => u.id === combat.currentUnitId)?.currentMana ?? 0) < ability.manaCost}
                                />
                            ))}

                            <div className="flex-1"></div>
                            <CombatBtn
                                label="End Turn"
                                icon="⌛"
                                onClick={() => combatAction('endTurn')}
                                className="bg-red-900/50 border-red-800 hover:bg-red-900"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CombatBtn: React.FC<{ label: string, icon: string, onClick?: () => void, disabled?: boolean, className?: string }> = ({ label, icon, onClick, disabled, className }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={cn(
            "flex flex-col items-center gap-1 bg-slate-800 hover:bg-slate-700 active:bg-slate-950 px-3 py-2 rounded-lg border border-slate-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed",
            className
        )}
    >
        <span className="text-xl">{icon}</span>
        <span className="text-[10px] font-bold text-slate-300">{label}</span>
    </button>
)
