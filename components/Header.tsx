'use client';

import React from 'react';
import { useKidPlanner } from '../hooks/useKidPlanner';
import Avatar from './Avatar';
import type { View } from '../types';
import HeaderPrintWireUp from './HeaderPrintWireUp';
import { formatWeekRange } from '../utils/date';

interface HeaderProps {
    currentView: View;
    setCurrentView: (view: View) => void;
    onOpenSettings: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView, onOpenSettings }) => {
    const { 
        children, 
        activeChild,
        activeChildId, 
        setActiveChildId, 
        lastApprovedRewards,
        currentWeekStartDate,
        getTasksForDay,
        settings
    } = useKidPlanner();
    const activeChildLastApprovedReward = activeChildId ? lastApprovedRewards[activeChildId] : null;

    // Prepare props for the print utility
    const printProps = activeChild ? {
        child: activeChild,
        week: {
            label: `Week of ${currentWeekStartDate.toLocaleDateString()}`,
            rangeText: formatWeekRange(currentWeekStartDate),
            startDate: currentWeekStartDate
        },
        getTasksForDay,
        settings
    } : null;

    return (
        <header className="header-container relative z-10 bg-theme-primary text-theme-text shadow-md px-4 py-3 no-print">
            <div className="max-w-7xl mx-auto flex justify-between items-center gap-4 flex-wrap">
                <div className="flex items-baseline gap-4">
                    <h1 className="text-2xl font-bold">Kid Planner</h1>
                    <div className="flex gap-2">
                        <button onClick={() => setCurrentView('planner')} className={`px-3 py-1 rounded-md text-sm font-medium ${currentView === 'planner' ? 'bg-theme-accent' : ''}`}>Planner</button>
                        <button onClick={() => setCurrentView('history')} className={`px-3 py-1 rounded-md text-sm font-medium ${currentView === 'history' ? 'bg-theme-accent' : ''}`}>History</button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {activeChildLastApprovedReward && (
                        <div className="bg-white/20 px-3 py-1 rounded-lg text-sm font-semibold">
                            Last Week: {activeChildLastApprovedReward.display}
                        </div>
                    )}
                    <div className="flex items-center -space-x-2">
                        {children.map(child => (
                            <button 
                                key={child.id} 
                                onClick={() => setActiveChildId(child.id)}
                                className={`rounded-full transition-all duration-300 transform ${activeChildId === child.id ? 'ring-2 ring-white scale-125 z-10' : 'scale-90 opacity-75 hover:opacity-100 hover:scale-100'}`}
                                aria-label={`Switch to ${child.name}`}
                            >
                                <Avatar avatar={child.avatar} size={activeChildId === child.id ? 'large' : 'medium'} />
                            </button>
                        ))}
                    </div>

                    {/* Print buttons are only shown on the planner view */}
                    {currentView === 'planner' && (
                        <>
                            <button 
                                type="button"
                                id="print-btn"
                                className="p-2 rounded-full hover:bg-theme-accent transition-colors" 
                                aria-label="Print Plan"
                                disabled={!printProps}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                            </button>
                        </>
                    )}
                    
                    <button onClick={onOpenSettings} className="p-2 rounded-full hover:bg-theme-accent transition-colors" aria-label="Open Settings">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                           <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                </div>
            </div>
            {/* This component attaches the native listener and receives print data */}
            {printProps && <HeaderPrintWireUp {...printProps} />}
        </header>
    );
};

export default Header;