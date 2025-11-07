
import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { useKidPlanner } from '../hooks/useKidPlanner';
import { RecurrenceType, Task } from '../types';
import { DAYS_OF_WEEK } from '../constants';
import { getWeekNumber, formatDate } from '../utils/date';

interface TaskEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    task?: Task | null;
}

const TaskEditorModal: React.FC<TaskEditorModalProps> = ({ isOpen, onClose, task }) => {
    const { addTask, updateTask, activeChildId, currentWeekStartDate } = useKidPlanner();
    const [title, setTitle] = useState('');
    const [hours, setHours] = useState(0);
    const [minutes, setMinutes] = useState(15);
    const [recurrenceType, setRecurrenceType] = useState(RecurrenceType.WEEKLY);
    const [selectedDays, setSelectedDays] = useState<number[]>([]);

    useEffect(() => {
        if (isOpen) {
            if (task) {
                setTitle(task.title);
                const totalMinutes = task.duration || 15;
                setHours(Math.floor(totalMinutes / 60));
                setMinutes(totalMinutes % 60);
                setRecurrenceType(task.recurrence.type);
                // Convert from Date's Sun=0 standard back to component's Mon=0 index
                setSelectedDays(task.recurrence.days.map(d => (d + 6) % 7));
            } else {
                // Reset form for "add new"
                setTitle('');
                setHours(0);
                setMinutes(15);
                setSelectedDays([]);
                setRecurrenceType(RecurrenceType.WEEKLY);
            }
        }
    }, [task, isOpen]);


    const toggleDay = (dayIndex: number) => {
        setSelectedDays(prev => 
            prev.includes(dayIndex) ? prev.filter(d => d !== dayIndex) : [...prev, dayIndex]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !activeChildId || selectedDays.length === 0) {
            alert("Please provide a title and select at least one day.");
            return;
        }
        
        const totalDuration = (Number(hours) * 60) + Number(minutes);

        const weekOffset = task?.recurrence.weekOffset || (getWeekNumber(currentWeekStartDate) % 2) as 0 | 1;

        const taskData = {
            childId: activeChildId,
            title,
            duration: totalDuration,
            recurrence: {
                type: recurrenceType,
                // Convert from component's Mon=0 index to Date's Sun=0 standard
                days: selectedDays.map(dayIndex => (dayIndex + 1) % 7),
                weekOffset: recurrenceType === RecurrenceType.BIWEEKLY ? weekOffset : undefined,
                creationWeekStartDate: recurrenceType === RecurrenceType.ONCE ? formatDate(currentWeekStartDate) : undefined,
            }
        };

        if (task) {
            updateTask({ ...task, ...taskData });
        } else {
            addTask(taskData);
        }
        
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={task ? "Edit Task" : "Add New Task"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Task Title</label>
                    <input 
                        type="text" 
                        value={title} 
                        onChange={e => setTitle(e.target.value)} 
                        required 
                        className="w-full p-2 border border-gray-300 rounded-md mt-1 bg-white text-gray-900" 
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Duration</label>
                    <div className="flex items-center gap-2 mt-1">
                        <input 
                            type="number" 
                            value={hours} 
                            onChange={e => setHours(Math.max(0, Number(e.target.value)))} 
                            className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900" 
                            min="0"
                        />
                         <span className="text-gray-500">hr(s)</span>
                        <input 
                            type="number" 
                            value={minutes} 
                            onChange={e => setMinutes(Math.max(0, Number(e.target.value)))}
                            className="w-full p-2 border border-gray-300 rounded-md bg-white text-gray-900"
                            min="0"
                            step="5"
                        />
                         <span className="text-gray-500">min(s)</span>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Repeats</label>
                    <select 
                        value={recurrenceType} 
                        onChange={e => setRecurrenceType(e.target.value as RecurrenceType)}
                        className="w-full p-2 border border-gray-300 rounded-md mt-1 bg-white text-gray-900"
                    >
                        <option value={RecurrenceType.ONCE}>One time only</option>
                        <option value={RecurrenceType.WEEKLY}>Weekly</option>
                        <option value={RecurrenceType.BIWEEKLY}>Every 2 Weeks</option>
                        <option value={RecurrenceType.MONTHLY}>Monthly</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">On these days</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {DAYS_OF_WEEK.map((day, index) => (
                            <button
                                type="button"
                                key={day}
                                onClick={() => toggleDay(index)}
                                className={`px-3 py-1 rounded-full text-sm border-2 ${selectedDays.includes(index) ? 'bg-theme-primary text-theme-text border-theme-accent font-bold' : 'bg-gray-200 text-gray-700 border-gray-200'}`}
                            >
                                {day}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-theme-primary text-theme-text rounded-md hover:bg-theme-accent border-0">{task ? 'Save Changes' : 'Add Task'}</button>
                </div>
            </form>
        </Modal>
    );
};

export default TaskEditorModal;