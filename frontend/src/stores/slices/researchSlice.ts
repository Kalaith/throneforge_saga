import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { ResearchState, Technology } from '../../types/game'; // Import Technology
// ...

// Helper to cast readonly arrays to mutable for state
const transformTechs = (techs: typeof INITIAL_TECHS): Technology[] => {
    return techs.map(t => ({
        ...t,
        prerequisites: [...t.prerequisites],
        exclusiveWith: 'exclusiveWith' in t ? [...(t as any).exclusiveWith] : undefined
    }));
};


// Improvement #63: Eureka Moments
export const TECH_EUREKAS: Record<string, { description: string, bonusPercent: number }> = {
    'archery': { description: "Training a Slinger unit", bonusPercent: 50 },
    'mining': { description: "Discovering Gold or Gems", bonusPercent: 40 },
    'magic_theory': { description: "Visiting a Natural Wonder", bonusPercent: 50 }
};

const INITIAL_TECHS = [
    {
        id: 'basic_warfare',
        name: 'Basic Warfare',
        description: 'Unlocks Warrior unit training.',
        cost: 50,
        prerequisites: [],
        category: 'military'
    },
    {
        id: 'archery',
        name: 'Archery',
        description: 'Unlocks Archer unit training.',
        cost: 80,
        prerequisites: ['basic_warfare'],
        category: 'military'
    },
    {
        id: 'mining',
        name: 'Mining',
        description: 'Unlocks Mine construction.',
        cost: 60,
        prerequisites: [],
        category: 'economy'
    },
    {
        id: 'magic_theory',
        name: 'Magic Theory',
        description: 'Unlocks Mana generation and basic spells.',
        cost: 100,
        prerequisites: [],
        category: 'magic'
    },
    {
        id: 'ascension',
        name: 'Ascension',
        description: 'Discover the secrets of the Throneforge and ascend to godhood. (Victory Condition)',
        cost: 200,
        prerequisites: ['magic_theory', 'mining', 'archery'],
        category: 'magic'
    },
    {
        id: 'steampunk',
        name: 'Steampunk Mechanics',
        description: 'Unlocks advanced machinery. Exclusive with Divine Magic.',
        cost: 150,
        prerequisites: ['mining'],
        category: 'economy',
        exclusiveWith: ['divine_magic']
    },
    {
        id: 'divine_magic',
        name: 'Divine Magic',
        description: 'Unlocks priestly powers. Exclusive with Steampunk Mechanics.',
        cost: 150,
        prerequisites: ['magic_theory'],
        category: 'magic',
        exclusiveWith: ['steampunk']
    }
] as const;

export interface ResearchSlice extends ResearchState {
    startResearch: (techId: string) => void;
    addResearchPoints: (amount: number) => void;
    boostedTechIds: string[]; // Improvement #63
    triggerEureka: (techId: string) => void;
}



export const createResearchSlice: StateCreator<GameState, [], [], ResearchSlice> = (set) => ({
    availableTechs: transformTechs(INITIAL_TECHS),
    researchedTechIds: [],
    lockedTechIds: [], // Improvement #65
    currentResearchId: null,
    researchProgress: 0,
    boostedTechIds: [],

    triggerEureka: (techId) => set((state) => {
        if (state.researchedTechIds.includes(techId)) return {};
        if (state.boostedTechIds.includes(techId)) return {};

        // Add visual notification later?
        console.log(`EUREKA! Boosted ${techId}`);

        // Immediately add progress if it's the current research? 
        // Or just mark it boosted and reduce cost effectively?
        // Let's mark it as boosted, and in addResearchPoints we check for it, 
        // OR better: Instant progress grant.

        const tech = state.availableTechs.find(t => t.id === techId);
        if (!tech) return {};

        const bonus = Math.floor(tech.cost * ((TECH_EUREKAS[techId]?.bonusPercent || 50) / 100));

        // If currently researching this, add to progress
        if (state.currentResearchId === techId) {
            return {
                boostedTechIds: [...state.boostedTechIds, techId],
                researchProgress: state.researchProgress + bonus
            };
        }

        // If not researching, we still store the boost. 
        // Wait, where is the progress stored for non-active techs?
        // Current implementation only stores 'researchProgress' for the ACTIVE ONE.
        // So we can't pre-fill progress for others unless we change the data model.
        // MVP Solution: 'boostedTechIds' reduces the COST when calculating completion.
        return {
            boostedTechIds: [...state.boostedTechIds, techId]
        };
    }),

    startResearch: (techId) => set((state) => {
        // Validation: Check if prerequisites met?
        // For MVP, just set it.
        return {
            currentResearchId: techId,
            // Don't reset progress if switching back? Or do? Let's reset for now or keep if same.
            researchProgress: state.currentResearchId === techId ? state.researchProgress : 0
        };
    }),

    addResearchPoints: (amount) => set((state) => {
        if (!state.currentResearchId) return {};

        const tech = state.availableTechs.find(t => t.id === state.currentResearchId);
        if (!tech) return {};

        const newProgress = state.researchProgress + amount;

        // Check for boost
        const isBoosted = state.boostedTechIds.includes(tech.id);
        const boostAmount = isBoosted ? (tech.cost * ((TECH_EUREKAS[tech.id]?.bonusPercent || 50) / 100)) : 0;

        // Effective cost is lower? Or we effectively added free progress? 
        // Let's treat boost as having extra "virtual" progress.
        // Completion check:
        if (newProgress + boostAmount >= tech.cost) {
            // Research Complete!
            const updates: Partial<GameState> & { lockedTechIds?: string[] } = {
                researchedTechIds: [...state.researchedTechIds, tech.id],
                currentResearchId: null,
                researchProgress: 0,
            };

            // Lock exclusive techs (Improvement #65)
            // @ts-ignore
            if (tech.exclusiveWith) {
                // @ts-ignore
                updates.lockedTechIds = [...(state.lockedTechIds || []), ...tech.exclusiveWith];
            }

            if (tech.id === 'ascension') {
                updates.gameStatus = 'victory';
            }

            return updates;
        }

        return { researchProgress: newProgress };
    }),
});
