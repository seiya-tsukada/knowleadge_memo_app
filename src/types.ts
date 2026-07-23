export interface Note {
  id: string;
  title: string;
  content: string; // Markdown text
  color: string; // ID of the color from NOTE_COLORS
  isArchived: boolean;
  isTrashed: boolean;
  labels: string[]; // List of label names
  createdAt: number;
  updatedAt: number;
}

export interface NoteColor {
  id: string;
  name: string;
  bgClass: string;
  hex: string;
}

export const NOTE_COLORS: NoteColor[] = [
  { id: 'default', name: 'Default', bgClass: 'bg-white border-slate-200 text-slate-800', hex: '#ffffff' },
  { id: 'red', name: 'Coral', bgClass: 'bg-rose-50 border-rose-200 text-rose-900', hex: '#fff1f2' },
  { id: 'orange', name: 'Peach', bgClass: 'bg-orange-50 border-orange-200 text-orange-900', hex: '#fff7ed' },
  { id: 'yellow', name: 'Sand', bgClass: 'bg-amber-50 border-amber-200 text-amber-900', hex: '#fef3c7' },
  { id: 'green', name: 'Mint', bgClass: 'bg-emerald-50 border-emerald-200 text-emerald-900', hex: '#ecfdf5' },
  { id: 'teal', name: 'Sage', bgClass: 'bg-teal-50 border-teal-200 text-teal-900', hex: '#f0fdfa' },
  { id: 'blue', name: 'Sky', bgClass: 'bg-sky-50 border-sky-200 text-sky-900', hex: '#f0f9ff' },
  { id: 'dark-blue', name: 'Storm', bgClass: 'bg-indigo-50 border-indigo-200 text-indigo-900', hex: '#f5f3ff' },
  { id: 'purple', name: 'Lavender', bgClass: 'bg-purple-50 border-purple-200 text-purple-900', hex: '#faf5ff' },
  { id: 'pink', name: 'Blossom', bgClass: 'bg-pink-50 border-pink-200 text-pink-900', hex: '#fdf2f8' },
  { id: 'brown', name: 'Clay', bgClass: 'bg-amber-100/40 border-amber-200/60 text-amber-950', hex: '#fdf8f2' },
  { id: 'gray', name: 'Slate', bgClass: 'bg-slate-50 border-slate-300 text-slate-900', hex: '#f8fafc' },
];

export type ActiveTab = 'notes' | 'archive' | 'trash' | string; // 'notes', 'archive', 'trash', or specific label
