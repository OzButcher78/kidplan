
import React, { useState } from 'react';
import { useKidPlanner } from '../hooks/useKidPlanner';
import { formatWeekRange, addDays, formatDate } from '../utils/date';
import TaskCard from './TaskCard';
import { FULL_DAYS_OF_WEEK } from '../constants';
import Modal from './Modal';
import type { WeeklyRecord } from '../types';

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
);

const CrossIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const HistoryView: React.FC = () => {
    const { weeklyRecords, activeChild } = useKidPlanner();
    const [selectedWeek, setSelectedWeek] = useState<WeeklyRecord | null>(null);

    if (!activeChild) {
        return <div className="text-center p-8 bg-white rounded-lg shadow-md">Select a child to view their history.</div>;
    }

    const childHistory = weeklyRecords
        .filter(r => r.childId === activeChild.id && r.isApproved)
        .sort((a, b) => new Date(b.weekStartDate).getTime() - new Date(a.weekStartDate).getTime());

    return (
        <div className="bg-white p-4 rounded-lg shadow-md max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">History for {activeChild.name}</h2>
            {childHistory.length === 0 ? (
                <p className="text-gray-500">No approved weeks in history yet.</p>
            ) : (
                <ul className="space-y-2">
                    {childHistory.map(record => (
                        <li key={record.weekStartDate}>
                            <button 
                                onClick={() => setSelectedWeek(record)}
                                className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 flex justify-between items-center"
                            >
                                <span className="font-semibold text-gray-800">Week of {formatWeekRange(new Date(record.weekStartDate))}</span>
                                <span className="text-sm text-gray-600">
                                    Approved: {record.approvalTimestamp ? new Date(record.approvalTimestamp).toLocaleString() : 'N/A'}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {selectedWeek && (
                <HistoryDetailModal 
                    isOpen={!!selectedWeek} 
                    onClose={() => setSelectedWeek(null)}
                    record={selectedWeek} 
                />
            )}
        </div>
    );
};

const HistoryDetailModal: React.FC<{isOpen: boolean, onClose: () => void, record: WeeklyRecord}> = ({isOpen, onClose, record}) => {
    const { getTasksForDay, calculateRewards, activeChild } = useKidPlanner();

    if (!activeChild) return null;

    const startDate = new Date(record.weekStartDate);
    const days = [...Array(7)].map((_, i) => addDays(startDate, i));
    const rewards = calculateRewards(activeChild.id, startDate);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Details for Week of ${formatWeekRange(startDate)}`}>
            <div className="space-y-4">
                <div className="text-center text-xl font-bold bg-theme-secondary text-theme-accent p-3 rounded-lg">
                    Reward Earned: {rewards.display}
                </div>
                <div className="max-h-[60vh] overflow-y-auto space-y-3 p-1">
                    {days.map(date => {
                        const tasksForDay = getTasksForDay(activeChild.id, date);
                        return (
                            <div key={date.toISOString()}>
                                <h4 className="font-semibold text-gray-700">{FULL_DAYS_OF_WEEK[date.getDay() === 0 ? 6 : date.getDay() - 1]}</h4>
                                <div className="pl-2 mt-1 space-y-1">
                                    {tasksForDay.length > 0 ? tasksForDay.map(task => {
                                        const taskDateKey = `${task.id}-${formatDate(date)}`;
                                        const completionStatus = record.completions[taskDateKey]?.status;
                                        
                                        const statusBg = completionStatus === 'completed' ? 'bg-green-50' : completionStatus === 'not_completed' ? 'bg-red-50' : 'bg-gray-50';

                                        return (
                                            <div key={task.id} className={`p-2 rounded flex items-center gap-3 ${statusBg}`}>
                                                {completionStatus === 'completed' && <CheckIcon />}
                                                {completionStatus === 'not_completed' && <CrossIcon />}
                                                <span className={`${completionStatus ? 'text-gray-600' : 'text-gray-800'}`}>{task.title}</span>
                                            </div>
                                        );
                                    }) : <p className="text-xs text-gray-400">No tasks scheduled.</p>}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </Modal>
    );
};


export default HistoryView;