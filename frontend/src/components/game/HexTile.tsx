import React from 'react';
import { hexToPixel } from '../../utils/hexUtils';
import { cn } from '../../utils/cn';
import { type HexTile as HexTileType, type City } from '../../types/game';

interface HexTileProps {
    tile: HexTileType;
    city?: City;
    isSelected: boolean;
    onClick: () => void;
}

export const HexTile: React.FC<HexTileProps> = React.memo(({ tile, city, isSelected, onClick }) => {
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
