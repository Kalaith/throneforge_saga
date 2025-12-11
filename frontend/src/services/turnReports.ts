/**
 * Turn Report Service
 * Phase 5: Polish & Playability
 * 
 * Generates comprehensive turn reports and manages important event notifications
 */

// Types of events that can occur during a turn
export type TurnEventType =
    | 'production_complete'
    | 'research_complete'
    | 'city_growth'
    | 'city_starvation'
    | 'city_captured'
    | 'city_lost'
    | 'unit_killed'
    | 'unit_promoted'
    | 'wonder_complete'
    | 'era_change'
    | 'first_contact'
    | 'enemy_spotted'
    | 'ruins_explored'
    | 'resource_discovered'
    | 'golden_age_start'
    | 'golden_age_end'
    | 'war_declared'
    | 'peace_offered'
    | 'barbarian_attack';

export interface TurnEvent {
    id: string;
    type: TurnEventType;
    turn: number;
    message: string;
    details?: string;
    icon: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    // For events that need map focus
    tileId?: string;
    cityId?: string;
    unitId?: string;
}

// Event icons based on type
const EVENT_ICONS: Record<TurnEventType, string> = {
    production_complete: '🏭',
    research_complete: '🔬',
    city_growth: '📈',
    city_starvation: '⚠️',
    city_captured: '🏆',
    city_lost: '💀',
    unit_killed: '☠️',
    unit_promoted: '⭐',
    wonder_complete: '🏛️',
    era_change: '🌅',
    first_contact: '🤝',
    enemy_spotted: '👁️',
    ruins_explored: '🏛️',
    resource_discovered: '💎',
    golden_age_start: '✨',
    golden_age_end: '🌙',
    war_declared: '⚔️',
    peace_offered: '🕊️',
    barbarian_attack: '⚔️',
};

// Event priorities
const EVENT_PRIORITY: Record<TurnEventType, TurnEvent['priority']> = {
    city_captured: 'critical',
    city_lost: 'critical',
    wonder_complete: 'critical',
    era_change: 'critical',
    war_declared: 'critical',
    golden_age_start: 'high',
    golden_age_end: 'high',
    research_complete: 'high',
    production_complete: 'medium',
    city_growth: 'medium',
    city_starvation: 'high',
    unit_promoted: 'medium',
    first_contact: 'medium',
    enemy_spotted: 'medium',
    ruins_explored: 'low',
    resource_discovered: 'low',
    unit_killed: 'high',
    peace_offered: 'medium',
    barbarian_attack: 'high',
};

// Generate unique ID
function generateEventId(): string {
    return `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a turn event
 */
export function createTurnEvent(
    type: TurnEventType,
    message: string,
    turn: number,
    options?: {
        details?: string;
        tileId?: string;
        cityId?: string;
        unitId?: string;
    }
): TurnEvent {
    return {
        id: generateEventId(),
        type,
        turn,
        message,
        details: options?.details,
        icon: EVENT_ICONS[type],
        priority: EVENT_PRIORITY[type],
        tileId: options?.tileId,
        cityId: options?.cityId,
        unitId: options?.unitId,
    };
}

// Pre-built event creators for common scenarios
export const TurnEvents = {
    productionComplete: (cityName: string, itemName: string, turn: number, cityId?: string) =>
        createTurnEvent('production_complete', `${cityName} completed: ${itemName}`, turn, { cityId }),

    researchComplete: (techName: string, turn: number) =>
        createTurnEvent('research_complete', `Research complete: ${techName}`, turn, {
            details: `Your scholars have unlocked the secrets of ${techName}!`
        }),

    cityGrowth: (cityName: string, newSize: number, turn: number, cityId?: string) =>
        createTurnEvent('city_growth', `${cityName} grew to size ${newSize}`, turn, {
            cityId,
            details: `The people of ${cityName} prosper under your rule.`
        }),

    cityStarvation: (cityName: string, turn: number, cityId?: string) =>
        createTurnEvent('city_starvation', `${cityName} suffered starvation!`, turn, {
            cityId,
            details: 'Your people are starving! Build farms or trade for food.'
        }),

    cityCaptured: (cityName: string, turn: number, cityId?: string) =>
        createTurnEvent('city_captured', `Victory! ${cityName} has been captured!`, turn, {
            cityId,
            details: 'Your forces have taken the city. Plunder has been added to your treasury.'
        }),

    cityLost: (cityName: string, attackerName: string, turn: number, cityId?: string) =>
        createTurnEvent('city_lost', `${cityName} has fallen to ${attackerName}!`, turn, {
            cityId,
            details: 'Your city has been conquered by enemy forces.'
        }),

    unitKilled: (unitName: string, killerName: string, turn: number, tileId?: string) =>
        createTurnEvent('unit_killed', `${unitName} was defeated by ${killerName}`, turn, { tileId }),

    unitPromoted: (unitName: string, promotionName: string, turn: number, unitId?: string) =>
        createTurnEvent('unit_promoted', `${unitName} earned: ${promotionName}`, turn, {
            unitId,
            details: 'Your unit has gained battlefield experience!'
        }),

    wonderComplete: (wonderName: string, cityName: string, turn: number, cityId?: string) =>
        createTurnEvent('wonder_complete', `${wonderName} completed in ${cityName}!`, turn, {
            cityId,
            details: `A magnificent ${wonderName} now stands in ${cityName}, inspiring your people.`
        }),

    eraChange: (newEra: string, turn: number) =>
        createTurnEvent('era_change', `Welcome to the ${newEra}!`, turn, {
            details: `Your civilization has entered a new age of discovery and progress.`
        }),

    firstContact: (factionName: string, turn: number) =>
        createTurnEvent('first_contact', `First contact with ${factionName}!`, turn, {
            details: `Your scouts have discovered the ${factionName} civilization.`
        }),

    enemySpotted: (enemyType: string, location: string, turn: number, tileId?: string) =>
        createTurnEvent('enemy_spotted', `${enemyType} spotted near ${location}`, turn, { tileId }),

    goldenAgeStart: (turn: number) =>
        createTurnEvent('golden_age_start', 'A Golden Age has begun!', turn, {
            details: '+50% to all yields for the next turns. Your people celebrate!'
        }),

    goldenAgeEnd: (turn: number) =>
        createTurnEvent('golden_age_end', 'The Golden Age has ended.', turn, {
            details: 'Your yields have returned to normal.'
        }),

    warDeclared: (factionName: string, turn: number) =>
        createTurnEvent('war_declared', `${factionName} has declared war!`, turn, {
            details: 'Prepare your forces for battle!'
        }),

    barbarianAttack: (location: string, turn: number, tileId?: string) =>
        createTurnEvent('barbarian_attack', `Barbarians attacking near ${location}!`, turn, { tileId }),
};

/**
 * Turn Report - Aggregates all events from a turn
 */
export interface TurnReport {
    turn: number;
    events: TurnEvent[];
    summary: {
        criticalCount: number;
        highCount: number;
        mediumCount: number;
        lowCount: number;
    };
}

export function createTurnReport(turn: number, events: TurnEvent[]): TurnReport {
    return {
        turn,
        events: events.sort((a, b) => {
            const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }),
        summary: {
            criticalCount: events.filter(e => e.priority === 'critical').length,
            highCount: events.filter(e => e.priority === 'high').length,
            mediumCount: events.filter(e => e.priority === 'medium').length,
            lowCount: events.filter(e => e.priority === 'low').length,
        },
    };
}

/**
 * Advisor Tips - Context-sensitive suggestions
 */
export interface AdvisorTip {
    id: string;
    category: 'military' | 'economy' | 'research' | 'expansion' | 'diplomacy';
    title: string;
    message: string;
    condition: string; // Description of when this tip applies
    priority: number; // Lower = more important
}

export const ADVISOR_TIPS: AdvisorTip[] = [
    {
        id: 'tip_first_scout',
        category: 'expansion',
        title: 'Explore the Map',
        message: 'Move your Scout to explore the surrounding territory. Find ruins for bonuses and locate good settlement sites!',
        condition: 'turn === 1 && hasScout',
        priority: 1,
    },
    {
        id: 'tip_start_research',
        category: 'research',
        title: 'Begin Research',
        message: 'Open the Research panel (R key) and select a technology to research. This unlocks new buildings and units.',
        condition: 'turn === 1 && !currentResearch',
        priority: 2,
    },
    {
        id: 'tip_build_settler',
        category: 'expansion',
        title: 'Expand Your Empire',
        message: 'Train a Settler in your city to found new cities. More cities = more production and resources!',
        condition: 'cityCount === 1 && turn > 5 && population >= 3',
        priority: 3,
    },
    {
        id: 'tip_build_military',
        category: 'military',
        title: 'Defend Your Cities',
        message: 'Train military units to protect against barbarians and rival civilizations.',
        condition: 'militaryUnits < 2 && turn > 3',
        priority: 4,
    },
    {
        id: 'tip_low_happiness',
        category: 'economy',
        title: 'Happiness Warning',
        message: 'Your citizens are unhappy! Build temples or monuments to improve happiness.',
        condition: 'avgHappiness < 0',
        priority: 1,
    },
    {
        id: 'tip_starvation',
        category: 'economy',
        title: 'Food Shortage',
        message: 'Cities need food to grow. Build farms on nearby tiles or construct granaries.',
        condition: 'anyStarvingCity',
        priority: 1,
    },
    {
        id: 'tip_enemy_near',
        category: 'military',
        title: 'Enemy Nearby',
        message: 'Hostile units are near your borders. Prepare defenses or strike first!',
        condition: 'enemyNearCity',
        priority: 2,
    },
    {
        id: 'tip_idle_units',
        category: 'military',
        title: 'Idle Units',
        message: 'You have units with remaining movement. Use them to explore or fortify!',
        condition: 'hasIdleUnits',
        priority: 5,
    },
];

/**
 * Get applicable advisor tips based on game state
 */
export function getApplicableTips(gameState: {
    turn: number;
    cityCount: number;
    militaryUnits: number;
    avgHappiness: number;
    hasCurrentResearch: boolean;
    hasScout: boolean;
    anyStarvingCity: boolean;
    hasIdleUnits: boolean;
    enemyNearCity: boolean;
    population: number;
}): AdvisorTip[] {
    const applicable: AdvisorTip[] = [];

    // Turn 1 tips
    if (gameState.turn === 1 && gameState.hasScout) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_first_scout')!);
    }
    if (gameState.turn === 1 && !gameState.hasCurrentResearch) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_start_research')!);
    }

    // Expansion tip
    if (gameState.cityCount === 1 && gameState.turn > 5 && gameState.population >= 3) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_build_settler')!);
    }

    // Military tip
    if (gameState.militaryUnits < 2 && gameState.turn > 3) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_build_military')!);
    }

    // Critical warnings
    if (gameState.avgHappiness < 0) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_low_happiness')!);
    }
    if (gameState.anyStarvingCity) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_starvation')!);
    }
    if (gameState.enemyNearCity) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_enemy_near')!);
    }
    if (gameState.hasIdleUnits) {
        applicable.push(ADVISOR_TIPS.find(t => t.id === 'tip_idle_units')!);
    }

    // Sort by priority and filter out undefined
    return applicable.filter(Boolean).sort((a, b) => a.priority - b.priority);
}
