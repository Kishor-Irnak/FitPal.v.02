
import React, { useState, useEffect } from 'react';
import { Screen, User, RunData } from './types';
import { Onboarding } from './screens/Onboarding';
import { Dashboard } from './screens/Dashboard';
import { RunningDetail } from './screens/RunningDetail';
import { Mentoring } from './screens/Mentoring';
import { Profile } from './screens/Profile';
import { Workouts } from './screens/Workouts';
import { BottomNav } from './components/BottomNav';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('ONBOARDING');
  
  // Initialize user state from localStorage if available
  const [user, setUser] = useState<User>(() => {
    const savedUser = localStorage.getItem('fitpal_user_data');
    if (savedUser) {
        try {
            const parsed = JSON.parse(savedUser);
            // Merge with default structure to ensure new fields exist for old users
            return {
                measurements: [],
                goals: [],
                workouts: [],
                runs: [],
                weightHistory: [],
                activeWorkout: null,
                ...parsed
            };
        } catch (e) {
            console.error("Failed to parse user data", e);
        }
    }
    // Default initial state
    return {
        name: '',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
        height: 175,
        weight: 70,
        age: 25,
        gender: 'Male',
        weightHistory: [],
        measurements: [],
        goals: [],
        workouts: [],
        activeWorkout: null,
        runs: []
    };
  });

  // Persist user data whenever it changes
  useEffect(() => {
    localStorage.setItem('fitpal_user_data', JSON.stringify(user));
  }, [user]);

  // Check if onboarding is needed on first load
  useEffect(() => {
     if (!user.name) {
         setCurrentScreen('ONBOARDING');
     } else if (currentScreen === 'ONBOARDING') {
         setCurrentScreen('DASHBOARD');
     }
  }, []); // Run once on mount

  const handleOnboardingComplete = (profileData: Partial<User>) => {
    setUser(prev => ({ ...prev, ...profileData }));
    setCurrentScreen('DASHBOARD');
  };

  const handleRunComplete = (data: RunData) => {
    // Add new run to history
    setUser(prev => ({
        ...prev,
        runs: [data, ...prev.runs]
    }));
    setCurrentScreen('DASHBOARD');
  };

  // Derive last run from user history
  const lastRun = user.runs.length > 0 ? user.runs[0] : null;

  const renderScreen = () => {
    switch (currentScreen) {
      case 'ONBOARDING':
        return <Onboarding onComplete={handleOnboardingComplete} />;
      case 'DASHBOARD':
        return <Dashboard user={user} lastRun={lastRun} onStartRun={() => setCurrentScreen('RUNNING_DETAIL')} />;
      case 'RUNNING_DETAIL':
        return <RunningDetail user={user} onFinish={handleRunComplete} onBack={() => setCurrentScreen('DASHBOARD')} />;
      case 'WORKOUTS':
        return <Workouts user={user} onUpdateUser={setUser} />;
      case 'MENTORING':
        return <Mentoring onBack={() => setCurrentScreen('DASHBOARD')} />;
      case 'PROFILE':
        return <Profile user={user} onUpdateUser={setUser} />;
      default:
        return <Dashboard user={user} lastRun={lastRun} onStartRun={() => setCurrentScreen('RUNNING_DETAIL')} />;
    }
  };

  return (
    <div className="relative w-full h-full bg-background overflow-hidden font-sans text-white">
      {renderScreen()}
      
      {/* Bottom Nav */}
      {currentScreen !== 'ONBOARDING' && currentScreen !== 'RUNNING_DETAIL' && (
        <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} />
      )}
    </div>
  );
};

export default App;
