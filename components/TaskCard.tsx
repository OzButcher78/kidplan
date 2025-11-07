
import React from 'react';
import type { Task, CompletionStatusValue } from '../types';
import { useKidPlanner } from '../hooks/useKidPlanner';
import { RewardMode } from '../types';
import { THEME_COLORS } from '../constants';

interface TaskCardProps {
    task: Task;
    date: Date;
    isLocked: boolean;
    onEdit: () => void;
}

const formatDuration = (mins?: number) => {
    if (!mins || mins <= 0) return null;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const hStr = h > 0 ? `${h} hr${h > 1 ? 's' : ''}` : '';
    const mStr = m > 0 ? `${m} min` : '';
    return `${hStr} ${mStr}`.trim();
};

const TaskCard: React.FC<TaskCardProps> = ({ task, date, isLocked, onEdit }) => {
    const { getTaskStatus, updateTaskStatus, settings, activeChild } = useKidPlanner();
    const status = getTaskStatus(task.id, date);

    const playCompletionSound = () => {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (!audioCtx) return;

        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);

        gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 0.4);
    };

    const handleStatusUpdate = (newStatus: CompletionStatusValue) => {
        if (!isLocked) {
            if (newStatus === 'completed' && status !== 'completed') {
                playCompletionSound();
            }
            updateTaskStatus(task.id, date, newStatus);
        }
    };

    const getRewardForTask = () => {
        switch (settings.rewardMode) {
            case RewardMode.POINTS:
                return `⭐ ${settings.pointValue}`;
            case RewardMode.MONEY:
                return `${settings.currencySymbol}${settings.moneyValue.toFixed(2)}`;
            default:
                return null;
        }
    };
    
    const reward = getRewardForTask();
    const theme = activeChild ? THEME_COLORS[activeChild.themeColor] : THEME_COLORS.blue;
    const incompleteStyle = { backgroundColor: `${theme.secondary}33` }; // 20% opacity on secondary color
    const durationDisplay = formatDuration(task.duration);
    
    const statusBgColor = status === 'completed' ? 'bg-green-200' : status === 'not_completed' ? 'bg-red-200' : '';
    const statusTextStyle = status ? 'line-through text-gray-500' : 'text-gray-800';

    return (
        <div 
            className={`p-3 rounded-lg flex items-center justify-between gap-3 transition-all duration-200 group print:p-2 print:border print:border-gray-200 ${isLocked ? 'cursor-not-allowed' : ''} ${statusBgColor}`}
            style={!status && !isLocked ? incompleteStyle : {}}
        >
            <div className="flex-grow flex flex-col">
                <p className={`font-medium print:text-sm ${statusTextStyle}`}>{task.title}</p>
                <div className="flex items-center gap-3 mt-1 text-xs">
                    {settings.showTaskDuration && durationDisplay && <span className="text-gray-400">{durationDisplay}</span>}
                    {reward && (
                        <div className="font-bold bg-yellow-200 text-yellow-800 px-2 py-0.5 rounded-full">
                            {reward}
                        </div>
                    )}
                </div>
            </div>
            
            <div className="flex-shrink-0 flex items-center gap-2">
                {!isLocked && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit();
                        }}
                        className="p-1 rounded-full text-gray-400 hover:bg-gray-300 hover:text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Edit Task"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
                        </svg>
                    </button>
                )}
                <button
                    disabled={isLocked}
                    onClick={(e) => { e.stopPropagation(); handleStatusUpdate('completed'); }}
                    className={`w-7 h-7 rounded-md flex items-center justify-center border-2 transition-colors ${status === 'completed' ? 'bg-green-500 border-green-600' : 'bg-gray-100 border-gray-300 hover:bg-green-100'}`}
                    aria-label="Mark completed"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${status === 'completed' ? 'text-white' : 'text-green-500'} ${!status ? 'opacity-60' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                </button>
                <button
                    disabled={isLocked}
                    onClick={(e) => { e.stopPropagation(); handleStatusUpdate('not_completed'); }}
                    className={`w-7 h-7 rounded-md flex items-center justify-center border-2 transition-colors ${status === 'not_completed' ? 'bg-red-500 border-red-600' : 'bg-gray-100 border-gray-300 hover:bg-red-100'}`}
                    aria-label="Mark not completed"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${status === 'not_completed' ? 'text-white' : 'text-red-500'} ${!status ? 'opacity-60' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
        </div>
    );
};

export default TaskCard;