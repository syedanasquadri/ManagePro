
import React, { useState } from 'react';
import { X, Plus, Calendar, Tag, Folder, AlertTriangle } from 'lucide-react';
import { TaskPriority, Task } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'status'>) => void;
  existingCategories: string[];
}

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, existingCategories }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [category, setCategory] = useState('Personal');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleClose = () => {
    setTitle('');
    setDescription('');
    setDueDate(new Date().toISOString().split('T')[0]);
    setPriority(TaskPriority.MEDIUM);
    setCategory('Personal');
    setTags([]);
    setShowNewCategory(false);
    onClose();
  };

  if (!isOpen) return null;

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSave = () => {
    if (!title.trim()) return;
    
    onSave({
      title,
      description,
      dueDate,
      priority,
      category: showNewCategory ? newCategoryName : category,
      tags
    });
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-8 duration-500 max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-xl font-bold text-slate-900">Create New Task</h3>
          <button 
            onClick={handleClose}
            className="p-2 hover:bg-white rounded-full text-slate-400 hover:text-slate-600 transition-all shadow-sm border border-transparent hover:border-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Task Title</label>
            <input 
              autoFocus
              type="text" 
              placeholder="What needs to be done?" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-lg font-medium text-slate-900"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Description</label>
            <textarea 
              rows={3}
              placeholder="Add more details about this task..." 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none text-slate-600"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Due Date */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Calendar size={16} className="text-slate-400" /> Due Date
              </label>
              <input 
                type="date" 
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900"
              />
            </div>

            {/* Category / Folder */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Folder size={16} className="text-slate-400" /> Folder / Category
              </label>
              <div className="flex gap-2">
                {!showNewCategory ? (
                  <>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none text-slate-900"
                    >
                      {existingCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => setShowNewCategory(true)}
                      className="p-3 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-colors"
                    >
                      <Plus size={20} />
                    </button>
                  </>
                ) : (
                  <>
                    <input 
                      type="text" 
                      placeholder="Folder name..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900"
                    />
                    <button 
                      onClick={() => setShowNewCategory(false)}
                      className="p-3 bg-slate-100 text-slate-400 rounded-2xl hover:bg-slate-200 transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <AlertTriangle size={16} className="text-slate-400" /> Priority Level
            </label>
            <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
              {[
                { val: TaskPriority.LOW, label: 'Low', color: 'bg-white text-slate-600 border-slate-200' },
                { val: TaskPriority.MEDIUM, label: 'Medium', color: 'bg-amber-500 text-white border-amber-500' },
                { val: TaskPriority.HIGH, label: 'High', color: 'bg-red-500 text-white border-red-500' }
              ].map((p) => (
                <button
                  key={p.val}
                  onClick={() => setPriority(p.val)}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-bold transition-all ${
                    priority === p.val 
                      ? `${p.color} shadow-sm border` 
                      : 'text-slate-500 hover:bg-white/50'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Tag size={16} className="text-slate-400" /> Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map(tag => (
                <span key={tag} className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold border border-indigo-100 animate-in zoom-in duration-200">
                  #{tag}
                  <button onClick={() => removeTag(tag)} className="hover:text-indigo-800">
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            <input 
              type="text" 
              placeholder="Type tag and press Enter..." 
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex gap-4">
          <button 
            onClick={handleClose}
            className="flex-1 py-4 text-slate-600 font-bold hover:bg-slate-100 rounded-2xl transition-colors"
          >
            Discard
          </button>
          <button 
            onClick={handleSave}
            disabled={!title.trim()}
            className={`flex-[2] py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 ${
              title.trim() 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            Save Task
          </button>
        </div>
      </div>
    </div>
  );
};
