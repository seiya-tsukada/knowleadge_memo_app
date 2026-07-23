import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import NoteCreator from './components/NoteCreator';
import NoteCard from './components/NoteCard';
import NoteModal from './components/NoteModal';
import LabelManager from './components/LabelManager';
import { Note, NOTE_COLORS, ActiveTab } from './types';
import { Trash2, HelpCircle } from 'lucide-react';

// Initial mockup data demonstrating Markdown features
const INITIAL_LABELS = ['General', 'Work', 'Inspiration'];

const INITIAL_NOTES: Note[] = [
  {
    id: 'welcome-note',
    title: 'Welcome to Markdown Memo! 💡',
    content: `# Get Started with Markdown Memos

This is a **modern**, *lightweight*, and clean notebook application styled like Google Keep but tailored specifically for rich text.

## 🚀 Markdown Features
• **Bold text** with \`**bold**\` or *italics* with \`*italics*\`
• Headers using \`#\`, \`##\`, \`###\`
• Create clean unordered lists using \`-\` or \`•\`
• Write inline code using backticks: \`const idea = "brilliant"\`
• Add blockquotes with \`>\`

## 🎨 Color-Coded Workspace
Organize notes instantly by selecting gorgeous pastels, adding custom categorical **Labels**, archiving items you've completed, or sending unwanted notes to the Trash.`,
    color: 'default',
    isArchived: false,
    isTrashed: false,
    labels: ['General'],
    createdAt: Date.now() - 3600000 * 2, // 2 hours ago
    updatedAt: Date.now() - 3600000 * 2,
  },
  {
    id: 'groceries-markdown',
    title: 'Weekend Groceries 🛒',
    content: `### Fresh Produce & Staples
- [ ] Fresh avocados 🥑 *(for guacamole)*
- [ ] Organic strawberries 🍓
- [ ] Almond milk *(unsweetened)* 🥛
- [ ] Sourdough bread 🍞

> **Note**: Don't forget to bring reusable canvas bags!`,
    color: 'green',
    isArchived: false,
    isTrashed: false,
    labels: ['General'],
    createdAt: Date.now() - 3600000 * 5,
    updatedAt: Date.now() - 3600000 * 5,
  },
  {
    id: 'work-note',
    title: 'Project Launch Checklist 🚀',
    content: `### Milestone Q3 Release
1. **Frontend Polish**
   - Clean slate styling with Inter display
   - Fully fluid responsive masonry cards
2. **Markdown Support**
   - Direct parsing with \`react-markdown\`
   - Dual-mode **Edit / Live Preview** toggle
3. **Labels categorization**
   - Sidebar filters & live management`,
    color: 'blue',
    isArchived: true,
    isTrashed: false,
    labels: ['Work'],
    createdAt: Date.now() - 3600000 * 24,
    updatedAt: Date.now() - 3600000 * 24,
  }
];

export default function App() {
  // State initialization with localStorage fallback
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('memo_app_notes');
    return saved ? JSON.parse(saved) : INITIAL_NOTES;
  });

  const [labels, setLabels] = useState<string[]>(() => {
    const saved = localStorage.getItem('memo_app_labels');
    return saved ? JSON.parse(saved) : INITIAL_LABELS;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isGridView, setIsGridView] = useState(true);

  // Modals state
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [labelManagerOpen, setLabelManagerOpen] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('memo_app_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('memo_app_labels', JSON.stringify(labels));
  }, [labels]);

  // Adjust sidebar default based on window size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize(); // trigger initially
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // CRUD handlers
  const handleCreateNote = (newNoteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote: Note = {
      ...newNoteData,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setNotes([newNote, ...notes]);
  };

  const handleUpdateNote = (id: string, updates: Partial<Note>) => {
    setNotes(
      notes.map((note) => (note.id === id ? { ...note, ...updates, updatedAt: Date.now() } : note))
    );
    // If we updated the currently opened modal note, update the active state too
    if (editingNote && editingNote.id === id) {
      setEditingNote((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const handleDeleteNote = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (!note) return;

    if (note.isTrashed) {
      // If already trashed, delete permanently
      setNotes(notes.filter((n) => n.id !== id));
    } else {
      // Send to trash bin
      handleUpdateNote(id, { isTrashed: true });
    }
  };

  const handleRestoreNote = (id: string) => {
    handleUpdateNote(id, { isTrashed: false });
  };

  const handleEmptyTrash = () => {
    if (confirm('Are you sure you want to delete all notes in Trash permanently? This cannot be undone.')) {
      setNotes(notes.filter((note) => !note.isTrashed));
    }
  };

  // Label handlers
  const handleAddLabel = (labelName: string) => {
    if (labelName && !labels.includes(labelName)) {
      setLabels([...labels, labelName]);
    }
  };

  const handleDeleteLabel = (labelName: string) => {
    setLabels(labels.filter((l) => l !== labelName));
    // Remove deleted label from any notes
    setNotes(
      notes.map((note) => ({
        ...note,
        labels: note.labels.filter((l) => l !== labelName),
      }))
    );
    // If active label tab is deleted, fall back to default notes tab
    if (activeTab === labelName) {
      setActiveTab('notes');
    }
  };

  // Filtering Logic
  const getFilteredNotes = () => {
    // 1. Core folder/tab filters
    let tabFiltered = notes;

    if (activeTab === 'notes') {
      tabFiltered = notes.filter((n) => !n.isArchived && !n.isTrashed);
    } else if (activeTab === 'archive') {
      tabFiltered = notes.filter((n) => n.isArchived && !n.isTrashed);
    } else if (activeTab === 'trash') {
      tabFiltered = notes.filter((n) => n.isTrashed);
    } else {
      // Filtering by specific label
      tabFiltered = notes.filter((n) => n.labels.includes(activeTab as string) && !n.isTrashed);
    }

    // 2. Search query filters
    if (!searchQuery.trim()) {
      return tabFiltered;
    }

    const query = searchQuery.toLowerCase().trim();
    return tabFiltered.filter((note) => {
      const matchTitle = note.title.toLowerCase().includes(query);
      const matchContent = note.content.toLowerCase().includes(query);
      const matchLabel = note.labels.some((lbl) => lbl.toLowerCase().includes(query));
      return matchTitle || matchContent || matchLabel;
    });
  };

  const filteredMemos = getFilteredNotes();

  // Friendly description of current view
  const getViewTitle = () => {
    if (activeTab === 'notes') return 'My Memos';
    if (activeTab === 'archive') return 'Archive';
    if (activeTab === 'trash') return 'Trash';
    return `Label: ${activeTab}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header component */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        isGridView={isGridView}
        setIsGridView={setIsGridView}
      />

      {/* Workspace container */}
      <div className="flex-1 flex relative">
        {/* Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          labels={labels}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          onOpenLabelManager={() => setLabelManagerOpen(true)}
        />

        {/* Notes list Area */}
        <main className="flex-1 px-4 md:px-8 py-6 max-w-full overflow-x-hidden">
          {/* Note creator bar at the top (only on main notes or label views, not trash/archive) */}
          {activeTab !== 'trash' && activeTab !== 'archive' && (
            <div className="mb-8 animate-fade-in">
              <NoteCreator
                onSave={handleCreateNote}
                labels={labels}
              />
            </div>
          )}

          {/* Alert bar inside trash view */}
          {activeTab === 'trash' && (
            <div className="max-w-2xl mx-auto mb-6 p-4 bg-rose-50 border border-rose-200/60 rounded-2xl flex items-center justify-between gap-4 animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-100 text-rose-700 rounded-xl">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-rose-800">Trash Workspace</h4>
                  <p className="text-xs text-rose-600 font-medium">Notes here can be restored or permanently removed.</p>
                </div>
              </div>
              <button
                onClick={handleEmptyTrash}
                disabled={notes.filter((n) => n.isTrashed).length === 0}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Empty Trash
              </button>
            </div>
          )}

          {/* View category title */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{getViewTitle()}</span>
            {searchQuery && (
              <span className="text-xs text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full font-semibold">
                Filtered: "{searchQuery}"
              </span>
            )}
          </div>

          {/* Empty state fallback */}
          {filteredMemos.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 max-w-md mx-auto text-center animate-fade-in">
              <div className="w-16 h-16 bg-slate-200/50 rounded-2xl flex items-center justify-center mb-4">
                <HelpCircle className="w-8 h-8 opacity-40 text-slate-500" />
              </div>
              <h3 className="font-display font-semibold text-slate-700 text-base mb-1">No memos found</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {searchQuery
                  ? "We couldn't find any notes matching your search keywords. Try adjusting your query."
                  : activeTab === 'trash'
                  ? 'Your trash is completely empty!'
                  : activeTab === 'archive'
                  ? 'Archived notes will appear here.'
                  : 'Start by creating your very first note using the input box above!'}
              </p>
            </div>
          )}

          {/* Memos Workspace */}
          {filteredMemos.length > 0 && (
            <div className="space-y-8 animate-fade-in">
              <div className={isGridView ? 'columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4' : 'max-w-2xl mx-auto space-y-4'}>
                {filteredMemos.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onUpdate={handleUpdateNote}
                    onDelete={handleDeleteNote}
                    onRestore={handleRestoreNote}
                    onSelect={setEditingNote}
                    labels={labels}
                  />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Note Editing Modal Overlay */}
      {editingNote && (
        <NoteModal
          note={editingNote}
          onClose={() => setEditingNote(null)}
          onUpdate={handleUpdateNote}
          onDelete={handleDeleteNote}
          onRestore={handleRestoreNote}
          labels={labels}
        />
      )}

      {/* Labels manager Modal Overlay */}
      {labelManagerOpen && (
        <LabelManager
          labels={labels}
          onAddLabel={handleAddLabel}
          onDeleteLabel={handleDeleteLabel}
          onClose={() => setLabelManagerOpen(false)}
        />
      )}
    </div>
  );
}
