
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Drawer from './components/Drawer';
import Timeline from './components/Timeline';
import PreviewPlayer from './components/PreviewPlayer';
import Settings from './components/Settings';
import ExportModal from './components/ExportModal';
import WelcomeScreen from './components/WelcomeScreen';
import SplashScreen from './components/SplashScreen';
import { EditorMode, AssetItem, TrackItem, Keyframe } from './types';
import { Upload, Diamond, Trash2, RefreshCcw, GripHorizontal, ArrowLeft, Play } from 'lucide-react';

function App() {
  const [currentScreen, setCurrentScreen] = useState<'splash' | 'welcome' | 'editor'>('splash');
  
  const [activeMode, setActiveMode] = useState<EditorMode>(EditorMode.MEDIA);
  const [showSettings, setShowSettings] = useState(false);
  const [showExport, setShowExport] = useState(false);
  
  // Timeline State
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(30);
  
  // Layout State
  const [timelineHeight, setTimelineHeight] = useState(380);
  const isResizingTimeline = useRef(false);

  // Canvas State
  const [canvasColor, setCanvasColor] = useState('#000000');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [showCaptions, setShowCaptions] = useState(false);

  const lastTimeRef = useRef<number>(0);
  const requestRef = useRef<number | null>(null);

  // Playback Loop
  const animate = (time: number) => {
    if (lastTimeRef.current !== undefined) {
      const deltaTime = (time - lastTimeRef.current) / 1000;
      setCurrentTime(prev => {
         const nextTime = prev + deltaTime;
         if (nextTime >= duration) {
            setIsPlaying(false);
            return 0; // Loop or stop
         }
         return nextTime;
      });
    }
    lastTimeRef.current = time;
    if (isPlaying) {
        requestRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = performance.now();
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying, duration]);

  // Handle Timeline Resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingTimeline.current) return;
      const newHeight = window.innerHeight - e.clientY;
      // Clamp values (min 150px, max 80% of screen)
      if (newHeight > 150 && newHeight < window.innerHeight * 0.8) {
        setTimelineHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      isResizingTimeline.current = false;
      document.body.style.cursor = 'default';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleStartProject = (ratio: string) => {
    setAspectRatio(ratio);
    setTracks([]);
    setCurrentTime(0);
    setCurrentScreen('editor');
  };

  const handleModeChange = (mode: EditorMode) => {
    if (mode === EditorMode.SETTINGS) {
      setShowSettings(true);
    } else {
      setActiveMode(mode);
    }
  };

  const handleDragStart = (item: AssetItem) => {
    console.log("Dragging", item);
  };

  const handleAddItem = (item: AssetItem) => {
      // Logic to place item on the timeline
      const newTrack: TrackItem = {
          ...item,
          timelineId: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          startTime: currentTime, // Place at playhead
          trackIndex: item.type === 'audio' ? 1 : item.type === 'text' ? 2 : 0, // Simple layer logic
          opacity: 100,
          scale: 100,
          rotation: 0,
          x: 0,
          y: 0,
          keyframes: []
      };
      
      setTracks(prev => [...prev, newTrack]);
      setSelectedTrackId(newTrack.timelineId); // Auto select new item
      
      const itemDuration = item.duration || 5;
      if (currentTime + itemDuration > duration) {
          setDuration(Math.max(duration, currentTime + itemDuration + 5));
      }
  };

  const handleSeek = (time: number) => {
      setCurrentTime(time);
  };

  const togglePlayback = () => {
      setIsPlaying(!isPlaying);
  };

  // --- Animation / Property Logic ---

  const getSelectedTrack = () => tracks.find(t => t.timelineId === selectedTrackId);

  const updateTrackProperty = (property: 'opacity' | 'scale' | 'rotation' | 'x' | 'y', value: number) => {
    setTracks(prev => prev.map(t => {
      if (t.timelineId === selectedTrackId) {
        return { ...t, [property]: value };
      }
      return t;
    }));
  };

  const addKeyframe = (property: 'opacity' | 'scale' | 'rotation' | 'x' | 'y') => {
    const track = getSelectedTrack();
    if (!track) return;
    
    const relativeTime = Math.max(0, currentTime - track.startTime);
    // Don't add keyframes outside clip bounds
    if (relativeTime > (track.duration || 5)) return;

    const currentVal = track[property] ?? (property === 'scale' || property === 'opacity' ? 100 : 0);

    const newKeyframe: Keyframe = {
      id: `kf-${Date.now()}`,
      time: relativeTime,
      property,
      value: currentVal
    };

    setTracks(prev => prev.map(t => {
      if (t.timelineId === selectedTrackId) {
        const existingKeyframes = t.keyframes || [];
        // Remove existing keyframe for same property at similar time (debounce)
        const filtered = existingKeyframes.filter(k => k.property !== property || Math.abs(k.time - relativeTime) > 0.1);
        return { ...t, keyframes: [...filtered, newKeyframe].sort((a, b) => a.time - b.time) };
      }
      return t;
    }));
  };

  const removeKeyframe = (keyframeId: string) => {
    setTracks(prev => prev.map(t => {
      if (t.timelineId === selectedTrackId) {
        return { ...t, keyframes: (t.keyframes || []).filter(k => k.id !== keyframeId) };
      }
      return t;
    }));
  };

  // Helper to interpolate current value for UI display in properties panel
  const getCurrentValue = (track: TrackItem, property: 'opacity' | 'scale' | 'rotation' | 'x' | 'y') => {
    const relativeTime = currentTime - track.startTime;
    const keyframes = (track.keyframes || []).filter(k => k.property === property).sort((a, b) => a.time - b.time);

    if (keyframes.length === 0) {
      return track[property] ?? (property === 'scale' || property === 'opacity' ? 100 : 0);
    }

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
    return track[property] ?? 0;
  };

  const selectedTrack = getSelectedTrack();

  const renderPropertyControl = (label: string, property: 'opacity' | 'scale' | 'rotation' | 'x' | 'y', min: number, max: number, step: number = 1) => {
    if (!selectedTrack) return null;
    
    // Check if we are "on" a keyframe (visually close)
    const relativeTime = currentTime - selectedTrack.startTime;
    const nearbyKeyframe = (selectedTrack.keyframes || []).find(k => k.property === property && Math.abs(k.time - relativeTime) < 0.1);
    const hasKeyframes = (selectedTrack.keyframes || []).some(k => k.property === property);
    const currentValue = getCurrentValue(selectedTrack, property);

    return (
      <div className="bg-[#262626] p-3 rounded border border-[#333] mb-3">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-gray-400 font-medium uppercase">{label}</label>
          <button 
            onClick={() => nearbyKeyframe ? removeKeyframe(nearbyKeyframe.id) : addKeyframe(property)}
            className={`p-1 rounded transition-colors ${nearbyKeyframe ? 'text-indigo-400 bg-indigo-400/10' : 'text-gray-500 hover:text-white'}`}
            title={nearbyKeyframe ? "Remove Keyframe" : "Add Keyframe"}
          >
            <Diamond size={14} fill={nearbyKeyframe ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="flex items-center space-x-3">
          <input 
            type="range" 
            min={min} 
            max={max} 
            step={step}
            value={currentValue}
            onChange={(e) => {
               const val = parseFloat(e.target.value);
               if (nearbyKeyframe) {
                  // Update existing keyframe
                   setTracks(prev => prev.map(t => {
                      if (t.timelineId === selectedTrackId) {
                         const newKfs = t.keyframes!.map(k => k.id === nearbyKeyframe.id ? { ...k, value: val } : k);
                         return { ...t, keyframes: newKfs };
                      }
                      return t;
                   }));
               } else {
                 updateTrackProperty(property, val);
               }
            }}
            className="flex-1 accent-indigo-500 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer" 
          />
          <input 
            type="number" 
            value={Math.round(currentValue)}
            onChange={(e) => updateTrackProperty(property, parseFloat(e.target.value))}
            className="w-12 bg-[#121212] border border-[#333] p-1 text-xs rounded text-right focus:border-indigo-500 outline-none" 
          />
        </div>
        {hasKeyframes && (
          <div className="mt-1 flex justify-between text-[9px] text-indigo-400">
             <span>Keyframes Active</span>
             <span>{selectedTrack.keyframes?.filter(k => k.property === property).length} points</span>
          </div>
        )}
      </div>
    );
  };

  // --- Render ---

  if (currentScreen === 'splash') {
    return <SplashScreen onFinish={() => setCurrentScreen('welcome')} />;
  }

  if (currentScreen === 'welcome') {
    return <WelcomeScreen onCreateProject={handleStartProject} />;
  }

  return (
    <div className="flex flex-col h-screen bg-[#121212] text-gray-200">
      {/* Top Header */}
      <header className="h-14 bg-[#121212] border-b border-[#262626] flex items-center justify-between px-4 z-30 shrink-0">
        <div className="flex items-center space-x-4">
           <button onClick={() => setCurrentScreen('welcome')} className="p-1.5 hover:bg-[#262626] rounded-full text-gray-400 transition-colors">
              <ArrowLeft size={20} />
           </button>
           <div className="flex items-center space-x-2">
             <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Play size={16} fill="white" className="text-white ml-0.5" />
             </div>
             <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">Reelo</span>
           </div>
           <div className="h-4 w-[1px] bg-gray-700"></div>
           <div className="text-sm text-gray-400 hover:text-white cursor-pointer hover:bg-[#262626] px-2 py-1 rounded transition-colors">
              My Awesome Project
           </div>
        </div>
        
        <div className="flex items-center space-x-3">
           <div className="px-3 py-1 rounded bg-yellow-500/10 text-yellow-500 text-xs font-medium border border-yellow-500/20">
             Pro Plan
           </div>
           <button 
             onClick={() => setShowExport(true)}
             className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-all shadow-lg shadow-indigo-500/20"
           >
             <Upload size={16} />
             <span>Export</span>
           </button>
           <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 cursor-pointer border-2 border-[#121212] ring-2 ring-gray-700"></div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeMode={activeMode} onModeChange={handleModeChange} />
        
        <Drawer 
            mode={activeMode} 
            onDragStart={handleDragStart} 
            onAdd={handleAddItem}
            onUpdateBackground={setCanvasColor}
            onToggleCaptions={setShowCaptions}
        />
        
        <div className="flex-1 flex flex-col min-w-0 relative">
          <div className="flex-1 relative overflow-hidden flex flex-col">
             <PreviewPlayer 
                tracks={tracks}
                currentTime={currentTime}
                duration={duration}
                isPlaying={isPlaying}
                onTogglePlay={togglePlayback}
                backgroundColor={canvasColor}
                aspectRatio={aspectRatio}
                showCaptions={showCaptions}
                onAspectRatioChange={setAspectRatio}
                selectedTrackId={selectedTrackId}
                onSelectTrack={setSelectedTrackId}
            />
          </div>

          {/* Timeline Resize Handle */}
          <div 
             className="h-2 bg-[#1a1a1a] hover:bg-indigo-600/50 cursor-row-resize z-40 w-full flex items-center justify-center transition-colors border-y border-[#262626] group"
             onMouseDown={(e) => {
                isResizingTimeline.current = true;
                document.body.style.cursor = 'row-resize';
             }}
          >
             <GripHorizontal size={14} className="text-gray-600 group-hover:text-white" />
          </div>

          <div style={{ height: `${timelineHeight}px` }} className="shrink-0 relative z-30 transition-all duration-75 ease-linear">
             <Timeline 
                tracks={tracks} 
                currentTime={currentTime} 
                duration={duration} 
                onSeek={handleSeek}
                isPlaying={isPlaying}
                selectedTrackId={selectedTrackId}
                onSelectTrack={setSelectedTrackId}
            />
          </div>
        </div>
        
        {/* Right Property Panel (Animation & Keyframes) */}
        <div className={`w-72 bg-[#1a1a1a] border-l border-[#262626] flex flex-col transition-all duration-300 ${selectedTrack ? 'translate-x-0' : 'translate-x-full absolute right-0 h-full'}`}>
           {selectedTrack ? (
             <>
               <div className="p-4 border-b border-[#262626] bg-[#1a1a1a]">
                  <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">Properties</h3>
                  <div className="font-medium text-white truncate">{selectedTrack.title}</div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                  {/* Transform Controls */}
                  <div className="mb-6">
                    <h4 className="text-xs font-semibold text-gray-300 mb-3 flex items-center">
                       <RefreshCcw size={12} className="mr-2" /> Transform & Motion
                    </h4>
                    {renderPropertyControl('Scale (%)', 'scale', 0, 300)}
                    {renderPropertyControl('Position X', 'x', -500, 500)}
                    {renderPropertyControl('Position Y', 'y', -500, 500)}
                    {renderPropertyControl('Rotation (deg)', 'rotation', -360, 360)}
                    {renderPropertyControl('Opacity (%)', 'opacity', 0, 100)}
                  </div>
                  
                  {/* Info Box */}
                  <div className="bg-indigo-500/10 border border-indigo-500/30 p-3 rounded text-[10px] text-indigo-300">
                    <p className="flex items-start">
                      <Diamond size={12} className="mr-1 mt-0.5 flex-shrink-0" />
                      Tip: Move the playhead to a new time and click the diamond icon to add a keyframe. The values will animate between keyframes.
                    </p>
                  </div>
               </div>
               
               <div className="p-4 border-t border-[#262626] bg-[#1a1a1a]">
                 <button 
                    onClick={() => {
                        setTracks(prev => prev.filter(t => t.timelineId !== selectedTrackId));
                        setSelectedTrackId(null);
                    }}
                    className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded border border-red-500/30 flex items-center justify-center space-x-2 text-xs font-medium transition-colors"
                 >
                    <Trash2 size={14} />
                    <span>Delete Clip</span>
                 </button>
               </div>
             </>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8 text-center">
                <div className="w-16 h-16 bg-[#262626] rounded-full flex items-center justify-center mb-4">
                  <RefreshCcw size={24} className="opacity-20" />
                </div>
                <p className="text-sm">Select a clip on the timeline to edit properties and animations.</p>
             </div>
           )}
        </div>
      </div>

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
      
      {showExport && (
        <ExportModal 
          isOpen={showExport} 
          onClose={() => setShowExport(false)} 
          duration={duration} 
          aspectRatio={aspectRatio}
        />
      )}
    </div>
  );
}

export default App;
