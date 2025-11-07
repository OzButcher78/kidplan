
import type { Theme, ThemeColorName } from './types';

export const AVATARS: string[] = ['astronaut', 'dinosaur', 'unicorn', 'robot', 'lion', 'butterfly', 'panda', 'koala', 'dragon', 'rocket', 'wizard', 'fox'];

export const AVATAR_MAP: Record<string, string> = {
    astronaut: '🧑‍🚀',
    dinosaur: '🦖',
    unicorn: '🦄',
    robot: '🤖',
    lion: '🦁',
    butterfly: '🦋',
    panda: '🐼',
    koala: '🐨',
    dragon: '🐲',
    rocket: '🚀',
    wizard: '🧙',
    fox: '🦊',
};

export const THEME_COLORS: Record<ThemeColorName, Theme> = {
  blue: { primary: '#3b82f6', secondary: '#93c5fd', accent: '#1d4ed8', text: '#ffffff', bg: '#eff6ff' },
  green: { primary: '#22c55e', secondary: '#86efac', accent: '#15803d', text: '#ffffff', bg: '#f0fdf4' },
  pink: { primary: '#ec4899', secondary: '#f9a8d4', accent: '#be185d', text: '#ffffff', bg: '#fdf2f8' },
  purple: { primary: '#a855f7', secondary: '#d8b4fe', accent: '#7e22ce', text: '#ffffff', bg: '#fbf5ff' },
  orange: { primary: '#f97316', secondary: '#fdba74', accent: '#c2410c', text: '#ffffff', bg: '#fff7ed' },
  teal: { primary: '#14b8a6', secondary: '#6ee7b7', accent: '#0d9488', text: '#ffffff', bg: '#f0fdfa' },
  yellow: { primary: '#f59e0b', secondary: '#fcd34d', accent: '#b45309', text: '#ffffff', bg: '#fffbeb' },
  red: { primary: '#ef4444', secondary: '#fca5a5', accent: '#b91c1c', text: '#ffffff', bg: '#fef2f2' },
};

export const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const FULL_DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];