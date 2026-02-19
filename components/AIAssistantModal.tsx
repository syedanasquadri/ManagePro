
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Bot, User, Loader2, CheckCircle2, ListPlus, CalendarPlus, StickyNote } from 'lucide-react';
import { GeminiService } from '../services/geminiService';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAction: (type: 'task' | 'event' | 'note', data: any) => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  actions?: Array<{ type: string; label: string }>;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose, onAction }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm your TaskFlow AI. I can help you organize your life. Just tell me what you need, e.g., 'Schedule a meeting for tomorrow at 2 PM' or 'Remind me to buy groceries'." }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!isOpen) return null;

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await GeminiService.chatWithAssistant(userMessage);
      
      let assistantResponse = response.text || "I've processed your request.";
      const toolActions: Array<{ type: string; label: string }> = [];

      // Handle function calls if any
      if (response.functionCalls && response.functionCalls.length > 0) {
        for (const fc of response.functionCalls) {
          if (fc.name === 'createTask') {
            onAction('task', fc.args);
            toolActions.push({ type: 'task', label: `Task: ${fc.args.title}` });
          } else if (fc.name === 'createEvent') {
            onAction('event', fc.args);
            toolActions.push({ type: 'event', label: `Event: ${fc.args.title}` });
          } else if (fc.name === 'createNote') {
            onAction('note', fc.args);
            toolActions.push({ type: 'note', label: `Note: ${fc.args.title}` });
          }
        }
        assistantResponse = response.text || "Perfect! I've added that to your list.";
      }

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: assistantResponse,
        actions: toolActions.length > 0 ? toolActions : undefined
      }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error processing that. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'task': return <ListPlus size={14} />;
      case 'event': return <CalendarPlus size={14} />;
      case 'note': return <StickyNote size={14} />;
      default: return <CheckCircle2 size={14} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-8 duration-500 h-[600px] max-h-[85vh] border border-slate-100">
        {/* Header */}
        <div className="px-8 py-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner">
              <Sparkles size={24} className="text-white animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight">Smart Assistant</h3>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">AI Online</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors border border-white/20"
          >
            <X size={20} />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center shadow-sm ${
                msg.role === 'assistant' ? 'bg-white text-indigo-600' : 'bg-indigo-600 text-white'
              }`}>
                {msg.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
              </div>
              <div className="space-y-3 max-w-[80%]">
                <div className={`p-4 rounded-2xl text-sm shadow-sm border ${
                  msg.role === 'assistant' 
                    ? 'bg-white border-slate-100 text-slate-700' 
                    : 'bg-indigo-600 border-indigo-500 text-white'
                }`}>
                  {msg.content}
                </div>
                
                {msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap gap-2 animate-in zoom-in duration-300">
                    {msg.actions.map((action, aidx) => (
                      <div key={aidx} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full text-[10px] font-black text-emerald-700 uppercase tracking-wider shadow-sm">
                        {getActionIcon(action.type)}
                        {action.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center gap-3 animate-in fade-in">
              <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-sm text-indigo-600">
                <Loader2 size={18} className="animate-spin" />
              </div>
              <div className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-indigo-200 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-indigo-200 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-indigo-200 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-slate-100 shrink-0">
          <form onSubmit={handleSend} className="relative group">
            <input 
              type="text" 
              placeholder="Ask me to schedule something..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              className="w-full pl-6 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-indigo-600 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all group-hover:bg-white placeholder:text-slate-300"
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className={`absolute right-2 top-2 p-3 rounded-xl transition-all ${
                input.trim() && !isLoading 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 scale-100' 
                  : 'bg-slate-200 text-slate-400 scale-95'
              }`}
            >
              <Send size={18} />
            </button>
          </form>
          <div className="mt-4 flex items-center justify-center gap-4">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Suggested</p>
            <div className="flex gap-2">
              <button 
                onClick={() => setInput("Add task: Finish design")}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold text-slate-600 transition-colors"
              >
                + Add Task
              </button>
              <button 
                onClick={() => setInput("Plan a meeting for 10am")}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[10px] font-bold text-slate-600 transition-colors"
              >
                📅 Schedule
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
