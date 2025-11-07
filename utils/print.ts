import type { Child, Settings, Task } from '../types';
import { FULL_DAYS_OF_WEEK, AVATAR_MAP } from '../constants';
import { formatWeekRange, addDays } from './date';
import { RewardMode } from '../types';
import { computeWeeklyTarget } from './computeWeeklyTarget';

interface PrintProps {
    child: Child;
    currentWeekStartDate: Date;
    getTasksForDay: (childId: string, date: Date) => Task[];
    settings: Settings;
}

// --- PRINT SETTINGS ---
// Default to landscape for better weekly grid layout.
const LANDSCAPE_PRINTING = true; 

const formatDurationForPrint = (mins?: number): string | null => {
    if (!mins || mins <= 0) return null;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const hStr = h > 0 ? `${h}h` : '';
    const mStr = m > 0 ? `${m}m` : '';
    return `${hStr} ${mStr}`.trim();
};

const generatePrintHTML = (props: PrintProps): string => {
    const { child, currentWeekStartDate, getTasksForDay, settings } = props;
    
    // --- Weekly Target Calculation ---
    const targetResult = computeWeeklyTarget({
        settings,
        childId: child.id,
        getTasksForDay,
        currentWeekStartDate,
    });

    const getTargetSummaryHTML = () => {
        let rewardModeText = '';
        let targetLine = '';
        let pointsPerTaskLine = '';
    
        switch (targetResult.type) {
            case 'custom':
                rewardModeText = `<strong>Reward:</strong> ${targetResult.text}`;
                break;
            case 'points':
                rewardModeText = `<strong>Reward Mode:</strong> Points`;
                targetLine = `<strong>Target this week:</strong> ${targetResult.value} pts`;
                if (settings.pointValue > 0) {
                    pointsPerTaskLine = `<strong>Points Per Task:</strong> ${settings.pointValue}`;
                }
                break;
            case 'money':
                rewardModeText = `<strong>Reward Mode:</strong> Money (${targetResult.symbol})`;
                targetLine = `<strong>Target this week:</strong> ${targetResult.symbol}${targetResult.value.toFixed(2)}`;
                break;
            case 'blank':
                if (settings.rewardMode === RewardMode.POINTS) {
                    rewardModeText = '<strong>Reward Mode:</strong> Points';
                     if (settings.pointValue > 0) {
                        pointsPerTaskLine = `<strong>Points Per Task:</strong> ${settings.pointValue}`;
                    }
                } else if (settings.rewardMode === RewardMode.MONEY) {
                    rewardModeText = `<strong>Reward Mode:</strong> Money (${settings.currencySymbol})`;
                }
                targetLine = '<strong>Target this week:</strong> __________________';
                break;
        }
    
        return `
            <div class="weekly-summary">
                <div class="summary-item">${rewardModeText}</div>
                ${targetLine ? `<div class="summary-item">${targetLine}</div>` : ''}
                ${pointsPerTaskLine ? `<div class="summary-item">${pointsPerTaskLine}</div>` : ''}
            </div>
        `;
    };

    const daysOfWeek = [...Array(settings.showWeekends ? 7 : 5)].map((_, i) => addDays(currentWeekStartDate, i));
    
    const dayColumns = daysOfWeek.map(date => {
        const tasksForDay = getTasksForDay(child.id, date);
        const taskItems = tasksForDay.map(task => `
            <li class="task-item">
                <span class="checkbox"></span>
                <div class="task-details">
                    <span>${task.title}</span>
                    ${settings.showTaskDuration && task.duration ? `<span class="duration">(${formatDurationForPrint(task.duration)})</span>` : ''}
                </div>
            </li>
        `).join('');
        return `<div class="day-column"><ul>${taskItems}</ul></div>`;
    }).join('');

    const dayHeaders = FULL_DAYS_OF_WEEK.slice(0, settings.showWeekends ? 7 : 5).map(dayName =>
        `<div class="day-header">${dayName}</div>`
    ).join('');

    const pageRule = `@page { size: ${LANDSCAPE_PRINTING ? 'A4 landscape' : 'A4'}; margin: 12mm; /* Developer Note: Can be changed to 'letter landscape' or 'letter' */ }`;

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>${child.name}'s Weekly Plan</title>
            <style>
                ${pageRule}
                body {
                    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                    color: #000;
                    margin: 0;
                }
                .page-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 1rem; border-bottom: 1px solid #000; }
                .child-info { display: flex; align-items: center; gap: 1rem; }
                .avatar { width: 32px; height: 32px; border-radius: 50%; background-color: #e5e7eb; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; flex-shrink: 0; }
                .child-name { font-size: 1.5rem; font-weight: bold; }
                .week-range { font-size: 1rem; color: #4b5563; }
                .app-title { font-size: 1.25rem; font-weight: 600; }
                
                .weekly-summary { margin-top: 1rem; padding: 0.5rem; border: 1px solid #ccc; background-color: #f9f9f9; border-radius: 4px; font-size: 0.9rem; }
                .summary-item { margin-bottom: 0.25rem; }

                .week-grid { display: grid; grid-template-columns: repeat(${settings.showWeekends ? 7 : 5}, 1fr); border-top: 1px solid #000; border-left: 1px solid #000; margin-top: 1rem; }
                .day-header { font-weight: bold; text-align: center; padding: 0.25rem; background-color: #f3f4f6; border-bottom: 1px solid #000; border-right: 1px solid #000; }
                .day-column { border-bottom: 1px solid #000; border-right: 1px solid #000; min-height: 250px; }
                
                ul { list-style: none; padding: 0.25rem; margin: 0; }
                .task-item { display: flex; align-items: flex-start; padding: 0.125rem 0; font-size: 0.8rem; line-height: 1.2; }
                .checkbox { width: 14px; height: 14px; border: 1px solid #000; display: inline-block; margin-right: 0.5rem; margin-top: 1px; flex-shrink: 0; }
                .task-details { flex-grow: 1; }
                .duration { color: #6b7280; margin-left: 0.25rem; }

                .page-footer { margin-top: 2rem; padding-top: 1rem; font-size: 0.9rem; page-break-before: auto; page-break-inside: avoid; }
                .footer-reward { font-size: 1.1rem; margin-bottom: 1.5rem; }
                .footer-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
                .footer-notes h4, .footer-signatures h4 { font-weight: bold; margin-bottom: 0.5rem; }
                .line { height: 20px; border-bottom: 1px solid #9ca3af; margin-top: 0.5rem; }
                .signature-block { margin-top: 2rem; }
                .signature-line { border-top: 1px solid #000; padding-top: 0.25rem; font-size: 0.8rem; }
            </style>
        </head>
        <body>
            <header class="page-header">
                <div class="child-info">
                    <div class="avatar">${AVATAR_MAP[child.avatar] || '❓'}</div>
                    <div>
                        <div class="child-name">${child.name}'s Weekly Plan</div>
                        <div class="week-range">${formatWeekRange(currentWeekStartDate)}</div>
                    </div>
                </div>
                <div class="app-title">Kid Planner</div>
            </header>
            
            <main>
                ${getTargetSummaryHTML()}
                <div class="week-grid">
                    ${dayHeaders}
                    ${dayColumns}
                </div>
            </main>

            <footer class="page-footer">
                ${targetResult.type === 'custom' ? `<div class="footer-reward"><strong>Reward:</strong> ${targetResult.text}</div>` : ''}
                <div class="footer-grid">
                    <div class="footer-notes">
                        <h4>Notes:</h4>
                        <div class="line"></div>
                        <div class="line"></div>
                        <div class="line"></div>
                    </div>
                    <div class="footer-signatures">
                        <div class="signature-block">
                            <div class="signature-line">Parent/Guardian Signature</div>
                        </div>
                        <div class="signature-block">
                            <div class="signature-line">Date</div>
                        </div>
                    </div>
                </div>
            </footer>
        </body>
        </html>
    `;
};

export const printPlannerInNewWindow = (props: PrintProps) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        alert('Could not open print window. Please disable your pop-up blocker.');
        return;
    }

    const htmlContent = generatePrintHTML(props);
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Use a short timeout to ensure content is rendered before printing
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 250);
};