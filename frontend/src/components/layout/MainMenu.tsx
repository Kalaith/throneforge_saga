import React from 'react';
import { useGameStore } from '../../stores/gameStore';

export const MainMenu: React.FC = () => {
    const { startGame, gameStatus } = useGameStore();

    if (gameStatus !== 'menu') return null;

    return (
        <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center z-50 text-white bg-[url('https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"></div>

            <div className="relative z-10 text-center animate-in fade-in duration-1000 slide-in-from-bottom-10">
                <h1 className="text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-amber-200 to-amber-600 mb-2 drop-shadow-lg">
                    THRONEFORGE SAGA
                </h1>
                <p className="text-xl text-slate-300 font-light tracking-widest mb-12 uppercase">
                    Conquer. Expand. Ascend.
                </p>

                <div className="flex flex-col gap-4 w-64 mx-auto">
                    <button
                        onClick={() => startGame()}
                        className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold py-3 px-6 rounded shadow-lg transition-all transform hover:scale-105 active:scale-95"
                    >
                        NEW GAME
                    </button>

                    <button
                        disabled
                        className="bg-slate-800 text-slate-500 font-bold py-3 px-6 rounded cursor-not-allowed border border-slate-700"
                    >
                        CONTINUE
                    </button>

                    <button
                        disabled
                        className="bg-slate-800 text-slate-500 font-bold py-3 px-6 rounded cursor-not-allowed border border-slate-700"
                    >
                        SETTINGS
                    </button>
                </div>
            </div>

            <div className="absolute bottom-4 text-slate-600 text-xs text-center w-full">
                Pre-Alpha Build v0.1 • WebHatchery
            </div>
        </div>
    );
};
