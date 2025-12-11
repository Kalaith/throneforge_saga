import React from 'react';
import { cn } from '../../utils/cn';
import { getNeighbors, getHexId } from '../../utils/hexUtils';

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
import { CombatConfirmDialog } from '../game/CombatConfirmDialog';
import { GameMenu, MenuButton } from '../game/GameMenu';
import { AdvisorPanel, NotificationStack } from '../game/AdvisorPanel';
import { getTotalBuildingBonuses, getCityBuildingBonuses, processPopulationGrowth } from '../../services/buildingEffects';

import { GAME_CONFIG } from '../../data/gameConfig';

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const { turn, resources, nextTurn, cities, units, selectedTileId, selectTile, selectUnit, updateResources, addResearchPoints, updateCity } = useGameStore();

    // Check if selected tile has a city
    const selectedCity = selectedTileId ? Object.values(cities).find(c => c.tileId === selectedTileId) : null;
    const [showResearch, setShowResearch] = React.useState(false);
    const [showDiplomacy, setShowDiplomacy] = React.useState(false);
    const [showGameMenu, setShowGameMenu] = React.useState(false);

    // Deconstruct for easier access
    const { isGoldenAge, goldenAgeTurnsLeft, goldenAgePoints, selectedUnitId } = useGameStore();

    // Improvement #77: Keyboard Shortcuts
    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore if typing in input
            if ((e.target as HTMLElement).tagName === 'INPUT') return;

            switch (e.key.toLowerCase()) {
                case 'enter':
                case ' ':
                    if (!e.shiftKey) handleNextTurn();
                    break;
                case 'c':
                    handleCityNav();
                    break;
                case 'h':
                    handleHeroNav();
                    break;
                case 'r':
                    setShowResearch(prev => !prev);
                    setShowDiplomacy(false);
                    break;
                case 'd':
                    setShowDiplomacy(prev => !prev);
                    setShowResearch(false);
                    break;
                case 'escape':
                    // Toggle game menu on ESC
                    if (showResearch || showDiplomacy) {
                        setShowResearch(false);
                        setShowDiplomacy(false);
                    } else {
                        setShowGameMenu(prev => !prev);
                    }
                    selectTile(null);
                    selectUnit(null);
                    setShowResearch(false);
                    setShowDiplomacy(false);
                    break;
                case 'a':
                    // Attack with selected unit
                    if (selectedUnitId) {
                        useGameStore.getState().toggleCombatTargeting();
                    }
                    break;
                case 'z':
                    // Improvement #71: Undo
                    useGameStore.getState().undoLastMove();
                    break;
                case 'n':
                    // Improvement #73: Next unit
                    useGameStore.getState().selectNextUnit();
                    break;
                case 'f5':
                    // Improvement #72: Quick Save
                    e.preventDefault();
                    localStorage.setItem('throneforge_quicksave', JSON.stringify(useGameStore.getState()));
                    useGameStore.getState().addNotification('Game saved!');
                    break;
                case 'f9':
                    // Improvement #72: Quick Load
                    e.preventDefault();
                    const saved = localStorage.getItem('throneforge_quicksave');
                    if (saved) {
                        const state = JSON.parse(saved);
                        useGameStore.setState(state);
                        useGameStore.getState().addNotification('Game loaded!');
                    }
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedUnitId]);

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

        // --- AUTO EXPLORE LOGIC (Improvement #51) ---
        // Move units with auto-explore enabled using their newly refreshed moves
        // We use getState() to ensure we have the very latest state after nextTurn()
        const currentState = useGameStore.getState();
        const currentUnits = currentState.units;
        const currentTiles = currentState.tiles;

        Object.values(currentUnits).forEach(unit => {
            if (unit.isAutoExploring && unit.movesLeft > 0) {
                const tile = currentTiles[unit.tileId];
                if (!tile) return;

                const neighbors = getNeighbors(tile.coordinates);
                let bestTargetId: string | null = null;

                // 1. Prioritize Unexplored
                const unexplored = neighbors.find(n => {
                    const id = getHexId(n);
                    return currentTiles[id] && !currentTiles[id].isExplored;
                });

                if (unexplored) {
                    bestTargetId = getHexId(unexplored);
                } else {
                    // 2. Random valid move (wandering)
                    const validNeighbors = neighbors.filter(n => {
                        const id = getHexId(n);
                        // Check if tile exists and is not water (unless boat? MVP: water is wall)
                        const t = currentTiles[id];
                        return t && t.terrain.type !== 'water';
                    });

                    if (validNeighbors.length > 0) {
                        const random = validNeighbors[Math.floor(Math.random() * validNeighbors.length)];
                        bestTargetId = getHexId(random);
                    }
                }

                if (bestTargetId) {
                    currentState.moveUnit(unit.id, bestTargetId);

                    // Improvement #63: Trigger Eureka if we auto-explore onto a luxury
                    const newTile = currentState.tiles[bestTargetId];
                    if (newTile && (newTile.luxuryResource === 'gold_ore' || newTile.luxuryResource === 'gems')) {
                        currentState.triggerEureka('mining');
                    }
                    if (newTile && newTile.isNaturalWonder) {
                        currentState.triggerEureka('magic_theory'); // Improvement #63
                    }

                    // Re-enable auto-explore because moveUnit disables it by default (we need to override that or just re-enable it)
                    // Actually moveUnit in slice sets isAutoExploring = false. 
                    // Use a hack or update slice to allow "silent" moves?
                    // Better: Update slice to have "moveUnit(id, target, isAutoResponse?)"
                    // For now, simpler: Just set it back to true
                    useGameStore.getState().toggleAutoExplore(unit.id); // Toggle back on (false->true)
                }
            }
        });


        // === PHASE 3: ECONOMY & PROGRESSION ===

        // Calculate Building Bonuses
        const buildingBonuses = getTotalBuildingBonuses(cities);

        // Calculate base incomes
        const playerCities = Object.values(cities).filter(c => c.playerId === 'player_1');
        const cityCount = playerCities.length;

        // Calculate Specialist Yields (Improvement #2)
        let specialistScience = 0;
        let specialistGold = 0;

        playerCities.forEach(city => {
            city.buildings.forEach(b => {
                const assigned = b.assignedSpecialists || 0;
                if (assigned > 0) {
                    if (b.specialistType === 'scientist') specialistScience += (assigned * 3);
                    if (b.specialistType === 'merchant') specialistGold += (assigned * 5);
                }
            });
        });

        // Base income + building bonuses
        let goldIncome = GAME_CONFIG.ECONOMY.BASE_GOLD_INCOME +
            cityCount * GAME_CONFIG.ECONOMY.CITY_GOLD_MULTIPLIER +
            specialistGold +
            buildingBonuses.gold;

        let scienceIncome = GAME_CONFIG.ECONOMY.BASE_SCIENCE_INCOME +
            cityCount * GAME_CONFIG.ECONOMY.CITY_SCIENCE_MULTIPLIER +
            specialistScience +
            buildingBonuses.science;

        let foodIncome = GAME_CONFIG.ECONOMY.BASE_FOOD_INCOME +
            cityCount * GAME_CONFIG.ECONOMY.CITY_FOOD_MULTIPLIER +
            buildingBonuses.food;

        let prodIncome = GAME_CONFIG.ECONOMY.BASE_PROD_INCOME +
            cityCount * GAME_CONFIG.ECONOMY.CITY_PROD_MULTIPLIER +
            buildingBonuses.production;

        const manaIncome = GAME_CONFIG.ECONOMY.BASE_MANA_INCOME;

        // Apply percentage bonuses from buildings
        goldIncome = Math.floor(goldIncome * (1 + buildingBonuses.goldPercent / 100));
        scienceIncome = Math.floor(scienceIncome * (1 + buildingBonuses.sciencePercent / 100));
        prodIncome = Math.floor(prodIncome * (1 + buildingBonuses.productionPercent / 100));

        // === POPULATION GROWTH ===
        playerCities.forEach(city => {
            const cityBonuses = getCityBuildingBonuses(city);
            const cityFoodIncome = GAME_CONFIG.ECONOMY.BASE_FOOD_INCOME +
                city.population +
                cityBonuses.food;

            const currentFoodStockpile = city.foodStockpile || 0;
            const growthResult = processPopulationGrowth(city, cityFoodIncome, currentFoodStockpile);

            // Update city if population changed
            if (growthResult.grewThisTurn || growthResult.starvedThisTurn || growthResult.foodSurplus !== currentFoodStockpile) {
                updateCity(city.id, {
                    population: growthResult.newPopulation,
                    foodStockpile: growthResult.foodSurplus,
                });

                if (growthResult.grewThisTurn) {
                    useGameStore.getState().addNotification(`🎉 ${city.name} grew to size ${growthResult.newPopulation}!`);
                } else if (growthResult.starvedThisTurn) {
                    useGameStore.getState().addNotification(`⚠️ ${city.name} lost population due to starvation!`);
                }
            }
        });

        // Update global resources
        updateResources({
            gold: resources.gold + goldIncome,
            mana: resources.mana + manaIncome,
            food: resources.food + foodIncome,
            production: resources.production + prodIncome,
            science: resources.science + scienceIncome
        });

        // Add research points
        addResearchPoints(scienceIncome);

        // --- ECONOMY UPDATE (Improvements #9, #12) ---
        let totalMaintenance = 0;
        let corruptionCost = 0;

        // 1. Calculate Corruption
        if (cityCount > GAME_CONFIG.CORRUPTION.START_CITY_COUNT) {
            const extraCities = cityCount - GAME_CONFIG.CORRUPTION.START_CITY_COUNT;
            // % calculation of base income? Let's just deduct flat gold for MVP simplicity or % of gross
            // Let's do % of gross gold income
            corruptionCost = (goldIncome * (extraCities * GAME_CONFIG.CORRUPTION.GOLD_PENALTY_PER_EXTRA_CITY));
        }

        // 2. Calculate Building Maintenance
        Object.values(cities).forEach(city => {
            city.buildings.forEach(b => {
                totalMaintenance += (b.level * GAME_CONFIG.MAINTENANCE.BUILDING_COST_PER_LEVEL);
            });
        });

        // 3. Unit Maintenance (Flat estimate for now)
        const unitCount = Object.values(units).length;
        totalMaintenance += (unitCount * GAME_CONFIG.MAINTENANCE.BASE_UNIT_COST);


        // Happiness Update Logic
        // For MVP, happiness decreases by population and increases by base + amenities
        // We modify global gold/science based on average happiness
        let totalHappiness = 0;
        let totalMaxHappiness = 0;

        // Improvement #11: Get tax rate for happiness penalty
        const taxRate = useGameStore.getState().taxRate;
        const taxPenalty = Math.floor((taxRate - 50) / 10); // 50% = no penalty, higher = negative happiness

        Object.values(cities).forEach(city => {
            const happinessCost = city.population * GAME_CONFIG.HAPPINESS.COST_PER_POPULATION;
            const currentHappiness = GAME_CONFIG.HAPPINESS.INITIAL_HAPPINESS + (city.amenities || 0) - happinessCost - taxPenalty;

            updateCity(city.id, { happiness: currentHappiness });

            totalHappiness += currentHappiness;
            totalMaxHappiness += GAME_CONFIG.HAPPINESS.INITIAL_HAPPINESS; // Baseline relative
        });

        // Effect of Global Happiness (Simplification for MVP)
        const avgHappiness = cityCount > 0 ? totalHappiness / cityCount : 0;
        let incomeModifier = 1.0;

        if (avgHappiness > GAME_CONFIG.HAPPINESS.HAPPY_THRESHOLD) {
            incomeModifier = GAME_CONFIG.HAPPINESS.BONUS_MULTIPLIER;
        } else if (avgHappiness < GAME_CONFIG.HAPPINESS.UNHAPPY_THRESHOLD) {
            incomeModifier = GAME_CONFIG.HAPPINESS.PENALTY_MULTIPLIER;
        }

        // Improvement #10: Golden Ages
        // 1. Accumulate points if happy
        let gaPointsThisTurn = 0;
        if (avgHappiness > 0) {
            gaPointsThisTurn = Math.floor(avgHappiness) * GAME_CONFIG.GOLDEN_AGE.POINTS_PER_EXCESS_HAPPINESS;
            // Add points (we can use action or setState directly if exposed)
            useGameStore.getState().addGoldenAgePoints(gaPointsThisTurn);
        }

        // 2. Trigger Golden Age if threshold met
        if (!isGoldenAge && (goldenAgePoints + gaPointsThisTurn) >= GAME_CONFIG.GOLDEN_AGE.THRESHOLD) {
            // Trigger!
            // We need an action to START golden age? Or just set state.
            // addGoldenAgePoints logic in slice didn't reset points or set bool.
            // We should add 'startGoldenAge' action to slice or do manual setState.
            // Manual setState for MVP speed:
            useGameStore.setState({
                isGoldenAge: true,
                goldenAgeTurnsLeft: GAME_CONFIG.GOLDEN_AGE.DURATION,
                goldenAgePoints: 0 // Reset
            });
            alert("GOLDEN AGE STARTED! (+50% Yields)");
        }

        // 3. Apply Golden Age Modifier
        if (isGoldenAge) {
            incomeModifier *= GAME_CONFIG.GOLDEN_AGE.MULTIPLIER;
        }

        // Improvement #6: Process Trade Routes
        const tradeGold = useGameStore.getState().processTradeRoutes();

        // Improvement #50: City State Bonuses
        let cityStateScience = 0;
        let cityStateGold = 0;
        let cityStateGoldenAgePoints = 0;
        const cityStatesData = useGameStore.getState().cityStates;
        Object.values(cityStatesData).forEach(cs => {
            if (cs.bonusActive['player_1']) {
                switch (cs.type) {
                    case 'scientific': cityStateScience += 5; break;
                    case 'mercantile': cityStateGold += 10; break;
                    case 'cultural': cityStateGoldenAgePoints += 3; break;
                    // militaristic handled in combat XP gain
                }
            }
        });

        if (cityStateGoldenAgePoints > 0) {
            useGameStore.getState().addGoldenAgePoints(cityStateGoldenAgePoints);
        }

        // Apply modifiers to Science and Gold
        // Calculate Net Gold - Improvement #11: Apply tax rate multiplier
        const taxMultiplier = taxRate / 50; // 50% = 1x, 100% = 2x, 0% = 0x
        const grossGold = goldIncome * incomeModifier * taxMultiplier + tradeGold + cityStateGold;
        const netGold = grossGold - totalMaintenance - corruptionCost;

        updateResources({
            ...resources,
            gold: Math.floor(resources.gold + netGold),
            science: resources.science + (scienceIncome * incomeModifier) + cityStateScience,
            mana: resources.mana + manaIncome,
            food: resources.food + foodIncome,
            production: resources.production + prodIncome
        });

        // === PHASE 1: CORE GAME LOOP ===

        // Process city production
        useGameStore.getState().processProduction();

        // Process AI turns
        useGameStore.getState().processAITurns();

        // Check victory/defeat conditions
        const gameResult = useGameStore.getState().checkVictoryConditions();
        if (gameResult === 'victory') {
            useGameStore.getState().addNotification('🏆 VICTORY! You have conquered all enemy capitals!');
        } else if (gameResult === 'defeat') {
            useGameStore.getState().addNotification('💀 DEFEAT! Your civilization has fallen.');
        }
    };

    return (
        <div className="flex h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
            {/* Sidebar / Navigation */}
            <aside className="w-16 md:w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col p-4 z-20 shadow-xl">
                <div className="mb-8 flex justify-between items-center">
                    <div className="flex items-center">
                        <div className="size-8 rounded bg-indigo-600 mr-0 lg:mr-3 shrink-0"></div>
                        <h1 className="hidden lg:block font-bold text-xl text-indigo-100 tracking-tight">Throneforge</h1>
                    </div>
                    <MenuButton onClick={() => setShowGameMenu(true)} />
                </div>

                <nav className="flex flex-col gap-2 flex-1">
                    <NavButton active={!selectedTileId && !showResearch && !showDiplomacy} label="World Map" icon="🗺️" onClick={() => { selectTile(null); selectUnit(null); setShowResearch(false); setShowDiplomacy(false); }} />
                    <NavButton label="City" icon="🏰" onClick={handleCityNav} active={!!selectedCity} />
                    <NavButton label="Heroes" icon="🦸" onClick={handleHeroNav} />
                    <NavButton label="Research" icon="🧪" onClick={() => { setShowResearch(true); setShowDiplomacy(false); }} active={showResearch} />
                    <NavButton label="Diplomacy" icon="📜" onClick={() => { setShowDiplomacy(true); setShowResearch(false); }} active={showDiplomacy} />

                    {/* Improvement #76: Notifications Log */}
                    <div className="mt-4 hidden lg:block">
                        <div className="text-[9px] text-slate-500 uppercase tracking-wider mb-1">Recent Events</div>
                        <div className="bg-slate-800/50 p-2 rounded h-24 overflow-y-auto text-[10px] text-slate-400 space-y-0.5">
                            {useGameStore.getState().notifications.length === 0 ? (
                                <div className="text-slate-600 italic">No events yet...</div>
                            ) : (
                                useGameStore.getState().notifications.slice().reverse().map((n, i) => (
                                    <div key={i} className="truncate">{n}</div>
                                ))
                            )}
                        </div>
                    </div>
                </nav>

                <div className="mt-auto space-y-4">
                    {/* Resource Summary */}
                    <div className="bg-slate-800 p-2 rounded text-xs space-y-1">
                        <div className="flex justify-between text-yellow-400"><span>Gold</span><span>{resources.gold}</span></div>
                        <div className="flex justify-between text-blue-400"><span>Mana</span><span>{resources.mana}</span></div>
                        <div className="flex justify-between text-green-400"><span>Food</span><span>{resources.food}</span></div>
                        <div className="flex justify-between text-amber-500"><span>Prod</span><span>{resources.production}</span></div>
                        <div className="flex justify-between text-purple-400"><span>Sci</span><span>{resources.science}</span></div>

                        {/* Golden Age Indicator */}
                        <div className="mt-2 pt-2 border-t border-slate-700">
                            {isGoldenAge ? (
                                <div className="text-yellow-300 font-bold animate-pulse text-center text-[10px] uppercase">
                                    Golden Age ({goldenAgeTurnsLeft})!
                                </div>
                            ) : (
                                <div className="text-[10px] text-slate-500 flex justify-between">
                                    <span>Age Progress</span>
                                    <span>{goldenAgePoints}/{GAME_CONFIG.GOLDEN_AGE.THRESHOLD}</span>
                                </div>
                            )}
                            {!isGoldenAge && (
                                <div className="w-full h-1 bg-slate-700 rounded-full mt-1">
                                    <div className="h-full bg-yellow-500" style={{ width: `${Math.min(100, (goldenAgePoints / GAME_CONFIG.GOLDEN_AGE.THRESHOLD) * 100)}%` }}></div>
                                </div>
                            )}
                        </div>

                        {/* Improvement #11: Tax Rate Slider */}
                        <div className="mt-2 pt-2 border-t border-slate-700">
                            <div className="text-[10px] text-slate-500 flex justify-between mb-1">
                                <span>Tax Rate</span>
                                <span className="text-yellow-400">{useGameStore.getState().taxRate}%</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                step="10"
                                value={useGameStore.getState().taxRate}
                                onChange={(e) => useGameStore.getState().setTaxRate(parseInt(e.target.value))}
                                className="w-full h-1 appearance-none bg-slate-700 rounded-full cursor-pointer accent-yellow-500"
                            />
                            <div className="text-[9px] text-slate-600 flex justify-between mt-0.5">
                                <span>+Happiness</span>
                                <span>+Gold</span>
                            </div>
                        </div>

                        {/* Improvement #84: Theme Switcher */}
                        <div className="mt-2 pt-2 border-t border-slate-700 flex gap-1">
                            {(['dark', 'light', 'retro'] as const).map(t => (
                                <button
                                    key={t}
                                    onClick={() => useGameStore.setState({ theme: t })}
                                    className={cn(
                                        "flex-1 px-1 py-0.5 text-[9px] rounded border transition-colors",
                                        useGameStore.getState().theme === t
                                            ? "bg-indigo-600 border-indigo-500 text-white"
                                            : "bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-600"
                                    )}
                                >
                                    {t.charAt(0).toUpperCase() + t.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Improvement #82: End Turn Warning */}
                    {(() => {
                        const idleUnits = Object.values(units).filter(u => u.movesLeft > 0);
                        const idleCities = Object.values(cities).filter(c => c.productionQueue.length === 0);
                        const hasIdleUnits = idleUnits.length > 0;
                        const hasIdleCities = idleCities.length > 0;

                        if (hasIdleUnits || hasIdleCities) {
                            return (
                                <div className="text-[10px] text-amber-400 bg-amber-900/30 p-2 rounded border border-amber-700/30 mb-2">
                                    ⚠️ {hasIdleUnits && `${idleUnits.length} unit(s) can still move. `}
                                    {hasIdleCities && `${idleCities.length} city(s) idle.`}
                                </div>
                            );
                        }
                        return null;
                    })()}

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
                {useGameStore.getState().gameStatus === 'victory' && (
                    <VictoryScreen onClose={() => useGameStore.setState({ gameStatus: 'playing' })} />
                )}

                {/* Combat Confirmation Dialog */}
                <CombatConfirmDialog />

                {/* Phase 5: Game Menu */}
                <GameMenu isOpen={showGameMenu} onClose={() => setShowGameMenu(false)} />

                {/* Phase 5: Notification Stack */}
                <NotificationStack />

                {/* Phase 5: Advisor Tips */}
                <AdvisorPanel />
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
