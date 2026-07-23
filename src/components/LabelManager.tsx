import React, { useState } from 'react';
import { X, Plus, Trash2, Tag, Check } from 'lucide-react';

interface LabelManagerProps {
  labels: string[];
  onAddLabel: (labelName: string) => void;
  onDeleteLabel: (labelName: string) => void;
  onClose: () => void;
}

export default function LabelManager({ labels, onAddLabel, onDeleteLabel, onClose }: LabelManagerProps) {
  const [newLabelInput, setNewLabelInput] = useState('');
  const [error, setError] = useState('');

  const handleCreateLabel = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newLabelInput.trim();
    if (!trimmed) return;

    if (labels.includes(trimmed)) {
      setError('Label already exists');
      return;
    }

    onAddLabel(trimmed);
    setNewLabelInput('');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in" id="label-manager-modal">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200 animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <Tag className="w-4 h-4" />
            </div>
            <span className="font-display font-semibold text-slate-800 text-base">Edit Labels</span>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Create new label input */}
        <div className="p-6 pb-4">
          <form onSubmit={handleCreateLabel} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Create new label..."
                value={newLabelInput}
                onChange={(e) => {
                  setNewLabelInput(e.target.value);
                  if (error) setError('');
                }}
                className="w-full px-3.5 py-2 pl-9 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                maxLength={30}
              />
              <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
            <button
              type="submit"
              disabled={!newLabelInput.trim()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-medium rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>
          {error && <p className="text-xs text-rose-500 mt-1.5 ml-1">{error}</p>}
        </div>

        {/* Labels List */}
        <div className="px-6 pb-6 max-h-[300px] overflow-y-auto">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Existing Labels</p>
          {labels.length === 0 ? (
            <div className="py-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50">
              <Tag className="w-8 h-8 mx-auto mb-1.5 opacity-40 text-slate-400" />
              <p className="text-xs">No custom labels created yet</p>
            </div>
          ) : (
            <div className="space-y-1">
              {labels.map((label) => (
                <div 
                  key={label}
                  className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-xl border border-transparent hover:border-slate-100 group transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-sm font-medium text-slate-700 truncate">{label}</span>
                  </div>
                  <button
                    onClick={() => onDeleteLabel(label)}
                    className="p-1.5 hover:bg-rose-50 hover:text-rose-600 text-slate-400 rounded-lg transition-all cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                    title={`Delete label "${label}"`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-950 text-white rounded-xl text-sm font-medium shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}
