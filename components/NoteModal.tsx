
import React, { useState } from 'react';
import { X, StickyNote, Palette, Type, Pin, Tag, Plus } from 'lucide-react';
import { Note } from '../types';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (note: Omit<Note, 'id' | 'updatedAt'>) => void;
}

const COLORS = [
  { id: 'slate', hex: '#f8fafc' },
  { id: 'yellow', hex: '#fef3c7' },
  { id: 'blue', hex: '#e0f2fe' },
  { id: 'green', hex: '#dcfce7' },
  { id: 'purple', hex: '#f3e8ff' },
  { id: 'pink', hex: '#fce7f3' },
];

export const NoteModal: React.FC<NoteModalProps> = ({ isOpen, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState(COLORS[0].hex);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  const handleClose = () => {
    setTitle('');
    setContent('');
    setColor(COLORS[0].hex);
    setTags([]);
    setTagInput('');
    setIsPinned(false);
    onClose();
  };

  if (!isOpen) return null;

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim().toLowerCase())) {
        setTags([...tags, tagInput.trim().toLowerCase()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return;
    onSave({
      title,
      content,
      color,
      tags,
      isPinned
    });
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-8 duration-500 max-h-[95vh]">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
              <StickyNote size={20} />
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">New Idea</h3>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsPinned(!isPinned)}
              className={`p-2 rounded-xl transition-all ${isPinned ? 'bg-amber-100 text-amber-600 border border-amber-200 shadow-sm' : 'text-slate-300 hover:bg-slate-50 border border-transparent hover:border-slate-100'}`}
              title={isPinned ? "Unpin Note" : "Pin Note"}
            >
              <Pin size={20} className={isPinned ? 'fill-amber-600' : ''} />
            </button>
            <button 
              onClick={handleClose}
              className="p-2 hover:bg-slate-50 rounded-full text-slate-400 hover:text-slate-600 transition-all border border-transparent hover:border-slate-100"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
              <Type size={14} /> Title
            </label>
            <input 
              autoFocus
              type="text" 
              placeholder="Give your thought a name..." 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-lg font-bold text-slate-900 placeholder:text-slate-300"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
              <StickyNote size={14} /> Content
            </label>
            <textarea 
              rows={6}
              placeholder="What's on your mind? Capture it here..." 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all resize-none text-slate-700 font-medium leading-relaxed"
            />
          </div>

          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
              <Tag size={14} /> Tags
            </label>
            <div className="flex flex-wrap gap-2 min-h-[32px]">
              {tags.map(tag => (
                <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold border border-indigo-100 animate-in zoom-in duration-200 group">
                  #{tag}
                  <button onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors">
                    <X size={12} />
                  </button>
                </span>
              ))}
              {tags.length === 0 && <span className="text-xs text-slate-300 italic py-1.5">No tags added yet...</span>}
            </div>
            <div className="relative group">
              <input 
                type="text" 
                placeholder="Add tag and press Enter..." 
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="w-full px-6 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-slate-900 font-medium"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                <Plus size={18} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
              <Palette size={14} /> Background Accent
            </label>
            <div className="flex gap-4 pt-1">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setColor(c.hex)}
                  className={`w-10 h-10 rounded-2xl transition-all border-2 ${
                    color === c.hex ? 'border-indigo-500 scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-4">
          <button 
            onClick={handleClose}
            className="flex-1 py-4 text-slate-500 font-black uppercase tracking-widest text-xs hover:bg-slate-100 rounded-2xl transition-all"
          >
            Discard
          </button>
          <button 
            onClick={handleSave}
            disabled={!title.trim() || !content.trim()}
            className={`flex-[2] py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl active:scale-95 ${
              title.trim() && content.trim()
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            Create Note
          </button>
        </div>
      </div>
    </div>
  );
};
