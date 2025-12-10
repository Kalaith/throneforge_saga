import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { cn } from '../../utils/cn';
import type { Technology } from '../../types/game';

interface ResearchPanelProps {
    onClose: () => void;
}

export const ResearchPanel: React.FC<ResearchPanelProps> = ({ onClose }) => {
    const { availableTechs, researchedTechIds, lockedTechIds, currentResearchId, researchProgress, startResearch } = useGameStore();

    const getStatus = (tech: Technology) => {
        if (researchedTechIds.includes(tech.id)) return 'researched';
        if ((lockedTechIds || []).includes(tech.id)) return 'exclusive_locked'; // Improvement #65
        if (currentResearchId === tech.id) return 'researching';

        // Check prerequisites
        const prereqsMet = tech.prerequisites.every(id => researchedTechIds.includes(id));
        if (!prereqsMet) return 'locked';

        return 'available';
    };

    return (
        <div className="absolute inset-0 bg-black/80 z-40 flex items-center justify-center backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative w-full max-w-3xl h-[80vh] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-slate-700 bg-slate-800 rounded-t-xl">
                    <h2 className="text-2xl font-bold text-purple-400 flex items-center gap-3">
                        🧪 Research Lab
                        {currentResearchId && (
                            <span className="text-sm font-normal text-slate-400 ml-4">
                                Researching: <span className="text-white font-bold">{availableTechs.find(t => t.id === currentResearchId)?.name}</span>
                                ({researchProgress} / {availableTechs.find(t => t.id === currentResearchId)?.cost})
                            </span>
                        )}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        ✕
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {availableTechs.map(tech => {
                        const status = getStatus(tech);
                        const isCurrent = currentResearchId === tech.id;

                        return (
                            <div
                                key={tech.id}
                                className={cn(
                                    "p-4 rounded-lg border flex flex-col gap-2 transition-all",
                                    status === 'researched' ? "bg-green-900/30 border-green-800 opacity-70" :
                                        status === 'researching' ? "bg-purple-900/30 border-purple-500 ring-1 ring-purple-500" :
                                            status === 'locked' ? "bg-slate-800/50 border-slate-800 opacity-50 cursor-not-allowed" :
                                                status === 'exclusive_locked' ? "bg-slate-900/80 border-slate-900 opacity-30 cursor-not-allowed grayscale" :
                                                    "bg-slate-800 border-slate-700 hover:border-purple-400/50 hover:bg-slate-800/80 cursor-pointer"
                                )}
                                onClick={() => {
                                    if (status === 'available' || status === 'researching') {
                                        startResearch(tech.id);
                                    }
                                }}
                            >
                                <div className="flex justify-between items-start">
                                    <h3 className={cn("font-bold",
                                        status === 'researched' ? "text-green-400" :
                                            status === 'researching' ? "text-purple-300" :
                                                "text-slate-200"
                                    )}>{tech.name}</h3>
                                    <span className="text-xs bg-slate-950 px-2 py-1 rounded text-slate-400">
                                        {status === 'researched' ? 'Done' : `${tech.cost} Sci`}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-400">{tech.description}</p>

                                {status === 'locked' && (
                                    <div className="text-xs text-red-400 mt-2">
                                        Requires: {tech.prerequisites.map(id => availableTechs.find(t => t.id === id)?.name).join(', ')}
                                    </div>
                                )}
                                {status === 'exclusive_locked' && (
                                    <div className="text-xs text-slate-500 italic mt-2">
                                        LOCKED: Exclusive path not chosen.
                                    </div>
                                )}

                                {isCurrent && (
                                    <div className="w-full h-1 bg-slate-700 rounded-full mt-2 overflow-hidden">
                                        <div className="h-full bg-purple-500 transition-all duration-300" style={{ width: `${Math.min(100, (researchProgress / tech.cost) * 100)}%` }}></div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    );
};
