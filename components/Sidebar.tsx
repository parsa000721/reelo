
import React from 'react';
import { 
  FolderOpen, 
  MonitorPlay, 
  LayoutTemplate, 
  Type, 
  Briefcase, 
  Library,
  ArrowRightLeft,
  Settings,
  Captions,
  Palette,
  Play
} from 'lucide-react';
import { EditorMode } from '../types';

interface SidebarProps {
  activeMode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeMode, onModeChange }) => {
  const navItems = [
    { mode: EditorMode.MEDIA, icon: FolderOpen, label: 'Your Media' },
    { mode: EditorMode.RECORD, icon: MonitorPlay, label: 'Record & Create' },
    { mode: EditorMode.CONTENT_LIBRARY, icon: Library, label: 'Content Library' },
    { mode: EditorMode.TEMPLATES, icon: LayoutTemplate, label: 'Templates' },
    { mode: EditorMode.TEXT, icon: Type, label: 'Text' },
    { mode: EditorMode.TRANSITIONS, icon: ArrowRightLeft, label: 'Transitions' },
    { mode: EditorMode.BRAND_KIT, icon: Briefcase, label: 'Brand Kit' },
    { mode: EditorMode.CAPTIONS, icon: Captions, label: 'Captions' },
    { mode: EditorMode.BACKGROUND, icon: Palette, label: 'Background' },
  ];

  return (
    <div className="w-20 bg-[#121212] flex flex-col items-center py-4 border-r border-[#262626] z-20">
      <div className="mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-indigo-500/20 cursor-pointer hover:scale-105 transition-transform">
          <Play size={20} fill="white" className="ml-1" />
        </div>
      </div>
      
      <div className="flex-1 w-full space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const isActive = activeMode === item.mode;
          return (
            <button
              key={item.mode}
              onClick={() => onModeChange(item.mode)}
              className={`w-full flex flex-col items-center justify-center py-3 space-y-1 transition-all duration-200 group relative
                ${isActive ? 'text-white bg-[#1a1a1a]' : 'text-gray-400 hover:text-gray-200 hover:bg-[#1a1a1a]'}
              `}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-r" />
              )}
              <item.icon size={20} className={isActive ? 'text-indigo-400' : ''} />
              <span className="text-[9px] font-medium tracking-wide text-center leading-3">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto w-full pt-4 border-t border-[#262626]">
        <button
          onClick={() => onModeChange(EditorMode.SETTINGS)}
          className={`w-full flex flex-col items-center justify-center py-3 space-y-1 transition-colors
            ${activeMode === EditorMode.SETTINGS ? 'text-white' : 'text-gray-400 hover:text-gray-200'}
          `}
        >
           <Settings size={20} />
           <span className="text-[9px] font-medium">Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
