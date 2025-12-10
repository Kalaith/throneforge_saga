import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { cn } from '../../utils/cn';

export const QuestPanel: React.FC = () => {
    const { quests, claimQuestReward } = useGameStore();

    if (quests.length === 0) return null;

    // Filter displayed quests (only incomplete or completed but unclaimed)
    const activeQuests = quests.filter(q => !q.isClaimed);

    if (activeQuests.length === 0) return null;

    return (
        <div className="absolute top-20 right-4 w-64 flex flex-col gap-2 z-30 pointer-events-auto">
            {activeQuests.map(quest => (
                <div
                    key={quest.id}
                    className={cn(
                        "p-3 rounded-lg border shadow-lg transition-all animate-in slide-in-from-right",
                        quest.isCompleted
                            ? "bg-gradient-to-r from-yellow-900/90 to-amber-900/90 border-yellow-500/50"
                            : "bg-slate-900/90 border-slate-700/50 backdrop-blur-sm"
                    )}
                >
                    <div className="flex justify-between items-start mb-1">
                        <h4 className={cn("font-bold text-sm", quest.isCompleted ? "text-yellow-200" : "text-slate-200")}>
                            {quest.isCompleted && "✨ "}
                            {quest.title}
                        </h4>
                        {quest.isCompleted && (
                            <button
                                onClick={() => claimQuestReward(quest.id)}
                                className="text-xs bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-2 py-1 rounded animate-pulse"
                            >
                                Claim
                            </button>
                        )}
                    </div>
                    <p className="text-xs text-slate-400 mb-2">{quest.description}</p>

                    {/* Objectives */}
                    <div className="space-y-1">
                        {quest.objectives.map((obj, i) => (
                            <div key={i} className="flex justify-between text-[10px] text-slate-500">
                                <span>{obj.type} {obj.targetId}</span>
                                <span className={cn(obj.current >= obj.required && "text-green-400")}>
                                    {obj.current}/{obj.required}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export const VictoryScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <div className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center animate-in zoom-in duration-500">
        <div className="bg-gradient-to-b from-yellow-900 to-amber-900 p-8 rounded-xl border-4 border-yellow-500 shadow-2xl text-center max-w-lg">
            <div className="text-6xl mb-4">👑</div>
            <h1 className="text-4xl font-bold text-yellow-200 mb-2">VICTORY!</h1>
            <p className="text-yellow-100 mb-6">You have conquered the realm and proven your worth as the High King of the Throneforge.</p>
            <button onClick={onClose} className="px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded shadow-lg transition-transform hover:scale-105">
                Continue Reign
            </button>
        </div>
    </div>
);
