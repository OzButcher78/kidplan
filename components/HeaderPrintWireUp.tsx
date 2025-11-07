'use client';

import { useEffect } from 'react';
import type { Child, Settings, Task } from '../types';
import { printPlannerInNewWindow } from '../utils/print';

interface PrintProps {
    child: Child;
    week: {
        label: string;
        rangeText: string;
        startDate: Date;
    };
    getTasksForDay: (childId: string, date: Date) => Task[];
    settings: Settings;
}

/**
 * This is a headless client component that exists solely to attach a NATIVE
 * click event listener to the print button. It then calls the new-window 
 * print utility.
 */
const HeaderPrintWireUp: React.FC<PrintProps> = (props) => {
    useEffect(() => {
        const printButton = document.getElementById('print-btn');
        if (!printButton) return;

        const handleNativePrintClick = () => {
            printPlannerInNewWindow({
                child: props.child,
                currentWeekStartDate: props.week.startDate,
                getTasksForDay: props.getTasksForDay,
                settings: props.settings,
            });
        };

        printButton.addEventListener('click', handleNativePrintClick);

        return () => {
            printButton.removeEventListener('click', handleNativePrintClick);
        };
    }, [props]); // Re-attach listener if props change

    return null; // This component renders nothing
};

export default HeaderPrintWireUp;