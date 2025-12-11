import React from 'react';
import { useGameStore } from '../../stores/gameStore';

/**
 * CombatConfirmDialog - Shows when player moves to attack an enemy
 * Offers choice between Quick Combat and Tactical Battle
 */
export const CombatConfirmDialog: React.FC = () => {
    const { pendingCombat, units, confirmCombat, clearPendingCombat } = useGameStore();

    if (!pendingCombat) return null;

    const attacker = units[pendingCombat.attackerId];
    const defender = units[pendingCombat.defenderId];

    if (!attacker || !defender) {
        return null;
    }

    // Calculate predicted outcome
    const attackerPower = attacker.stats.attack;
    const defenderPower = defender.stats.attack;
    const attackerHealth = attacker.stats.health;
    const defenderHealth = defender.stats.health;

    const predictedDamage = Math.max(1, attackerPower - defender.stats.defense);
    const predictedCounter = Math.max(1, defenderPower - attacker.stats.defense);

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-slate-900 border-2 border-amber-600/50 rounded-xl p-6 w-[450px] shadow-2xl animate-in fade-in duration-200">
                {/* Header */}
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-amber-400 mb-1">⚔️ Combat!</h2>
                    <p className="text-slate-400 text-sm">Choose your battle strategy</p>
                </div>

                {/* Combatants Preview */}
                <div className="flex items-center justify-around mb-6">
                    {/* Attacker */}
                    <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-3xl mb-2 mx-auto border-2 border-emerald-400/50">
                            ⚔️
                        </div>
                        <div className="text-emerald-300 font-bold">{attacker.name}</div>
                        <div className="text-xs text-slate-400">
                            ATK: {attackerPower} | HP: {attackerHealth}
                        </div>
                    </div>

                    {/* VS */}
                    <div className="text-4xl text-amber-500 font-black">VS</div>

                    {/* Defender */}
                    <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-3xl mb-2 mx-auto border-2 border-red-400/50">
                            🛡️
                        </div>
                        <div className="text-red-300 font-bold">{defender.name}</div>
                        <div className="text-xs text-slate-400">
                            DEF: {defender.stats.defense} | HP: {defenderHealth}
                        </div>
                    </div>
                </div>

                {/* Predicted Outcome */}
                <div className="bg-slate-800/50 rounded-lg p-3 mb-6 border border-slate-700">
                    <div className="text-center text-sm text-slate-300 mb-2">📊 Battle Prediction</div>
                    <div className="flex justify-around text-xs">
                        <div className="text-emerald-400">
                            You deal: ~{predictedDamage} dmg
                        </div>
                        <div className="text-red-400">
                            You take: ~{predictedCounter} dmg
                        </div>
                    </div>
                    <div className="text-center mt-2 text-xs">
                        {predictedDamage >= defenderHealth ? (
                            <span className="text-emerald-400">✓ Likely Victory</span>
                        ) : predictedCounter >= attackerHealth ? (
                            <span className="text-red-400">✗ High Risk</span>
                        ) : (
                            <span className="text-amber-400">~ Uncertain Outcome</span>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                    <button
                        onClick={() => confirmCombat(false)}
                        className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        ⚡ Quick Combat
                        <span className="text-xs text-amber-200">(Instant Resolution)</span>
                    </button>

                    <button
                        onClick={() => confirmCombat(true)}
                        className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        🎮 Tactical Battle
                        <span className="text-xs text-indigo-200">(Manual Control)</span>
                    </button>

                    <button
                        onClick={clearPendingCombat}
                        className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium rounded-lg transition-all text-sm"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};
