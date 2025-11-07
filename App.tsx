
import React, { useState, useEffect } from 'react';
import { KidPlannerProvider, useKidPlanner } from './hooks/useKidPlanner';
import Header from './components/Header';
import PlannerView from './components/PlannerView';
import SettingsPanel from './components/SettingsPanel';
import HistoryView from './components/HistoryView';
import { THEME_COLORS } from './constants';
import type { View } from './types';

const AppContent: React.FC = () => {
    const { activeChild, isSettingsOpen, setIsSettingsOpen } = useKidPlanner();
    const [currentView, setCurrentView] = useState<View>('planner');

    useEffect(() => {
        const theme = activeChild ? THEME_COLORS[activeChild.themeColor] : THEME_COLORS.blue;
        const root = document.documentElement;
        root.style.setProperty('--theme-primary', theme.primary);
        root.style.setProperty('--theme-secondary', theme.secondary);
        root.style.setProperty('--theme-accent', theme.accent);
        root.style.setProperty('--theme-text', theme.text);
        root.style.setProperty('--theme-bg', theme.bg);
    }, [activeChild]);
    
    const renderView = () => {
        switch (currentView) {
            case 'planner':
                return <PlannerView />;
            case 'history':
                return <HistoryView />;
            default:
                return <PlannerView />;
        }
    };

    return (
        <div className="min-h-screen bg-theme-bg font-sans transition-colors duration-300">
            <Header 
                currentView={currentView}
                setCurrentView={setCurrentView}
                onOpenSettings={() => setIsSettingsOpen(true)}
            />
            <main className="p-2 sm:p-4 max-w-7xl mx-auto">
                {renderView()}
            </main>
            <SettingsPanel 
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
            />
        </div>
    );
};

const App: React.FC = () => {
    return (
        <KidPlannerProvider>
            <AppContent />
        </KidPlannerProvider>
    );
};

export default App;