import type { StateCreator } from 'zustand';
import type { GameState } from '../gameStore';
import { GAME_CONFIG } from '../../data/gameConfig';

// Improvement #49: Spy System
export interface Spy {
    id: string;
    name: string;
    playerId: string;
    level: number;
    experience: number;
    currentCityId?: string;
    currentMission?: {
        missionId: string;
        targetCityId: string;
        turnsRemaining: number;
    };
    status: 'idle' | 'traveling' | 'embedded' | 'on_mission' | 'captured';
}

export interface SpySlice {
    spies: Record<string, Spy>;

    recruitSpy: (cityId: string) => boolean;
    assignSpy: (spyId: string, targetCityId: string) => void;
    startMission: (spyId: string, missionId: string) => boolean;
    processSpyMissions: () => void;
    getSpyInCity: (cityId: string) => Spy | undefined;
}

export const createSpySlice: StateCreator<GameState, [], [], SpySlice> = (set, get) => ({
    spies: {},

    recruitSpy: (cityId) => {
        const state = get();
        const cost = GAME_CONFIG.SPY_SYSTEM.SPY_COST;

        if (state.resources.gold < cost) return false;

        const spyId = `spy_${Date.now()}`;
        const spyNames = ['Shadow', 'Ghost', 'Whisper', 'Phantom', 'Shade'];
        const randomName = spyNames[Math.floor(Math.random() * spyNames.length)];

        set((s) => ({
            resources: { ...s.resources, gold: s.resources.gold - cost },
            spies: {
                ...s.spies,
                [spyId]: {
                    id: spyId,
                    name: `Agent ${randomName}`,
                    playerId: s.currentPlayerId,
                    level: 1,
                    experience: 0,
                    currentCityId: cityId,
                    status: 'idle'
                }
            }
        }));

        state.addNotification?.(`🕵️ New spy recruited: Agent ${randomName}`);
        return true;
    },

    assignSpy: (spyId, targetCityId) => {
        set((state) => {
            const spy = state.spies[spyId];
            if (!spy || spy.status === 'on_mission') return {};

            return {
                spies: {
                    ...state.spies,
                    [spyId]: {
                        ...spy,
                        currentCityId: targetCityId,
                        status: 'traveling',
                        currentMission: undefined
                    }
                }
            };
        });
    },

    startMission: (spyId, missionId) => {
        const spy = get().spies[spyId];
        if (!spy || spy.status !== 'embedded' || !spy.currentCityId) return false;

        const mission = GAME_CONFIG.SPY_SYSTEM.MISSIONS.find(m => m.id === missionId);
        if (!mission) return false;

        set((state) => ({
            spies: {
                ...state.spies,
                [spyId]: {
                    ...spy,
                    status: 'on_mission',
                    currentMission: {
                        missionId,
                        targetCityId: spy.currentCityId!,
                        turnsRemaining: mission.duration
                    }
                }
            }
        }));

        return true;
    },

    processSpyMissions: () => {
        set((state) => {
            const newSpies = { ...state.spies };
            const notifications: string[] = [];

            Object.values(newSpies).forEach(spy => {
                if (spy.playerId !== state.currentPlayerId) return;

                // Handle traveling -> embedded
                if (spy.status === 'traveling') {
                    newSpies[spy.id] = { ...spy, status: 'embedded' };
                    return;
                }

                // Handle missions
                if (spy.status === 'on_mission' && spy.currentMission) {
                    const mission = GAME_CONFIG.SPY_SYSTEM.MISSIONS.find(
                        m => m.id === spy.currentMission!.missionId
                    );

                    if (!mission) return;

                    const turnsLeft = spy.currentMission.turnsRemaining - 1;

                    if (turnsLeft <= 0) {
                        // Mission complete - check success
                        const targetCity = state.cities[spy.currentMission.targetCityId];
                        const detectionModifier = (targetCity?.spyDetectionLevel || 0) * 2;
                        const successChance = mission.successRate - detectionModifier +
                            (spy.level * Math.abs(GAME_CONFIG.SPY_SYSTEM.DETECTION_PER_SPY_LEVEL));

                        const roll = Math.random() * 100;

                        if (roll < successChance) {
                            notifications.push(`🕵️ ${spy.name} completed ${mission.name} successfully!`);
                            newSpies[spy.id] = {
                                ...spy,
                                status: 'embedded',
                                currentMission: undefined,
                                experience: spy.experience + 20,
                                level: spy.experience + 20 >= spy.level * 50 ? spy.level + 1 : spy.level
                            };
                        } else {
                            // Failed - chance to be captured
                            const captureChance = GAME_CONFIG.SPY_SYSTEM.DETECTION_BASE + detectionModifier;
                            if (Math.random() * 100 < captureChance) {
                                notifications.push(`🚨 ${spy.name} was captured during ${mission.name}!`);
                                newSpies[spy.id] = { ...spy, status: 'captured', currentMission: undefined };
                            } else {
                                notifications.push(`⚠️ ${spy.name} failed ${mission.name} but escaped.`);
                                newSpies[spy.id] = { ...spy, status: 'embedded', currentMission: undefined };
                            }
                        }
                    } else {
                        newSpies[spy.id] = {
                            ...spy,
                            currentMission: { ...spy.currentMission, turnsRemaining: turnsLeft }
                        };
                    }
                }
            });

            // Add notifications
            notifications.forEach(msg => state.addNotification?.(msg));

            return { spies: newSpies };
        });
    },

    getSpyInCity: (cityId) => {
        const state = get();
        return Object.values(state.spies).find(
            spy => spy.currentCityId === cityId && spy.playerId === state.currentPlayerId
        );
    }
});
