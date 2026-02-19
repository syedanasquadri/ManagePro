
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react';
import { Task, Event } from '../types';

interface CalendarProps {
  tasks: Task[];
  events: Event[];
  onOpenEventModal: () => void;
}

export const Calendar: React.FC<CalendarProps> = ({ tasks, events, onOpenEventModal }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);
  
  // Previous month placeholders (empty slots for alignment)
  const prevMonthPlaceholders = Array.from({ length: startDay }).map(() => ({
    day: null,
    isCurrentMonth: false,
    dateStr: ''
  }));

  // Current month days
  const currentMonthDays = Array.from({ length: totalDays }, (_, i) => ({
    day: i + 1,
    isCurrentMonth: true,
    dateStr: new Date(year, month, i + 1).toISOString().split('T')[0]
  }));

  // Combine placeholders and actual days. We don't pad to 42 to avoid showing "extra" next-month rows.
  const calendarDays = [...prevMonthPlaceholders, ...currentMonthDays];
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{monthNames[month]} {year}</h2>
          <p className="text-slate-500">Your schedule for this month.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden p-1 shadow-sm">
            <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-50 text-slate-600 transition-colors rounded-lg">
              <ChevronLeft size={20} />
            </button>
            <button onClick={handleToday} className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors border-x border-slate-100">
              Today
            </button>
            <button onClick={handleNextMonth} className="p-2 hover:bg-slate-50 text-slate-600 transition-colors rounded-lg">
              <ChevronRight size={20} />
            </button>
          </div>
          <button 
            onClick={onOpenEventModal}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-md shadow-indigo-100 active:scale-95"
          >
            <Plus size={18} />
            Create Event
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Weekday Labels */}
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50">
          {weekDays.map(day => (
            <div key={day} className="py-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 border-l border-t border-slate-50">
          {calendarDays.map((item, idx) => {
            if (!item.isCurrentMonth) {
              return (
                <div 
                  key={`empty-${idx}`} 
                  className="min-h-[110px] sm:min-h-[140px] bg-slate-50/20 border-r border-b border-slate-50"
                />
              );
            }

            const dayTasks = tasks.filter(t => t.dueDate === item.dateStr);
            const dayEvents = events.filter(e => e.date === item.dateStr);
            const isToday = item.dateStr === todayStr;

            return (
              <div 
                key={item.dateStr} 
                className="min-h-[110px] sm:min-h-[140px] p-2 border-r border-b border-slate-50 transition-all hover:bg-slate-50/50 relative bg-white"
              >
                <div className="flex justify-between items-start mb-1.5">
                  <span className={`inline-flex items-center justify-center w-7 h-7 text-xs font-bold rounded-full transition-colors ${
                    isToday 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                      : 'text-slate-700'
                  }`}>
                    {item.day}
                  </span>
                </div>

                <div className="space-y-1 max-h-[100px] overflow-y-auto no-scrollbar">
                  {/* Events */}
                  {dayEvents.map(event => (
                    <div 
                      key={event.id}
                      className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md truncate font-bold text-white shadow-sm"
                      style={{ backgroundColor: event.color }}
                      title={`${event.title} @ ${event.time}`}
                    >
                      {event.title}
                    </div>
                  ))}
                  
                  {/* Tasks */}
                  {dayTasks.map(task => (
                    <div 
                      key={task.id}
                      className={`text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 font-medium truncate border ${
                        task.status === 'COMPLETED' 
                          ? 'bg-slate-50 text-slate-400 border-slate-100 line-through' 
                          : 'bg-white text-slate-600 border-slate-100'
                      }`}
                    >
                      <div className={`w-1 h-1 rounded-full ${
                        task.priority === 'HIGH' ? 'bg-red-400' : 
                        task.priority === 'MEDIUM' ? 'bg-amber-400' : 'bg-indigo-400'
                      }`} />
                      {task.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          
          {/* Pad the last row with empty slots if needed to maintain grid structure */}
          {calendarDays.length % 7 !== 0 && Array.from({ length: 7 - (calendarDays.length % 7) }).map((_, idx) => (
            <div 
              key={`pad-${idx}`} 
              className="min-h-[110px] sm:min-h-[140px] bg-slate-50/20 border-r border-b border-slate-50"
            />
          ))}
        </div>
      </div>

      {/* Monthly Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-20 translate-x-10 -translate-y-10"></div>
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock size={18} className="text-indigo-400" /> Current Month Metrics
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider mb-1">Monthly Tasks</p>
              <p className="text-2xl font-black">{tasks.filter(t => t.dueDate.startsWith(year + '-' + String(month + 1).padStart(2, '0'))).length}</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider mb-1">Monthly Events</p>
              <p className="text-2xl font-black">{events.filter(e => e.date.startsWith(year + '-' + String(month + 1).padStart(2, '0'))).length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col justify-center items-center text-center shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4">
            <Plus size={24} />
          </div>
          <h3 className="font-bold text-slate-900">Plan Ahead</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-[200px]">Keep your schedule organized by adding your important dates.</p>
          <button onClick={onOpenEventModal} className="mt-4 text-indigo-600 text-sm font-bold hover:underline">Launch Event Wizard →</button>
        </div>
      </div>
    </div>
  );
};
