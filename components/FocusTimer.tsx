
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Plus, Trash2, Bell, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { TimerPreset } from '../types';

const INITIAL_PRESETS: TimerPreset[] = [
  { id: '1', label: 'Pomodoro', duration: 25 },
  { id: '2', label: 'Short Break', duration: 5 },
  { id: '3', label: 'Long Break', duration: 15 },
];

export const FocusTimer: React.FC = () => {
  const [presets, setPresets] = useState<TimerPreset[]>(INITIAL_PRESETS);
  const [activePreset, setActivePreset] = useState<TimerPreset>(INITIAL_PRESETS[0]);
  const [timeLeft, setTimeLeft] = useState(INITIAL_PRESETS[0].duration * 60);
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  
  // Custom timer form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newDuration, setNewDuration] = useState(25);

  const timerRef = useRef<number | null>(null);

  const handleTimerComplete = useCallback(() => {
    setIsActive(false);
    if (!isMuted) {
      // Simple beep or audio alert can be added here
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 0.1);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 1);
    }

    if (Notification.permission === 'granted') {
      new Notification('Focus Time Up!', {
        body: `Time for your ${activePreset.label} is finished.`,
        icon: 'https://cdn-icons-png.flaticon.com/512/2972/2972531.png'
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, [isMuted, activePreset]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimeout(() => handleTimerComplete(), 0);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, handleTimerComplete]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(activePreset.duration * 60);
  };

  const selectPreset = (preset: TimerPreset) => {
    setIsActive(false);
    setActivePreset(preset);
    setTimeLeft(preset.duration * 60);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const addCustomTimer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const newPreset: TimerPreset = {
      id: Math.random().toString(36).substr(2, 9),
      label: newLabel,
      duration: newDuration
    };
    setPresets([...presets, newPreset]);
    setNewLabel('');
    setNewDuration(25);
    setShowAddForm(false);
  };

  const deletePreset = (id: string) => {
    if (activePreset.id === id) {
      const fallback = presets.find(p => p.id !== id) || INITIAL_PRESETS[0];
      selectPreset(fallback);
    }
    setPresets(presets.filter(p => p.id !== id));
  };

  // Circular Progress calculation
  const totalSeconds = activePreset.duration * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Focus Timer</h2>
        <p className="text-slate-500">Stay productive with deep work sessions.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 items-center lg:items-start justify-center">
        {/* Main Timer Display */}
        <div className="flex flex-col items-center space-y-8">
          <div className="relative flex items-center justify-center">
            {/* Progress Circle */}
            <svg className="w-64 h-64 sm:w-80 sm:h-80 -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r={radius}
                className="stroke-slate-100 fill-transparent"
                strokeWidth="8"
              />
              <circle
                cx="50%"
                cy="50%"
                r={radius}
                className="stroke-indigo-600 fill-transparent transition-all duration-1000 ease-linear"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
              />
            </svg>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl sm:text-7xl font-black text-slate-900 tabular-nums">
                {formatTime(timeLeft)}
              </span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
                {activePreset.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={resetTimer}
              className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all hover:scale-110 active:scale-95 shadow-sm"
              title="Reset Timer"
            >
              <RotateCcw size={24} />
            </button>
            <button 
              onClick={toggleTimer}
              className="p-6 bg-indigo-600 text-white rounded-[2rem] hover:bg-indigo-700 transition-all hover:scale-110 active:scale-95 shadow-xl shadow-indigo-200"
            >
              {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="translate-x-0.5" />}
            </button>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all hover:scale-110 active:scale-95 shadow-sm"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>
          </div>
        </div>

        {/* Presets and Custom Controls */}
        <div className="w-full max-w-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Custom Timers</h3>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <Plus size={20} />
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={addCustomTimer} className="bg-white p-5 rounded-2xl border border-indigo-100 shadow-sm animate-in slide-in-from-top-4 duration-300 space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Label</label>
                <input 
                  type="text" 
                  placeholder="Deep Work, Meditate..." 
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Minutes: {newDuration}</label>
                <input 
                  type="range" 
                  min="1" 
                  max="120" 
                  value={newDuration}
                  onChange={(e) => setNewDuration(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 transition-colors"
              >
                Add Timer
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3">
            {presets.map((p) => (
              <div 
                key={p.id}
                className={`group flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                  activePreset.id === p.id 
                    ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                    : 'bg-white border-slate-100 hover:border-slate-200'
                }`}
                onClick={() => selectPreset(p)}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl ${activePreset.id === p.id ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400'}`}>
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h4 className={`text-sm font-bold ${activePreset.id === p.id ? 'text-indigo-900' : 'text-slate-700'}`}>{p.label}</h4>
                    <p className="text-xs text-slate-400">{p.duration} Minutes</p>
                  </div>
                </div>
                {presets.length > 1 && !INITIAL_PRESETS.find(ip => ip.id === p.id) && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePreset(p.id);
                    }}
                    className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500 rounded-full blur-3xl opacity-20 translate-x-10 -translate-y-10"></div>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-white/10 rounded-2xl text-indigo-400">
                <Bell size={24} />
              </div>
              <div>
                <h4 className="font-bold text-sm">Enable Notifications</h4>
                <p className="text-white/60 text-xs mt-1">We'll alert you exactly when your session ends so you don't lose track of time.</p>
                <button 
                  onClick={() => Notification.requestPermission()}
                  className="mt-3 text-xs font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300"
                >
                  Request Permission
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
