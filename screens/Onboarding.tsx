import React, { useState, useRef } from 'react';
import { ChevronRight, Ruler, Weight, User, Calendar, Camera } from 'lucide-react';

interface OnboardingProps {
  onComplete: (data: any) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    gender: 'Male',
    height: 175,
    weight: 70,
    age: 25,
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80'
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNext = () => {
    if (step < 2) {
      setStep(step + 1);
    } else {
      onComplete(formData);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData(prev => ({ ...prev, avatarUrl: reader.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  return (
    <div className="h-full w-full relative flex flex-col bg-black">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80')] bg-cover bg-center opacity-50"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/90 to-transparent"></div>

      <div className="relative z-10 flex-1 flex flex-col px-6 pt-12 pb-8 max-w-md mx-auto w-full">
        
        {/* Logo */}
        <div className="flex items-center gap-2 mb-auto">
            <div className="w-8 h-8 bg-primary rounded-lg transform rotate-3 flex items-center justify-center">
                <span className="text-black font-bold text-xl">⚡</span>
            </div>
            <h1 className="text-2xl font-bold tracking-wider">FitPal</h1>
        </div>

        {/* Step 0: Intro */}
        {step === 0 && (
            <div className="mb-8 animate-fade-in">
                <h2 className="text-4xl font-light leading-tight mb-2">
                    Monitor your <span className="text-primary font-bold block">fitness journey</span>
                </h2>
                <p className="text-textMuted text-sm mt-4 leading-relaxed">
                    Accurate step tracking based on your unique body metrics.
                </p>
            </div>
        )}

        {/* Step 1: Name, Avatar & Gender */}
        {step === 1 && (
             <div className="mb-8 w-full animate-fade-in space-y-6">
                <h2 className="text-3xl font-bold text-white">About You</h2>

                {/* Avatar Upload */}
                <div className="flex flex-col items-center gap-3">
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="w-24 h-24 rounded-full bg-surfaceLight border-2 border-dashed border-white/20 flex items-center justify-center cursor-pointer relative overflow-hidden hover:border-primary transition-colors group shadow-lg"
                    >
                        <img src={formData.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <Camera size={24} className="text-white" />
                        </div>
                    </div>
                    <p className="text-xs text-textMuted">Tap photo to upload</p>
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                </div>
                
                <div className="space-y-2">
                    <label className="text-xs text-primary uppercase tracking-wider font-bold">Your Name</label>
                    <div className="flex items-center bg-surfaceLight rounded-2xl px-4 py-3 border border-white/10 focus-within:border-primary transition-colors">
                        <User size={20} className="text-textMuted mr-3"/>
                        <input 
                            type="text" 
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="bg-transparent w-full outline-none text-white placeholder-gray-500"
                            placeholder="Enter your name"
                        />
                    </div>
                </div>

                 <div className="space-y-2">
                    <label className="text-xs text-primary uppercase tracking-wider font-bold">Gender</label>
                    <div className="grid grid-cols-2 gap-4">
                        {['Male', 'Female'].map(g => (
                            <button 
                                key={g}
                                onClick={() => setFormData({...formData, gender: g})}
                                className={`py-3 rounded-2xl border transition-all ${formData.gender === g ? 'bg-primary text-black border-primary font-bold' : 'bg-surfaceLight text-textMuted border-transparent'}`}
                            >
                                {g}
                            </button>
                        ))}
                    </div>
                </div>
             </div>
        )}

        {/* Step 2: Stats */}
        {step === 2 && (
            <div className="mb-8 w-full animate-fade-in space-y-6">
                <h2 className="text-3xl font-bold text-white">Body Metrics</h2>
                <p className="text-textMuted text-xs mb-4">Used to calculate stride length and calorie burn.</p>

                <div className="space-y-4">
                    <div>
                        <label className="flex justify-between text-xs text-primary uppercase tracking-wider font-bold mb-2">
                            <span>Height</span>
                            <span className="text-white">{formData.height} cm</span>
                        </label>
                        <div className="bg-surfaceLight p-4 rounded-2xl border border-white/10 flex items-center gap-3">
                            <Ruler size={20} className="text-textMuted"/>
                            <input 
                                type="range" min="120" max="220" 
                                value={formData.height}
                                onChange={(e) => setFormData({...formData, height: parseInt(e.target.value)})}
                                className="w-full accent-primary h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="flex justify-between text-xs text-primary uppercase tracking-wider font-bold mb-2">
                            <span>Weight</span>
                            <span className="text-white">{formData.weight} kg</span>
                        </label>
                        <div className="bg-surfaceLight p-4 rounded-2xl border border-white/10 flex items-center gap-3">
                            <Weight size={20} className="text-textMuted"/>
                             <input 
                                type="range" min="40" max="150" 
                                value={formData.weight}
                                onChange={(e) => setFormData({...formData, weight: parseInt(e.target.value)})}
                                className="w-full accent-primary h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>

                     <div>
                        <label className="flex justify-between text-xs text-primary uppercase tracking-wider font-bold mb-2">
                            <span>Age</span>
                            <span className="text-white">{formData.age} years</span>
                        </label>
                        <div className="bg-surfaceLight p-4 rounded-2xl border border-white/10 flex items-center gap-3">
                            <Calendar size={20} className="text-textMuted"/>
                             <input 
                                type="range" min="10" max="90" 
                                value={formData.age}
                                onChange={(e) => setFormData({...formData, age: parseInt(e.target.value)})}
                                className="w-full accent-primary h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Action Button */}
        <button
          onClick={handleNext}
          className="w-full bg-primary text-black font-bold py-4 rounded-full flex items-center justify-center gap-2 hover:bg-primaryDark transition-colors shadow-glow mt-auto"
        >
          {step === 2 ? "Start Tracking" : "Next Step"} <ChevronRight size={20} />
        </button>
        
      </div>
    </div>
  );
};