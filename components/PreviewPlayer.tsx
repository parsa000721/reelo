
import React, { useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Maximize2, Monitor } from 'lucide-react';
import { TrackItem } from '../types';

interface PreviewPlayerProps {
    tracks: TrackItem[];
    currentTime: number;
    duration: number;
    isPlaying: boolean;
    onTogglePlay: () => void;
    backgroundColor: string;
    aspectRatio: string;
    showCaptions: boolean;
    onAspectRatioChange: (ratio: string) => void;
    selectedTrackId: string | null;
    onSelectTrack: (id: string | null) => void;
}

const PreviewPlayer: React.FC<PreviewPlayerProps> = ({ 
    tracks, currentTime, duration, isPlaying, onTogglePlay,
    backgroundColor, aspectRatio, showCaptions, onAspectRatioChange,
    selectedTrackId, onSelectTrack
}) => {
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const getAspectRatioClass = () => {
      switch(aspectRatio) {
          case '9:16': return 'aspect-[9/16] h-full';
          case '1:1': return 'aspect-square h-full';
          case '4:5': return 'aspect-[4/5] h-full';
          default: return 'aspect-video w-full';
      }
  };

  // Filter visible tracks based on current time
  const activeTracks = tracks
    .filter(track => {
      const endTime = track.startTime + (track.duration || 5);
      return currentTime >= track.startTime && currentTime < endTime;
    })
    .sort((a, b) => {
      const typeOrder: Record<string, number> = { 
        audio: 0, 
        video: 1, 
        image: 2, 
        gif: 2,
        transition: 3, 
        sticker: 4, 
        shape: 4, 
        emoji: 5, 
        text: 6 
      };
      return (typeOrder[a.type as string] || 1) - (typeOrder[b.type as string] || 1);
    });

  return (
    <div className="flex-1 bg-[#0a0a0a] flex flex-col p-6 overflow-hidden">
      {/* Player Header Controls */}
      <div className="flex justify-between items-center mb-4 text-xs text-gray-400">
          <div className="flex items-center space-x-2">
              <Monitor size={14} />
              <select 
                value={aspectRatio} 
                onChange={(e) => onAspectRatioChange(e.target.value)}
                className="bg-[#1a1a1a] border border-[#333] rounded px-2 py-1 outline-none focus:border-indigo-500"
              >
                  <option value="16:9">16:9 (Widescreen)</option>
                  <option value="9:16">9:16 (Portrait)</option>
                  <option value="1:1">1:1 (Square)</option>
                  <option value="4:5">4:5 (Social)</option>
              </select>
          </div>
          <div>{Math.round(currentTime * 30)} frames</div>
      </div>

      <div className="flex-1 flex items-center justify-center relative min-h-[200px] overflow-hidden">
        {/* Canvas Area / Video Player */}
        <div 
            className={`max-w-4xl shadow-2xl relative group overflow-hidden border border-gray-800 rounded-sm transition-all duration-300 ${getAspectRatioClass()}`}
            style={{ backgroundColor: backgroundColor }}
            onClick={() => onSelectTrack(null)}
        >
           {/* Render Layers */}
           <div className="w-full h-full relative">
                {activeTracks.map(track => (
                  <TrackLayer 
                    key={track.timelineId} 
                    track={track} 
                    currentTime={currentTime} 
                    isPlaying={isPlaying}
                    isSelected={track.timelineId === selectedTrackId}
                    onSelect={() => onSelectTrack(track.timelineId)}
                  />
                ))}
           </div>

           {/* Auto Caption Overlay */}
           {showCaptions && isPlaying && (
               <div className="absolute bottom-10 left-0 right-0 text-center pointer-events-none z-50">
                   <span className="bg-black/60 text-white px-3 py-1 rounded text-lg font-medium animate-pulse">
                       [Auto-generated caption text appears here]
                   </span>
               </div>
           )}
           
           {/* Center Play Button Overlay */}
           {!isPlaying && (
                <div 
                    className="absolute inset-0 flex items-center justify-center bg-black/10 cursor-pointer z-50 hover:bg-black/20 transition-colors"
                    onClick={(e) => { e.stopPropagation(); onTogglePlay(); }}
                >
                    <button className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-all hover:scale-105 border border-white/20 shadow-2xl">
                    <Play size={32} fill="white" className="ml-1 text-white" />
                    </button>
                </div>
           )}
        </div>
      </div>

      {/* Player Controls */}
      <div className="h-14 mt-4 flex items-center justify-center space-x-6 select-none">
         <button className="text-gray-400 hover:text-white transition-colors">
            <SkipBack size={20} />
         </button>
         <button 
            onClick={onTogglePlay}
            className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors shadow-lg shadow-white/10"
         >
            {isPlaying ? (
                <Pause size={20} fill="black" />
            ) : (
                <Play size={20} fill="black" className="ml-1" />
            )}
         </button>
         <button className="text-gray-400 hover:text-white transition-colors">
            <SkipForward size={20} />
         </button>
         
         <div className="w-px h-6 bg-gray-700 mx-4"></div>
         
         <div className="flex items-center space-x-2 text-xs font-mono text-gray-400 min-w-[100px] justify-center">
           <span className="text-white">{formatTime(currentTime)}</span>
           <span className="opacity-50">/</span>
           <span className="opacity-50">{formatTime(duration)}</span>
         </div>

         <div className="w-px h-6 bg-gray-700 mx-4"></div>

         <button className="text-gray-400 hover:text-white transition-colors">
             <Maximize2 size={18} />
         </button>
      </div>
    </div>
  );
};

// Sub-component to handle individual track rendering logic with interpolation
const TrackLayer = ({ track, currentTime, isPlaying, isSelected, onSelect }: { 
    track: TrackItem, currentTime: number, isPlaying: boolean, isSelected: boolean, onSelect: () => void 
}) => {
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);
  
  // Interpolation Logic
  const getInterpolatedValue = (property: 'opacity' | 'scale' | 'rotation' | 'x' | 'y', defaultValue: number) => {
      const relativeTime = currentTime - track.startTime;
      const keyframes = (track.keyframes || []).filter(k => k.property === property).sort((a, b) => a.time - b.time);

      if (keyframes.length === 0) return track[property] ?? defaultValue;

      // Before first keyframe
      if (relativeTime <= keyframes[0].time) return keyframes[0].value;
      // After last keyframe
      if (relativeTime >= keyframes[keyframes.length - 1].time) return keyframes[keyframes.length - 1].value;

      // Interpolate
      for (let i = 0; i < keyframes.length - 1; i++) {
        const k1 = keyframes[i];
        const k2 = keyframes[i + 1];
        if (relativeTime >= k1.time && relativeTime < k2.time) {
            const progress = (relativeTime - k1.time) / (k2.time - k1.time);
            return k1.value + (k2.value - k1.value) * progress;
        }
      }
      return track[property] ?? defaultValue;
  };

  const scale = getInterpolatedValue('scale', 100) / 100;
  const x = getInterpolatedValue('x', 0);
  const y = getInterpolatedValue('y', 0);
  const rotation = getInterpolatedValue('rotation', 0);
  const opacity = getInterpolatedValue('opacity', 100) / 100;

  const style: React.CSSProperties = {
      transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rotation}deg)`,
      opacity: opacity,
      transition: isPlaying ? 'none' : 'transform 0.1s linear', // Smooth while editing, instant while playing
  };

  useEffect(() => {
    if (mediaRef.current && (track.type === 'video' || track.type === 'audio')) {
      const el = mediaRef.current;
      const relativeTime = currentTime - track.startTime;
      if (Math.abs(el.currentTime - relativeTime) > 0.2) {
        el.currentTime = relativeTime;
      }
      if (isPlaying && el.paused) {
        el.play().catch(() => {});
      } else if (!isPlaying && !el.paused) {
        el.pause();
      }
    }
  }, [currentTime, isPlaying, track.startTime, track.type]);

  // Common wrapper for visual elements
  const VisualWrapper = ({ children }: { children: React.ReactNode }) => (
    <div 
        className={`absolute inset-0 flex items-center justify-center cursor-pointer ${isSelected ? 'z-20' : 'z-10'}`}
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
    >
        <div 
            style={style} 
            className={`relative ${isSelected ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-transparent' : 'hover:ring-1 hover:ring-white/50'}`}
        >
            {children}
        </div>
    </div>
  );

  if (track.type === 'video') {
    return (
      <VisualWrapper>
        <video 
          ref={mediaRef as React.RefObject<HTMLVideoElement>}
          src={track.url} 
          className="max-w-full max-h-full object-contain"
          playsInline
          muted
        />
      </VisualWrapper>
    );
  }

  if (['image', 'sticker', 'shape', 'emoji', 'gif'].includes(track.type)) {
    return (
      <VisualWrapper>
        <img 
            src={track.url} 
            alt={track.title} 
            className={`object-contain ${track.type === 'emoji' ? 'w-32 h-32' : 'max-w-full max-h-full'}`} 
            style={{ borderRadius: track.type === 'shape' ? '50%' : '0' }}
        />
      </VisualWrapper>
    );
  }

  if (track.type === 'text') {
    return (
      <VisualWrapper>
        <h2 
          className="text-5xl font-bold text-white drop-shadow-lg text-center px-8 whitespace-nowrap" 
          style={{ fontFamily: track.fontFamily || 'Inter, sans-serif' }}
        >
          {track.title}
        </h2>
      </VisualWrapper>
    );
  }

  if (track.type === 'audio') {
    return <audio ref={mediaRef as React.RefObject<HTMLAudioElement>} src={track.url} />;
  }

  return null;
};

export default PreviewPlayer;
