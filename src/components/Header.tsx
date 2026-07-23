import React from 'react';
import { Menu, Search, X, Grid, List, Sparkles } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  isGridView: boolean;
  setIsGridView: (grid: boolean) => void;
  userEmail?: string;
}

export default function Header({
  searchQuery,
  setSearchQuery,
  isSidebarOpen,
  setIsSidebarOpen,
  isGridView,
  setIsGridView,
  userEmail = 'user@example.com'
}: HeaderProps) {
  // Extract a nice fallback letter for avatar
  const avatarLetter = userEmail ? userEmail.charAt(0).toUpperCase() : 'M';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 px-4 py-2.5 flex items-center justify-between gap-4" id="app-header">
      {/* Left section: Logo & Sidebar toggle */}
      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-slate-100 text-slate-600 active:bg-slate-200 rounded-full transition-colors cursor-pointer"
          title="Toggle navigation sidebar"
          aria-label="Toggle navigation sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {/* Custom Modern Yellow bulb/notebook icon */}
          <div className="w-9 h-9 bg-amber-400 rounded-xl flex items-center justify-center shadow-xs">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A5 5 0 0 0 8 8c0 1 .3 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
              <path d="M9 18h6" />
              <path d="M10 22h4" />
            </svg>
          </div>
          <span className="font-display font-bold text-slate-800 text-lg md:text-xl tracking-tight hidden sm:block">
            Memo
          </span>
        </div>
      </div>

      {/* Middle section: Google Keep style Search Bar */}
      <div className="flex-1 max-w-2xl">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search notes and labels..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100/80 border border-transparent focus:bg-white focus:border-slate-300 text-slate-800 placeholder-slate-400 text-sm pl-11 pr-10 py-2.5 rounded-2xl focus:outline-hidden transition-all shadow-xs focus:shadow-xs"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 hover:bg-slate-200 text-slate-400 hover:text-slate-600 rounded-full absolute right-3 top-1/2 -translate-y-1/2 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Right section: View layout toggle & User Profile */}
      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <button
          onClick={() => setIsGridView(!isGridView)}
          className="p-2 hover:bg-slate-100 text-slate-600 active:bg-slate-200 rounded-full transition-colors cursor-pointer"
          title={isGridView ? 'List View' : 'Grid View'}
        >
          {isGridView ? <List className="w-5 h-5" /> : <Grid className="w-5 h-5" />}
        </button>

        <div className="h-7 w-px bg-slate-200 hidden sm:block" />

        {/* User profile avatar and tooltip */}
        <div className="relative group">
          <div 
            className="w-9 h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-display font-semibold text-sm rounded-full flex items-center justify-center shadow-xs cursor-pointer ring-2 ring-indigo-500/10 hover:ring-indigo-500/30 transition-all"
            title={userEmail}
          >
            {avatarLetter}
          </div>
          <div className="absolute right-0 top-11 scale-0 group-hover:scale-100 bg-slate-800 text-white text-[11px] rounded-lg py-1 px-2.5 whitespace-nowrap shadow-md transition-all duration-150 origin-top-right z-50 pointer-events-none">
            {userEmail}
          </div>
        </div>
      </div>
    </header>
  );
}
