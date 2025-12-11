import React, { useState } from 'react';
import { useGameStore } from '../../stores/gameStore';

/**
 * GameMenu - In-game pause menu with options
 * Phase 5: Polish & Playability
 */
interface GameMenuProps {
    isOpen: boolean;
    onClose: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({ isOpen, onClose }) => {
    const [showConfirm, setShowConfirm] = useState<'menu' | 'newgame' | null>(null);

    const handleReturnToMenu = () => {
        // Reset game state and go to menu
        useGameStore.setState({
            gameStatus: 'menu',
            turn: 1,
            tiles: {},
            cities: {},
            units: {},
            notifications: [],
        });
        onClose();
    };

    const handleNewGame = () => {
        // Start a fresh game
        useGameStore.getState().startGame();
        setShowConfirm(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] backdrop-blur-sm">
            <div className="bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-amber-600/50 rounded-xl p-6 w-[400px] shadow-2xl">
                {/* Header */}
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-bold text-amber-400 mb-1">⚙️ Game Menu</h2>
                    <p className="text-slate-400 text-sm">Throneforge Saga</p>
                </div>

                {/* Confirmation Dialog */}
                {showConfirm && (
                    <div className="bg-slate-800/80 border border-red-500/40 rounded-lg p-4 mb-4">
                        <p className="text-white text-center mb-4">
                            {showConfirm === 'menu'
                                ? 'Return to main menu? Unsaved progress will be lost.'
                                : 'Start a new game? Current progress will be lost.'
                            }
                        </p>
                        <div className="flex gap-2 justify-center">
                            <button
                                onClick={() => showConfirm === 'menu' ? handleReturnToMenu() : handleNewGame()}
                                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold transition-colors"
                            >
                                Confirm
                            </button>
                            <button
                                onClick={() => setShowConfirm(null)}
                                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Menu Options */}
                {!showConfirm && (
                    <div className="space-y-3">
                        <button
                            onClick={onClose}
                            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
                        >
                            ▶️ Resume Game
                        </button>

                        <button
                            onClick={() => setShowConfirm('newgame')}
                            className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
                        >
                            🎮 New Game
                        </button>

                        <button
                            onClick={() => {
                                // Trigger save
                                localStorage.setItem('throneforge_save', JSON.stringify(useGameStore.getState()));
                                alert('Game saved!');
                            }}
                            className="w-full py-3 px-4 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
                        >
                            💾 Save Game
                        </button>

                        <button
                            onClick={() => setShowConfirm('menu')}
                            className="w-full py-3 px-4 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-500 hover:to-slate-600 text-white font-bold rounded-lg transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
                        >
                            🏠 Return to Main Menu
                        </button>
                    </div>
                )}

                {/* Close hint */}
                <p className="text-center text-slate-500 text-xs mt-4">
                    Press ESC to close
                </p>
            </div>
        </div>
    );
};

/**
 * MenuButton - Button to open the game menu
 */
interface MenuButtonProps {
    onClick: () => void;
}

export const MenuButton: React.FC<MenuButtonProps> = ({ onClick }) => {
    return (
        <button
            onClick={onClick}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-600 text-white transition-all hover:scale-105"
            title="Game Menu (ESC)"
        >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
        </button>
    );
};
