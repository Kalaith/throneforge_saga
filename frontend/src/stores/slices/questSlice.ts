import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import type { Quest } from '../../types/game';

// Helper to check completion
const checkCompletion = (quest: Quest) => {
    return quest.objectives.every(obj => obj.current >= obj.required);
};

export interface QuestSlice {
    quests: Quest[];
    addQuest: (quest: Quest) => void;
    updateQuestProgress: (type: Quest['objectives'][0]['type'], targetId: string, amount: number) => void;
    claimQuestReward: (questId: string) => void;
}

export const createQuestSlice: StateCreator<GameState, [], [], QuestSlice> = (set) => ({
    quests: [
        {
            id: 'intro_build',
            title: 'Establish a Foothold',
            description: 'Construct a Market to boost your economy.',
            objectives: [
                { type: 'build', targetId: 'market', current: 0, required: 1 }
            ],
            rewards: {
                resource: { gold: 100 }
            },
            isCompleted: false,
            isClaimed: false
        },
        {
            id: 'intro_army',
            title: 'To Arms!',
            description: 'Recruit a Warrior to defend your city.',
            objectives: [
                { type: 'recruit', targetId: 'warrior', current: 0, required: 1 }
            ],
            rewards: {
                resource: { food: 50, production: 50 }
            },
            isCompleted: false,
            isClaimed: false
        }
    ],
    addQuest: (quest) => set(state => ({ quests: [...state.quests, quest] })),
    updateQuestProgress: (type, targetId, amount) => set(state => {
        const newQuests = state.quests.map(quest => {
            if (quest.isCompleted) return quest;

            const newObjectives = quest.objectives.map(obj => {
                if (obj.type === type && (obj.targetId === targetId || obj.targetId === 'any')) {
                    // 'any' wildcard if needed, though specific is better
                    return { ...obj, current: obj.current + amount };
                }
                return obj;
            });

            const updatedQuest = { ...quest, objectives: newObjectives };
            const isCompleted = checkCompletion(updatedQuest);

            return { ...updatedQuest, isCompleted };
        });

        return { quests: newQuests };
    }),
    claimQuestReward: (questId) => set(state => {
        const questIndex = state.quests.findIndex(q => q.id === questId);
        if (questIndex === -1) return {};

        const quest = state.quests[questIndex];
        if (!quest.isCompleted || quest.isClaimed) return {};

        // Apply Rewards
        const newResources = { ...state.resources };
        if (quest.rewards.resource) {
            Object.entries(quest.rewards.resource).forEach(([key, val]) => {
                // @ts-ignore - dynamic key access
                if (val) newResources[key] = (newResources[key] || 0) + val;
            });
        }

        // TODO: Handle tech unlock rewards if any

        const newQuests = [...state.quests];
        newQuests[questIndex] = { ...quest, isClaimed: true };

        return {
            resources: newResources,
            quests: newQuests
        };
    })
});
