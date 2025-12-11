import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { generateMap, hexDistance } from '../../utils/hexUtils';
import { cn } from '../../utils/cn';
import { UnitLayer } from './UnitLayer';
import { HexTile } from './HexTile';
import { type City, type Unit } from '../../types/game';

import { GAME_CONFIG } from '../../data/gameConfig';

export const HexGrid: React.FC = () => {
    const { tiles, cities, units, initializeMap, addCity, addUnit, selectedTileId, selectedUnitId, selectTile, cameraPosition, updateCamera, timeOfDay, weather, isCombatTargeting, toggleCombatTargeting, addNotification } = useGameStore();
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
                        <HexTile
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

