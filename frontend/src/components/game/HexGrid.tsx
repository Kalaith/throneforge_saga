import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { generateMap, hexToPixel } from '../../utils/hexUtils';
import { cn } from '../../utils/cn';
import { UnitLayer } from './UnitLayer';
import { type HexTile, type City, type Unit } from '../../types/game';

import { GAME_CONFIG } from '../../data/gameConfig';

export const HexGrid: React.FC = () => {
    const { tiles, cities, initializeMap, addCity, addUnit, selectedTileId, selectedUnitId, selectTile, cameraPosition, updateCamera } = useGameStore();
    const mapRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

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
                currentProductionProgress: 0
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
                movesLeft: 3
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
            className="w-full h-full bg-slate-950 overflow-hidden relative cursor-move"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            ref={mapRef}
        >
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

    // Terrain Colors
    const getTerrainColor = (t: string) => {
        switch (t) {
            case 'water': return 'bg-blue-600';
            case 'forest': return 'bg-emerald-700';
            case 'mountain': return 'bg-slate-600';
            case 'desert': return 'bg-amber-300';
            case 'snow': return 'bg-slate-100';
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
                "absolute flex items-center justify-center cursor-pointer transition-colors duration-200 select-none",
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
                </div>
            </div>

            {/* Fog Overlay (Explored but not visible) */}
            {!isVisible && <div className="absolute inset-0 bg-slate-900/60 pointer-events-none" />}

            {/* Border Overlay (since clip-path clips border) */}
            {isSelected && <div className="absolute inset-0 bg-indigo-500/30 pointer-events-none" />}
        </div>
    );
});

