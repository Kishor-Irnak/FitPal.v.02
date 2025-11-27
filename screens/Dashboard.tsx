
import React from 'react';
import { Bell, Play, Flame, Dumbbell, Calendar, Target, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { User, RunData } from '../types';

interface DashboardProps {
  user: User;
  lastRun: RunData | null;
  onStartRun: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, lastRun, onStartRun }) => {
  
  // Use real data if available, otherwise 0
  const distance = lastRun ? lastRun.distance.toFixed(2) : "0.00";
  const calories = lastRun ? lastRun.calories.toFixed(0) : "0";
  const steps = lastRun ? lastRun.steps : 0;
  const time = lastRun ? `${Math.floor(lastRun.duration / 60)}:${(lastRun.duration % 60).toString().padStart(2, '0')}` : "0:00";
  
  // Create simple chart data from speed history if available, else mock flat line
  const chartData = lastRun?.speedHistory && lastRun.speedHistory.length > 0
    ? lastRun.speedHistory.map((p, i) => ({ name: i, value: p.speed }))
    : [{ name: 0, value: 0 }, { name: 1, value: 0 }];

  // Calculate Streak / Consistency (Last 7 days)
  const getWeeklyConsistency = () => {
    const today = new Date();
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        days.push(d);
    }
    return days.map(day => {
        const dayStart = new Date(day.setHours(0,0,0,0)).getTime();
        const dayEnd = new Date(day.setHours(23,59,59,999)).getTime();
        
        const hasRun = user.runs.some(r => r.startTime >= dayStart && r.startTime <= dayEnd);
        const hasWorkout = user.workouts.some(w => w.date >= dayStart && w.date <= dayEnd);
        
        return {
            date: day,
            active: hasRun || hasWorkout,
            label: day.toLocaleDateString(undefined, {weekday: 'narrow'})
        };
    });
  };

  const weeklyStats = getWeeklyConsistency();
  const currentStreak = weeklyStats.filter(d => d.active).length;

  return (
    <div className="h-full w-full overflow-y-auto no-scrollbar pb-24 pt-6 px-6 bg-background">
      <div className="max-w-5xl mx-auto w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
            <img src={user.avatarUrl} alt="User" className="w-12 h-12 rounded-full border-2 border-surfaceLight object-cover" />
            <div>
                <p className="text-xs text-textMuted">Let's move,</p>
                <h2 className="text-xl font-semibold">{user.name}!</h2>
            </div>
            </div>
            <button className="p-2 bg-surfaceLight rounded-full relative hover:bg-white/10 transition-colors">
            <Bell size={20} className="text-white" />
            </button>
        </div>

        {/* Action Tabs */}
        <div className="flex items-center gap-3 mb-8">
            <button 
                onClick={onStartRun}
                className="w-full bg-primary text-black py-4 rounded-2xl font-bold text-sm shadow-glow flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform"
            >
            <Play size={18} fill="currentColor" /> Start New Run
            </button>
        </div>

        {/* Weekly Consistency */}
        <div className="bg-surface rounded-3xl p-5 border border-white/5 mb-8">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-primary"/>
                    <h3 className="font-bold text-sm">Weekly Activity</h3>
                </div>
                <span className="text-xs text-textMuted">{currentStreak}/7 Days Active</span>
            </div>
            <div className="flex justify-between items-center px-2">
                {weeklyStats.map((day, i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${day.active ? 'bg-primary text-black shadow-glow' : 'bg-surfaceLight text-textMuted'}`}>
                            {day.active ? <CheckCircle2 size={14}/> : null}
                        </div>
                        <span className={`text-[10px] ${day.active ? 'text-white' : 'text-textMuted'}`}>{day.label}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-surface rounded-3xl p-4 border border-white/5 flex flex-col justify-between h-32 relative overflow-hidden group">
                <div className="relative z-10">
                     <div className="w-8 h-8 rounded-full bg-surfaceLight flex items-center justify-center text-orange-500 mb-2">
                        <Flame size={16} fill="currentColor" />
                    </div>
                    <h4 className="font-bold text-2xl">{calories}</h4>
                    <p className="text-[10px] text-textMuted">Kcal burned (Last Run)</p>
                </div>
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-orange-500/10 rounded-full blur-xl group-hover:bg-orange-500/20 transition-colors"></div>
            </div>
            
            <div className="bg-surface rounded-3xl p-4 border border-white/5 flex flex-col justify-between h-32 relative overflow-hidden group">
                 <div className="relative z-10">
                     <div className="w-8 h-8 rounded-full bg-surfaceLight flex items-center justify-center text-blue-500 mb-2">
                        <Dumbbell size={16} />
                    </div>
                    <h4 className="font-bold text-2xl">{user.workouts.length}</h4>
                    <p className="text-[10px] text-textMuted">Workouts Completed</p>
                </div>
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-colors"></div>
            </div>
        </div>

        {/* Active Goals Preview */}
        {user.goals.length > 0 && (
            <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-200 mb-4">Goal Progress</h3>
                <div className="space-y-3">
                    {user.goals.slice(0, 2).map(goal => {
                        const percent = Math.min(100, Math.max(0, (goal.current / goal.target) * 100));
                        return (
                            <div key={goal.id} className="bg-surface p-4 rounded-2xl border border-white/5">
                                <div className="flex justify-between text-xs mb-2">
                                    <span className="font-bold text-white flex items-center gap-2">
                                        <Target size={14} className="text-primary"/> {goal.title}
                                    </span>
                                    <span className="text-textMuted">{goal.current} / {goal.target} {goal.unit}</span>
                                </div>
                                <div className="w-full bg-surfaceLight h-2 rounded-full overflow-hidden">
                                    <div className="bg-primary h-full rounded-full transition-all duration-500" style={{width: `${percent}%`}}></div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        )}

        {/* Last Activity Summary */}
        <div className="mb-8">
            <div className="flex justify-between items-end mb-4">
            <h3 className="text-lg font-semibold text-gray-200">Latest Run</h3>
            </div>

            {lastRun ? (
                <div className="bg-surface p-6 rounded-3xl border border-white/5">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="w-10 h-10 rounded-full bg-surfaceLight flex items-center justify-center text-2xl">🏃</div>
                        <div>
                            <h4 className="font-semibold text-lg">Run Session</h4>
                            <p className="text-xs text-textMuted">Just now</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4">
                        <div>
                            <p className="text-[10px] text-textMuted uppercase tracking-wider mb-1">Distance</p>
                            <p className="text-2xl font-bold">{distance} <span className="text-sm font-normal text-textMuted">km</span></p>
                        </div>
                        <div>
                            <p className="text-[10px] text-textMuted uppercase tracking-wider mb-1">Steps</p>
                            <p className="text-2xl font-bold">{steps}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-textMuted uppercase tracking-wider mb-1">Time</p>
                            <p className="text-xl font-medium">{time}</p>
                        </div>
                        <div>
                            <p className="text-[10px] text-textMuted uppercase tracking-wider mb-1">Calories</p>
                            <p className="text-xl font-medium">{calories} <span className="text-sm font-normal text-textMuted">kcal</span></p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-surfaceLight/30 border-dashed border-2 border-white/10 p-8 rounded-3xl flex flex-col items-center justify-center text-center">
                    <p className="text-textMuted mb-2">No recent run activity</p>
                    <p className="text-sm text-white">Tap 'Start New Run' to begin tracking!</p>
                </div>
            )}
        </div>

        {/* Chart Section - Only shows if there is data */}
        {lastRun && (
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-200">Speed Analysis</h3>
                </div>
                <div className="bg-surface rounded-3xl p-5 border border-white/5 relative overflow-hidden h-48 md:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#D0FD3E" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#D0FD3E" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <Tooltip 
                            contentStyle={{backgroundColor: '#1E1E1E', borderColor: '#333', borderRadius: '8px', color: '#fff'}} 
                            itemStyle={{color: '#D0FD3E'}}
                            labelStyle={{display: 'none'}}
                        />
                        <Area type="monotone" dataKey="value" stroke="#D0FD3E" strokeWidth={3} fillOpacity={1} fill="url(#colorSpeed)" />
                        </AreaChart>
                    </ResponsiveContainer>
                    <p className="text-center text-[10px] text-textMuted mt-2">Speed (km/h) over time</p>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
