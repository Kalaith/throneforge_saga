import React, { useState, useEffect } from 'react';
import { useGameStore } from '../../stores/gameStore';
import { getApplicableTips, type AdvisorTip } from '../../services/turnReports';

/**
 * AdvisorPanel - Shows context-sensitive tips and suggestions
 * Phase 5: Polish & Playability
 */
export const AdvisorPanel: React.FC = () => {
    const { turn, cities, units, currentResearchId } = useGameStore();
    const [tips, setTips] = useState<AdvisorTip[]>([]);
    const [dismissed, setDismissed] = useState<Set<string>>(new Set());

    useEffect(() => {
        // Calculate game state for tips
        const playerCities = Object.values(cities).filter(c => c.playerId === 'player_1');
        const playerUnits = Object.values(units).filter(u => u.playerId === 'player_1');
        const militaryUnits = playerUnits.filter(u =>
            u.type !== 'settler' && u.type !== 'scout'
        ).length;
        const hasScout = playerUnits.some(u => u.type === 'scout');
        const hasIdleUnits = playerUnits.some(u => u.movesLeft > 0);

        const totalHappiness = playerCities.reduce((sum, c) => sum + (c.happiness || 0), 0);
        const avgHappiness = playerCities.length > 0 ? totalHappiness / playerCities.length : 0;
        const anyStarvingCity = playerCities.some(c => (c.foodStockpile || 0) < -5);
        const totalPopulation = playerCities.reduce((sum, c) => sum + c.population, 0);

        // Check if enemies are near cities
        const enemyUnits = Object.values(units).filter(u => u.playerId !== 'player_1');
        // Simple proximity check - for now just check if any enemy exists
        const enemyNearCity = enemyUnits.length > 0;

        const applicableTips = getApplicableTips({
            turn,
            cityCount: playerCities.length,
            militaryUnits,
            avgHappiness,
            hasCurrentResearch: !!currentResearchId,
            hasScout,
            anyStarvingCity,
            hasIdleUnits,
            enemyNearCity,
            population: totalPopulation,
        });

        // Filter out dismissed tips
        setTips(applicableTips.filter(t => !dismissed.has(t.id)));
    }, [turn, cities, units, currentResearchId, dismissed]);

    const dismissTip = (tipId: string) => {
        setDismissed(prev => new Set([...prev, tipId]));
    };

    if (tips.length === 0) return null;

    const categoryColors: Record<string, string> = {
        military: 'from-red-500/20 to-red-600/10 border-red-500/40',
        economy: 'from-amber-500/20 to-amber-600/10 border-amber-500/40',
        research: 'from-blue-500/20 to-blue-600/10 border-blue-500/40',
        expansion: 'from-green-500/20 to-green-600/10 border-green-500/40',
        diplomacy: 'from-purple-500/20 to-purple-600/10 border-purple-500/40',
    };

    const categoryIcons: Record<string, string> = {
        military: '⚔️',
        economy: '💰',
        research: '🔬',
        expansion: '🏛️',
        diplomacy: '🤝',
    };

    return (
        <div className="fixed bottom-4 right-4 z-40 max-w-sm space-y-2 animate-in slide-in-from-right duration-300">
            {tips.slice(0, 3).map((tip) => (
                <div
                    key={tip.id}
                    className={`bg-gradient-to-br ${categoryColors[tip.category]} backdrop-blur-sm border rounded-lg p-3 shadow-lg`}
                >
                    <div className="flex items-start gap-2">
                        <span className="text-2xl">{categoryIcons[tip.category]}</span>
                        <div className="flex-1">
                            <h4 className="text-white font-bold text-sm">{tip.title}</h4>
                            <p className="text-slate-300 text-xs mt-1">{tip.message}</p>
                        </div>
                        <button
                            onClick={() => dismissTip(tip.id)}
                            className="text-slate-400 hover:text-white transition-colors"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

/**
 * NotificationToast - Animated notification display
 */
interface NotificationToastProps {
    message: string;
    icon?: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    onDismiss: () => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
    message,
    icon = '📢',
    type = 'info',
    onDismiss
}) => {
    const typeStyles = {
        info: 'from-blue-500/20 to-blue-600/10 border-blue-500/40',
        success: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/40',
        warning: 'from-amber-500/20 to-amber-600/10 border-amber-500/40',
        error: 'from-red-500/20 to-red-600/10 border-red-500/40',
    };

    useEffect(() => {
        const timer = setTimeout(onDismiss, 5000);
        return () => clearTimeout(timer);
    }, [onDismiss]);

    return (
        <div
            className={`bg-gradient-to-r ${typeStyles[type]} backdrop-blur-sm border rounded-lg px-4 py-2 shadow-lg flex items-center gap-2 animate-in slide-in-from-top duration-200`}
        >
            <span className="text-lg">{icon}</span>
            <span className="text-white text-sm">{message}</span>
            <button
                onClick={onDismiss}
                className="ml-2 text-slate-400 hover:text-white transition-colors"
            >
                ✕
            </button>
        </div>
    );
};

/**
 * NotificationStack - Displays notifications from gameStore
 */
export const NotificationStack: React.FC = () => {
    const notifications = useGameStore(state => state.notifications);
    const [visibleNotifications, setVisibleNotifications] = useState<string[]>([]);

    useEffect(() => {
        // Show new notifications
        const newNotifs = notifications.filter(n => !visibleNotifications.includes(n));
        if (newNotifs.length > 0) {
            setVisibleNotifications(prev => [...prev, ...newNotifs].slice(-5));
        }
    }, [notifications]);

    const dismissNotification = (notif: string) => {
        setVisibleNotifications(prev => prev.filter(n => n !== notif));
    };

    // Determine notification type from message content
    const getNotificationType = (message: string): 'info' | 'success' | 'warning' | 'error' => {
        if (message.includes('⚠️') || message.includes('lost') || message.includes('starvation')) return 'warning';
        if (message.includes('💀') || message.includes('defeated') || message.includes('destroyed')) return 'error';
        if (message.includes('🎉') || message.includes('🏆') || message.includes('completed') || message.includes('Victory')) return 'success';
        return 'info';
    };

    // Get icon from message or use default
    const getNotificationIcon = (message: string): string => {
        const emojiMatch = message.match(/^([\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}])/u);
        return emojiMatch ? emojiMatch[0] : '📢';
    };

    return (
        <div className="fixed top-20 right-4 z-50 space-y-2 max-w-md">
            {visibleNotifications.map((notif, i) => (
                <NotificationToast
                    key={`${notif}-${i}`}
                    message={notif.replace(/^[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]\s*/u, '')}
                    icon={getNotificationIcon(notif)}
                    type={getNotificationType(notif)}
                    onDismiss={() => dismissNotification(notif)}
                />
            ))}
        </div>
    );
};
