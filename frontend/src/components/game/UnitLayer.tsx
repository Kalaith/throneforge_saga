import React, { useMemo } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { hexToPixel, getNeighbors, getHexId } from '../../utils/hexUtils';
import { cn } from '../../utils/cn';
// import { Unit } from '../../types/game';

interface UnitLayerProps {
    // 
}

export const UnitLayer: React.FC<UnitLayerProps> = () => {
    const { units, tiles, selectedUnitId, selectUnit } = useGameStore();

    // Only render units that are on valid tiles
    const validUnits = useMemo(() => {
        return Object.values(units).filter(u => tiles[u.tileId]);
    }, [units, tiles]);

    // Improvement #81: Calculate movement range for selected unit
    const movementIndicators = useMemo(() => {
        if (!selectedUnitId) return [];
        const unit = units[selectedUnitId];
        if (!unit || unit.movesLeft <= 0) return [];

        const tile = tiles[unit.tileId];
        if (!tile) return [];

        const neighbors = getNeighbors(tile.coordinates);
        return neighbors
            .filter(n => {
                const id = getHexId(n);
                const t = tiles[id];
                return t && t.terrain.movementCost <= unit.movesLeft && t.terrain.type !== 'water';
            })
            .map(n => ({
                id: getHexId(n),
                ...hexToPixel(n)
            }));
    }, [selectedUnitId, units, tiles]);

    return (
        <div className="pointer-events-none w-full h-full absolute top-0 left-0">
            {/* Improvement #81: Movement Range Indicators */}
            {movementIndicators.map(ind => (
                <div
                    key={`move-${ind.id}`}
                    className="absolute w-[80px] h-[90px] -ml-10 -mt-11 border-2 border-dashed border-green-500/50 opacity-50 hover:opacity-80 pointer-events-auto cursor-pointer"
                    style={{
                        left: ind.x,
                        top: ind.y,
                        clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)"
                    }}
                    onClick={() => {
                        if (selectedUnitId) {
                            useGameStore.getState().moveUnit(selectedUnitId, ind.id);
                        }
                    }}
                />
            ))}

            {validUnits.map(unit => {
                const tile = tiles[unit.tileId];
                const { x, y } = hexToPixel(tile.coordinates);
                const isSelected = selectedUnitId === unit.id;

                return (
                    <div
                        key={unit.id}
                        className={cn(
                            "absolute w-12 h-12 -ml-6 -mt-10 flex flex-col items-center justify-center transition-all duration-300 pointer-events-auto cursor-pointer hover:scale-110",
                            "z-20",
                            // Improvement #22: Ambush Invisibility - scouts in forest/desert are semi-transparent
                            unit.isStealthed && "opacity-40"
                        )}
                        style={{ left: x, top: y }}
                        onClick={(e) => {
                            e.stopPropagation();
                            selectUnit(unit.id);
                        }}
                    >
                        {/* Selection Ring */}
                        {isSelected && (
                            <div className="absolute w-14 h-14 border-2 border-yellow-400 rounded-full animate-pulse" />
                        )}

                        {/* Unit Visual (Improvement #88, #95) */}
                        <div className={cn(
                            "w-10 h-10 rounded-full shadow-lg border-2 border-white flex items-center justify-center text-xl bg-gradient-to-br relative",
                            unit.movesLeft === 0 && "opacity-50 grayscale",
                            unit.stance === 'aggressive' && "animate-bounce",
                            unit.stance === 'defensive' && "ring-2 ring-blue-500",
                            !unit.stance && "animate-[bounce_3s_infinite]",
                            // Improvement #95: Hero Avatars - varied colors based on unit type/level
                            unit.type === 'hero' ? "from-purple-500 to-purple-800" :
                                unit.type === 'archer' ? "from-green-500 to-green-700" :
                                    unit.type === 'scout' ? "from-yellow-500 to-amber-700" :
                                        "from-indigo-500 to-indigo-700"
                        )}>
                            <div className="animate-[spin_10s_linear_infinite]">
                                {unit.type === 'hero' ? (unit.level >= 3 ? '👑' : '🦸') :
                                    unit.type === 'archer' ? '🏹' :
                                        unit.type === 'scout' ? '🔭' :
                                            unit.type === 'settler' ? '🧑‍🌾' : '⚔️'}
                            </div>
                        </div>

                        {/* Unit Label */}
                        <div className="mt-1 bg-black/70 text-[10px] text-white px-1.5 rounded-full whitespace-nowrap overflow-hidden max-w-[80px] text-ellipsis">
                            {unit.name}
                        </div>

                        {/* Health Bar */}
                        <div className="absolute -bottom-2 w-8 h-1 bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-green-500"
                                style={{ width: `${(unit.stats.health / unit.stats.maxHealth) * 100}%` }}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
