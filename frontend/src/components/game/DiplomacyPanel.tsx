import React from 'react';


export const DiplomacyPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    return (
        <div className="absolute inset-0 bg-black/80 z-40 flex items-center justify-center backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl flex flex-col p-6">

                <div className="flex justify-between items-center border-b border-slate-700 pb-4 mb-4">
                    <h2 className="text-2xl font-bold text-amber-100">📜 Diplomacy</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
                </div>

                <div className="space-y-4">
                    <div className="bg-slate-800 p-4 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-red-900 flex items-center justify-center text-2xl border-2 border-red-700">😈</div>
                            <div>
                                <h3 className="font-bold text-red-100">Orc Hordes</h3>
                                <p className="text-xs text-red-400">Hostile • At War</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button className="px-3 py-1 bg-slate-700 text-slate-400 text-xs rounded border border-slate-600 cursor-not-allowed opacity-50">Offer Peace</button>
                            <button className="px-3 py-1 bg-red-900/50 text-red-500 text-xs rounded border border-red-900 font-bold opacity-50 cursor-not-allowed" disabled>War Declared</button>
                        </div>
                    </div>

                    <div className="bg-slate-800 p-4 rounded-lg flex items-center justify-between opacity-50">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-blue-900 flex items-center justify-center text-2xl border-2 border-blue-700">🧙‍♂️</div>
                            <div>
                                <h3 className="font-bold text-blue-100">High Council</h3>
                                <p className="text-xs text-blue-400">Neutral • Unknown</p>
                            </div>
                        </div>
                        <div className="text-xs text-slate-500 italic">Verify contact to interact</div>
                    </div>
                </div>

                <div className="mt-6 text-center text-xs text-slate-500">
                    Diplomatic actions will be expanded in future updates.
                </div>
            </div>
        </div>
    );
};
