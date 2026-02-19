
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Notes } from './components/Notes';
import { Settings } from './components/Settings';
import { Calendar } from './components/Calendar';
import { FocusTimer } from './components/FocusTimer';
import { TaskModal } from './components/TaskModal';
import { EventModal } from './components/EventModal';
import { NoteModal } from './components/NoteModal';
import { AIAssistantModal } from './components/AIAssistantModal';
import { ViewType, Task, Note, Event, TaskStatus, TaskPriority } from './types';

// Mock initial data
const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Complete Project Proposal', status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueDate: '2025-05-20', category: 'Work', tags: ['urgent', 'planning'] },
  { id: '2', title: 'Buy Groceries', status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueDate: '2025-05-18', category: 'Personal', tags: ['home'] },
  { id: '3', title: 'Evening Workout', status: TaskStatus.COMPLETED, priority: TaskPriority.LOW, dueDate: '2025-05-17', category: 'Health', tags: ['fitness'] },
  { id: '4', title: 'Review PRs', status: TaskStatus.TODO, priority: TaskPriority.HIGH, dueDate: '2025-05-19', category: 'Work', tags: ['code'] },
];

const INITIAL_EVENTS: Event[] = [
  { id: 'e1', title: 'Team Sync', date: '2025-05-20', time: '10:00', location: 'Zoom', tags: ['work'], color: '#6366f1' },
  { id: 'e2', title: 'Dinner with Sarah', date: '2025-05-18', time: '19:30', location: 'Italian Bistro', tags: ['social'], color: '#ec4899' },
];

const INITIAL_NOTES: Note[] = [
  { id: '1', title: 'Project Ideas', content: 'Explore the new Gemini features for task automation.', updatedAt: '2024-05-15', color: '#fef3c7', tags: ['ai', 'future'], isPinned: true },
  { id: '2', title: 'Gift List', content: '1. Wireless Headphones\n2. Mechanical Keyboard', updatedAt: '2024-05-10', color: '#e0f2fe', tags: ['shopping', 'ideas'], isPinned: false },
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [events, setEvents] = useState<Event[]>(INITIAL_EVENTS);
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>(['Work', 'Personal', 'Health', 'Finance']);

  const handleAddTask = (newTask: Omit<Task, 'id' | 'status'>) => {
    const task: Task = {
      ...newTask,
      id: Math.random().toString(36).substr(2, 9),
      status: TaskStatus.TODO,
    };
    setTasks([task, ...tasks]);
    if (!categories.includes(newTask.category)) {
      setCategories([...categories, newTask.category]);
    }
  };

  const handleAddEvent = (newEvent: Omit<Event, 'id'>) => {
    const event: Event = {
      ...newEvent,
      id: Math.random().toString(36).substr(2, 9),
    };
    setEvents([event, ...events]);
  };

  const handleAddNote = (newNote: Omit<Note, 'id' | 'updatedAt'>) => {
    const note: Note = {
      ...newNote,
      id: Math.random().toString(36).substr(2, 9),
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setNotes([note, ...notes]);
  };

  const handleTogglePinNote = (noteId: string) => {
    setNotes(prev => prev.map(n => n.id === noteId ? { ...n, isPinned: !n.isPinned } : n));
  };

  const handleToggleTaskStatus = (taskId: string) => {
    setTasks(prevTasks => prevTasks.map(task => {
      if (task.id === taskId) {
        return {
          ...task,
          status: task.status === TaskStatus.COMPLETED ? TaskStatus.TODO : TaskStatus.COMPLETED
        };
      }
      return task;
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  };

  const handleDeleteEvent = (eventId: string) => {
    setEvents(prevEvents => prevEvents.filter(e => e.id !== eventId));
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes(prevNotes => prevNotes.filter(n => n.id !== noteId));
  };

  // AI Logic: Bridge chat tool calls to app state
  const handleAIAction = (type: 'task' | 'event' | 'note', data: any) => {
    if (type === 'task') {
      handleAddTask({
        title: data.title || 'Untitled AI Task',
        description: data.description || '',
        dueDate: data.dueDate || new Date().toISOString().split('T')[0],
        priority: (data.priority as TaskPriority) || TaskPriority.MEDIUM,
        category: data.category || 'General',
        tags: ['ai-generated']
      });
    } else if (type === 'event') {
      handleAddEvent({
        title: data.title || 'Untitled AI Event',
        description: data.description || '',
        date: data.date || new Date().toISOString().split('T')[0],
        time: data.time || '12:00',
        location: data.location || '',
        tags: ['ai-generated'],
        color: '#6366f1'
      });
    } else if (type === 'note') {
      handleAddNote({
        title: data.title || 'AI Note',
        content: data.content || '',
        color: '#e0f2fe',
        tags: ['ai-generated'],
        isPinned: false
      });
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            tasks={tasks} 
            events={events}
            onToggleTaskStatus={handleToggleTaskStatus} 
            onDeleteTask={handleDeleteTask}
            onDeleteEvent={handleDeleteEvent}
            onOpenAssistant={() => setIsAssistantOpen(true)}
          />
        );
      case 'notes':
        return (
          <Notes 
            notes={notes} 
            onOpenNoteModal={() => setIsNoteModalOpen(true)} 
            onDeleteNote={handleDeleteNote}
            onTogglePinNote={handleTogglePinNote}
          />
        );
      case 'calendar':
        return <Calendar tasks={tasks} events={events} onOpenEventModal={() => setIsEventModalOpen(true)} />;
      case 'timer':
        return <FocusTimer />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard tasks={tasks} events={events} onToggleTaskStatus={handleToggleTaskStatus} onDeleteTask={handleDeleteTask} onDeleteEvent={handleDeleteEvent} onOpenAssistant={() => setIsAssistantOpen(true)} />;
    }
  };

  return (
    <>
      <Layout 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        onOpenTaskModal={() => setIsTaskModalOpen(true)}
      >
        {renderView()}
      </Layout>

      <TaskModal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)} 
        onSave={handleAddTask}
        existingCategories={categories}
      />

      <EventModal
        isOpen={isEventModalOpen}
        onClose={() => setIsEventModalOpen(false)}
        onSave={handleAddEvent}
      />

      <NoteModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        onSave={handleAddNote}
      />

      <AIAssistantModal
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onAction={handleAIAction}
      />
    </>
  );
};

export default App;
