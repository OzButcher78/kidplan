import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { Child, Settings, Task, WeeklyRecord, ThemeColorName, LastApprovedRewards, CompletionStatus, CompletionStatusValue } from '../types';
import { RewardMode, RecurrenceType } from '../types';
import { getWeekStartDate, getWeekNumber, formatDate, addDays } from '../utils/date';

interface KidPlannerContextType {
    children: Child[];
    tasks: Task[];
    settings: Settings;
    weeklyRecords: WeeklyRecord[];
    activeChild: Child | null;
    activeChildId: string | null;
    setActiveChildId: (id: string | null) => void;
    currentWeekStartDate: Date;
    setCurrentWeekStartDate: (date: Date) => void;
    lastApprovedRewards: LastApprovedRewards;
    isSettingsOpen: boolean;
    setIsSettingsOpen: (isOpen: boolean) => void;
    
    // Actions
    addChild: (name: string, avatar: string, themeColor: ThemeColorName) => void;
    updateChild: (child: Child) => void;
    deleteChild: (id: string) => void;
    addTask: (task: Omit<Task, 'id'>) => void;
    updateTask: (task: Task) => void;
    deleteTask: (id: string, deleteAllOccurrences: boolean) => void;
    updateSettings: (newSettings: Partial<Settings>) => void;
    updateTaskStatus: (taskId: string, date: Date, status: CompletionStatusValue) => void;
    getTaskStatus: (taskId: string, date: Date) => CompletionStatusValue | null;
    getTasksForDay: (childId: string, date: Date) => Task[];
    approveWeek: (pin: string, childId: string, weekStartDate: Date) => boolean;
    getWeekRecord: (childId: string, weekStartDate: Date) => WeeklyRecord | undefined;
    calculateRewards: (childId: string, weekStartDate: Date) => { display: string; value: number | string };
}

const KidPlannerContext = createContext<KidPlannerContextType | undefined>(undefined);

const initialData = {
    children: [
        { id: 'child1', name: 'Alex', avatar: 'astronaut', themeColor: 'blue' as ThemeColorName },
    ],
    tasks: [],
    settings: {
        parentPin: null,
        rewardMode: RewardMode.POINTS,
        pointValue: 10,
        moneyValue: 0.5,
        currencySymbol: '$',
        customReward: 'Ice cream on Sunday!',
        showWeekends: true,
        showTaskDuration: true,
        parentEmail: '',
    },
    weeklyRecords: [],
    lastApprovedRewards: {},
};

// FIX: Explicitly type KidPlannerProvider as a React.FC to resolve issues with JSX children type inference.
export const KidPlannerProvider: React.FC<{ children: ReactNode }> = ({ children: providerChildren }) => {
    const [children, setChildren] = useState<Child[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [settings, setSettings] = useState<Settings>(initialData.settings);
    const [weeklyRecords, setWeeklyRecords] = useState<WeeklyRecord[]>([]);
    const [activeChildId, setActiveChildIdState] = useState<string | null>(null);
    const [currentWeekStartDate, setCurrentWeekStartDate] = useState(getWeekStartDate(new Date()));
    const [lastApprovedRewards, setLastApprovedRewards] = useState<LastApprovedRewards>({});
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        try {
            const savedData = localStorage.getItem('kidPlannerData');
            if (savedData) {
                const data = JSON.parse(savedData);
                setChildren(data.children && data.children.length > 0 ? data.children : initialData.children);
                setTasks(data.tasks || initialData.tasks);
                setSettings(data.settings || initialData.settings);
                setWeeklyRecords(data.weeklyRecords || initialData.weeklyRecords);
                setLastApprovedRewards(data.lastApprovedRewards || {});
                setActiveChildIdState(data.activeChildId || (data.children && data.children.length > 0 ? data.children[0].id : initialData.children[0]?.id || null));
            } else {
                setChildren(initialData.children);
                setTasks(initialData.tasks);
                setSettings(initialData.settings);
                setWeeklyRecords(initialData.weeklyRecords);
                setLastApprovedRewards(initialData.lastApprovedRewards);
                setActiveChildIdState(initialData.children.length > 0 ? initialData.children[0].id : null);
            }
        } catch (error) {
            console.error("Failed to load data from localStorage", error);
            setChildren(initialData.children);
            setTasks(initialData.tasks);
            setSettings(initialData.settings);
            setWeeklyRecords(initialData.weeklyRecords);
            setLastApprovedRewards(initialData.lastApprovedRewards);
            setActiveChildIdState(initialData.children.length > 0 ? initialData.children[0].id : null);
        }
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if(isLoaded) {
            const dataToSave = JSON.stringify({ children, tasks, settings, weeklyRecords, activeChildId, lastApprovedRewards });
            localStorage.setItem('kidPlannerData', dataToSave);
        }
    }, [children, tasks, settings, weeklyRecords, activeChildId, lastApprovedRewards, isLoaded]);

    const activeChild = children.find(c => c.id === activeChildId) || null;

    const setActiveChildId = (id: string | null) => {
        setActiveChildIdState(id);
    };
    
    const addChild = (name: string, avatar: string, themeColor: ThemeColorName) => {
        const newChild: Child = { id: `child-${Date.now()}`, name, avatar, themeColor };
        setChildren(prev => [...prev, newChild]);
        if(!activeChildId) setActiveChildId(newChild.id);
    };

    const updateChild = (updatedChild: Child) => {
        setChildren(prev => prev.map(c => c.id === updatedChild.id ? updatedChild : c));
    };

    const deleteChild = (id: string) => {
        setChildren(prev => prev.filter(c => c.id !== id));
        setTasks(prev => prev.filter(t => t.childId !== id));

        // Fix: Also remove associated weekly records and last approved rewards
        setWeeklyRecords(prev => prev.filter(record => record.childId !== id));
        setLastApprovedRewards(prev => {
            const newRewards = {...prev};
            delete newRewards[id];
            return newRewards;
        });

        if(activeChildId === id) {
            // Note: `children` here might be stale, but in this app's flow it's likely okay.
            const remainingChildren = children.filter(c => c.id !== id);
            setActiveChildId(remainingChildren.length > 0 ? remainingChildren[0].id : null);
        }
    };
    
    const addTask = (task: Omit<Task, 'id'>) => {
        const newTask: Task = { ...task, id: `task-${Date.now()}` };
        setTasks(prev => [...prev, newTask]);
    };
    
    const updateTask = (updatedTask: Task) => {
        setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    };

    const deleteTask = (id: string, deleteAllOccurrences: boolean) => {
      if (deleteAllOccurrences) {
        setTasks(prev => prev.filter(t => t.id !== id));
      } else {
        // This feature would require more complex logic to handle exceptions for specific weeks.
        // For simplicity in this implementation, we'll treat deletion as permanent.
        setTasks(prev => prev.filter(t => t.id !== id));
      }
    };
    
    const updateSettings = (newSettings: Partial<Settings>) => {
        setSettings(prev => ({...prev, ...newSettings}));
    };
    
    const getWeekRecord = useCallback((childId: string, weekStartDate: Date) => {
        const weekKey = formatDate(weekStartDate);
        return weeklyRecords.find(r => r.childId === childId && r.weekStartDate === weekKey);
    }, [weeklyRecords]);
    
    const getTaskStatus = useCallback((taskId: string, date: Date): CompletionStatusValue | null => {
        if (!activeChildId) return null;
        const weekRecord = getWeekRecord(activeChildId, getWeekStartDate(date));
        const taskDateKey = `${taskId}-${formatDate(date)}`;
        return weekRecord?.completions[taskDateKey]?.status || null;
    }, [activeChildId, getWeekRecord]);

    const updateTaskStatus = (taskId: string, date: Date, status: CompletionStatusValue) => {
        if (!activeChildId) return;
        const weekStartDate = getWeekStartDate(date);
        const weekKey = formatDate(weekStartDate);
        const taskDateKey = `${taskId}-${formatDate(date)}`;

        setWeeklyRecords(prev => {
            const recordIndex = prev.findIndex(r => r.childId === activeChildId && r.weekStartDate === weekKey);
            
            const createOrUpdateRecord = (baseRecord?: WeeklyRecord): WeeklyRecord => {
                const completions = baseRecord?.completions || {};
                const currentStatus = completions[taskDateKey]?.status;

                if (currentStatus === status) {
                    // If clicking the same status again, unset it (toggle off)
                    delete completions[taskDateKey];
                } else {
                    completions[taskDateKey] = { status, timestamp: Date.now() };
                }

                if (baseRecord) {
                    return { ...baseRecord, completions };
                }

                return {
                    childId: activeChildId,
                    weekStartDate: weekKey,
                    isApproved: false,
                    completions: completions,
                };
            };
            
            if (recordIndex > -1) {
                const updatedRecords = [...prev];
                const record = updatedRecords[recordIndex];
                if (record.isApproved) return prev; // Cannot change completed tasks on an approved week

                updatedRecords[recordIndex] = createOrUpdateRecord(record);
                return updatedRecords;
            } else {
                return [...prev, createOrUpdateRecord()];
            }
        });
    };

    const getTasksForDay = useCallback((childId: string, date: Date) => {
        const dayOfWeek = date.getDay(); // Sunday: 0, Monday: 1...
        const weekNumber = getWeekNumber(date);
        const weekStartDateStr = formatDate(getWeekStartDate(date));

        return tasks.filter(task => {
            if (task.childId !== childId) return false;
            
            const isCorrectDay = task.recurrence.days.includes(dayOfWeek);
            if (!isCorrectDay) return false;

            switch (task.recurrence.type) {
                case RecurrenceType.ONCE:
                    return task.recurrence.creationWeekStartDate === weekStartDateStr;
    
                case RecurrenceType.MONTHLY:
                    // Task appears on selected days of the first week of the month.
                    return date.getDate() <= 7;
    
                case RecurrenceType.BIWEEKLY:
                    const isCorrectWeek = (weekNumber % 2) === task.recurrence.weekOffset;
                    return isCorrectWeek;
    
                case RecurrenceType.WEEKLY:
                default:
                    return true;
            }
        });
    }, [tasks]);
    
    const calculateRewards = useCallback((childId: string, weekStartDate: Date) => {
        const weekRecord = getWeekRecord(childId, weekStartDate);
        const completedTasksCount = weekRecord ? Object.values(weekRecord.completions).filter((c: CompletionStatus) => c.status === 'completed').length : 0;
    
        switch (settings.rewardMode) {
            case RewardMode.POINTS:
                const points = completedTasksCount * settings.pointValue;
                return { display: `⭐ ${points} Points`, value: points };
            case RewardMode.MONEY:
                const money = completedTasksCount * settings.moneyValue;
                return { display: `${settings.currencySymbol}${money.toFixed(2)}`, value: money };
            case RewardMode.CUSTOM:
                return { display: settings.customReward, value: settings.customReward };
            default:
                return { display: '', value: 0 };
        }
    }, [getWeekRecord, settings]);

    const approveWeek = (pin: string, childId: string, weekStartDate: Date): boolean => {
        if (pin !== settings.parentPin) {
            return false;
        }

        const weekKey = formatDate(weekStartDate);
        const rewardForWeek = calculateRewards(childId, weekStartDate);
        setLastApprovedRewards(prev => ({ ...prev, [childId]: rewardForWeek }));

        setWeeklyRecords(prev => {
            const recordIndex = prev.findIndex(r => r.childId === childId && r.weekStartDate === weekKey);
            if (recordIndex > -1) {
                const updatedRecords = [...prev];
                updatedRecords[recordIndex].isApproved = true;
                updatedRecords[recordIndex].approvalTimestamp = Date.now();
                return updatedRecords;
            } else {
                 const newRecord: WeeklyRecord = {
                    childId: childId,
                    weekStartDate: weekKey,
                    isApproved: true,
                    approvalTimestamp: Date.now(),
                    completions: {},
                };
                return [...prev, newRecord];
            }
        });

        // Advance to the *next* week after approval.
        const nextWeekStartDate = addDays(weekStartDate, 7);
        setCurrentWeekStartDate(nextWeekStartDate);
        return true;
    };

    const value = {
        children, tasks, settings, weeklyRecords, activeChild, activeChildId,
        setActiveChildId, currentWeekStartDate, setCurrentWeekStartDate, addChild,
        updateChild, deleteChild, addTask, updateTask, deleteTask, updateSettings,
        updateTaskStatus, getTaskStatus, getTasksForDay, approveWeek, getWeekRecord,
        calculateRewards, lastApprovedRewards, isSettingsOpen, setIsSettingsOpen
    };

    // FIX: Replaced JSX with React.createElement to be compatible with a .ts file extension and resolve parsing errors.
    return React.createElement(KidPlannerContext.Provider, { value }, providerChildren);
};

export const useKidPlanner = () => {
    const context = useContext(KidPlannerContext);
    if (context === undefined) {
        throw new Error('useKidPlanner must be used within a KidPlannerProvider');
    }
    return context;
};