
import React, { useState } from 'react';
import { Note } from '../types';
// Added StickyNote to the lucide-react imports
import { Search, Plus, Filter, Trash2, Calendar, Sparkles, Pin, Tag, Hash, StickyNote } from 'lucide-react';
import { GeminiService } from '../services/geminiService';

interface NotesProps {
  notes: Note[];
  onOpenNoteModal: () => void;
  onDeleteNote: (id: string) => void;
  onTogglePinNote: (id: string) => void;
}

export const Notes: React.FC<NotesProps> = ({ notes, onOpenNoteModal, onDeleteNote, onTogglePinNote }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [summaries, setSummaries] = useState<Record<string, string>>({});
  const [loadingSummaries, setLoadingSummaries] = useState<Record<string, boolean>>({});
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Extract unique tags
  const allTags = Array.from(new Set(notes.flatMap(n => n.tags || [])));

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = selectedTag ? note.tags?.includes(selectedTag) : true;
    return matchesSearch && matchesTag;
  });

  // Sort: pinned first, then by updatedAt
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  const handleSummarize = async (note: Note) => {
    setLoadingSummaries(prev => ({ ...prev, [note.id]: true }));
    const summary = await GeminiService.summarizeNote(note.content);
    setSummaries(prev => ({ ...prev, [note.id]: summary }));
    setLoadingSummaries(prev => ({ ...prev, [note.id]: false }));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Personal Notes</h2>
          <p className="text-slate-500 font-medium">Capture thoughts, ideas, and reminders.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-3 border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all text-slate-500 shadow-sm">
            <Filter size={20} />
          </button>
          <button 
            onClick={onOpenNoteModal}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl text-sm font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-xl shadow-indigo-100 active:scale-95"
          >
            <Plus size={18} />
            New Note
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search through your thoughts..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-[2rem] text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all shadow-sm group-hover:bg-slate-50/50"
            />
          </div>

          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2 items-center px-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mr-2">
                <Tag size={12} /> Filter Tags:
              </span>
              <button 
                onClick={() => setSelectedTag(null)}
                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                  !selectedTag 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                All
              </button>
              {allTags.map(tag => (
                <button 
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1 ${
                    selectedTag === tag 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                      : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <Hash size={10} />
                  {tag}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedNotes.map((note) => (
              <div 
                key={note.id} 
                className={`group bg-white p-6 rounded-[2.5rem] border transition-all duration-300 relative overflow-hidden flex flex-col h-full shadow-sm hover:shadow-2xl hover:-translate-y-1 ${
                  note.isPinned ? 'border-amber-100' : 'border-slate-100 hover:border-indigo-100'
                }`}
              >
                {/* Color accent bar */}
                <div 
                  className="absolute top-0 left-0 w-full h-2" 
                  style={{ backgroundColor: note.color || '#e2e8f0' }}
                />
                
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-black text-slate-900 leading-tight pr-10">{note.title}</h3>
                  <div className="absolute top-4 right-4 flex gap-1">
                    <button 
                      onClick={() => onTogglePinNote(note.id)}
                      className={`p-2 rounded-xl transition-all ${note.isPinned ? 'text-amber-500 bg-amber-50 opacity-100' : 'text-slate-200 hover:text-amber-400 hover:bg-amber-50 opacity-0 group-hover:opacity-100'}`}
                    >
                      <Pin size={18} className={note.isPinned ? 'fill-amber-500' : ''} />
                    </button>
                    <button 
                      onClick={() => onDeleteNote(note.id)}
                      className="p-2 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 space-y-4">
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap line-clamp-6 font-medium">
                    {note.content}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {note.tags?.map(tag => (
                      <span key={tag} className="text-[10px] font-black text-slate-400 hover:text-indigo-600 cursor-pointer">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {summaries[note.id] && (
                    <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl animate-in zoom-in duration-300">
                      <div className="flex items-center gap-2 mb-1.5">
                        <Sparkles size={14} className="text-indigo-600" />
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">AI Intelligence</span>
                      </div>
                      <p className="text-xs text-indigo-800 italic font-medium leading-relaxed">"{summaries[note.id]}"</p>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-5 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <Calendar size={14} />
                    <span className="text-[10px] font-black uppercase tracking-wider">{note.updatedAt}</span>
                  </div>
                  <button 
                    onClick={() => handleSummarize(note)}
                    disabled={loadingSummaries[note.id]}
                    className="flex items-center gap-2 text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-50 px-4 py-2 rounded-xl transition-all disabled:opacity-50 group/summarize"
                  >
                    {loadingSummaries[note.id] ? (
                      <div className="w-3 h-3 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Sparkles size={16} className="group-hover/summarize:rotate-12 transition-transform" />
                    )}
                    Summarize
                  </button>
                </div>
              </div>
            ))}

            {sortedNotes.length === 0 && (
              <div className="col-span-full py-24 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-24 h-24 bg-white border border-slate-100 text-slate-200 rounded-[2.5rem] flex items-center justify-center shadow-sm">
                  <StickyNote size={48} />
                </div>
                <div>
                  <p className="text-slate-900 text-xl font-black tracking-tight">Your mind is a blank slate</p>
                  <p className="text-slate-400 font-medium max-w-xs mx-auto mt-2">Start capturing your brilliant ideas, reminders, and creative sparks today.</p>
                </div>
                <button 
                  onClick={onOpenNoteModal}
                  className="bg-white border border-indigo-100 text-indigo-600 px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-50 transition-all shadow-sm"
                >
                  Create Your First Note
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
