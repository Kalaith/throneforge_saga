import React from 'react';
import { cn } from '../../utils/cn';

interface MainLayoutProps {
    children: React.ReactNode;
}

import { useGameStore } from '../../stores/gameStore';
import { CitySidebar } from '../game/CitySidebar';
import { UnitPanel } from '../game/UnitPanel';
import { CombatView } from '../game/CombatView';
import { ResearchPanel } from '../game/ResearchPanel';
import { QuestPanel, VictoryScreen } from '../game/QuestPanel';
import { DiplomacyPanel } from '../game/DiplomacyPanel';

import { GAME_CONFIG } from '../../data/gameConfig';

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const { turn, resources, nextTurn, cities, units, selectedTileId, selectTile, selectUnit, updateResources, addResearchPoints } = useGameStore();

    // Check if selected tile has a city
    const selectedCity = selectedTileId ? Object.values(cities).find(c => c.tileId === selectedTileId) : null;
    const [showResearch, setShowResearch] = React.useState(false);
    const [showDiplomacy, setShowDiplomacy] = React.useState(false);

    const handleCityNav = () => {
        const firstCity = Object.values(cities)[0];
        if (firstCity) {
            selectTile(firstCity.tileId);
        } else {
            // Maybe alert no cities?
        }
    };

    const handleHeroNav = () => {
        const hero = Object.values(units).find(u => u.type === 'hero');
        if (hero) {
            selectUnit(hero.id);
            // Ideally we'd center the camera here too, but camera logic is inside HexGrid via store subscription potentially
        }
    };

    const handleNextTurn = () => {
        nextTurn();
        // Simple resource generation logic
        const cityCount = Object.values(cities).length;
        const goldIncome = GAME_CONFIG.ECONOMY.BASE_GOLD_INCOME + cityCount * GAME_CONFIG.ECONOMY.CITY_GOLD_MULTIPLIER;
        const manaIncome = GAME_CONFIG.ECONOMY.BASE_MANA_INCOME;
        const foodIncome = GAME_CONFIG.ECONOMY.BASE_FOOD_INCOME + cityCount * GAME_CONFIG.ECONOMY.CITY_FOOD_MULTIPLIER;
        const prodIncome = GAME_CONFIG.ECONOMY.BASE_PROD_INCOME + cityCount * GAME_CONFIG.ECONOMY.CITY_PROD_MULTIPLIER;
        const scienceIncome = GAME_CONFIG.ECONOMY.BASE_SCIENCE_INCOME + cityCount * GAME_CONFIG.ECONOMY.CITY_SCIENCE_MULTIPLIER;

        updateResources({
            gold: resources.gold + goldIncome,
            mana: resources.mana + manaIncome,
            food: resources.food + foodIncome,
            production: resources.production + prodIncome,
            science: resources.science + scienceIncome
        });

        addResearchPoints(scienceIncome);

        // Simulate population growth or building progress here later
    };

    return (
        <div className="flex h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
            {/* Sidebar / Navigation */}
            <aside className="w-16 md:w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col p-4 z-20 shadow-xl">
                <div className="mb-8 flex justify-center lg:justify-start items-center">
                    <div className="size-8 rounded bg-indigo-600 mr-0 lg:mr-3 shrink-0"></div>
                    <h1 className="hidden lg:block font-bold text-xl text-indigo-100 tracking-tight">Throneforge</h1>
                </div>

                <nav className="flex flex-col gap-2 flex-1">
                    <NavButton active={!selectedTileId && !showResearch && !showDiplomacy} label="World Map" icon="🗺️" onClick={() => { selectTile(null); selectUnit(null); setShowResearch(false); setShowDiplomacy(false); }} />
                    <NavButton label="City" icon="🏰" onClick={handleCityNav} active={!!selectedCity} />
                    <NavButton label="Heroes" icon="🦸" onClick={handleHeroNav} />
                    <NavButton label="Research" icon="🧪" onClick={() => { setShowResearch(true); setShowDiplomacy(false); }} active={showResearch} />
                    <NavButton label="Diplomacy" icon="📜" onClick={() => { setShowDiplomacy(true); setShowResearch(false); }} active={showDiplomacy} />
                </nav>

                <div className="mt-auto space-y-4">
                    {/* Resource Summary */}
                    <div className="bg-slate-800 p-2 rounded text-xs space-y-1">
                        <div className="flex justify-between text-yellow-400"><span>Gold</span><span>{resources.gold}</span></div>
                        <div className="flex justify-between text-blue-400"><span>Mana</span><span>{resources.mana}</span></div>
                        <div className="flex justify-between text-green-400"><span>Food</span><span>{resources.food}</span></div>
                        <div className="flex justify-between text-amber-500"><span>Prod</span><span>{resources.production}</span></div>
                        <div className="flex justify-between text-purple-400"><span>Sci</span><span>{resources.science}</span></div>
                    </div>

                    <button
                        onClick={handleNextTurn}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors shadow-lg border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
                    >
                        End Turn {turn}
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 relative overflow-hidden bg-slate-950">
                {children}

                {/* Overlay UI for selected City */}
                {selectedCity && (
                    <CitySidebar cityId={selectedCity.id} onClose={() => selectTile(null)} />
                )}

                <UnitPanel />
                <CombatView />
                <QuestPanel />
                {showResearch && <ResearchPanel onClose={() => setShowResearch(false)} />}
                {showDiplomacy && <DiplomacyPanel onClose={() => setShowDiplomacy(false)} />}
                {cities['victory_city'] && <VictoryScreen onClose={() => {/* Dismiss logic if needed */ }} />}
            </main>
        </div>
    );
};

interface NavButtonProps {
    label: string;
    icon: string;
    active?: boolean;
    onClick?: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ label, icon, active, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center p-3 rounded-lg transition-all duration-200 group",
                active ? "bg-indigo-600/20 text-indigo-300" : "hover:bg-slate-800 text-slate-400 hover:text-slate-200"
            )}
            title={label}
        >
            <span className="text-xl group-hover:scale-110 transition-transform">{icon}</span>
            <span className="ml-3 font-medium hidden lg:block">{label}</span>
        </button>
    )
}
