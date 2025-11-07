import React, { useState, useEffect } from 'react';
import { useKidPlanner } from '../hooks/useKidPlanner';
import { DAYS_OF_WEEK, FULL_DAYS_OF_WEEK } from '../constants';
import TaskCard from './TaskCard';
import { addDays, formatWeekRange } from '../utils/date';
import Modal from './Modal';
import TaskEditorModal from './TaskEditorModal';
import { getWeekStartDate } from '../utils/date';
import type { Task } from '../types';

const PinInput: React.FC<{ onPinConfirm: (pin: string) => boolean; pinLength: number }> = ({ onPinConfirm, pinLength }) => {
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [attempts, setAttempts] = useState(0);
    const [isShaking, setIsShaking] = useState(false);
    const maxAttempts = 5;
    const isLocked = attempts >= maxAttempts;

    const handleInput = (num: string) => {
        if (pin.length < pinLength && !isLocked) {
             setPin(pin + num);
             setError('');
        }
    };
    
    const handleDelete = () => {
        setPin(pin.slice(0, -1));
        setError('');
    };

    const handleSubmit = () => {
        if (pin.length !== pinLength || isLocked) return;
        
        const success = onPinConfirm(pin);

        if (!success) {
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            setPin('');
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 500);

            if (newAttempts >= maxAttempts) {
                setError(`Too many incorrect attempts. Please reset PIN in settings.`);
            } else {
                setError(`Incorrect PIN. You have ${maxAttempts - newAttempts} attempts left.`);
            }
        }
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <p className="text-lg text-gray-600">Enter your PIN to approve this week.</p>
            <div className={`flex gap-3 ${isShaking ? 'animate-shake' : ''}`}>
                {[...Array(pinLength)].map((_, i) => (
                    <div key={i} className={`w-12 h-14 border-2 rounded-lg flex items-center justify-center text-3xl font-bold ${pin[i] ? 'bg-theme-secondary/30 border-theme-accent text-theme-accent' : 'bg-white border-gray-300'}`}>
                        {pin[i] ? '•' : ''}
                    </div>
                ))}
            </div>
            {error && <p className="text-red-500 text-sm font-semibold">{error}</p>}
            <div className="grid grid-cols-3 gap-4">
                {[...Array(9)].map((_, i) => (
                    <button key={i+1} onClick={() => handleInput((i+1).toString())} disabled={isLocked} className="w-16 h-16 rounded-full bg-gray-100 hover:bg-gray-200 text-2xl text-gray-800 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">{i+1}</button>
                ))}
                <button onClick={handleDelete} disabled={isLocked} className="w-16 h-16 rounded-full bg-gray-100 hover:bg-gray-200 text-2xl text-gray-800 font-semibold transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Delete">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l-4-4m0 0l4-4m-4 4h12.5" /></svg>
                </button>
                <button onClick={() => handleInput('0')} disabled={isLocked} className="w-16 h-16 rounded-full bg-gray-100 hover:bg-gray-200 text-2xl text-gray-800 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">0</button>
                <button onClick={handleSubmit} disabled={isLocked || pin.length !== pinLength} className="w-16 h-16 rounded-full bg-theme-primary text-white hover:bg-theme-accent text-2xl font-semibold transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" aria-label="Confirm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                </button>
            </div>
        </div>
    );
};


const PlannerView: React.FC = () => {
    const { activeChild, currentWeekStartDate, setCurrentWeekStartDate, getTasksForDay, settings, approveWeek, getWeekRecord, calculateRewards, setIsSettingsOpen, getTaskStatus, weeklyRecords } = useKidPlanner();
    const [isPinModalOpen, setIsPinModalOpen] = useState(false);
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [isPinSetupModalOpen, setIsPinSetupModalOpen] = useState(false);
    const [isWeekComplete, setIsWeekComplete] = useState(false);

    useEffect(() => {
        if (!activeChild) {
            setIsWeekComplete(false);
            return;
        }

        const weekRecord = getWeekRecord(activeChild.id, currentWeekStartDate);
        if (weekRecord?.isApproved) {
            setIsWeekComplete(false);
            return;
        }

        const daysToCheck = (settings.showWeekends ? DAYS_OF_WEEK : DAYS_OF_WEEK.slice(0, 5)).map((_, i) => addDays(currentWeekStartDate, i));
        let allTasksActioned = true;
        let hasTasks = false;

        for (const date of daysToCheck) {
            const tasksForDay = getTasksForDay(activeChild.id, date);
            if (tasksForDay.length > 0) {
                hasTasks = true;
                for (const task of tasksForDay) {
                    if (!getTaskStatus(task.id, date)) { // A week is complete if every task has a status (completed or not_completed)
                        allTasksActioned = false;
                        break;
                    }
                }
            }
            if (!allTasksActioned) break;
        }
        
        setIsWeekComplete(hasTasks && allTasksActioned);
    }, [weeklyRecords, activeChild, currentWeekStartDate, getTasksForDay, getTaskStatus, settings.showWeekends]);

    if (!activeChild) {
        return <div className="text-center p-8 bg-white rounded-lg shadow-md">Please add or select a child to view their planner.</div>;
    }
    
    const weekRecord = getWeekRecord(activeChild.id, currentWeekStartDate);
    const isWeekApproved = weekRecord?.isApproved || false;
    const canBeApproved = currentWeekStartDate <= getWeekStartDate(new Date());

    const days = (settings.showWeekends ? DAYS_OF_WEEK : DAYS_OF_WEEK.slice(0, 5)).map((_, i) => addDays(currentWeekStartDate, i));
    const rewards = calculateRewards(activeChild.id, currentWeekStartDate);

    const handlePinConfirm = (pin: string): boolean => {
      const success = approveWeek(pin, activeChild.id, currentWeekStartDate);
      if (success) {
        setIsPinModalOpen(false);
        setIsWeekComplete(false);
      }
      return success;
    };

    const handleOpenTaskEditor = (task: Task | null) => {
        setEditingTask(task);
        setIsTaskModalOpen(true);
    };
    
    const handleParentalCheck = () => {
        if (settings.parentPin) {
            setIsPinModalOpen(true);
        } else {
            setIsPinSetupModalOpen(true);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-lg shadow-md">
                <div className="flex items-center gap-4">
                     <button 
                        onClick={() => setCurrentWeekStartDate(addDays(currentWeekStartDate, -7))} 
                        className="p-2 rounded-full bg-theme-secondary/40 text-theme-accent hover:bg-theme-secondary transition-colors"
                        aria-label="Previous week"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <div className="text-center sm:text-left">
                        <h2 className="text-3xl font-bold text-theme-accent">{activeChild.name}'s Week</h2>
                        <p className="text-gray-500">{formatWeekRange(currentWeekStartDate)}</p>
                    </div>
                    <button 
                        onClick={() => setCurrentWeekStartDate(addDays(currentWeekStartDate, 7))} 
                        className="p-2 rounded-full bg-theme-secondary/40 text-theme-accent hover:bg-theme-secondary transition-colors"
                        aria-label="Next week"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
                <div className="mt-4 sm:mt-0 text-center sm:text-right">
                    <div className="text-2xl font-bold bg-theme-secondary text-theme-accent px-4 py-2 rounded-lg">{rewards.display}</div>
                    {isWeekApproved && <p className="text-green-600 font-semibold mt-1">Week Approved!</p>}
                </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md space-y-4">
                {days.map(date => (
                    <div key={date.toISOString()} className="border-t first:border-t-0 pt-4 first:pt-0">
                        <h3 className="font-bold text-gray-700 mb-3 text-lg">{FULL_DAYS_OF_WEEK[date.getDay() === 0 ? 6 : date.getDay() - 1]}</h3>
                        <div className="space-y-2">
                             {getTasksForDay(activeChild.id, date).length > 0
                                ? getTasksForDay(activeChild.id, date).map(task => (
                                    <TaskCard key={task.id} task={task} date={date} isLocked={isWeekApproved} onEdit={() => handleOpenTaskEditor(task)} />
                                ))
                                : null
                            }
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-center items-center gap-4 mt-4">
                <button onClick={() => handleOpenTaskEditor(null)} className="bg-green-500 text-white font-bold py-2 px-6 rounded-lg shadow hover:bg-green-600 transition-colors">
                    Add New Task
                </button>
                {canBeApproved && !isWeekApproved && (
                    <button onClick={handleParentalCheck} className="bg-blue-500 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-600 transition-colors">
                        Parental Check
                    </button>
                )}
            </div>
             <Modal isOpen={isPinModalOpen} onClose={() => setIsPinModalOpen(false)} title="Enter Parent PIN">
                <PinInput onPinConfirm={handlePinConfirm} pinLength={settings.parentPin?.length || 4} />
            </Modal>
             <Modal isOpen={isPinSetupModalOpen} onClose={() => setIsPinSetupModalOpen(false)} title="Set Parent PIN">
                <div className="text-center space-y-4">
                    <p className="text-gray-600">A Parent PIN is required to approve weeks. Please set one up in the settings.</p>
                    <button 
                        onClick={() => {
                            setIsPinSetupModalOpen(false);
                            setIsSettingsOpen(true);
                        }}
                        className="bg-theme-primary text-white font-bold py-2 px-6 rounded-lg shadow hover:bg-theme-accent transition-colors"
                    >
                        Go to Settings
                    </button>
                </div>
            </Modal>
            <Modal isOpen={isWeekComplete} onClose={() => setIsWeekComplete(false)} title="Congratulations!">
                <div className="text-center space-y-4 py-8">
                    <div className="text-6xl">🎉</div>
                    <h2 className="text-3xl font-bold text-theme-accent">WEEK COMPLETE!</h2>
                    <p className="text-gray-600 text-lg">You finished all your tasks for the week!</p>
                    <button 
                        onClick={() => {
                            setIsWeekComplete(false);
                            handleParentalCheck();
                        }}
                        className="bg-blue-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:bg-blue-600 transition-transform transform hover:scale-105"
                    >
                        Ask Parent to Confirm
                    </button>
                </div>
            </Modal>
            <TaskEditorModal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} task={editingTask} />
            <style>{`
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
                    20%, 40%, 60%, 80% { transform: translateX(5px); }
                }
                .animate-shake {
                    animation: shake 0.5s ease-in-out;
                }
            `}</style>
        </div>
    );
};

export default PlannerView;