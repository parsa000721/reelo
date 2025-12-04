
import React, { useState, useRef } from 'react';
import { ZoomIn, ZoomOut, Scissors, Undo2, Redo2, Diamond } from 'lucide-react';
import { TrackItem } from '../types';

interface TimelineProps {
  tracks: TrackItem[];
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  isPlaying: boolean;
  selectedTrackId: string | null;
  onSelectTrack: (id: string | null) => void;
}

const Timeline: React.FC<TimelineProps> = ({ 
  tracks, currentTime, duration, onSeek, isPlaying,
  selectedTrackId, onSelectTrack
}) => {
  const [zoom, setZoom] = useState(15); // pixels per second
  const containerRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev * 1.25, 200));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev / 1.25, 5));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const handleRulerClick = (e: React.MouseEvent) => {
      if (!rulerRef.current) return;
      const rect = rulerRef.current.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const newTime = Math.max(0, offsetX / zoom);
      onSeek(newTime);
  };

  // Determine tick interval
  const getTickInterval = (z: number) => {
    if (z < 10) return 10;
    if (z < 30) return 5;
    if (z < 80) return 1;
    return 0.5;
  };

  const tickInterval = getTickInterval(zoom);
  // Ensure we have enough width for all tracks
  const maxTrackTime = Math.max(duration, ...tracks.map(t => t.startTime + (t.duration || 5))) + 10;
  const totalWidth = maxTrackTime * zoom;
  
  const ticks = [];
  for (let i = 0; i <= maxTrackTime; i += tickInterval) {
    ticks.push(i);
  }

  // Group tracks by trackIndex (Row)
  // 0: Video/Image, 1: Audio, 2: Text/Overlay
  const videoTracks = tracks.filter(t => t.type === 'video' || t.type === 'image' || t.type === 'transition');
  const audioTracks = tracks.filter(t => t.type === 'audio');
  const textTracks = tracks.filter(t => t.type === 'text');

  const renderKeyframeDots = (item: TrackItem) => {
      if (!item.keyframes || item.keyframes.length === 0) return null;
      // Deduplicate keyframe times for display
      const uniqueTimes = Array.from(new Set(item.keyframes.map(k => k.time)));
      return uniqueTimes.map(time => (
          <div 
             key={time} 
             className="absolute bottom-1 w-1.5 h-1.5 bg-white rotate-45 transform -translate-x-1/2"
             style={{ left: `${time * zoom}px` }}
             title="Keyframe"
          />
      ));
  };

  const renderTrackItem = (item: TrackItem, colorClass: string, borderClass: string, bgClass: string) => {
      const isSelected = item.timelineId === selectedTrackId;
      return (
        <div 
            key={item.timelineId}
            onClick={(e) => {
                e.stopPropagation();
                onSelectTrack(item.timelineId);
            }}
            className={`absolute top-1 bottom-1 border rounded overflow-hidden cursor-pointer group hover:opacity-100 transition-colors z-10 flex items-center px-2 shadow-sm
                ${isSelected ? 'ring-2 ring-white border-transparent z-20' : `${borderClass} opacity-90`}
                ${bgClass}
            `}
            style={{ 
            left: `${item.startTime * zoom}px`, 
            width: `${(item.duration || 5) * zoom}px` 
            }}
            title={item.title}
        >
            <div className="text-[10px] font-medium truncate w-full text-white drop-shadow-md select-none relative top-[-4px]">
                {item.title}
            </div>
            
            {/* Visual indicator for animations */}
            {(item.keyframes && item.keyframes.length > 0) && (
                <div className="absolute bottom-0 left-0 right-0 h-3 bg-black/20">
                   {renderKeyframeDots(item)}
                </div>
            )}

            {/* Resize Handles (Visual only for now) */}
            <div className={`absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize opacity-0 group-hover:opacity-100 hover:bg-white/50 transition-all ${isSelected ? 'opacity-50' : ''}`}></div>
            <div className={`absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize opacity-0 group-hover:opacity-100 hover:bg-white/50 transition-all ${isSelected ? 'opacity-50' : ''}`}></div>
        </div>
      );
  };

  return (
    <div 
        className="h-full bg-[#121212] border-t border-[#262626] flex flex-col select-none transition-all duration-300"
        onClick={() => onSelectTrack(null)}
    >
      {/* Timeline Toolbar */}
      <div className="h-10 border-b border-[#262626] flex items-center px-4 justify-between bg-[#1a1a1a]">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 text-gray-400">
             <button className="p-1.5 hover:text-white hover:bg-gray-700 rounded transition-colors"><Undo2 size={16}/></button>
             <button className="p-1.5 hover:text-white hover:bg-gray-700 rounded transition-colors"><Redo2 size={16}/></button>
          </div>
          <div className="h-4 w-[1px] bg-gray-700"></div>
          <div className="flex items-center space-x-1 text-gray-400">
             <button className="p-1.5 hover:text-white hover:bg-gray-700 rounded flex items-center space-x-1 transition-colors">
               <Scissors size={16}/> <span className="text-xs">Split</span>
             </button>
             <button 
                onClick={handleZoomOut}
                className="p-1.5 hover:text-white hover:bg-gray-700 rounded transition-colors"
                title="Zoom Out"
             >
               <ZoomOut size={16}/>
             </button>
             <button 
                onClick={handleZoomIn}
                className="p-1.5 hover:text-white hover:bg-gray-700 rounded transition-colors"
                title="Zoom In"
             >
               <ZoomIn size={16}/>
             </button>
          </div>
        </div>
        <div className="text-sm font-mono text-gray-300">
          {formatTime(currentTime)}
        </div>
      </div>

      {/* Tracks Area */}
      <div className="flex-1 overflow-x-auto relative custom-scrollbar bg-[#121212]" ref={containerRef}>
        <div style={{ width: `${Math.max(totalWidth + 80, containerRef.current?.clientWidth || 0)}px`, minWidth: '100%', height: '100%' }}>
            
          {/* Time Ruler */}
          <div className="h-8 border-b border-[#262626] bg-[#1a1a1a] sticky top-0 z-30 flex">
             <div className="w-24 flex-shrink-0 sticky left-0 bg-[#1a1a1a] border-r border-[#262626] z-30 flex items-center justify-center text-[10px] text-gray-500">
                 Timeline
             </div>
             
             <div 
                ref={rulerRef}
                className="relative h-full flex-1 cursor-pointer hover:bg-gray-800/30" 
                style={{ width: totalWidth }}
                onClick={handleRulerClick}
             >
               {ticks.map((t) => (
                 <div 
                    key={t} 
                    className="absolute top-0 bottom-0 border-l border-gray-600 pointer-events-none"
                    style={{ left: `${t * zoom}px` }}
                 >
                    <span className="absolute top-1 left-1 text-[9px] text-gray-500 font-mono">
                      {t % 5 === 0 ? formatTime(t) : ''}
                    </span>
                 </div>
               ))}
               
               {/* Playhead in Ruler */}
               <div 
                 className="absolute top-0 bottom-0 w-3 h-4 bg-red-500 z-40 -ml-1.5 rounded-b pointer-events-none transition-transform duration-75"
                 style={{ transform: `translateX(${currentTime * zoom}px)` }}
               />
             </div>
          </div>

          {/* Tracks Container */}
          <div className="relative pb-10">
             {/* Global Playhead Line */}
             <div 
                className="absolute top-0 bottom-0 w-[1px] bg-red-500 z-40 pointer-events-none transition-transform duration-75"
                style={{ 
                    transform: `translateX(${(currentTime * zoom) + 96}px)`, // 96 is w-24
                    height: '100%' 
                }}
             ></div>

             {/* Text Track */}
             <div className="flex h-12 border-b border-[#262626] bg-[#1e1e1e] group/track">
                <div className="w-24 flex-shrink-0 sticky left-0 z-20 bg-gray-800 border-r border-[#333] flex items-center justify-center text-[10px] text-gray-400 font-medium group-hover/track:bg-gray-750">
                   Text / Overlay
                </div>
                <div className="relative flex-1 bg-[#121212]" style={{ width: totalWidth }}>
                   {textTracks.map(t => renderTrackItem(t, 'text-purple-100', 'border-purple-500/50', 'bg-purple-900/60'))}
                </div>
             </div>

             {/* Video Track */}
             <div className="flex h-24 border-b border-[#262626] bg-[#1e1e1e] group/track">
                <div className="w-24 flex-shrink-0 sticky left-0 z-20 bg-gray-800 border-r border-[#333] flex items-center justify-center text-[10px] text-gray-400 font-medium group-hover/track:bg-gray-750 shadow-r">
                   Video / Image
                </div>
                <div className="relative flex-1 bg-[#121212]" style={{ width: totalWidth }}>
                   {videoTracks.map(t => renderTrackItem(t, 'text-indigo-100', 'border-indigo-500/50', 'bg-indigo-900/60'))}
                </div>
             </div>

             {/* Audio Track */}
             <div className="flex h-16 border-b border-[#262626] bg-[#1e1e1e] group/track">
                <div className="w-24 flex-shrink-0 sticky left-0 z-20 bg-gray-800 border-r border-[#333] flex items-center justify-center text-[10px] text-gray-400 font-medium group-hover/track:bg-gray-750">
                   Audio
                </div>
                <div className="relative flex-1 bg-[#121212]" style={{ width: totalWidth }}>
                   {audioTracks.map(t => renderTrackItem(t, 'text-teal-100', 'border-teal-500/50', 'bg-teal-900/60'))}
                </div>
             </div>

             {/* Empty Track for Visual Spacing */}
             <div className="flex h-full border-b border-[#262626] bg-[#1e1e1e] opacity-50 min-h-[100px]">
                 <div className="w-24 flex-shrink-0 sticky left-0 z-20 bg-gray-800 border-r border-[#333]"></div>
                 <div className="relative flex-1 bg-[#121212]"></div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
