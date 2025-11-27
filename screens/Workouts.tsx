import React, { useState, useEffect } from 'react';
import { User, WorkoutSession, ExerciseLog, WorkoutSet, SetTag } from '../types';
import { Plus, ChevronRight, Check, Calendar as CalIcon, ChevronLeft, Timer, List } from 'lucide-react';

interface WorkoutsProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

const COMMON_EXERCISES = [
  "Bench Press", "Squat", "Deadlift", "Overhead Press", "Pull Up", "Dumbbell Row", "Push Up",
  "Lat Pulldown", "Leg Press", "Lunges", "Bicep Curl", "Tricep Extension", "Face Pull",
  "Leg Curl", "Calf Raise", "Plank", "Crunch", "Russian Twist"
];

export const Workouts: React.FC<WorkoutsProps> = ({ user, onUpdateUser }) => {
  const [activeScreen, setActiveScreen] = useState<'LIST' | 'ACTIVE_SESSION' | 'CALENDAR'>('LIST');
  const [newExerciseName, setNewExerciseName] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  
  // Timer State
  const [restTimer, setRestTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Sync active session from user draft
  const activeSession = user.activeWorkout;

  // --- Helpers ---
  const generateId = () => Math.random().toString(36).substr(2, 9);

  const startNewWorkout = () => {
    const newSession: WorkoutSession = {
      id: generateId(),
      date: Date.now(),
      name: '',
      exercises: []
    };
    onUpdateUser({ ...user, activeWorkout: newSession });
    setActiveScreen('ACTIVE_SESSION');
  };

  const finishWorkout = () => {
    if (!activeSession) return;
    const updatedWorkouts = [activeSession, ...user.workouts];
    onUpdateUser({ ...user, workouts: updatedWorkouts, activeWorkout: null });
    setActiveScreen('LIST');
    setRestTimer(0);
    setIsTimerRunning(false);
  };

  const updateActiveSession = (updated: WorkoutSession) => {
      onUpdateUser({ ...user, activeWorkout: updated });
  };

  const addExercise = (name: string) => {
    if (!activeSession || !name.trim()) return;
    const newEx: ExerciseLog = {
      id: generateId(),
      name: name,
      sets: [
        { id: generateId(), reps: 0, weight: 0, unit: 'kg', completed: false, tag: 'NORMAL' }
      ]
    };
    updateActiveSession({
      ...activeSession,
      exercises: [...activeSession.exercises, newEx]
    });
    setNewExerciseName('');
    setSuggestions([]);
  };

  const handleExerciseInput = (val: string) => {
      setNewExerciseName(val);
      if(val.length > 1) {
          setSuggestions(COMMON_EXERCISES.filter(ex => ex.toLowerCase().includes(val.toLowerCase())).slice(0, 3));
      } else {
          setSuggestions([]);
      }
  };

  const updateSet = (exerciseId: string, setId: string, field: keyof WorkoutSet, value: any) => {
    if (!activeSession) return;
    const updatedExercises = activeSession.exercises.map(ex => {
      if (ex.id === exerciseId) {
        return {
          ...ex,
          sets: ex.sets.map(s => s.id === setId ? { ...s, [field]: value } : s)
        };
      }
      return ex;
    });
    updateActiveSession({ ...activeSession, exercises: updatedExercises });
  };

  // Timer Logic (useEffect) - same as before
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerRunning && restTimer > 0) {
        interval = setInterval(() => {
            setRestTimer(prev => prev - 1);
        }, 1000);
    } else if (restTimer === 0) {
        setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, restTimer]);

  const toggleTimer = (seconds?: number) => {
      if (seconds) {
          setRestTimer(seconds);
          setIsTimerRunning(true);
      } else {
          setIsTimerRunning(!isTimerRunning);
      }
  };

  const getSetTagColor = (tag?: SetTag) => {
      switch(tag) {
          case 'WARMUP': return 'text-yellow-400';
          case 'DROPSET': return 'text-purple-400';
          case 'FAILURE': return 'text-red-400';
          default: return 'text-textMuted';
      }
  };

  const getSetTagLabel = (tag?: SetTag) => {
      switch(tag) {
          case 'WARMUP': return 'W';
          case 'DROPSET': return 'D';
          case 'FAILURE': return 'F';
          default: return 'N';
      }
  };

  const cycleSetTag = (exerciseId: string, setId: string, currentTag?: SetTag) => {
      const tags: SetTag[] = ['NORMAL', 'WARMUP', 'DROPSET', 'FAILURE'];
      const idx = tags.indexOf(currentTag || 'NORMAL');
      const nextTag = tags[(idx + 1) % tags.length];
      updateSet(exerciseId, setId, 'tag', nextTag);
  };

  // --- Views ---

  const renderCalendarView = () => {
      const today = new Date();
      const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay(); // 0 is Sun
      
      const days = [];
      for(let i=0; i<firstDay; i++) days.push(null);
      for(let i=1; i<=daysInMonth; i++) days.push(i);

      return (
          <div className="flex flex-col h-full p-6">
              <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">History</h2>
                  <button onClick={() => setActiveScreen('LIST')} className="p-2 bg-surfaceLight rounded-full"><List size={20}/></button>
              </div>
              
              <div className="bg-surface rounded-3xl p-6 border border-white/5">
                  <h3 className="text-center font-bold mb-4">{today.toLocaleDateString(undefined, {month: 'long', year: 'numeric'})}</h3>
                  <div className="grid grid-cols-7 gap-2 text-center mb-2">
                      {['S','M','T','W','T','F','S'].map(d => <span key={d} className="text-xs text-textMuted font-bold">{d}</span>)}
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                      {days.map((day, i) => {
                          if(!day) return <div key={i}></div>;
                          
                          // Check if workout exists on this day
                          const dateTs = new Date(today.getFullYear(), today.getMonth(), day).getTime();
                          const hasWorkout = user.workouts.some(w => {
                              const wDate = new Date(w.date);
                              return wDate.getDate() === day && wDate.getMonth() === today.getMonth();
                          });

                          return (
                              <div key={i} className={`aspect-square rounded-xl flex items-center justify-center text-sm font-bold ${hasWorkout ? 'bg-primary text-black' : 'bg-surfaceLight text-textMuted'}`}>
                                  {day}
                              </div>
                          )
                      })}
                  </div>
              </div>
          </div>
      );
  };

  if (activeScreen === 'CALENDAR') return renderCalendarView();

  if (activeScreen === 'LIST') {
      return (
        <div className="h-full w-full bg-background flex flex-col p-6 pb-24 overflow-hidden">
            <div className="max-w-5xl mx-auto w-full h-full flex flex-col">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold">Your Workouts</h2>
                    <div className="flex gap-2">
                        <button onClick={() => setActiveScreen('CALENDAR')} className="bg-surfaceLight p-3 rounded-full hover:bg-white/10"><CalIcon size={20}/></button>
                        <button onClick={startNewWorkout} className="bg-primary text-black p-3 rounded-full shadow-glow"><Plus size={24} strokeWidth={2.5} /></button>
                    </div>
                </div>

                {user.activeWorkout && (
                    <div onClick={() => setActiveScreen('ACTIVE_SESSION')} className="bg-primary/10 border border-primary/50 p-4 rounded-3xl mb-6 cursor-pointer flex justify-between items-center animate-pulse">
                        <div>
                            <p className="text-primary text-xs font-bold uppercase tracking-wider mb-1">In Progress</p>
                            <h3 className="font-bold">{user.activeWorkout.name || 'Current Session'}</h3>
                        </div>
                        <ChevronRight className="text-primary"/>
                    </div>
                )}

                <div className="space-y-4 overflow-y-auto no-scrollbar flex-1">
                    {user.workouts.map((workout) => (
                        <div key={workout.id} className="bg-surface p-5 rounded-3xl border border-white/5 hover:border-white/20 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold">{workout.name || 'Workout'}</h3>
                                <span className="text-xs text-textMuted">{new Date(workout.date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {workout.exercises.slice(0, 3).map((ex, i) => (
                                    <span key={i} className="text-[10px] bg-surfaceLight px-2 py-1 rounded-md text-gray-300">{ex.name}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      );
  }

  // ACTIVE SESSION RENDER
  return (
    <div className="h-full w-full bg-background flex flex-col overflow-hidden relative">
      <div className="max-w-4xl mx-auto w-full h-full flex flex-col relative">
        {/* Header */}
        <div className="p-6 pb-4 bg-surface/80 backdrop-blur-md z-10 border-b border-white/5">
            <div className="flex items-center gap-3 mb-4">
                <button onClick={() => setActiveScreen('LIST')} className="p-2 bg-surfaceLight rounded-full hover:bg-white/10 transition-colors">
                    <ChevronLeft size={20} />
                </button>
                <input 
                    type="text" 
                    placeholder="Workout Name..."
                    value={activeSession?.name || ''}
                    onChange={(e) => activeSession && updateActiveSession({...activeSession, name: e.target.value})}
                    className="bg-transparent text-xl font-bold outline-none placeholder-textMuted w-full"
                />
            </div>
            
            {/* Rest Timer */}
            <div className="flex items-center justify-between bg-surfaceLight/50 p-2 rounded-xl border border-white/5">
                <div className="flex items-center gap-2 px-2">
                    <Timer size={16} className={isTimerRunning ? 'text-primary animate-pulse' : 'text-textMuted'} />
                    <span className={`font-mono font-bold ${isTimerRunning ? 'text-primary' : 'text-textMuted'}`}>
                        {Math.floor(restTimer / 60)}:{(restTimer % 60).toString().padStart(2, '0')}
                    </span>
                </div>
                <div className="flex gap-2">
                    {[30, 60, 90].map(sec => (
                        <button key={sec} onClick={() => toggleTimer(sec)} className="px-3 py-1 bg-surface rounded-lg text-xs font-bold hover:bg-white/10">
                            {sec}s
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Exercises */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-32 no-scrollbar">
            {activeSession?.exercises.map((exercise) => (
                <div key={exercise.id} className="bg-surface rounded-3xl p-5 border border-white/5 relative group">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-lg">{exercise.name}</h3>
                    </div>

                    <div className="space-y-3 mb-4">
                        {exercise.sets.map((set, index) => (
                            <div key={set.id} className={`grid grid-cols-12 gap-2 items-center ${set.completed ? 'opacity-50' : 'opacity-100'}`}>
                                <div onClick={() => cycleSetTag(exercise.id, set.id, set.tag)} className="col-span-1 flex justify-center cursor-pointer">
                                    <span className={`text-[10px] font-bold ${getSetTagColor(set.tag)}`}>{getSetTagLabel(set.tag)}</span>
                                </div>
                                <div className="col-span-1 flex justify-center text-sm font-bold text-textMuted">{index + 1}</div>
                                <div className="col-span-4 relative">
                                    <input type="number" value={set.weight || ''} onChange={(e) => updateSet(exercise.id, set.id, 'weight', parseFloat(e.target.value))} className="w-full bg-surfaceLight rounded-xl py-2 px-1 text-center font-bold text-white outline-none" placeholder="0" />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-textMuted">{set.unit}</span>
                                </div>
                                <div className="col-span-3">
                                    <input type="number" value={set.reps || ''} onChange={(e) => updateSet(exercise.id, set.id, 'reps', parseFloat(e.target.value))} className="w-full bg-surfaceLight rounded-xl py-2 px-1 text-center font-bold text-white outline-none" placeholder="0" />
                                </div>
                                <div className="col-span-3 flex justify-center">
                                    <button onClick={() => updateSet(exercise.id, set.id, 'completed', !set.completed)} className={`w-10 h-10 rounded-xl flex items-center justify-center ${set.completed ? 'bg-primary text-black' : 'bg-surfaceLight text-textMuted'}`}>
                                        <Check size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button onClick={() => {
                        const lastSet = exercise.sets[exercise.sets.length - 1];
                        const newSet: WorkoutSet = { id: generateId(), reps: lastSet?.reps || 0, weight: lastSet?.weight || 0, unit: 'kg', completed: false, tag: 'NORMAL' };
                        const updated = activeSession.exercises.map(ex => ex.id === exercise.id ? {...ex, sets: [...ex.sets, newSet]} : ex);
                        updateActiveSession({...activeSession, exercises: updated});
                    }} className="w-full py-2 bg-surfaceLight/50 rounded-xl text-xs font-bold text-primary hover:bg-surfaceLight">+ Add Set</button>
                </div>
            ))}

            {/* Add Exercise with Autocomplete */}
            <div className="relative">
                <div className="bg-surface/50 rounded-3xl p-2 border border-dashed border-white/10 flex items-center gap-2">
                    <input 
                        value={newExerciseName}
                        onChange={(e) => handleExerciseInput(e.target.value)}
                        placeholder="Add Exercise..." 
                        className="flex-1 bg-transparent px-4 py-2 outline-none text-white placeholder-textMuted"
                        onKeyDown={(e) => e.key === 'Enter' && addExercise(newExerciseName)}
                    />
                    <button onClick={() => addExercise(newExerciseName)} className="p-3 bg-white/10 rounded-2xl hover:bg-primary hover:text-black"><Plus size={20} /></button>
                </div>
                {suggestions.length > 0 && (
                    <div className="absolute bottom-full left-0 w-full bg-surfaceLight border border-white/10 rounded-xl mb-2 overflow-hidden shadow-xl z-20">
                        {suggestions.map(s => (
                            <div key={s} onClick={() => addExercise(s)} className="p-3 hover:bg-white/10 cursor-pointer text-sm font-bold border-b border-white/5 last:border-0">
                                {s}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>

        {/* Finish */}
        <div className="p-6 pt-0 bg-transparent flex justify-center">
            <button onClick={finishWorkout} disabled={!activeSession?.exercises.length} className="w-full max-w-md bg-primary text-black font-bold py-4 rounded-full shadow-glow">Finish Workout</button>
        </div>
      </div>
    </div>
  );
};