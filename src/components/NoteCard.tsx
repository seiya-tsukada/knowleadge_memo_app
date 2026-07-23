import React, { useState } from 'react';
import { Archive, Trash2, Tag, Palette, RotateCcw, Trash } from 'lucide-react';
import { Note, NOTE_COLORS } from '../types';
import Markdown from 'react-markdown';

interface NoteCardProps {
  note: Note;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void; // move to trash or delete permanently
  onRestore?: (id: string) => void;
  onSelect: (note: Note) => void;
  labels: string[];
}

export default function NoteCard({
  note,
  onUpdate,
  onDelete,
  onRestore,
  onSelect,
  labels,
}: NoteCardProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent opening modal if clicking active action buttons or popovers
    const target = e.target as HTMLElement;
    if (target.closest('.card-action-btn') || target.closest('.color-picker-popover')) {
      return;
    }
    onSelect(note);
  };

  const handleArchiveToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdate(note.id, { isArchived: !note.isArchived });
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(note.id);
  };

  const handleRestoreClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRestore) onRestore(note.id);
  };

  const handleColorChange = (colorId: string) => {
    onUpdate(note.id, { color: colorId });
    setShowColorPicker(false);
  };

  // Find matching color styles
  const colorObj = NOTE_COLORS.find((c) => c.id === note.color) || NOTE_COLORS[0];

  return (
    <div
      onClick={handleCardClick}
      className={`group relative rounded-2xl border p-4 flex flex-col justify-between transition-all duration-200 shadow-xs hover:shadow-md cursor-pointer hover:-translate-y-0.5 break-inside-avoid mb-4 ${colorObj.bgClass}`}
      id={`note-card-${note.id}`}
    >
      {/* Main content body */}
      <div className="flex-1 min-w-0">
        {/* Note Title */}
        {note.title && (
          <h4 className="font-display font-semibold text-slate-800 text-sm md:text-base leading-snug mb-2 break-words">
            {note.title}
          </h4>
        )}

        {/* Markdown Content Preview */}
        {note.content && (
          <div className="markdown-body text-slate-600 text-xs md:text-sm leading-relaxed break-words whitespace-pre-wrap line-clamp-6 select-none pointer-events-none mb-1 prose prose-slate max-w-none">
            <Markdown>{note.content}</Markdown>
          </div>
        )}
      </div>

      {/* Tags & Actions Row */}
      <div className="mt-4 space-y-3">
        {/* Labels badges */}
        {note.labels.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {note.labels.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-0.5 px-2.5 py-0.5 bg-slate-800/5 text-slate-600 text-[10px] font-bold rounded-full"
              >
                <Tag className="w-2.5 h-2.5 text-slate-400" />
                <span className="truncate max-w-[80px]">{label}</span>
              </span>
            ))}
          </div>
        )}

        {/* Hover Actions Toolbar */}
        <div
          className="flex items-center justify-between pt-1.5 border-t border-slate-100/40 md:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200"
        >
          {!note.isTrashed ? (
            <div className="flex items-center gap-0.5 w-full">
              {/* Note color picker popover */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowColorPicker(!showColorPicker);
                  }}
                  className="card-action-btn p-1.5 hover:bg-slate-200/60 hover:text-slate-700 text-slate-400 rounded-full transition-colors cursor-pointer"
                  title="Change Color"
                >
                  <Palette className="w-4 h-4" />
                </button>
                {showColorPicker && (
                  <div className="color-picker-popover absolute left-0 bottom-8 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 z-20 grid grid-cols-4 gap-1.5 animate-scale-up w-32">
                    {NOTE_COLORS.map((col) => (
                      <button
                        key={col.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleColorChange(col.id);
                        }}
                        className={`w-6 h-6 rounded-full border transition-all hover:scale-110 cursor-pointer ${
                          note.color === col.id
                            ? 'ring-2 ring-indigo-500 border-transparent'
                            : 'border-slate-200'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Archive Button */}
              <button
                onClick={handleArchiveToggle}
                className="card-action-btn p-1.5 hover:bg-slate-200/60 hover:text-slate-700 text-slate-400 rounded-full transition-colors cursor-pointer"
                title={note.isArchived ? 'Unarchive Note' : 'Archive Note'}
              >
                <Archive className="w-4 h-4" />
              </button>

              {/* Trash Button */}
              <button
                onClick={handleDeleteClick}
                className="card-action-btn p-1.5 hover:bg-slate-200/60 hover:text-rose-600 text-slate-400 rounded-full transition-colors ml-auto cursor-pointer"
                title="Send to Trash"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Trash restore/delete controls */
            <div className="flex items-center gap-2 w-full justify-end">
              <button
                onClick={handleRestoreClick}
                className="card-action-btn p-1.5 hover:bg-slate-200/60 text-slate-500 hover:text-indigo-600 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                title="Restore note"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore</span>
              </button>
              <button
                onClick={handleDeleteClick}
                className="card-action-btn p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                title="Delete permanently"
              >
                <Trash className="w-3.5 h-3.5" />
                <span>Delete Forever</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
