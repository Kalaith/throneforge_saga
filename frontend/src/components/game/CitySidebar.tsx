import React from 'react';
import { useGameStore } from '../../stores/gameStore';
// import { cn } from '../../utils/cn';
import { type Building } from '../../types/game';
import { RecruitButton } from './recruitButton';

interface CitySidebarProps {
    cityId: string;
    onClose: () => void;
}

export const CitySidebar: React.FC<CitySidebarProps> = ({ cityId, onClose }) => {
    const { cities, resources, updateResources, addCity } = useGameStore();
    const city = cities[cityId];

    if (!city) return null;

    const availableBuildings: Building['type'][] = ['market', 'farm', 'mine', 'barracks', 'wall'];

    const handleConstruct = (type: Building['type']) => {
        // Check if building exists to handle UPGRADE (#3 Building Upgrades)
        const existingBuildingIndex = city.buildings.findIndex(b => b.type === type);
        const existingBuilding = city.buildings[existingBuildingIndex];

        let cost = 50;
        let isUpgrade = false;

        if (existingBuilding) {
            cost = 50 * (existingBuilding.level + 1); // Simple scaling
            isUpgrade = true;
        }

        console.log(`Constructing ${type} in ${city.name} (Upgrade: ${isUpgrade})`);

        if (resources.gold >= cost) {
            updateResources({ gold: resources.gold - cost });

            if (isUpgrade) {
                // Upgrade existing
                const updatedBuilding = { ...existingBuilding, level: existingBuilding.level + 1 };
                city.buildings[existingBuildingIndex] = updatedBuilding;
            } else {
                // Build new
                city.buildings.push({
                    id: `${type}_${Date.now()}`,
                    type,
                    name: type.charAt(0).toUpperCase() + type.slice(1),
                    level: 1,
                    maintenanceCost: 1,
                    // Improvement #2: Define Slots
                    specialistSlots: (type === 'library' || type === 'market') ? 1 : 0,
                    specialistType: type === 'library' ? 'scientist' : (type === 'market' ? 'merchant' : undefined),
                    assignedSpecialists: 0
                });
            }

            // Force update (Zustand doesn't deep watch objects unless we replace them)
            addCity({ ...city });
            // Update Quest Progress
            useGameStore.getState().updateQuestProgress('build', type, 1);
        } else {
            alert(`Not enough gold! Need ${cost}`);
        }
    };

    const handleRecruit = (type: string) => {
        const cost = type === 'settler' ? 100 : type === 'warrior' ? 50 : 30;
        if (resources.gold >= cost) {
            updateResources({ gold: resources.gold - cost });
            // Check if tile is empty? For MVP just stack or spawn
            useGameStore.getState().addUnit({
                id: `unit_${Date.now()}`,
                type: type as any,
                name: type.charAt(0).toUpperCase() + type.slice(1),
                playerId: 'player_1',
                tileId: city.tileId,
                level: 1, // Start Level 1 (#16 Veterancy)
                experience: 0,
                stats: {
                    attack: 5,
                    defense: 2,
                    movement: 2,
                    range: 1,
                    health: 50,
                    maxHealth: 50
                },
                movesLeft: 0
            });
            // Update Quest Progress
            useGameStore.getState().updateQuestProgress('recruit', type, 1);
            // Improvement #63: Eureka for Archery
            if (type === 'archer') {
                useGameStore.getState().triggerEureka('archery');
            }
        } else {
            alert("Insufficient resources!");
        }
    };

    return (
        <div className="absolute top-0 right-0 h-full w-80 bg-slate-900 border-l border-slate-700 shadow-2xl z-20 flex flex-col pointer-events-auto">
            {/* Header */}
            <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800">
                <div>
                    <h2 className="text-xl font-bold text-indigo-100">{city.name}</h2>
                    <span className="text-xs text-slate-400">Population: {city.population}</span>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-slate-800 p-2 rounded">
                        <div className="text-slate-500">Food Output</div>
                        <div className="text-green-400 font-mono">+4/turn</div>
                    </div>
                    <div className="bg-slate-800 p-2 rounded">
                        <div className="text-slate-500">Prod Output</div>
                        <div className="text-amber-400 font-mono">+6/turn</div>
                    </div>
                    <div className="bg-slate-800 p-2 rounded">
                        <div className="text-slate-500">Gold Output</div>
                        <div className="text-yellow-400 font-mono">+2/turn</div>
                    </div>
                    <div className="bg-slate-800 p-2 rounded">
                        <div className="text-slate-500">Defense</div>
                        <div className="text-blue-400 font-mono">10</div>
                    </div>
                    <div className="bg-slate-800 p-2 rounded">
                        <div className="text-slate-500">Happiness</div>
                        <div className={`font-mono ${city.happiness >= 10 ? 'text-green-400' : city.happiness < 0 ? 'text-red-400' : 'text-yellow-400'}`}>
                            {city.happiness?.toFixed(1) || 10}
                        </div>
                    </div>
                </div>

                {/* Buildings */}
                <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Buildings</h3>
                    <div className="space-y-2">
                        {city.buildings.length === 0 && <div className="text-slate-500 italic text-sm">No buildings yet.</div>}
                        {city.buildings.map(b => (
                            <div key={b.id} className="bg-slate-800 p-2 rounded flex flex-col gap-2">
                                <div className="flex justify-between items-center">
                                    <span>{b.name}</span>
                                    <span className="text-xs bg-slate-700 px-1 rounded">Lvl {b.level}</span>
                                </div>
                                {/* Improvement #2: Specialist UI */}
                                {b.specialistSlots && b.specialistSlots > 0 && (
                                    <div className="flex items-center gap-2 text-xs bg-slate-900/50 p-1 rounded border border-slate-700/50">
                                        <span className="text-slate-400 w-16">Specialists:</span>
                                        <div className="flex gap-1 flex-1 items-center">
                                            <button
                                                onClick={() => useGameStore.getState().removeSpecialist(city.id, b.id)}
                                                className="w-5 h-5 bg-slate-700 hover:bg-slate-600 rounded text-center flex items-center justify-center font-bold"
                                                disabled={!b.assignedSpecialists}
                                            >-</button>
                                            <span className="text-white font-mono">{b.assignedSpecialists || 0}/{b.specialistSlots}</span>
                                            <button
                                                onClick={() => useGameStore.getState().assignSpecialist(city.id, b.id)}
                                                className="w-5 h-5 bg-indigo-700 hover:bg-indigo-600 rounded text-center flex items-center justify-center font-bold"
                                                disabled={(b.assignedSpecialists || 0) >= b.specialistSlots}
                                            >+</button>
                                        </div>
                                        <span className={b.specialistType === 'scientist' ? "text-blue-400" : "text-yellow-400"}>
                                            +{b.specialistType === 'scientist' ? '3 Sci' : '5 Gold'}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Construction Queue */}
                <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Construction</h3>
                    <div className="grid grid-cols-2 gap-2">
                        {availableBuildings.map(bType => {
                            const existing = city.buildings.find(b => b.type === bType);
                            const cost = existing ? 50 * (existing.level + 1) : 50;
                            const label = existing ? `Upgrade ${bType} (Lvl ${existing.level + 1})` : `Build ${bType}`;

                            return (
                                <button
                                    key={bType}
                                    onClick={() => handleConstruct(bType)}
                                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 p-2 rounded text-left transition-colors"
                                >
                                    <div className="font-bold flex items-center gap-2 capitalize text-sm">
                                        {label}
                                    </div>
                                    <div className="text-xs text-yellow-500 mt-1">{cost} Gold</div>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Recruitment Queue */}
                <div>
                    <h3 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wider">Recruitment</h3>
                    <div className="grid grid-cols-2 gap-2">
                        {useGameStore.getState().researchedTechIds.includes('basic_warfare') ? (
                            <RecruitButton label="Warrior" cost={50} icon="⚔️" onClick={() => handleRecruit('warrior')} />
                        ) : (
                            <div className="bg-slate-800/50 p-2 rounded border border-slate-700/50 flex flex-col items-center justify-center opacity-50 cursor-not-allowed">
                                <span className="text-xl grayscale opacity-50">⚔️</span>
                                <span className="text-xs font-bold text-slate-500">Locked (Tech)</span>
                            </div>
                        )}

                        {useGameStore.getState().researchedTechIds.includes('archery') ? (
                            <RecruitButton label="Archer" cost={40} icon="🏹" onClick={() => handleRecruit('archer')} />
                        ) : (
                            <div className="bg-slate-800/50 p-2 rounded border border-slate-700/50 flex flex-col items-center justify-center opacity-50 cursor-not-allowed">
                                <span className="text-xl grayscale opacity-50">🏹</span>
                                <span className="text-xs font-bold text-slate-500">Locked (Tech)</span>
                            </div>
                        )}

                        <RecruitButton label="Scout" cost={30} icon="👁️" onClick={() => handleRecruit('scout')} />
                        <RecruitButton label="Settler" cost={100} icon="🏳️" onClick={() => handleRecruit('settler')} />
                    </div>
                </div>
            </div>
        </div>
    );
};
