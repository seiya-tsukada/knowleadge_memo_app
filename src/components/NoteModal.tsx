import React, { useState, useRef, useEffect } from 'react';
import { X, Palette, Tag, Archive, Trash2, Trash, RotateCcw, Eye, Edit2 } from 'lucide-react';
import { Note, NOTE_COLORS } from '../types';
import Markdown from 'react-markdown';

interface NoteModalProps {
  note: Note;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  labels: string[];
}

export default function NoteModal({
  note,
  onClose,
  onUpdate,
  onDelete,
  onRestore,
  labels,
}: NoteModalProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [color, setColor] = useState(note.color);
  const [selectedLabels, setSelectedLabels] = useState<string[]>(note.labels || []);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  // Popovers visibility
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLabelPicker, setShowLabelPicker] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const contentInputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (contentInputRef.current && activeTab === 'edit') {
      contentInputRef.current.style.height = 'auto';
      contentInputRef.current.style.height = `${contentInputRef.current.scrollHeight}px`;
    }
  }, [content, activeTab]);

  // Handle outside click to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        handleSave();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [title, content, color, selectedLabels]);

  const handleSave = () => {
    onUpdate(note.id, {
      title: title.trim(),
      content: content.trim(),
      color,
      labels: selectedLabels,
      updatedAt: Date.now(),
    });
    onClose();
  };

  const toggleLabel = (lbl: string) => {
    if (selectedLabels.includes(lbl)) {
      setSelectedLabels(selectedLabels.filter((l) => l !== lbl));
    } else {
      setSelectedLabels([...selectedLabels, lbl]);
    }
  };

  // Find color styles
  const colorObj = NOTE_COLORS.find((c) => c.id === color) || NOTE_COLORS[0];

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-45 p-4 animate-fade-in" id="note-editor-modal">
      <div
        ref={modalRef}
        className={`w-full max-w-xl rounded-2xl border overflow-hidden shadow-2xl flex flex-col max-h-[85vh] transition-all duration-200 animate-scale-up ${colorObj.bgClass}`}
      >
        {/* Header toolbar */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2">
          {/* Title Input */}
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={note.isTrashed}
            className="w-full bg-transparent border-none font-display font-bold text-lg md:text-xl text-slate-800 placeholder-slate-400 focus:outline-hidden"
            maxLength={100}
          />

          {/* Edit / Preview Tabs for Markdown (if not trashed) */}
          {!note.isTrashed && (
            <div className="flex items-center gap-1 bg-slate-800/5 hover:bg-slate-800/10 p-1 rounded-xl shrink-0 ml-4">
              <button
                onClick={() => setActiveTab('edit')}
                className={`p-1.5 rounded-lg transition-all flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                  activeTab === 'edit'
                    ? 'bg-white text-indigo-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                title="Edit Note"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit</span>
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`p-1.5 rounded-lg transition-all flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                  activeTab === 'preview'
                    ? 'bg-white text-indigo-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
                title="Preview Markdown"
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Preview</span>
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Note Body */}
        <div className="flex-1 px-6 pb-4 overflow-y-auto no-scrollbar min-h-[150px]">
          {activeTab === 'edit' || note.isTrashed ? (
            <textarea
              ref={contentInputRef}
              placeholder="Write a memo (supports Markdown)..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={note.isTrashed}
              rows={6}
              className="w-full bg-transparent border-none text-slate-700 placeholder-slate-400 text-sm md:text-base focus:outline-hidden resize-none leading-relaxed"
            />
          ) : (
            /* Markdown Preview Mode */
            <div className="prose prose-slate max-w-none text-slate-700 text-sm md:text-base leading-relaxed py-1">
              {content.trim() ? (
                <div className="markdown-body">
                  <Markdown>{content}</Markdown>
                </div>
              ) : (
                <p className="text-slate-400 italic text-sm">Nothing to preview</p>
              )}
            </div>
          )}
        </div>

        {/* Selected Label badges */}
        {selectedLabels.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-6 pb-3">
            {selectedLabels.map((lbl) => (
              <span
                key={lbl}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800/10 text-slate-700 text-xs font-semibold rounded-full select-none"
              >
                <span>{lbl}</span>
                {!note.isTrashed && (
                  <button
                    onClick={() => toggleLabel(lbl)}
                    className="hover:text-rose-600 transition-colors cursor-pointer"
                    title="Remove label"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        {/* Footer Actions Panel */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100/60 flex items-center justify-between">
          {!note.isTrashed ? (
            <div className="flex items-center gap-1">
              {/* Color picker */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowColorPicker(!showColorPicker);
                    setShowLabelPicker(false);
                  }}
                  className="p-2 hover:bg-slate-200/60 text-slate-500 hover:text-slate-700 rounded-full transition-colors cursor-pointer"
                  title="Change note color"
                >
                  <Palette className="w-4.5 h-4.5" />
                </button>
                {showColorPicker && (
                  <div className="absolute left-0 bottom-11 bg-white rounded-xl shadow-lg border border-slate-200 p-2 z-50 grid grid-cols-4 gap-1.5 animate-scale-up w-36">
                    {NOTE_COLORS.map((col) => (
                      <button
                        key={col.id}
                        onClick={() => {
                          setColor(col.id);
                          setShowColorPicker(false);
                        }}
                        className={`w-6.5 h-6.5 rounded-full border transition-all hover:scale-110 cursor-pointer ${
                          color === col.id
                            ? 'ring-2 ring-indigo-500 ring-offset-1 border-transparent'
                            : 'border-slate-200'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Labels tag selector */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowLabelPicker(!showLabelPicker);
                    setShowColorPicker(false);
                  }}
                  className="p-2 hover:bg-slate-200/60 text-slate-500 hover:text-slate-700 rounded-full transition-colors cursor-pointer"
                  title="Manage labels"
                >
                  <Tag className="w-4.5 h-4.5" />
                </button>
                {showLabelPicker && (
                  <div className="absolute left-0 bottom-11 bg-white rounded-xl shadow-lg border border-slate-200 p-3 z-50 w-52 max-h-56 overflow-y-auto animate-scale-up no-scrollbar">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Note Labels</p>
                    {labels.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-2 italic">No labels created yet</p>
                    ) : (
                      <div className="space-y-1.5">
                        {labels.map((lbl) => (
                          <label
                            key={lbl}
                            className="flex items-center gap-2 px-1.5 py-1 hover:bg-slate-50 rounded text-xs text-slate-700 cursor-pointer select-none"
                          >
                            <input
                              type="checkbox"
                              checked={selectedLabels.includes(lbl)}
                              onChange={() => toggleLabel(lbl)}
                              className="w-3.5 h-3.5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                            />
                            <span className="truncate">{lbl}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Send to Archive */}
              <button
                onClick={() => {
                  onUpdate(note.id, { isArchived: !note.isArchived });
                  onClose();
                }}
                className="p-2 hover:bg-slate-200/60 text-slate-500 hover:text-slate-700 rounded-full transition-colors cursor-pointer"
                title={note.isArchived ? 'Move to active notes' : 'Archive note'}
              >
                <Archive className="w-4.5 h-4.5" />
              </button>

              {/* Trash Note */}
              <button
                onClick={() => {
                  onDelete(note.id);
                  onClose();
                }}
                className="p-2 hover:bg-slate-200/60 hover:text-rose-600 text-slate-500 rounded-full transition-colors cursor-pointer"
                title="Send to Trash"
              >
                <Trash2 className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            /* Trashed note tools */
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (onRestore) onRestore(note.id);
                  onClose();
                }}
                className="p-2 hover:bg-slate-200 text-slate-500 hover:text-indigo-600 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restore</span>
              </button>
              <button
                onClick={() => {
                  onDelete(note.id);
                  onClose();
                }}
                className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Trash className="w-4 h-4" />
                <span>Delete Permanently</span>
              </button>
            </div>
          )}

          {/* Close button */}
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-slate-800 hover:bg-black text-white text-xs font-bold rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
