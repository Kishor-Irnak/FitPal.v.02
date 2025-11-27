
import React, { useState, useEffect } from 'react';
import { User, Goal } from '../types';
import { TrendingUp, Plus, Trash2, Edit2, Target, Trophy } from 'lucide-react';
import { AreaChart, Area, Tooltip, ResponsiveContainer } from 'recharts';

interface ProfileProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

type Tab = 'PROFILE' | 'MEASUREMENTS' | 'GOALS';

export const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<Tab>('PROFILE');
  const [newWeight, setNewWeight] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user.name,
    height: user.height,
    age: user.age,
    gender: user.gender
  });

  // Goal State
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState<Partial<Goal>>({ type: 'WEIGHT', unit: 'kg' });

  // Measurement State
  const [measurementForm, setMeasurementForm] = useState({ chest: '', arms: '', waist: '', legs: '' });

  useEffect(() => {
    setEditForm({
      name: user.name,
      height: user.height,
      age: user.age,
      gender: user.gender
    });
  }, [user, isEditing]);

  const bmi = (user.weight / ((user.height / 100) * (user.height / 100))).toFixed(1);

  // --- Handlers ---

  const handleSaveProfile = () => {
    onUpdateUser({ ...user, ...editForm });
    setIsEditing(false);
  };

  const handleLogWeight = () => {
    if (!newWeight) return;
    const weightVal = parseFloat(newWeight);
    if (isNaN(weightVal)) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const existingIndex = user.weightHistory.findIndex(w => w.date === todayStr);
    let newHistory = [...user.weightHistory];

    if (existingIndex >= 0) {
      newHistory[existingIndex] = { date: todayStr, weight: weightVal };
    } else {
      newHistory.push({ date: todayStr, weight: weightVal });
    }
    newHistory.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    onUpdateUser({ ...user, weight: weightVal, weightHistory: newHistory });
    setNewWeight('');
  };

  const handleSaveMeasurement = () => {
      const entry = {
          date: new Date().toISOString(),
          chest: parseFloat(measurementForm.chest) || undefined,
          arms: parseFloat(measurementForm.arms) || undefined,
          waist: parseFloat(measurementForm.waist) || undefined,
          legs: parseFloat(measurementForm.legs) || undefined,
      };
      onUpdateUser({
          ...user,
          measurements: [entry, ...user.measurements]
      });
      setMeasurementForm({ chest: '', arms: '', waist: '', legs: '' });
  };

  const handleAddGoal = () => {
      if(!newGoal.title || !newGoal.target) return;
      const goal: Goal = {
          id: Math.random().toString(36).substr(2,9),
          type: newGoal.type || 'WEIGHT',
          title: newGoal.title,
          target: newGoal.target,
          current: newGoal.current || 0,
          unit: newGoal.unit || '',
          completed: false
      };
      onUpdateUser({...user, goals: [...user.goals, goal]});
      setIsAddingGoal(false);
      setNewGoal({ type: 'WEIGHT', unit: 'kg' });
  };

  const updateGoalProgress = (id: string, newVal: number) => {
      const updatedGoals = user.goals.map(g => {
          if(g.id === id) {
              return { ...g, current: newVal, completed: newVal >= g.target };
          }
          return g;
      });
      onUpdateUser({...user, goals: updatedGoals});
  };

  const deleteGoal = (id: string) => {
      onUpdateUser({...user, goals: user.goals.filter(g => g.id !== id)});
  };

  // --- Renderers ---

  const renderProfileTab = () => (
      <div className="animate-fade-in">
          {/* Profile Card & Stats */}
          <div className="bg-surface p-4 rounded-3xl border border-white/5 mb-6 relative overflow-hidden flex items-center gap-4">
               <img src={user.avatarUrl} alt="User" className="w-20 h-20 rounded-full border-2 border-primary object-cover" />
               <div className="flex-1">
                   {isEditing ? (
                       <div className="space-y-2">
                            <input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="bg-surfaceLight w-full p-2 rounded text-sm"/>
                       </div>
                   ) : (
                       <div><h3 className="text-xl font-bold">{user.name}</h3><p className="text-sm text-textMuted">BMI: {bmi}</p></div>
                   )}
               </div>
               <button onClick={() => setIsEditing(!isEditing)} className="p-2 bg-surfaceLight rounded-full"><Edit2 size={16}/></button>
          </div>
          {isEditing && <button onClick={handleSaveProfile} className="w-full bg-primary text-black font-bold py-2 rounded-xl mb-6">Save</button>}

          {/* Weight Tracker */}
          <div className="bg-surface rounded-3xl p-6 border border-white/5">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><TrendingUp size={18} className="text-primary"/> Weight Tracker</h3>
                <div className="flex gap-2 mb-4">
                    <input type="number" value={newWeight} onChange={e => setNewWeight(e.target.value)} placeholder="Current Weight (kg)" className="bg-surfaceLight flex-1 p-3 rounded-xl"/>
                    <button onClick={handleLogWeight} className="bg-primary text-black px-4 rounded-xl"><Plus/></button>
                </div>
                <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={user.weightHistory}>
                             <defs>
                                <linearGradient id="colorW" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#D0FD3E" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#D0FD3E" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="weight" stroke="#D0FD3E" fill="url(#colorW)" />
                            <Tooltip contentStyle={{backgroundColor: '#333', border: 'none'}} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
          </div>
      </div>
  );

  const renderMeasurementsTab = () => (
      <div className="animate-fade-in space-y-6">
          <div className="bg-surface rounded-3xl p-6 border border-white/5">
              <h3 className="font-bold mb-4 text-lg">Log Body Stats (cm)</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                  <input placeholder="Chest" type="number" value={measurementForm.chest} onChange={e => setMeasurementForm({...measurementForm, chest: e.target.value})} className="bg-surfaceLight p-3 rounded-xl text-sm" />
                  <input placeholder="Arms" type="number" value={measurementForm.arms} onChange={e => setMeasurementForm({...measurementForm, arms: e.target.value})} className="bg-surfaceLight p-3 rounded-xl text-sm" />
                  <input placeholder="Waist" type="number" value={measurementForm.waist} onChange={e => setMeasurementForm({...measurementForm, waist: e.target.value})} className="bg-surfaceLight p-3 rounded-xl text-sm" />
                  <input placeholder="Legs" type="number" value={measurementForm.legs} onChange={e => setMeasurementForm({...measurementForm, legs: e.target.value})} className="bg-surfaceLight p-3 rounded-xl text-sm" />
              </div>
              <button onClick={handleSaveMeasurement} className="w-full bg-primary text-black font-bold py-3 rounded-xl">Save Entry</button>
          </div>

          <div className="space-y-3">
              <h4 className="text-sm text-textMuted uppercase font-bold">Recent Logs</h4>
              {user.measurements.length === 0 && <p className="text-textMuted text-sm">No measurements yet.</p>}
              {user.measurements.map((m, i) => (
                  <div key={i} className="bg-surfaceLight/50 p-4 rounded-2xl flex justify-between items-center">
                      <span className="text-xs text-textMuted">{new Date(m.date).toLocaleDateString()}</span>
                      <div className="flex gap-4 text-sm font-bold">
                          {m.chest && <span>Chest: {m.chest}</span>}
                          {m.arms && <span>Arms: {m.arms}</span>}
                          {m.waist && <span>Waist: {m.waist}</span>}
                      </div>
                  </div>
              ))}
          </div>
      </div>
  );

  const renderGoalsTab = () => (
      <div className="animate-fade-in space-y-6">
           <div className="flex justify-between items-center">
               <h3 className="font-bold text-xl">My Goals</h3>
               <button onClick={() => setIsAddingGoal(!isAddingGoal)} className="bg-surfaceLight p-2 rounded-full hover:bg-white/10"><Plus size={20}/></button>
           </div>

           {isAddingGoal && (
               <div className="bg-surface p-4 rounded-3xl border border-white/10 space-y-3">
                   <input placeholder="Goal Title (e.g. Bench Press 100kg)" value={newGoal.title || ''} onChange={e => setNewGoal({...newGoal, title: e.target.value})} className="w-full bg-surfaceLight p-3 rounded-xl" />
                   <div className="flex gap-2">
                       <input placeholder="Target" type="number" value={newGoal.target || ''} onChange={e => setNewGoal({...newGoal, target: parseFloat(e.target.value)})} className="flex-1 bg-surfaceLight p-3 rounded-xl" />
                       <input placeholder="Unit" value={newGoal.unit || ''} onChange={e => setNewGoal({...newGoal, unit: e.target.value})} className="w-20 bg-surfaceLight p-3 rounded-xl" />
                   </div>
                   <button onClick={handleAddGoal} className="w-full bg-primary text-black font-bold py-3 rounded-xl">Create Goal</button>
               </div>
           )}

           <div className="space-y-4">
               {user.goals.map(goal => (
                   <div key={goal.id} className="bg-surface p-5 rounded-3xl border border-white/5">
                       <div className="flex justify-between items-start mb-2">
                           <div>
                               <h4 className="font-bold text-lg flex items-center gap-2">
                                   {goal.completed && <Trophy size={18} className="text-yellow-400"/>}
                                   {goal.title}
                               </h4>
                               <p className="text-xs text-textMuted">Target: {goal.target} {goal.unit}</p>
                           </div>
                           <button onClick={() => deleteGoal(goal.id)} className="text-textMuted hover:text-danger"><Trash2 size={16}/></button>
                       </div>
                       
                       <div className="flex items-center gap-3">
                           <input 
                                type="range" 
                                min="0" 
                                max={goal.target * 1.2} 
                                value={goal.current} 
                                onChange={e => updateGoalProgress(goal.id, parseFloat(e.target.value))}
                                className="flex-1 h-2 bg-surfaceLight rounded-lg appearance-none cursor-pointer accent-primary"
                            />
                            <span className="text-sm font-bold w-12 text-right">{goal.current}</span>
                       </div>
                   </div>
               ))}
           </div>
      </div>
  );

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto no-scrollbar pb-24">
      <div className="max-w-4xl mx-auto w-full p-6">
        
        {/* Tab Switcher */}
        <div className="flex p-1 bg-surfaceLight rounded-2xl mb-8">
            {(['PROFILE', 'MEASUREMENTS', 'GOALS'] as Tab[]).map(tab => (
                <button 
                    key={tab} 
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === tab ? 'bg-primary text-black shadow-lg' : 'text-textMuted hover:text-white'}`}
                >
                    {tab}
                </button>
            ))}
        </div>

        {activeTab === 'PROFILE' && renderProfileTab()}
        {activeTab === 'MEASUREMENTS' && renderMeasurementsTab()}
        {activeTab === 'GOALS' && renderGoalsTab()}
      </div>
    </div>
  );
};
