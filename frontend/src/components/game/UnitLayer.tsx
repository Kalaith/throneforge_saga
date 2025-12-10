import React, { useMemo } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { hexToPixel } from '../../utils/hexUtils';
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

    return (
        <div className="pointer-events-none w-full h-full absolute top-0 left-0">
            {validUnits.map(unit => {
                const tile = tiles[unit.tileId];
                const { x, y } = hexToPixel(tile.coordinates);
                const isSelected = selectedUnitId === unit.id;

                return (
                    <div
                        key={unit.id}
                        className={cn(
                            "absolute w-12 h-12 -ml-6 -mt-10 flex flex-col items-center justify-center transition-all duration-300 pointer-events-auto cursor-pointer hover:scale-110",
                            "z-20"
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

                        {/* Unit Visual (Improvement #88) */}
                        <div className={cn(
                            "w-10 h-10 rounded-full shadow-lg border-2 border-white flex items-center justify-center text-xl bg-gradient-to-br from-indigo-500 to-indigo-700 relative",
                            unit.movesLeft === 0 && "opacity-50 grayscale",
                            unit.stance === 'aggressive' && "animate-bounce",
                            unit.stance === 'defensive' && "ring-2 ring-blue-500",
                            !unit.stance && "animate-[bounce_3s_infinite]"
                        )}>
                            <div className="animate-[spin_10s_linear_infinite]">{unit.type === 'hero' ? '🦸' : '⚔️'}</div>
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
