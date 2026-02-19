
import React, { useState } from 'react';
import { 
  User, 
  Bell, 
  Palette, 
  Globe, 
  ShieldCheck, 
  ChevronRight,
  LogOut,
  Moon,
  Sun
} from 'lucide-react';

export const Settings: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);

  const sections = [
    {
      title: 'Profile',
      items: [
        { icon: User, label: 'Edit Profile', sub: 'Change name, avatar, and bio', action: true },
        { icon: ShieldCheck, label: 'Security', sub: 'Two-factor authentication', action: true },
      ]
    },
    {
      title: 'Preferences',
      items: [
        { icon: Bell, label: 'Notifications', sub: 'Push, email, and slack', action: true },
        { icon: Palette, label: 'Appearance', sub: 'Customize colors and theme', action: true },
        { icon: Globe, label: 'Language', sub: 'English (US)', action: true },
      ]
    }
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-slate-500">Manage your account and app preferences.</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative">
          <img 
            src="https://picsum.photos/100/100" 
            alt="Profile" 
            className="w-24 h-24 rounded-full border-4 border-slate-50 object-cover"
          />
          <button className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full border-2 border-white hover:bg-indigo-700 transition-colors">
            <Palette size={14} />
          </button>
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h3 className="text-xl font-bold text-slate-900">Alex Rivera</h3>
          <p className="text-slate-500 text-sm">alex.rivera@example.com</p>
          <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full uppercase">Pro Member</span>
            <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full uppercase">Beta Tester</span>
          </div>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
              {section.title}
            </h4>
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
              {section.items.map((item, itemIdx) => (
                <button 
                  key={itemIdx}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4 text-left">
                    <div className="p-2 bg-slate-50 rounded-xl text-slate-600">
                      <item.icon size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-400">{item.sub}</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-slate-300" />
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">
            Display Mode
          </h4>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-slate-50 rounded-xl text-slate-600">
                {darkMode ? <Moon size={20} /> : <Sun size={20} />}
              </div>
              <span className="text-sm font-semibold text-slate-900">Dark Mode</span>
            </div>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={`w-12 h-6 rounded-full transition-colors relative ${darkMode ? 'bg-indigo-600' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${darkMode ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>

        <button className="w-full mt-4 flex items-center justify-center gap-2 p-4 text-red-600 font-bold hover:bg-red-50 rounded-2xl transition-colors">
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </div>
  );
};
