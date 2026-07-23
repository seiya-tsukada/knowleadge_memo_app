import React, { useState, useRef, useEffect } from 'react';
import { Palette, Tag, X, Info } from 'lucide-react';
import { NOTE_COLORS, Note } from '../types';

interface NoteCreatorProps {
  onSave: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  labels: string[];
}

export default function NoteCreator({ onSave, labels }: NoteCreatorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('default');
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);

  // Popover visibility
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const contentInputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize content textarea
  useEffect(() => {
    if (contentInputRef.current) {
      contentInputRef.current.style.height = 'auto';
      contentInputRef.current.style.height = `${contentInputRef.current.scrollHeight}px`;
    }
  }, [content]);

  // Handle outside click to collapse & save (if not empty)
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        // If clicking on label manager overlay, do not close yet
        const isModalOpen = document.getElementById('label-manager-modal');
        if (isModalOpen) return;

        handleSaveAndClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [title, content, color, selectedLabels]);

  const handleSaveAndClose = () => {
    const hasContent = content.trim().length > 0;
    const hasTitle = title.trim().length > 0;

    if (hasContent || hasTitle) {
      onSave({
        title: title.trim(),
        content: content.trim(),
        color,
        isArchived: false,
        isTrashed: false,
        labels: selectedLabels,
      });
    }

    // Reset fields
    setTitle('');
    setContent('');
    setColor('default');
    setSelectedLabels([]);
    setIsExpanded(false);
    setShowColorPicker(false);
    setShowLabelPicker(false);
    setShowHelp(false);
  };

  const toggleLabel = (label: string) => {
    if (selectedLabels.includes(label)) {
      setSelectedLabels(selectedLabels.filter((l) => l !== label));
    } else {
      setSelectedLabels([...selectedLabels, label]);
    }
  };

  const currentColorObj = NOTE_COLORS.find(c => c.id === color) || NOTE_COLORS[0];

  return (
    <div 
      ref={containerRef}
      className={`w-full max-w-xl mx-auto rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${currentColorObj.bgClass}`}
      id="note-creator"
    >
      {/* Collapsed state */}
      {!isExpanded ? (
        <div className="flex items-center justify-between px-5 py-3.5">
          <input
            type="text"
            placeholder="Take a markdown memo..."
            onClick={() => setIsExpanded(true)}
            className="w-full bg-transparent border-none text-slate-700 placeholder-slate-400 font-medium text-sm focus:outline-hidden cursor-pointer"
            readOnly
          />
        </div>
      ) : (
        /* Expanded state */
        <div className="flex flex-col">
          {/* Title input */}
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent border-none font-display font-semibold text-base md:text-lg text-slate-800 placeholder-slate-400 focus:outline-hidden"
              maxLength={100}
            />
          </div>

          {/* Text/Markdown content textarea */}
          <div className="px-5 pb-3">
            <textarea
              ref={contentInputRef}
              placeholder="Write a memo (supports **bold**, *italics*, # headers, - lists)..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={2}
              className="w-full bg-transparent border-none text-slate-700 placeholder-slate-400 text-sm focus:outline-hidden resize-none no-scrollbar leading-relaxed"
            />
          </div>

          {/* Label badges */}
          {selectedLabels.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-5 pb-3">
              {selectedLabels.map((lbl) => (
                <span 
                  key={lbl}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-slate-800/10 hover:bg-slate-800/15 text-slate-700 text-xs font-semibold rounded-full transition-colors cursor-pointer select-none"
                  onClick={() => toggleLabel(lbl)}
                  title="Click to remove"
                >
                  <span>{lbl}</span>
                  <X className="w-3 h-3 text-slate-500 hover:text-slate-700" />
                </span>
              ))}
            </div>
          )}

          {/* Mini Markdown Cheatsheet helper */}
          {showHelp && (
            <div className="mx-5 mb-3 p-3 bg-slate-800/5 rounded-xl border border-slate-200/50 text-xs text-slate-600 space-y-1 animate-scale-up">
              <p className="font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-500" />
                Markdown Formatting Guide
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[11px]">
                <div><span className="text-indigo-600 font-semibold">#</span> Headers</div>
                <div><span className="text-indigo-600 font-semibold">**text**</span> Bold</div>
                <div><span className="text-indigo-600 font-semibold">*text*</span> Italic</div>
                <div><span className="text-indigo-600 font-semibold">- item</span> Bullet List</div>
                <div><span className="text-indigo-600 font-semibold">1. item</span> Numbered List</div>
                <div><span className="text-indigo-600 font-semibold">`code`</span> Inline Code</div>
              </div>
            </div>
          )}

          {/* Footer controls */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-slate-100/60 bg-slate-50/20 rounded-b-2xl relative">
            <div className="flex items-center gap-1.5">
              {/* Color picker */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowColorPicker(!showColorPicker);
                    setShowLabelPicker(false);
                  }}
                  className="p-2 hover:bg-slate-100/80 text-slate-500 hover:text-slate-700 rounded-full transition-colors cursor-pointer"
                  title="Change Note Color"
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
                          color === col.id ? 'ring-2 ring-indigo-500 ring-offset-1 border-transparent' : 'border-slate-200'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Label selector */}
              <div className="relative">
                <button
                  onClick={() => {
                    setShowLabelPicker(!showLabelPicker);
                    setShowColorPicker(false);
                  }}
                  className="p-2 hover:bg-slate-100/80 text-slate-500 hover:text-slate-700 rounded-full transition-colors cursor-pointer"
                  title="Add Labels"
                >
                  <Tag className="w-4.5 h-4.5" />
                </button>
                {showLabelPicker && (
                  <div className="absolute left-0 bottom-11 bg-white rounded-xl shadow-lg border border-slate-200 p-3.5 z-50 w-52 max-h-56 overflow-y-auto animate-scale-up no-scrollbar">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Note Labels</p>
                    {labels.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-2 italic">No labels created yet</p>
                    ) : (
                      <div className="space-y-1.5">
                        {labels.map((lbl) => (
                          <label key={lbl} className="flex items-center gap-2 px-1 py-0.5 hover:bg-slate-50 rounded text-xs text-slate-700 cursor-pointer select-none">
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

              {/* Markdown help toggle */}
              <button
                onClick={() => setShowHelp(!showHelp)}
                className={`p-2 rounded-full transition-colors cursor-pointer ${showHelp ? 'bg-indigo-100 text-indigo-600' : 'hover:bg-slate-100 text-slate-500'}`}
                title="Formatting Help"
              >
                <Info className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Save Close button */}
            <button
              onClick={handleSaveAndClose}
              className="px-4.5 py-1.5 bg-slate-800 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-xs transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
