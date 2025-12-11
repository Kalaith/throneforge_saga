import type { Unit, HexTile } from '../types/game';

export interface CombatResult {
    damage: number;
    counterDamage: number;
    attackerDies: boolean;
    defenderDies: boolean;
    result: 'attacker_wins' | 'defender_wins' | 'both_survive';
}

/**
 * Calculates the outcome of combat between two units.
 * Accounts for unit stats, stances, and terrain defense bonuses.
 */
export function calculateCombatResult(
    attacker: Unit,
    defender: Unit,
    defenderTile: HexTile
): CombatResult {

    // 1. Calculate effective Attacker Stats
    let attackPower = attacker.stats.attack;
    let attackerDefense = attacker.stats.defense;

    if (attacker.stance === 'aggressive') {
        attackPower = Math.floor(attackPower * 1.2);
        attackerDefense = Math.floor(attackerDefense * 0.8);
    } else if (attacker.stance === 'defensive') {
        attackPower = Math.floor(attackPower * 0.9);
        attackerDefense = Math.ceil(attackerDefense * 1.25);
    }

    // 2. Calculate effective Defender Stats
    let defenderPower = defender.stats.attack;
    let defenderDefense = defender.stats.defense;

    if (defender.stance === 'aggressive') {
        defenderPower = Math.floor(defenderPower * 1.2);
        defenderDefense = Math.floor(defenderDefense * 0.8);
    } else if (defender.stance === 'defensive') {
        defenderPower = Math.floor(defenderPower * 0.9);
        defenderDefense = Math.ceil(defenderDefense * 1.25);
    }

    // 3. Apply Terrain Bonuses
    const terrainBonus = defenderTile.terrain.defenseBonus || 0;

    // 4. Calculate Damage
    // Minimum damage is always 1
    const damage = Math.max(1, attackPower - (defenderDefense + terrainBonus));
    const counterDamage = Math.max(1, defenderPower - attackerDefense);

    // 5. Determine Outcome
    const newDefenderHealth = defender.stats.health - damage;
    const newAttackerHealth = attacker.stats.health - counterDamage;

    const defenderDies = newDefenderHealth <= 0;
    const attackerDies = newAttackerHealth <= 0;

    let result: 'attacker_wins' | 'defender_wins' | 'both_survive' = 'both_survive';

    if (defenderDies && attackerDies) {
        // Tie goes to defender usually, but in this logic:
        // logic in unitSlice says:
        // if (newDefenderHealth <= 0 && newAttackerHealth <= 0) result = 'defender_wins';
        result = 'defender_wins';
    } else if (defenderDies) {
        result = 'attacker_wins';
    } else if (attackerDies) {
        result = 'defender_wins';
    }

    return {
        damage,
        counterDamage,
        attackerDies,
        defenderDies,
        result
    };
}
