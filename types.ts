
export type View = 'planner' | 'history';

export enum RewardMode {
  POINTS = 'points',
  MONEY = 'money',
  CUSTOM = 'custom',
}

export interface Settings {
  parentPin: string | null;
  rewardMode: RewardMode;
  pointValue: number;
  moneyValue: number;
  currencySymbol: string;
  customReward: string;
  showWeekends: boolean;
  showTaskDuration: boolean;
  parentEmail: string;
}

export interface Child {
  id: string;
  name: string;
  avatar: string;
  themeColor: ThemeColorName;
}

export enum RecurrenceType {
  ONCE = 'once',
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
}

export interface Task {
  id: string;
  childId: string;
  title: string;
  duration?: number;
  recurrence: {
    type: RecurrenceType;
    days: number[]; // 0 for Sunday, 1 for Monday, etc.
    weekOffset?: 0 | 1;
    creationWeekStartDate?: string; // YYYY-MM-DD format, for 'once' type
  };
}

export type CompletionStatusValue = 'completed' | 'not_completed';

export interface CompletionStatus {
    status: CompletionStatusValue;
    timestamp: number;
}

export interface DailyCompletions {
  [taskDateKey: string]: CompletionStatus; // e.g., "task1-2023-10-26"
}

export interface LastApprovedRewards {
  [childId: string]: {
    display: string;
    value: number | string;
  };
}

export interface WeeklyRecord {
  weekStartDate: string; // 'YYYY-MM-DD'
  completions: DailyCompletions;
  isApproved: boolean;
  approvalTimestamp?: number;
  childId: string;
}

export type ThemeColorName = 'blue' | 'green' | 'pink' | 'purple' | 'orange' | 'teal' | 'yellow' | 'red';

export interface Theme {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    bg: string;
}