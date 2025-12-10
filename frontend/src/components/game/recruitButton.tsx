import React from 'react';

interface RecruitButtonProps {
    label: string;
    cost: number;
    icon: string;
    onClick: () => void;
}

export const RecruitButton: React.FC<RecruitButtonProps> = ({ label, cost, icon, onClick }) => (
    <button
        onClick={onClick}
        className="bg-slate-800 hover:bg-slate-700 border border-slate-700 p-2 rounded text-left transition-colors group"
    >
        <div className="font-bold flex items-center gap-2 capitalize group-hover:text-indigo-300 transition-colors">
            <span>{icon}</span> {label}
        </div>
        <div className="text-xs text-yellow-500 mt-1">{cost} Gold</div>
    </button>
);
