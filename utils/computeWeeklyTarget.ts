import type { Settings, Task } from '../types';
import { RewardMode } from '../types';
import { addDays } from './date';

interface ComputeTargetProps {
    settings: Settings;
    childId: string;
    getTasksForDay: (childId: string, date: Date) => Task[];
    currentWeekStartDate: Date;
}

export type TargetResult = 
    | { type: 'points'; value: number } 
    | { type: 'money'; value: number; symbol: string } 
    | { type: 'custom'; text: string } 
    | { type: 'blank' };

/**
 * Calculates the total number of task instances scheduled for a given week.
 * This is used to determine the baseline target for points or money.
 */
const getTaskInstancesForWeek = (
    childId: string, 
    getTasksForDay: (childId: string, date: Date) => Task[], 
    weekStartDate: Date
): Task[] => {
    const instances: Task[] = [];
    for (let i = 0; i < 7; i++) {
        const date = addDays(weekStartDate, i);
        const tasksForDay = getTasksForDay(childId, date);
        instances.push(...tasksForDay);
    }
    return instances;
};

/**
 * Computes the weekly reward target based on scheduled tasks and settings.
 * Does not consider completion status.
 */
export const computeWeeklyTarget = (props: ComputeTargetProps): TargetResult => {
    const { settings, childId, getTasksForDay, currentWeekStartDate } = props;

    const weeklyTaskInstances = getTaskInstancesForWeek(childId, getTasksForDay, currentWeekStartDate);

    switch (settings.rewardMode) {
        case RewardMode.CUSTOM:
            return { type: 'custom', text: settings.customReward };

        case RewardMode.POINTS:
            // If point value isn't set or is zero, we can't compute a target.
            if (!settings.pointValue || settings.pointValue <= 0) {
                return { type: 'blank' };
            }
            const totalPoints = weeklyTaskInstances.length * settings.pointValue;
            return { type: 'points', value: totalPoints };

        case RewardMode.MONEY:
            // If money value isn't set or is zero, we can't compute a target.
            if (!settings.moneyValue || settings.moneyValue <= 0) {
                return { type: 'blank' };
            }
            const totalMoney = weeklyTaskInstances.length * settings.moneyValue;
            return { type: 'money', value: totalMoney, symbol: settings.currencySymbol };

        default:
            return { type: 'blank' };
    }
};
