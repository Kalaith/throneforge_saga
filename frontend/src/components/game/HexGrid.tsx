import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { generateMap, hexToPixel, hexDistance } from '../../utils/hexUtils';
import { cn } from '../../utils/cn';
import { UnitLayer } from './UnitLayer';
import { type HexTile, type City, type Unit } from '../../types/game';

import { GAME_CONFIG } from '../../data/gameConfig';

export const HexGrid: React.FC = () => {
    const { tiles, cities, units, initializeMap, addCity, addUnit, selectedTileId, selectedUnitId, selectTile, cameraPosition, updateCamera, timeOfDay, weather, isCombatTargeting, toggleCombatTargeting, moveUnit, addNotification } = useGameStore();
    const mapRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

    // Time of Day Styles
    const timeStyles = {
        morning: 'brightness-110 sepia-20 saturate-125',
        day: 'brightness-100',
        evening: 'brightness-90 sepia-40 hue-rotate-[-10deg]',
        night: 'brightness-50 hue-rotate-[-20deg] contrast-125 saturate-50'
    };

    // Weather Overlay
    const WeatherOverlay = () => {
        if (weather === 'clear') return null;
        return (
            <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden mix-blend-overlay">
                {weather === 'rain' && <div className="absolute inset-0 bg-[url('https://cdn.pixabay.com/animation/2023/10/26/13/25/13-25-33-316_512.gif')] bg-repeat opacity-30" />}
                {weather === 'storm' && <div className="absolute inset-0 bg-slate-900/50 mix-blend-multiply flex items-center justify-center"><div className="w-full h-full bg-[url('https://cdn.pixabay.com/animation/2023/10/26/13/25/13-25-33-316_512.gif')] opacity-50"></div></div>}
                {weather === 'snow' && <div className="absolute inset-0 bg-[url('https://cdn.pixabay.com/animation/2022/12/05/16/32/16-32-41-471_512.gif')] opacity-50 mix-blend-screen" />}
            </div>
        )
    };

    useEffect(() => {
        // Generate map if empty OR if it's the old small map (radius 5 approx 91 tiles)
        // This ensures users with saved small maps get the upgrade
        if (Object.keys(tiles).length < 200) {
            const newMap = generateMap(GAME_CONFIG.MAP.DEFAULT_RADIUS); // Radius from config
            initializeMap(newMap);

            // Add a starter city at center (0,0,0) - Resetting starter content
            const starterCity: City = {
                id: 'city_0',
                name: 'Capital',
                playerId: 'player_1',
                tileId: '0,0,0',
                population: 1,
                buildings: [],
                productionQueue: [],
                currentProductionProgress: 0,
                happiness: 10,
                amenities: 0
            };
            addCity(starterCity);

            // Add starter hero
            const starterHero: Unit = {
                id: 'hero_1',
                type: 'hero',
                name: 'Lord Alaric',
                playerId: 'player_1',
                tileId: '0,0,0',
                stats: {
                    attack: 10,
                    defense: 5,
                    movement: 3,
                    range: 1,
                    health: 100,
                    maxHealth: 100,
                },
                movesLeft: 3,
                level: 1,
                experience: 0
            };
            addUnit(starterHero);
        }
    }, [tiles, cities, initializeMap, addCity, addUnit]);

    const handleWheel = (e: React.WheelEvent) => {
        const zoomSensitivity = 0.001;
        const newZoom = Math.min(Math.max(cameraPosition.zoom - e.deltaY * zoomSensitivity, 0.5), 2.5);
        updateCamera({ ...cameraPosition, zoom: newZoom });
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button === 0) { // Left click to drag
            setIsDragging(true);
            setLastMousePos({ x: e.clientX, y: e.clientY });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            const dx = e.clientX - lastMousePos.x;
            const dy = e.clientY - lastMousePos.y;
            updateCamera({
                ...cameraPosition,
                x: cameraPosition.x + dx,
                y: cameraPosition.y + dy
            });
            setLastMousePos({ x: e.clientX, y: e.clientY });
        }
    };

    const handleMouseUp = () => setIsDragging(false);

    // Grouping cities by tile for easier lookup (could be optimized)
    const getCityOnTile = (tileId: string) => Object.values(cities).find(c => c.tileId === tileId);

    const handleTileClick = (tileId: string) => {
        // Combat Targeting Mode
        if (isCombatTargeting && selectedUnitId) {
            const unit = units[selectedUnitId];
            const targetTile = tiles[tileId];
            if (!unit || !targetTile) return; // Should not happen

            // 1. Find enemy on tile
            const enemy = Object.values(units).find(u => u.tileId === tileId && u.playerId !== unit.playerId && u.playerId !== 'player_1'); // assume neutral/enemy

            if (enemy) {
                // 2. Check Range
                const unitTile = tiles[unit.tileId];
                if (unitTile) {
                    const dist = hexDistance(unitTile.coordinates, targetTile.coordinates);
                    if (dist <= unit.stats.range) {
                        // 3. Initiate Combat (Confirm Dialog)
                        useGameStore.setState({
                            pendingCombat: { attackerId: unit.id, defenderId: enemy.id },
                            isCombatTargeting: false
                        });
                        return;
                    } else {
                        addNotification(`Targets out of range! (Max: ${unit.stats.range}, Dist: ${dist})`);
                    }
                }
            } else {
                addNotification("No enemy unit targeting!");
            }
            toggleCombatTargeting();
            return;
        }

        // If a unit is selected and we click a different tile, try to move
        if (selectedUnitId) {
            const unit = useGameStore.getState().units[selectedUnitId];
            if (unit && unit.tileId !== tileId) {
                // Move action
                useGameStore.getState().moveUnit(selectedUnitId, tileId);
                // Don't select the tile, keep unit selected or maybe deselect depending on preference
                // For now, let's keep unit selected to allow chain movement if we had it, or just for UX
                return;
            }
        }
        // Otherwise select the tile
        selectTile(tileId);
    };

    return (
        <div
            className={cn(
                "w-full h-full bg-slate-950 overflow-hidden relative cursor-move transition-all duration-1000 ease-in-out",
                timeStyles[timeOfDay || 'day'],
                isCombatTargeting && "cursor-crosshair ring-4 ring-red-500/20" // Visual feedback for targeting mode
            )}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            ref={mapRef}
        >
            <WeatherOverlay />
            <div
                className="absolute transition-transform duration-75 ease-out origin-center"
                style={{
                    transform: `translate(${cameraPosition.x}px, ${cameraPosition.y}px) scale(${cameraPosition.zoom})`
                }}
            >
                {/* Render Center Marker for debug */}
                <div className="absolute w-2 h-2 bg-red-500 rounded-full left-1/2 top-1/2 -ml-1 -mt-1 z-50 pointer-events-none opacity-50"></div>

                <div className="absolute left-1/2 top-1/2" style={{ width: 0, height: 0 }}>
                    {Object.values(tiles).map((tile) => (
                        <HexTileComponent
                            key={tile.id}
                            tile={tile}
                            city={getCityOnTile(tile.id)}
                            isSelected={selectedTileId === tile.id}
                            onClick={() => handleTileClick(tile.id)}
                        />
                    ))}
                    <UnitLayer />
                </div>
            </div>

            <div className="absolute top-4 right-4 bg-slate-900/80 p-2 rounded text-xs text-white backdrop-blur">
                Zoom: {cameraPosition.zoom.toFixed(2)} | X: {cameraPosition.x.toFixed(0)} Y: {cameraPosition.y.toFixed(0)}
            </div>

            {/* Improvement #39: Minimap */}
            <div className="absolute bottom-4 right-4 w-32 h-32 bg-slate-900/90 border border-slate-700 rounded-lg overflow-hidden backdrop-blur-sm">
                <div className="absolute inset-1">
                    {Object.values(tiles).map(tile => {
                        // Render tiny tile representations
                        const scale = 2;
                        const x = (tile.coordinates.q * 3 + tile.coordinates.r * 1.5) * scale + 60;
                        const y = tile.coordinates.r * 2.6 * scale + 60;
                        const terrainColor =
                            tile.terrain.type === 'water' ? '#1e3a5f' :
                                tile.terrain.type === 'mountain' ? '#64748b' :
                                    tile.terrain.type === 'forest' ? '#166534' :
                                        '#22c55e';
                        const hasCity = !!Object.values(cities).find(c => c.tileId === tile.id);
                        const hasUnit = !!Object.values(units).find(u => u.tileId === tile.id);

                        return (
                            <div
                                key={`mini-${tile.id}`}
                                className="absolute w-1.5 h-1.5 rounded-sm"
                                style={{
                                    left: x,
                                    top: y,
                                    backgroundColor: hasCity ? '#facc15' : hasUnit ? '#818cf8' : terrainColor
                                }}
                            />
                        );
                    })}
                    {/* Camera viewport indicator */}
                    <div
                        className="absolute border border-white/50 pointer-events-none"
                        style={{
                            left: 60 - cameraPosition.x / 15,
                            top: 60 - cameraPosition.y / 15,
                            width: 30 / cameraPosition.zoom,
                            height: 30 / cameraPosition.zoom
                        }}
                    />
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-slate-800/80 text-[8px] text-center text-slate-400 py-0.5">
                    MINIMAP
                </div>
            </div>

            {selectedTileId && (
                <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-64 bg-slate-900/90 border border-indigo-500/30 p-4 rounded-lg shadow-xl backdrop-blur-md">
                    <h3 className="text-indigo-300 font-bold mb-1">Selected Hex</h3>
                    <p className="text-sm text-slate-300">ID: {selectedTileId}</p>
                    <p className="text-sm text-slate-300 capitalize">Terrain: {tiles[selectedTileId]?.terrain.type}</p>
                    {getCityOnTile(selectedTileId) && (
                        <div className="mt-2 text-yellow-500">
                            <strong>{getCityOnTile(selectedTileId)?.name}</strong> (Pop: {getCityOnTile(selectedTileId)?.population})
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// Sub-component for individual tile
interface HexTileProps {
    tile: HexTile;
    city?: City;
    isSelected: boolean;
    onClick: () => void;
}

const HexTileComponent: React.FC<HexTileProps> = React.memo(({ tile, city, isSelected, onClick }) => {
    const { x, y } = hexToPixel(tile.coordinates);

    // Terrain Colors - Improvement #36: Added new biome colors
    const getTerrainColor = (t: string) => {
        switch (t) {
            // Improvement #93: Water Shaders - animated water tile
            case 'water': return 'bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-600 animate-pulse';
            case 'forest': return 'bg-emerald-700';
            case 'mountain': return 'bg-slate-600';
            case 'desert': return 'bg-amber-300';
            case 'snow': return 'bg-slate-100';
            // Improvement #36: New biome colors
            case 'jungle': return 'bg-gradient-to-br from-green-800 via-emerald-900 to-green-700';
            case 'tundra': return 'bg-gradient-to-br from-slate-300 via-sky-200 to-slate-400';
            case 'swamp': return 'bg-gradient-to-br from-green-900 via-stone-700 to-emerald-950';
            case 'volcanic': return 'bg-gradient-to-br from-stone-800 via-orange-900 to-red-900';
            default: return 'bg-lime-600'; // Plains
        }
    };

    // Fog Visuals
    const isVisible = tile.isVisible;
    const isExplored = tile.isExplored;

    if (!isExplored) {
        return (
            <div
                className="absolute w-[104px] h-[120px] clip-hex bg-black"
                style={{ left: x - 52, top: y - 60 }}
            />
        );
    }

    return (
        <div
            className={cn(
                "absolute flex items-center justify-center cursor-pointer transition-colors duration-200 select-none group",
                "w-[104px] h-[120px]", // Approx size for HEX_SIZE 60
                "clip-hex"
            )}
            style={{
                left: x - 52, // Center offset
                top: y - 60,
                // Custom CSS clip path for Hexagon
                clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)"
            }}
            onClick={(e) => { e.stopPropagation(); onClick(); }}
        >
            {/* Improvement #75: Hover Tooltip */}
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[10px] text-white z-50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg">
                <div className="font-bold capitalize">{tile.terrain.type}</div>
                <div className="text-slate-400">Move: {tile.terrain.movementCost} | Def: +{tile.terrain.defenseBonus}</div>
                {tile.luxuryResource && <div className="text-amber-400">Luxury: {tile.luxuryResource}</div>}
                {tile.strategicResource && <div className="text-blue-400">Strategic: {tile.strategicResource}</div>}
                {tile.wonderName && <div className="text-yellow-400">✨ {tile.wonderName}</div>}
            </div>

            <div className={cn(
                "w-full h-full flex items-center justify-center transition-all",
                getTerrainColor(tile.terrain.type),
                isSelected ? "brightness-125 ring-4 ring-indigo-400 z-10 scale-105" : "hover:brightness-110",
                "border-2 border-slate-900/10" // Fake border
            )}>
                {/* Inner Content */}
                <div className="flex flex-col items-center">
                    <span className="text-[10px] text-white/50">{tile.coordinates.q},{tile.coordinates.r}</span>
                    {city && <span className="text-xl">🏰</span>}

                    {/* Improvement #79: Resource Yield Overlay (shown on hover) */}
                    <div className="hidden group-hover:flex gap-1 text-[8px] font-bold">
                        {tile.terrain.type === 'plains' && <span className="text-green-300">+2🌾</span>}
                        {tile.terrain.type === 'forest' && <span className="text-amber-300">+1⚒️</span>}
                        {tile.terrain.type === 'mountain' && <span className="text-slate-300">+2⚒️</span>}
                        {tile.luxuryResource && <span className="text-yellow-300">+1😊</span>}
                    </div>
                </div>
                {/* River (Improvement #31) */}
                {tile.hasRiver && (
                    <div className="absolute w-[120%] h-2 bg-blue-400 opacity-70 rotate-45 transform origin-center" />
                )}
                {/* Road (Improvement #32) */}
                {tile.hasRoad && (
                    <div className="absolute w-[120%] h-1.5 bg-stone-400 opacity-80 -rotate-12 transform origin-center border-t border-stone-600 border-dashed" />
                )}
                {/* Luxury Resource (Improvement #5) */}
                {tile.luxuryResource && (
                    <div className="absolute top-1/2 left-1/2 -mt-4 -ml-2 text-sm z-10 animate-pulse" title={tile.luxuryResource}>
                        {tile.luxuryResource === 'gold_ore' && '⛏️'}
                        {tile.luxuryResource === 'gems' && '💎'}
                        {tile.luxuryResource === 'silk' && '🧶'}
                        {tile.luxuryResource === 'spices' && '🌶️'}
                    </div>
                )}

                {/* Strategic Resource (Improvement #8) */}
                {tile.strategicResource && (
                    <div className="absolute top-1/2 left-1/2 mt-2 -ml-2 text-sm z-10" title={`Strategic: ${tile.strategicResource}`}>
                        {tile.strategicResource === 'iron' && '⚙️'}
                        {tile.strategicResource === 'horses' && '🐴'}
                        {tile.strategicResource === 'mithril' && '✨'}
                    </div>
                )}

                {/* Natural Wonder (Improvement #33) */}
                {tile.isNaturalWonder && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
                        <div className="text-2xl drop-shadow-[0_0_10px_rgba(255,255,0,0.8)] filter brightness-150 animate-pulse">✨</div>
                        <div className="text-[8px] font-bold text-yellow-200 bg-black/60 px-1 rounded backdrop-blur-sm -mt-1">{tile.wonderName}</div>
                    </div>
                )}

                {/* Improvement #34: Ruins/Dungeons */}
                {tile.hasRuins && !tile.ruinsExplored && (
                    <div className="absolute top-1/4 left-1/2 -ml-2 text-lg z-15 animate-pulse" title="Ancient Ruins - Explore for rewards!">
                        🏛️
                    </div>
                )}

                {/* Improvement #92: City Sprawl - Show houses around city based on population */}
                {city && city.population > 1 && (
                    <div className="absolute inset-0 pointer-events-none">
                        {city.population > 2 && <span className="absolute top-1/4 left-1/4 text-[8px]">🏠</span>}
                        {city.population > 3 && <span className="absolute top-1/4 right-1/4 text-[8px]">🏠</span>}
                        {city.population > 5 && <span className="absolute bottom-1/4 left-1/4 text-[8px]">🏘️</span>}
                        {city.population > 7 && <span className="absolute bottom-1/4 right-1/4 text-[8px]">🏘️</span>}
                    </div>
                )}
            </div>

            {/* Improvement #45: Fog of War Smoothing - soft gradient overlay */}
            {!isVisible && (
                <div className="absolute inset-0 bg-gradient-radial from-transparent via-slate-900/40 to-slate-900/80 pointer-events-none backdrop-blur-[1px]" />
            )}

            {/* Border Overlay (since clip-path clips border) */}
            {isSelected && <div className="absolute inset-0 bg-indigo-500/30 pointer-events-none" />}
        </div>
    );
});

