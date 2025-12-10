import React from 'react';

// Improvement #46: Faction Personalities
type FactionPersonality = 'aggressive' | 'scientific' | 'diplomatic' | 'expansionist';

interface Faction {
    id: string;
    name: string;
    emoji: string;
    color: string;
    personality: FactionPersonality;
    status: 'war' | 'neutral' | 'friendly' | 'allied';
    isContacted: boolean;
}

const FACTIONS: Faction[] = [
    { id: 'orcs', name: 'Orc Hordes', emoji: '😈', color: 'red', personality: 'aggressive', status: 'war', isContacted: true },
    { id: 'council', name: 'High Council', emoji: '🧙‍♂️', color: 'blue', personality: 'scientific', status: 'neutral', isContacted: false },
    { id: 'merchants', name: 'Trade Consortium', emoji: '🤝', color: 'amber', personality: 'diplomatic', status: 'friendly', isContacted: true },
    { id: 'empire', name: 'Ironclad Empire', emoji: '⚔️', color: 'slate', personality: 'expansionist', status: 'neutral', isContacted: true },
];

const PERSONALITY_DESCRIPTIONS: Record<FactionPersonality, string> = {
    aggressive: 'Prefers warfare, quick to anger',
    scientific: 'Values research, slower to act',
    diplomatic: 'Seeks trade and alliances',
    expansionist: 'Focuses on territory control',
};

export const DiplomacyPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    return (
        <div className="absolute inset-0 bg-black/80 z-40 flex items-center justify-center backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col p-6 max-h-[80vh]">

                <div className="flex justify-between items-center border-b border-slate-700 pb-4 mb-4">
                    <h2 className="text-2xl font-bold text-amber-100">📜 Diplomacy</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
                </div>

                <div className="space-y-4 overflow-y-auto flex-1">
                    {FACTIONS.map(faction => (
                        <div
                            key={faction.id}
                            className={`bg-slate-800 p-4 rounded-lg flex items-center justify-between ${!faction.isContacted ? 'opacity-50' : ''}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-full bg-${faction.color}-900 flex items-center justify-center text-2xl border-2 border-${faction.color}-700`}>
                                    {faction.emoji}
                                </div>
                                <div>
                                    <h3 className={`font-bold text-${faction.color}-100`}>{faction.name}</h3>
                                    <p className={`text-xs text-${faction.color}-400`}>
                                        {faction.status === 'war' ? '⚔️ At War' : faction.status === 'allied' ? '🤝 Allied' : faction.status === 'friendly' ? '😊 Friendly' : '😐 Neutral'}
                                    </p>
                                    {/* Improvement #46: Show Personality */}
                                    <p className="text-[10px] text-slate-500 mt-1 italic">
                                        {PERSONALITY_DESCRIPTIONS[faction.personality]}
                                    </p>
                                </div>
                            </div>
                            {faction.isContacted ? (
                                <div className="flex gap-2 flex-wrap justify-end">
                                    {faction.status === 'war' && (
                                        <button className="px-3 py-1 bg-green-900/30 hover:bg-green-800/50 text-green-400 text-xs rounded border border-green-800">Offer Peace</button>
                                    )}
                                    {faction.status === 'friendly' && (
                                        <>
                                            <button className="px-3 py-1 bg-amber-900/30 hover:bg-amber-800/50 text-amber-400 text-xs rounded border border-amber-800">Trade (+5 Gold)</button>
                                            {/* Improvement #48: Alliances */}
                                            <button className="px-3 py-1 bg-purple-900/30 hover:bg-purple-800/50 text-purple-400 text-xs rounded border border-purple-800">Form Alliance</button>
                                            {/* Improvement #58: Open Borders */}
                                            <button className="px-3 py-1 bg-teal-900/30 hover:bg-teal-800/50 text-teal-400 text-xs rounded border border-teal-800" title="Allow movement through each other's territory">Open Borders</button>
                                        </>
                                    )}
                                    {faction.status === 'allied' && (
                                        <button className="px-3 py-1 bg-purple-900/50 text-purple-200 text-xs rounded border border-purple-500 cursor-default" disabled>Allied ✓</button>
                                    )}
                                    {faction.status !== 'war' && faction.status !== 'allied' && (
                                        <button className="px-3 py-1 bg-red-900/30 hover:bg-red-800/50 text-red-400 text-xs rounded border border-red-800">Declare War</button>
                                    )}
                                    {faction.status === 'neutral' && (
                                        <>
                                            <button className="px-3 py-1 bg-blue-900/30 hover:bg-blue-800/50 text-blue-400 text-xs rounded border border-blue-800">Improve Relations</button>
                                            {/* Improvement #57: Embassy Actions */}
                                            <button className="px-3 py-1 bg-indigo-900/30 hover:bg-indigo-800/50 text-indigo-400 text-xs rounded border border-indigo-800" title="Build Embassy: +1 Relations per turn">Build Embassy</button>
                                        </>
                                    )}
                                    {/* Improvement #53: Peace Treaties (shown during war) */}
                                    {faction.status === 'war' && (
                                        <button className="px-3 py-1 bg-emerald-900/30 hover:bg-emerald-800/50 text-emerald-400 text-xs rounded border border-emerald-800" title="Negotiate end to war">Offer Peace Treaty</button>
                                    )}
                                </div>
                            ) : (
                                <div className="text-xs text-slate-500 italic">Contact not established</div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-6 text-center text-xs text-slate-500">
                    AI factions have distinct personalities that affect their behavior.
                </div>
            </div>
        </div>
    );
};
