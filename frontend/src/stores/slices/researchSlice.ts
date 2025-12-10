import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { ResearchState } from '../../types/game';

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
    }
] as const;

export interface ResearchSlice extends ResearchState {
    startResearch: (techId: string) => void;
    addResearchPoints: (amount: number) => void;
}

export const createResearchSlice: StateCreator<GameState, [], [], ResearchSlice> = (set) => ({
    availableTechs: [...INITIAL_TECHS],
    researchedTechIds: [],
    currentResearchId: null,
    researchProgress: 0,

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

        if (newProgress >= tech.cost) {
            // Research Complete!
            return {
                researchedTechIds: [...state.researchedTechIds, tech.id],
                currentResearchId: null,
                researchProgress: 0,
                // Maybe add a log or notification here?
            };
        }

        return { researchProgress: newProgress };
    }),
});
