import React, { useState } from 'react';
import { useGameStore } from '../../stores/gameStore';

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

type TabType = 'factions' | 'trade' | 'citystates';

export const DiplomacyPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [activeTab, setActiveTab] = useState<TabType>('factions');
    const { cities, tradeRoutes, cityStates, createTradeRoute, cancelTradeRoute, gainInfluence, getCityStateBonus, resources } = useGameStore();
    const [selectedFromCity, setSelectedFromCity] = useState<string | null>(null);

    const cityList = Object.values(cities);
    const cityStateList = Object.values(cityStates);

    // Calculate total trade income
    const totalTradeIncome = tradeRoutes.reduce((sum, route) => sum + (route.isActive ? route.goldPerTurn : 0), 0);

    return (
        <div className="absolute inset-0 bg-black/80 z-40 flex items-center justify-center backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col p-6 max-h-[80vh]">

                <div className="flex justify-between items-center border-b border-slate-700 pb-4 mb-4">
                    <h2 className="text-2xl font-bold text-amber-100">📜 Diplomacy & Trade</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mb-4">
                    {(['factions', 'trade', 'citystates'] as TabType[]).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                                }`}
                        >
                            {tab === 'factions' ? '🏴 Factions' : tab === 'trade' ? '🛒 Trade Routes' : '🏛️ City States'}
                        </button>
                    ))}
                </div>

                <div className="space-y-4 overflow-y-auto flex-1">
                    {/* Factions Tab */}
                    {activeTab === 'factions' && FACTIONS.map(faction => (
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

                    {/* Trade Routes Tab - Improvement #6 */}
                    {activeTab === 'trade' && (
                        <div className="space-y-4">
                            {/* Trade Summary */}
                            <div className="bg-gradient-to-r from-amber-900/30 to-yellow-900/30 p-4 rounded-lg border border-amber-700/50">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="font-bold text-amber-100">📦 Trade Overview</h3>
                                        <p className="text-xs text-amber-400">Active routes generate gold each turn</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold text-yellow-400">+{totalTradeIncome}</div>
                                        <div className="text-xs text-yellow-600">Gold/turn</div>
                                    </div>
                                </div>
                            </div>

                            {/* Establish New Route */}
                            <div className="bg-slate-800 p-4 rounded-lg">
                                <h4 className="font-bold text-slate-200 mb-3">🛤️ Establish Trade Route</h4>
                                <div className="flex gap-2 items-center flex-wrap">
                                    <select
                                        value={selectedFromCity || ''}
                                        onChange={(e) => setSelectedFromCity(e.target.value || null)}
                                        className="bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm"
                                    >
                                        <option value="">Select origin city...</option>
                                        {cityList.map(city => (
                                            <option key={city.id} value={city.id}>{city.name}</option>
                                        ))}
                                    </select>
                                    <span className="text-slate-500">→</span>
                                    {cityList.filter(c => c.id !== selectedFromCity).map(city => (
                                        <button
                                            key={city.id}
                                            onClick={() => {
                                                if (selectedFromCity) {
                                                    createTradeRoute(selectedFromCity, city.id);
                                                    setSelectedFromCity(null);
                                                }
                                            }}
                                            disabled={!selectedFromCity || resources.gold < 25}
                                            className="px-3 py-2 bg-amber-900/40 hover:bg-amber-800/60 text-amber-300 text-sm rounded border border-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {city.name} (25 💰)
                                        </button>
                                    ))}
                                </div>
                                {cityList.length < 2 && (
                                    <p className="text-xs text-slate-500 mt-2 italic">Need at least 2 cities to establish trade routes.</p>
                                )}
                            </div>

                            {/* Active Routes */}
                            <div className="space-y-2">
                                <h4 className="font-bold text-slate-200">📜 Active Trade Routes ({tradeRoutes.length})</h4>
                                {tradeRoutes.length === 0 ? (
                                    <p className="text-sm text-slate-500 italic">No active trade routes.</p>
                                ) : (
                                    tradeRoutes.map(route => {
                                        const fromCity = cities[route.fromCityId];
                                        const toCity = cities[route.toCityId];
                                        return (
                                            <div key={route.id} className="bg-slate-800 p-3 rounded-lg flex justify-between items-center">
                                                <div>
                                                    <span className="font-medium">{fromCity?.name || '?'}</span>
                                                    <span className="text-slate-500 mx-2">↔</span>
                                                    <span className="font-medium">{toCity?.name || '?'}</span>
                                                    <span className="text-xs text-slate-500 ml-2">({route.turnsRemaining} turns left)</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-yellow-400 font-bold">+{route.goldPerTurn} 💰</span>
                                                    <button
                                                        onClick={() => cancelTradeRoute(route.id)}
                                                        className="text-red-400 hover:text-red-300 text-xs"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}

                    {/* City States Tab - Improvement #50 */}
                    {activeTab === 'citystates' && (
                        <div className="space-y-4">
                            <div className="bg-gradient-to-r from-purple-900/30 to-indigo-900/30 p-4 rounded-lg border border-purple-700/50">
                                <h3 className="font-bold text-purple-100">🏛️ City States</h3>
                                <p className="text-xs text-purple-400">Gain influence with minor factions to receive bonuses</p>
                            </div>

                            {cityStateList.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-slate-500">No city states discovered yet.</p>
                                    <button
                                        onClick={() => useGameStore.getState().initializeCityStates(3)}
                                        className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded text-sm"
                                    >
                                        Initialize City States (Debug)
                                    </button>
                                </div>
                            ) : (
                                cityStateList.map(cs => {
                                    const playerInfluence = cs.influence['player_1'] || 0;
                                    const hasBonus = cs.bonusActive['player_1'] || false;
                                    const bonus = getCityStateBonus(cs.id);

                                    return (
                                        <div key={cs.id} className={`bg-slate-800 p-4 rounded-lg border ${hasBonus ? 'border-green-600' : 'border-slate-700'}`}>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="font-bold text-lg">
                                                        {cs.type === 'militaristic' && '⚔️ '}
                                                        {cs.type === 'cultural' && '🎭 '}
                                                        {cs.type === 'scientific' && '🔬 '}
                                                        {cs.type === 'mercantile' && '💰 '}
                                                        {cs.name}
                                                    </h4>
                                                    <p className="text-xs text-slate-400 capitalize">{cs.type} City State</p>
                                                    <p className="text-xs text-slate-500 mt-1">Bonus: {bonus}</p>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm text-slate-400">Influence</div>
                                                    <div className={`text-xl font-bold ${hasBonus ? 'text-green-400' : 'text-slate-300'}`}>
                                                        {playerInfluence}/60
                                                    </div>
                                                    {hasBonus && <span className="text-xs text-green-400">✓ Ally</span>}
                                                </div>
                                            </div>

                                            {/* Influence Bar */}
                                            <div className="mt-3 w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full transition-all duration-300 ${hasBonus ? 'bg-green-500' : 'bg-indigo-500'}`}
                                                    style={{ width: `${Math.min(100, (playerInfluence / 60) * 100)}%` }}
                                                />
                                            </div>

                                            <div className="mt-3 flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        if (resources.gold >= 20) {
                                                            useGameStore.getState().updateResources({ gold: resources.gold - 20 });
                                                            gainInfluence(cs.id, 'player_1', 10);
                                                        }
                                                    }}
                                                    disabled={resources.gold < 20}
                                                    className="px-3 py-1 bg-yellow-900/40 hover:bg-yellow-800/60 text-yellow-300 text-xs rounded border border-yellow-700 disabled:opacity-50"
                                                >
                                                    Gift Gold (+10 inf, 20 💰)
                                                </button>
                                                <button
                                                    onClick={() => gainInfluence(cs.id, 'player_1', 5)}
                                                    className="px-3 py-1 bg-blue-900/40 hover:bg-blue-800/60 text-blue-300 text-xs rounded border border-blue-700"
                                                >
                                                    Send Envoy (+5 inf)
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    )}
                </div>

                <div className="mt-6 text-center text-xs text-slate-500">
                    AI factions have distinct personalities that affect their behavior.
                </div>
            </div>
        </div>
    );
};
