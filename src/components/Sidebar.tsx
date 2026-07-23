import React from 'react';
import { Lightbulb, Bell, Tag, Edit3, Archive, Trash2, ChevronRight } from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  labels: string[];
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  onOpenLabelManager: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  labels,
  isSidebarOpen,
  setIsSidebarOpen,
  onOpenLabelManager,
}: SidebarProps) {
  const menuItems = [
    { id: 'notes', label: 'Notes', icon: Lightbulb },
  ];

  const bottomItems = [
    { id: 'archive', label: 'Archive', icon: Archive },
    { id: 'trash', label: 'Trash', icon: Trash2 },
  ];

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    // On mobile, close sidebar automatically after selecting
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed md:sticky top-[57px] left-0 h-[calc(100vh-57px)] bg-white border-r border-slate-200/80 z-35 transition-all duration-300 flex flex-col justify-between shrink-0 ${
          isSidebarOpen ? 'w-[240px] translate-x-0' : 'w-[72px] -translate-x-full md:translate-x-0'
        }`}
      >
        <div className="py-4 overflow-y-auto overflow-x-hidden flex-1 no-scrollbar space-y-5 px-3">
          {/* Main Navigation Items */}
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center gap-4 px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-amber-100/75 text-amber-900 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-amber-600' : 'text-slate-400'}`} />
                  <span className={`transition-opacity duration-200 truncate ${isSidebarOpen ? 'opacity-100' : 'hidden md:opacity-0 md:w-0'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="px-1.5">
            <div className="h-px bg-slate-200/80" />
          </div>

          {/* Labels Section */}
          <div className="space-y-1">
            <div className={`px-4 py-1.5 flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider ${isSidebarOpen ? 'block' : 'hidden'}`}>
              <span>Labels</span>
              <button 
                onClick={onOpenLabelManager} 
                className="hover:text-indigo-600 p-0.5 rounded transition-all cursor-pointer"
                title="Edit labels"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>

            {labels.map((label) => {
              const isActive = activeTab === label;
              return (
                <button
                  key={label}
                  onClick={() => handleTabClick(label)}
                  className={`w-full flex items-center gap-4 px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-900 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title={label}
                >
                  <Tag className={`w-5 h-5 shrink-0 ${isActive ? 'text-indigo-500' : 'text-slate-400'}`} />
                  <span className={`transition-opacity duration-200 truncate ${isSidebarOpen ? 'opacity-100' : 'hidden md:opacity-0 md:w-0'}`}>
                    {label}
                  </span>
                </button>
              );
            })}

            {/* Quick label manager trigger when collapsed */}
            {!isSidebarOpen && (
              <button
                onClick={onOpenLabelManager}
                className="w-full flex items-center gap-4 px-3.5 py-3 rounded-xl font-medium text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer"
                title="Edit Labels"
              >
                <Edit3 className="w-5 h-5 text-slate-400 shrink-0" />
              </button>
            )}
          </div>

          {/* Divider */}
          <div className="px-1.5">
            <div className="h-px bg-slate-200/80" />
          </div>

          {/* Bottom Items */}
          <div className="space-y-1">
            {bottomItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  className={`w-full flex items-center gap-4 px-3.5 py-3 rounded-xl font-medium text-sm transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title={item.label}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-slate-800' : 'text-slate-400'}`} />
                  <span className={`transition-opacity duration-200 truncate ${isSidebarOpen ? 'opacity-100' : 'hidden md:opacity-0 md:w-0'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sidebar Footer */}
        {isSidebarOpen && (
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center gap-2.5 text-[11px] text-slate-400 font-medium justify-center">
            <span>Modern Keep Memo</span>
            <div className="w-1 h-1 bg-slate-300 rounded-full" />
            <span>Responsive</span>
          </div>
        )}
      </aside>
    </>
  );
}
