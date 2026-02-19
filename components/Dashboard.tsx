
import React from 'react';
import { 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie,
  Tooltip
} from 'recharts';
import { Task, TaskStatus, Event } from '../types';
import { CheckCircle2, Clock, ListChecks, ArrowUpRight, Circle, CheckCircle, Trash2, Calendar as CalendarIcon, MapPin, X, Sparkles, Wand2 } from 'lucide-react';

interface DashboardProps {
  tasks: Task[];
  events: Event[];
  onToggleTaskStatus?: (id: string) => void;
  onDeleteTask?: (id: string) => void;
  onDeleteEvent?: (id: string) => void;
  onOpenAssistant?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  tasks, 
  events, 
  onToggleTaskStatus, 
  onDeleteTask, 
  onDeleteEvent,
  onOpenAssistant
}) => {
  const completedTasks = tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
  const pendingTasks = tasks.filter(t => t.status !== TaskStatus.COMPLETED).length;
  const totalTasks = tasks.length;
  const completionRate = Math.round((completedTasks / totalTasks) * 100) || 0;

  const stats = [
    { label: 'Total Tasks', value: totalTasks, icon: ListChecks, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    { label: 'Completed', value: completedTasks, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Pending', value: pendingTasks, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
  ];

  const chartData = [
    { name: 'Completed', value: completedTasks, color: '#10b981' },
    { name: 'Pending', value: pendingTasks, color: '#f59e0b' },
  ];

  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date(new Date().setHours(0,0,0,0)))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Good Morning, Alex</h2>
          <p className="text-slate-500">You have {pendingTasks} tasks to complete today.</p>
        </div>
        
        {/* Smart Assistant Trigger Widget */}
        <button 
          onClick={onOpenAssistant}
          className="group relative bg-white border border-indigo-100 p-1 rounded-2xl hover:border-indigo-300 transition-all hover:shadow-xl hover:shadow-indigo-500/10 overflow-hidden flex items-center"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-indigo-500/0 group-hover:translate-x-full duration-1000 transition-transform -translate-x-full" />
          <div className="bg-indigo-600 text-white p-3 rounded-xl shadow-lg shadow-indigo-200">
            <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
          </div>
          <div className="px-4 py-1 text-left">
            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest leading-none mb-1">AI Power</p>
            <p className="text-sm font-bold text-slate-900 leading-none">Smart Assistant</p>
          </div>
          <div className="ml-2 mr-3 text-slate-300 group-hover:text-indigo-600 transition-colors">
            <Wand2 size={16} />
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1">
                +12% <ArrowUpRight size={12} />
              </span>
            </div>
            <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Recent Tasks</h3>
            <button className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View All</button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {tasks.length > 0 ? (
              tasks.map((task, idx) => (
                <div 
                  key={task.id} 
                  className={`p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group ${
                    idx !== tasks.length - 1 ? 'border-b border-slate-100' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <button 
                      onClick={() => onToggleTaskStatus?.(task.id)}
                      className="text-slate-300 hover:text-indigo-600 transition-colors shrink-0"
                    >
                      {task.status === TaskStatus.COMPLETED ? (
                        <CheckCircle className="text-emerald-500" size={20} />
                      ) : (
                        <Circle size={20} />
                      )}
                    </button>
                    <div className="min-w-0">
                      <h4 className={`text-sm font-semibold transition-all truncate ${task.status === TaskStatus.COMPLETED ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {task.title}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">{task.category} • Due {task.dueDate}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 shrink-0">
                    <div className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                      task.priority === 'HIGH' ? 'bg-red-50 text-red-600' : 
                      task.priority === 'MEDIUM' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-600'
                    }`}>
                      {task.priority}
                    </div>
                    <button 
                      onClick={() => onDeleteTask?.(task.id)}
                      className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-slate-400">
                <p>No tasks found. Click "New Task" to get started!</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CalendarIcon size={20} className="text-indigo-600" />
              Upcoming Events
            </h3>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 shadow-sm">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map((event) => (
                  <div key={event.id} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group relative">
                    <div className="flex flex-col items-center justify-center w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl font-bold shrink-0">
                      <span className="text-[10px] uppercase leading-none">{new Date(event.date).toLocaleString('default', { month: 'short' })}</span>
                      <span className="text-lg leading-tight">{new Date(event.date).getDate()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{event.title}</h4>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                        <span className="flex items-center gap-1"><Clock size={12} /> {event.time}</span>
                        {event.location && (
                          <span className="flex items-center gap-1 truncate"><MapPin size={12} /> {event.location}</span>
                        )}
                      </div>
                    </div>
                    <button 
                      onClick={() => onDeleteEvent?.(event.id)}
                      className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6">
                  <p className="text-slate-400 text-sm">No upcoming events.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Productivity Overview</h3>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 h-[260px] flex flex-col items-center justify-center shadow-sm">
              <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900">{completionRate}%</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tasks Done</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
