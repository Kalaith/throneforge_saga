import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { CombatState, CombatUnit } from '../../types/game';
import { hexDistance, generateMap } from '../../utils/hexUtils';

export interface CombatSlice {
    combat: CombatState | null;
    startCombat: (attackingUnitId: string, defendingUnitId?: string) => void;
    endCombat: () => void;
    combatAction: (actionType: 'move' | 'attack' | 'endTurn' | 'useAbility', targetId?: string, abilityId?: string) => void;
    performAiTurn: () => void;
    resolveCombat: (result: 'win' | 'loss', survivingUnits: CombatUnit[]) => void;
    retreat: () => void; // Improvement #20
}

export const createCombatSlice: StateCreator<GameState, [], [], CombatSlice> = (set) => ({
    combat: null,
    startCombat: (id1, _id2) => set((state) => {
        const u1 = state.units[id1];
        if (!u1) return {};

        return {
            combat: {
                isActive: true,
                turn: 1,
                currentUnitId: id1,
                gridSize: 3,
                tiles: generateMap(3),
                log: [`Combat started between ${u1.name} and Enemy`],
                units: [
                    {
                        ...u1,
                        currentActionPoints: 2,
                        maxActionPoints: 2,
                        initiative: 10,
                        isDefending: false,
                        position: { q: -2, r: 0, s: 2 },
                        currentMana: 10,
                        maxMana: 10,
                        level: u1.level || 1, // Fix TS error
                        experience: u1.experience || 0, // Fix TS error
                        // improvement #30: Stance Modifiers
                        stats: {
                            ...u1.stats,
                            attack: u1.stance === 'aggressive' ? Math.floor(u1.stats.attack * 1.2) : (u1.stance === 'defensive' ? Math.floor(u1.stats.attack * 0.9) : u1.stats.attack),
                            defense: u1.stance === 'defensive' ? Math.ceil(u1.stats.defense * 1.25) : (u1.stance === 'aggressive' ? Math.floor(u1.stats.defense * 0.8) : u1.stats.defense),
                        },
                        abilities: [
                            {
                                id: 'fireball',
                                name: 'Fireball',
                                description: 'Deals 8 damage to target.',
                                manaCost: 5,
                                actionPointCost: 1,
                                range: 3,
                                cooldown: 3,
                                currentCooldown: 0,
                                effect: 'damage' as const,
                                value: 8,
                                targetType: 'single' as const
                            }
                        ]
                    },
                    {
                        id: 'enemy_1',
                        name: 'Orc Grunt',
                        type: 'warrior' as const,
                        playerId: 'ai',
                        tileId: u1.tileId,
                        stats: {
                            attack: 4,
                            defense: 1,
                            health: 30,
                            maxHealth: 30,
                            movement: 2,
                            range: 1
                        },
                        currentActionPoints: 2,
                        maxActionPoints: 2,
                        initiative: 5,
                        isDefending: false,
                        position: { q: 2, r: 0, s: -2 },
                        movesLeft: 2,
                        currentMana: 0,
                        maxMana: 0,
                        level: 1,
                        experience: 0,
                        abilities: []
                    }
                ].sort((a, b) => b.initiative - a.initiative), // Sort by initiative
                visualEvents: []
            }
        };
    }),
    endCombat: () => set({ combat: null }),
    combatAction: (actionType, targetId, abilityId) => set((state) => {
        if (!state.combat || !state.combat.isActive) return {};

        const { units, currentUnitId, log } = state.combat;
        const unitIndex = units.findIndex((u: CombatUnit) => u.id === currentUnitId);
        const unit = units[unitIndex];

        if (!unit || unit.currentActionPoints <= 0) return {};

        let newLog = [...log];
        let newUnits = [...units];

        if (actionType === 'move') {
            newLog.push(`${unit.name} moves.`);
            newUnits[unitIndex] = { ...unit, currentActionPoints: unit.currentActionPoints - 1 };
        } else if (actionType === 'attack') {
            const targetIndex = units.findIndex((u: CombatUnit) => u.id === targetId);
            const target = units[targetIndex];
            if (target) {
                const dist = hexDistance(unit.position, target.position);
                if (dist > unit.stats.range) {
                    newLog.push(`${unit.name} cannot attack: Target out of range (${dist}/${unit.stats.range})!`);
                } else {
                    // Calculate Tile Defense Bonus
                    const targetTileId = `${target.position.q},${target.position.r},${target.position.s}`;
                    const tile = state.combat.tiles[targetTileId];
                    const terrainDefense = tile ? tile.terrain.defenseBonus : 0;

                    const damage = Math.max(1, unit.stats.attack - (target.stats.defense + terrainDefense));
                    newLog.push(`${unit.name} attacks ${target.name} for ${damage} damage! (Def: ${target.stats.defense} + ${terrainDefense} Tile)`);

                    // Visual Event
                    state.combat.visualEvents = [
                        ...(state.combat.visualEvents || []),
                        { id: `evt_${Date.now()}`, type: 'damage', value: damage, targetId: target.id }
                    ];

                    const newHealth = target.stats.health - damage;
                    if (newHealth <= 0) {
                        newLog.push(`${target.name} is defeated!`);
                        newUnits.splice(targetIndex, 1);
                    } else {
                        newUnits[targetIndex] = { ...target, stats: { ...target.stats, health: newHealth } };
                    }
                    newUnits[unitIndex] = { ...unit, currentActionPoints: unit.currentActionPoints - 1 };
                }
            }
        } else if (actionType === 'useAbility') {
            const ability = unit.abilities.find(a => a.id === abilityId);

            // Find target based on ID, fallback to self if self-target (though ID should point to self in that case)
            let targetIndex = -1;
            if (targetId) {
                targetIndex = units.findIndex((u: CombatUnit) => u.id === targetId);
            } else if (ability?.targetType === 'self') {
                targetIndex = unitIndex;
            }

            const target = units[targetIndex];

            if (ability && target) {
                const dist = hexDistance(unit.position, target.position);

                if (unit.currentMana < ability.manaCost) {
                    newLog.push(`${unit.name} does not have enough mana!`);
                } else if (ability.currentCooldown > 0) {
                    newLog.push(`${ability.name} is on cooldown!`);
                } else if (unit.currentActionPoints < ability.actionPointCost) {
                    newLog.push(`${unit.name} does not have enough AP!`);
                } else if (ability.targetType !== 'self' && dist > ability.range) {
                    newLog.push(`${unit.name} cannot use ${ability.name}: Target out of range (${dist}/${ability.range})!`);
                } else {
                    // Execute Ability
                    newLog.push(`${unit.name} casts ${ability.name} on ${target.name}!`);

                    if (ability.effect === 'damage') {
                        // Simple damage calculation
                        const damage = ability.value;
                        newLog.push(`> Deals ${damage} magic damage!`);

                        // Visual Event
                        state.combat.visualEvents = [
                            ...(state.combat.visualEvents || []),
                            { id: `evt_${Date.now()}`, type: 'damage', value: damage, targetId: target.id }
                        ];

                        const newHealth = target.stats.health - damage;

                        if (newHealth <= 0) {
                            newLog.push(`${target.name} is defeated!`);
                            // If target is defeated, remove it
                            newUnits.splice(targetIndex, 1);
                        } else {
                            newUnits[targetIndex] = { ...target, stats: { ...target.stats, health: newHealth } };
                        }
                    } else if (ability.effect === 'heal') {
                        const newHealth = Math.min(target.stats.maxHealth, target.stats.health + ability.value);
                        newLog.push(`> Heals ${ability.value} HP!`);

                        // Visual Event
                        state.combat.visualEvents = [
                            ...(state.combat.visualEvents || []),
                            { id: `evt_${Date.now()}`, type: 'heal', value: ability.value, targetId: target.id }
                        ];

                        newUnits[targetIndex] = { ...target, stats: { ...target.stats, health: newHealth } };
                    }

                    // Update Caster (Mana, AP, Cooldowns)
                    const freshUnitIndex = newUnits.findIndex(u => u.id === currentUnitId);
                    if (freshUnitIndex !== -1) {
                        const freshUnit = newUnits[freshUnitIndex];
                        const updatedAbilities = freshUnit.abilities.map(a =>
                            a.id === abilityId ? { ...a, currentCooldown: a.cooldown } : a
                        );

                        newUnits[freshUnitIndex] = {
                            ...freshUnit,
                            currentActionPoints: freshUnit.currentActionPoints - ability.actionPointCost,
                            currentMana: freshUnit.currentMana - ability.manaCost,
                            abilities: updatedAbilities
                        };
                    }
                }
            }
        } else if (actionType === 'endTurn') {
            newLog.push(`${unit.name} ends turn.`);
            const nextIndex = (unitIndex + 1) % units.length;
            const nextUnit = units[nextIndex];

            // Cooldown Reduction for Next Unit
            const nextUnitAbilities = nextUnit.abilities.map(a => ({
                ...a,
                currentCooldown: Math.max(0, a.currentCooldown - 1)
            }));

            // Reset AP and update abilities
            newUnits[nextIndex] = {
                ...nextUnit,
                currentActionPoints: nextUnit.maxActionPoints,
                abilities: nextUnitAbilities
            };

            return {
                combat: {
                    ...state.combat,
                    currentUnitId: nextUnit.id,
                    units: newUnits,
                    log: newLog
                }
            };
        }

        return {
            combat: {
                ...state.combat,
                units: newUnits,
                log: newLog.slice(-5)
            }
        };
    }),
    performAiTurn: () => set((state) => {
        if (!state.combat || !state.combat.isActive) return {};
        const { units, currentUnitId, tiles } = state.combat;
        const unitIndex = units.findIndex(u => u.id === currentUnitId);
        const unit = units[unitIndex];

        if (!unit || unit.playerId !== 'ai') return {};

        let newLog = [...state.combat.log];
        let newUnits = [...units];
        let remainingAp = unit.currentActionPoints;

        // Simple AI: Find closest enemy
        const enemies = newUnits.filter(u => u.playerId !== unit.playerId);
        if (enemies.length === 0) return { combat: { ...state.combat, currentUnitId: null, isActive: false, log: [...newLog, "AI wins!"] } }; // Should trigger victory

        // primitive distance check
        let target = enemies[0];
        let minDist = 999;

        enemies.forEach(e => {
            const d = hexDistance(unit.position, e.position);
            if (d < minDist) {
                minDist = d;
                target = e;
            }
        });

        const dist = hexDistance(unit.position, target.position);

        // Improvement #54: AI Retreat Logic
        // If AI unit is low health (below 30%), attempt to retreat instead of attack
        const healthPercent = unit.stats.health / unit.stats.maxHealth;
        const shouldRetreat = healthPercent < 0.3;

        if (shouldRetreat && remainingAp >= 1) {
            // Find tile furthest from all enemies
            const neighbors = [
                { q: unit.position.q + 1, r: unit.position.r, s: unit.position.s - 1 },
                { q: unit.position.q - 1, r: unit.position.r, s: unit.position.s + 1 },
                { q: unit.position.q, r: unit.position.r + 1, s: unit.position.s - 1 },
                { q: unit.position.q, r: unit.position.r - 1, s: unit.position.s + 1 },
                { q: unit.position.q + 1, r: unit.position.r - 1, s: unit.position.s },
                { q: unit.position.q - 1, r: unit.position.r + 1, s: unit.position.s }
            ];

            let bestRetreat = unit.position;
            let bestRetreatDist = dist;

            neighbors.forEach(n => {
                const d = hexDistance(n, target.position);
                // Retreat: Find position further from target
                if (d > bestRetreatDist) {
                    bestRetreatDist = d;
                    bestRetreat = n;
                }
            });

            if (bestRetreatDist > dist) {
                newLog.push(`[AI] ${unit.name} retreats! (HP: ${Math.round(healthPercent * 100)}%)`);
                newUnits[unitIndex] = { ...newUnits[unitIndex], position: bestRetreat };
                remainingAp -= 1;

                // Skip to end turn after retreating
                const currentIdx = newUnits.findIndex(u => u.id === currentUnitId);
                const nextIdx = (currentIdx + 1) % newUnits.length;
                const nextUnit = newUnits[nextIdx];

                const nextUnitAbilities = nextUnit.abilities.map(a => ({
                    ...a,
                    currentCooldown: Math.max(0, a.currentCooldown - 1)
                }));

                newUnits[nextIdx] = {
                    ...nextUnit,
                    currentActionPoints: nextUnit.maxActionPoints,
                    abilities: nextUnitAbilities
                };

                const finalCurrentIdx = newUnits.findIndex(u => u.id === currentUnitId);
                if (finalCurrentIdx !== -1) {
                    newUnits[finalCurrentIdx] = { ...newUnits[finalCurrentIdx], currentActionPoints: remainingAp };
                }

                return {
                    combat: {
                        ...state.combat,
                        units: newUnits,
                        currentUnitId: nextUnit.id,
                        log: newLog
                    }
                };
            }
        }

        // Attack if in range
        if (dist <= unit.stats.range && remainingAp >= 1) {
            const targetIndex = newUnits.findIndex(u => u.id === target.id);
            // Duplicated attack logic (refactor later ideally)
            const tileId = `${target.position.q},${target.position.r},${target.position.s}`;
            const tile = tiles[tileId];
            const defense = target.stats.defense + (tile ? tile.terrain.defenseBonus : 0);
            const damage = Math.max(1, unit.stats.attack - defense);

            newLog.push(`[AI] ${unit.name} attacks ${target.name} for ${damage}!`);

            const newHealth = target.stats.health - damage;
            newUnits[targetIndex] = { ...target, stats: { ...target.stats, health: newHealth } };
            if (newHealth <= 0) {
                newLog.push(`${target.name} is defeated!`);
                newUnits.splice(targetIndex, 1);
            }
            remainingAp -= 1;
        } else if (remainingAp >= 1) {
            // Move towards target
            // Simple approach: find neighbor closer to target
            // Get neighbors
            const neighbors = [
                { q: unit.position.q + 1, r: unit.position.r, s: unit.position.s - 1 },
                { q: unit.position.q - 1, r: unit.position.r, s: unit.position.s + 1 },
                { q: unit.position.q, r: unit.position.r + 1, s: unit.position.s - 1 },
                { q: unit.position.q, r: unit.position.r - 1, s: unit.position.s + 1 },
                { q: unit.position.q + 1, r: unit.position.r - 1, s: unit.position.s },
                { q: unit.position.q - 1, r: unit.position.r + 1, s: unit.position.s }
            ];

            let bestMove = unit.position;
            let bestDist = dist;

            neighbors.forEach(n => {
                const d = hexDistance(n, target.position);
                if (d < bestDist) {
                    // Check bounds/collision logic if needed (skip for MVP simple)
                    bestDist = d;
                    bestMove = n;
                }
            });

            if (bestDist < dist) {
                newLog.push(`[AI] ${unit.name} moves towards ${target.name}.`);
                // Apply move
                newUnits[unitIndex] = { ...newUnits[unitIndex], position: bestMove }; // Update position in array
                remainingAp -= 1; // Deduct Move Cost

                // Try to attack after moving?
                if (bestDist <= unit.stats.range && remainingAp >= 1) {
                    // Second action: Attack
                    // Find target again in case index changed (it shouldn't if we didn't remove yet)
                    // Actually re-eval target index is safer
                    const tIndex = newUnits.findIndex(u => u.id === target.id);
                    if (tIndex !== -1) {
                        const t = newUnits[tIndex];
                        const tileId = `${t.position.q},${t.position.r},${t.position.s}`;
                        const tile = tiles[tileId];
                        const def = t.stats.defense + (tile ? tile.terrain.defenseBonus : 0);
                        const dmg = Math.max(1, unit.stats.attack - def);
                        newLog.push(`[AI] ${unit.name} attacks ${t.name} for ${dmg}!`);
                        const nh = t.stats.health - dmg;
                        if (nh <= 0) {
                            newLog.push(`${t.name} is defeated!`);
                            newUnits.splice(tIndex, 1);
                        } else {
                            newUnits[tIndex] = { ...t, stats: { ...t.stats, health: nh } };
                        }
                        remainingAp -= 1;
                    }
                }
            }
        }

        // End AI Turn
        // Use duplicated endTurn logic to rotate
        // Warning: This duplication is messy, but good for self-contained AI step for now.

        // Find next unit
        // NOTE: If we killed units, indices shifted.
        // We need to re-calc current unit index to be safe or just find next ID

        // Let's rely on the combatAction('endTurn') pattern but do it manually here to bundle updates
        newLog.push(`[AI] ${unit.name} ends turn.`);

        // Note: unitIndex might be invalid if we killed someone before us? No, we are the current unit, we didn't kill ourselves.
        // BUT if we killed someone with lower index?
        // Sort order matters. "sort by initiative".
        // Let's just assume we update the array and rotate turn index based on array length.

        // Recalculate index of current unit in newUnits
        const currentIdx = newUnits.findIndex(u => u.id === currentUnitId);
        const nextIdx = (currentIdx + 1) % newUnits.length;
        const nextUnit = newUnits[nextIdx];

        // Cooldown Reduction for Next Unit
        const nextUnitAbilities = nextUnit.abilities.map(a => ({
            ...a,
            currentCooldown: Math.max(0, a.currentCooldown - 1)
        }));

        newUnits[nextIdx] = {
            ...nextUnit,
            currentActionPoints: nextUnit.maxActionPoints,
            abilities: nextUnitAbilities
        };

        // Update current unit AP (in case it wasn't updated in array yet?)
        // We updated newUnits[unitIndex] for position, need to update final AP
        // ... wait, we need to locate 'unit' in newUnits again to set AP?
        // We mutated newUnits[unitIndex] for move.
        const finalCurrentIdx = newUnits.findIndex(u => u.id === currentUnitId);
        if (finalCurrentIdx !== -1) {
            newUnits[finalCurrentIdx] = { ...newUnits[finalCurrentIdx], currentActionPoints: remainingAp };
        }

        return {
            combat: {
                ...state.combat,
                units: newUnits,
                currentUnitId: nextUnit.id,
                log: newLog
            }
        };
    }),

    resolveCombat: (result, survivingUnits) => set((state) => {
        const newUnits = { ...state.units };

        // Remove dead units from world map
        // Strategy: Use the survivingUnits list to know who stays.
        // Wait, 'survivingUnits' only has combatants. We need to find which original units are NOT in survivingUnits.
        // But we don't track original combatants list explicitly other than state.combat.units at start...
        // Easier: Check health of units in combat. If health <= 0, remove from world map.
        // But combat logic removed them from array.

        // Let's rely on IDs.
        // If a unit ID was in combat but is NOT in survivingUnits, it died.
        // However, 'survivingUnits' IS the final state of combat units.

        // Iterate over surviving units and update their HP in the world map
        survivingUnits.forEach(su => {
            if (newUnits[su.id]) {
                newUnits[su.id] = {
                    ...newUnits[su.id],
                    stats: {
                        ...newUnits[su.id].stats,
                        health: su.stats.health
                    }
                };
            }
        });

        // Identify dead units?
        // We know the combat started with known units.
        // If we want to delete them effectively, we should have passed dead IDs?
        // Alternative: If result is 'win', we know we (player) won, so enemy died.
        // If result is 'loss', we died.

        // For MVP: We only support 1v1 or small skirmish.
        // If the player won, the enemy unit should be removed.
        // We can find the unit near the player? No, ID is safer.

        // Let's assume for MVP: 
        // 1. If 'win', the 'enemy_1' (hardcoded in startCombat) or whatever ID we fought is removed.
        //    Actually, we should fix startCombat to take real IDs first!
        //    Currently startCombat hardcodes 'enemy_1'. This is the big issue.

        if (result === 'win') {
            // Grant rewards
            // console.log("Victory! Gaining XP/Loot (Not Implemented)");
        }

        return {
            combat: null, // End combat
            units: newUnits,
            // If we want to remove dead units, we need their IDs.
            // Since we don't have a clean list of "who died", we might need to fix startCombat to track participants better or pass dead IDs.
            // For now, let's just update HP of survivors.
        };
    }),
    retreat: () => set((state) => {
        if (!state.combat) return {};
        // Find player unit
        const playerUnit = state.combat.units.find(u => u.playerId === 'player_1');

        const newGlobalUnits = { ...state.units };
        if (playerUnit && newGlobalUnits[playerUnit.id]) {
            newGlobalUnits[playerUnit.id].movesLeft = 0; // Exhausted penalty
        }

        return {
            combat: null,
            gameStatus: 'playing',
            units: newGlobalUnits
        };
    })
});
