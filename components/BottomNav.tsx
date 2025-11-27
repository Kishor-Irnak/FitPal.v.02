import React from 'react';
import { Home, BarChart2, MessageSquare, User, Dumbbell } from 'lucide-react';
import { Screen } from '../types';

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const navItems = [
    { id: 'DASHBOARD' as Screen, icon: Home, label: 'Home' },
    { id: 'WORKOUTS' as Screen, icon: Dumbbell, label: 'Workouts' },
    { id: 'RUNNING_DETAIL' as Screen, icon: BarChart2, label: 'Run' },
    { id: 'MENTORING' as Screen, icon: MessageSquare, label: 'Mentor' },
    { id: 'PROFILE' as Screen, icon: User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 w-[calc(100%-3rem)] max-w-md bg-surfaceLight/95 backdrop-blur-xl rounded-3xl h-16 flex items-center justify-around px-2 shadow-2xl border border-white/10 z-50">
      {navItems.map((item) => {
        const isActive = currentScreen === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`p-2 rounded-full transition-all duration-300 flex flex-col items-center justify-center gap-1 ${
              isActive ? 'text-primary transform -translate-y-1' : 'text-textMuted hover:text-white'
            }`}
          >
            <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            {isActive && <span className="text-[10px] font-bold">{item.label}</span>}
          </button>
        );
      })}
    </div>
  );
};