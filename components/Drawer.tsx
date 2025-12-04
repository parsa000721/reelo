import React, { useState, useEffect } from 'react';
import { EditorMode, AssetItem } from '../types';
import { 
  MOCK_TEMPLATES, 
  SAMPLE_MEDIA, 
  SUPPORTED_LANGUAGES, 
  AI_VOICES, 
  MOCK_BRAND_KIT,
  MOCK_TRANSITIONS,
  TEXT_CATEGORIES,
  AUDIO_CATEGORIES,
  VISUAL_CATEGORIES,
  BACKGROUND_PATTERNS
} from '../constants';
import { 
  Search, Plus, Play, Mic, Wand2, Briefcase, Video, 
  Monitor, Camera, Music, ArrowLeft, Layers, 
  Captions, Palette, MonitorPlay, Image as ImageIcon, Smile, FileVideo, Disc
} from 'lucide-react';
import { generateSpeech, decodeAudioData } from '../services/geminiService';

interface DrawerProps {
  mode: EditorMode;
  onDragStart: (item: AssetItem) => void;
  onAdd: (item: AssetItem) => void;
  onUpdateBackground: (color: string) => void;
  onToggleCaptions: (enabled: boolean) => void;
}

const Drawer: React.FC<DrawerProps> = ({ mode, onDragStart, onAdd, onUpdateBackground, onToggleCaptions }) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // TTS State
  const [ttsText, setTtsText] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState(SUPPORTED_LANGUAGES[0]);
  const [selectedVoice, setSelectedVoice] = useState(AI_VOICES[0].name);
  const [isGeneratingTTS, setIsGeneratingTTS] = useState(false);
  const [generatedAudio, setGeneratedAudio] = useState<string | null>(null);

  // Sub-mode navigation for Content Library
  const [libraryTab, setLibraryTab] = useState<'audio' | 'visual'>('visual');
  const [visualCategory, setVisualCategory] = useState('All');
  const [audioCategory, setAudioCategory] = useState('All');
  
  const [displayLimit, setDisplayLimit] = useState(20);
  const [recordTool, setRecordTool] = useState<string | null>(null);

  useEffect(() => {
    setSearchQuery('');
    setRecordTool(null);
    setDisplayLimit(20);
    setVisualCategory('All');
    setAudioCategory('All');
  }, [mode]);

  useEffect(() => {
    setDisplayLimit(20);
  }, [libraryTab, visualCategory, audioCategory]);

  const handleGenerateTTS = async () => {
    if (!ttsText) return;
    setIsGeneratingTTS(true);
    try {
      const audioData = await generateSpeech(ttsText, selectedVoice);
      if (audioData) {
        setGeneratedAudio(audioData);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to generate speech. Check API Key.");
    } finally {
      setIsGeneratingTTS(false);
    }
  };

  const handleAddGeneratedAudio = () => {
    if (generatedAudio) {
      onAdd({
        id: `tts-${Date.now()}-${Math.random().toString(36).substring(7)}`,
        type: 'audio',
        url: `data:audio/mp3;base64,${generatedAudio}`,
        title: `TTS: ${ttsText.slice(0, 15)}...`,
        duration: 5
      });
    }
  };

  const playGeneratedAudio = async () => {
    if (!generatedAudio) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const buffer = await decodeAudioData(generatedAudio, ctx);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch (e) {
      console.error("Audio playback error", e);
    }
  };

  const renderTTS = () => (
    <div className="h-full flex flex-col animate-in slide-in-from-right duration-200">
      <div className="flex items-center mb-4">
        <button onClick={() => setRecordTool(null)} className="mr-2 p-1 hover:bg-gray-700 rounded">
           <ArrowLeft size={18} />
        </button>
        <h2 className="text-xl font-bold">Text to Speech</h2>
      </div>
      <div className="space-y-4 overflow-y-auto pr-2 pb-4 flex-1">
        <div>
          <label className="text-xs text-gray-400 block mb-1">Language (50+)</label>
          <select 
            className="w-full bg-[#262626] text-white p-2 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Voice</label>
          <div className="grid grid-cols-2 gap-2">
            {AI_VOICES.map(voice => (
              <button
                key={voice.name}
                onClick={() => setSelectedVoice(voice.name)}
                className={`p-2 rounded text-sm text-left border ${selectedVoice === voice.name ? 'border-indigo-500 bg-indigo-500/10 text-white' : 'border-[#262626] bg-[#262626] text-gray-400 hover:border-gray-500'}`}
              >
                <div className="font-medium">{voice.name}</div>
                <div className="text-[10px] opacity-70">{voice.gender}</div>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">Script</label>
          <textarea 
            className="w-full h-32 bg-[#262626] text-white p-3 rounded text-sm focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
            placeholder="Type what you want the AI to say..."
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
          ></textarea>
        </div>
        <div className="pt-2">
          <button 
            onClick={handleGenerateTTS}
            disabled={isGeneratingTTS || !ttsText}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded font-medium flex items-center justify-center space-x-2 transition-colors"
          >
            {isGeneratingTTS ? <Wand2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
            <span>{isGeneratingTTS ? 'Generating...' : 'Generate Voice'}</span>
          </button>
        </div>
        {generatedAudio && (
          <div className="bg-[#262626] p-3 rounded border border-gray-700 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-indigo-400 font-medium">Preview Ready</span>
              <button onClick={playGeneratedAudio} className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded-full text-white transition-colors">
                <Play size={14} fill="white" />
              </button>
            </div>
            <button onClick={handleAddGeneratedAudio} className="w-full mt-3 py-1.5 text-xs border border-indigo-500 text-indigo-400 hover:bg-indigo-500/10 rounded flex items-center justify-center space-x-1">
              <Plus size={14} /><span>Add to Timeline</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    switch (mode) {
      case EditorMode.MEDIA:
        return (
          <div className="p-4 h-full flex flex-col">
            <h2 className="text-xl font-bold mb-4">Your Media</h2>
            <div className="mb-4">
              <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-600 rounded-lg hover:border-indigo-500 hover:bg-[#262626] cursor-pointer transition-colors">
                <Plus size={24} className="text-gray-400 mb-1" />
                <span className="text-sm text-gray-400">Import Media</span>
                <input type="file" className="hidden" multiple accept="video/*,image/*,audio/*" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 overflow-y-auto">
              {SAMPLE_MEDIA.map((media) => (
                <div 
                  key={media.id} 
                  draggable
                  onDragStart={() => onDragStart(media as AssetItem)}
                  className="group relative aspect-video bg-gray-800 rounded overflow-hidden cursor-grab active:cursor-grabbing hover:ring-2 hover:ring-indigo-500"
                >
                  {media.type === 'video' || media.type === 'image' ? (
                     <img src={media.url} alt={media.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-700">
                      <Music size={24} />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1 text-xs truncate">
                    {media.title}
                  </div>
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                        onClick={() => onAdd({ ...media, id: `${media.id}-${Date.now()}` } as AssetItem)}
                        className="bg-indigo-600 p-1.5 rounded-full hover:bg-indigo-500 text-white shadow-lg"
                    >
                        <Plus size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case EditorMode.RECORD:
        if (recordTool === 'tts') return <div className="p-4 h-full">{renderTTS()}</div>;
        
        return (
          <div className="p-4 flex flex-col h-full overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Record & Create</h2>
            <div className="grid grid-cols-2 gap-3">
               <button 
                 onClick={() => onAdd({
                    id: `rec-sc-${Date.now()}`,
                    type: 'image', // Changed to image for mock compatibility
                    url: 'https://picsum.photos/800/450?random=sc',
                    title: 'Screen & Cam Rec',
                    duration: 10
                 })}
                 className="p-4 bg-[#262626] hover:bg-gray-700 rounded-lg flex flex-col items-center justify-center text-center space-y-2 border border-gray-800 transition-colors h-32"
               >
                 <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center">
                    <MonitorPlay size={20} />
                 </div>
                 <span className="text-xs font-medium">Screen & Camera</span>
               </button>
               <button 
                 onClick={() => onAdd({
                    id: `rec-cam-${Date.now()}`,
                    type: 'image', // Changed to image for mock compatibility
                    url: 'https://picsum.photos/800/450?random=cam',
                    title: 'Camera Recording',
                    duration: 10
                 })}
                 className="p-4 bg-[#262626] hover:bg-gray-700 rounded-lg flex flex-col items-center justify-center text-center space-y-2 border border-gray-800 transition-colors h-32"
               >
                 <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center">
                    <Camera size={20} />
                 </div>
                 <span className="text-xs font-medium">Camera</span>
               </button>
               <button 
                 onClick={() => onAdd({
                    id: `rec-screen-${Date.now()}`,
                    type: 'image', // Changed to image for mock compatibility
                    url: 'https://picsum.photos/800/450?random=scr',
                    title: 'Screen Recording',
                    duration: 10
                 })}
                 className="p-4 bg-[#262626] hover:bg-gray-700 rounded-lg flex flex-col items-center justify-center text-center space-y-2 border border-gray-800 transition-colors h-32"
               >
                 <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center">
                    <Monitor size={20} />
                 </div>
                 <span className="text-xs font-medium">Screen</span>
               </button>
               <button 
                 onClick={() => onAdd({
                    id: `rec-aud-${Date.now()}`,
                    type: 'audio',
                    url: '#',
                    title: 'Voice Recording',
                    duration: 10
                 })}
                 className="p-4 bg-[#262626] hover:bg-gray-700 rounded-lg flex flex-col items-center justify-center text-center space-y-2 border border-gray-800 transition-colors h-32"
               >
                 <div className="w-10 h-10 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center">
                    <Mic size={20} />
                 </div>
                 <span className="text-xs font-medium">Audio</span>
               </button>
               <button 
                 onClick={() => setRecordTool('tts')}
                 className="col-span-2 p-4 bg-[#262626] hover:bg-gray-700 rounded-lg flex flex-row items-center justify-between px-6 border border-gray-800 transition-colors h-20"
               >
                 <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-500 flex items-center justify-center">
                        <Wand2 size={20} />
                    </div>
                    <div className="text-left">
                        <div className="text-sm font-medium">Text to Speech</div>
                        <div className="text-xs text-gray-500">Generate AI voiceovers</div>
                    </div>
                 </div>
                 <ArrowLeft size={16} className="rotate-180 text-gray-500" />
               </button>
            </div>
          </div>
        );

      case EditorMode.CONTENT_LIBRARY:
        const currentCategories = libraryTab === 'visual' ? VISUAL_CATEGORIES : AUDIO_CATEGORIES;
        const currentSelectedCategory = libraryTab === 'visual' ? visualCategory : audioCategory;
        
        let itemsToDisplay: any[] = [];
        if (currentSelectedCategory === 'All') {
            currentCategories.forEach(cat => {
                if (cat.name !== 'All') {
                    itemsToDisplay = [...itemsToDisplay, ...cat.items.slice(0, 5)];
                }
            });
        } else {
            const cat = currentCategories.find(c => c.name === currentSelectedCategory);
            itemsToDisplay = cat ? cat.items : [];
        }

        const limitedItems = itemsToDisplay.slice(0, displayLimit);

        return (
          <div className="flex flex-col h-full">
            <div className="p-4 pb-0">
               <h2 className="text-xl font-bold mb-4">Content Library</h2>
               <div className="flex bg-[#262626] p-1 rounded mb-4">
                 <button 
                   onClick={() => setLibraryTab('visual')}
                   className={`flex-1 py-1 text-xs font-medium rounded transition-colors ${libraryTab === 'visual' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
                 >Visuals</button>
                 <button 
                    onClick={() => setLibraryTab('audio')}
                    className={`flex-1 py-1 text-xs font-medium rounded transition-colors ${libraryTab === 'audio' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
                 >Audio</button>
               </div>
               
               <div className="flex space-x-2 overflow-x-auto pb-2 mb-2 custom-scrollbar">
                 {currentCategories.map(cat => (
                   <button 
                     key={cat.name}
                     onClick={() => libraryTab === 'visual' ? setVisualCategory(cat.name) : setAudioCategory(cat.name)}
                     className={`px-3 py-1 rounded-full text-[10px] whitespace-nowrap border transition-colors ${
                       (libraryTab === 'visual' ? visualCategory : audioCategory) === cat.name
                         ? 'bg-white text-black border-white' 
                         : 'bg-transparent text-gray-400 border-gray-700 hover:border-gray-500'
                     }`}
                   >
                     {cat.name}
                   </button>
                 ))}
               </div>

               <div className="relative mb-4">
                 <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                 <input 
                   type="text" 
                   placeholder={`Search ${libraryTab === 'visual' ? visualCategory : audioCategory}...`}
                   className="w-full bg-[#262626] text-white pl-9 pr-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                 />
               </div>
            </div>

            <div 
                className="flex-1 overflow-y-auto p-4 pt-0"
                onScroll={(e) => {
                    const target = e.target as HTMLDivElement;
                    if (target.scrollHeight - target.scrollTop === target.clientHeight) {
                        setDisplayLimit(prev => prev + 20);
                    }
                }}
            >
               <div className="grid grid-cols-2 gap-2">
                  {limitedItems.map((item, i) => (
                    <div key={`${item.id}-${i}`} className="bg-gray-800 rounded overflow-hidden group relative cursor-pointer hover:ring-2 ring-indigo-500">
                       <div className="aspect-square flex items-center justify-center bg-gray-900 overflow-hidden">
                          {item.type === 'image' || item.type === 'sticker' || item.type === 'shape' || item.type === 'emoji' || item.type === 'gif' || item.type === 'video' ? (
                            <img src={item.url} className={`object-cover ${item.type === 'emoji' ? 'w-1/2 h-1/2' : 'w-full h-full'}`} alt={item.title} loading="lazy" />
                          ) : (
                            <div className="flex flex-col items-center">
                                <Music className="text-gray-600 group-hover:text-indigo-400 mb-2" size={32} />
                                <Disc className="text-gray-700 animate-spin-slow" size={24} />
                            </div>
                          )}
                       </div>
                       <div className="p-2">
                         <div className="text-xs font-medium truncate text-gray-300 group-hover:text-white">
                           {item.title}
                         </div>
                       </div>
                       <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <button 
                             onClick={() => onAdd({
                               ...item,
                               id: `${item.id}-${Date.now()}`
                             })}
                             className="bg-indigo-600 p-1.5 rounded-full hover:bg-indigo-500 text-white shadow-lg"
                          >
                             <Plus size={16} />
                          </button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        );

      case EditorMode.TEMPLATES:
        const filteredTemplates = searchQuery 
            ? MOCK_TEMPLATES.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
            : MOCK_TEMPLATES;
        const visibleTemplates = filteredTemplates.slice(0, displayLimit);

        return (
          <div className="p-4 h-full flex flex-col">
            <h2 className="text-xl font-bold mb-4">Templates (2000+)</h2>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
              <input 
                type="text" 
                placeholder="Search templates..." 
                className="w-full bg-[#262626] text-white pl-9 pr-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div 
                className="flex-1 overflow-y-auto pr-1"
                onScroll={(e) => {
                    const target = e.target as HTMLDivElement;
                    if (target.scrollHeight - target.scrollTop <= target.clientHeight + 50) {
                        setDisplayLimit(prev => prev + 20);
                    }
                }}
            >
               <div className="grid grid-cols-2 gap-3 mb-6">
                 {visibleTemplates.map((tmpl) => (
                   <div key={tmpl.id} className="group relative cursor-pointer">
                     <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden relative">
                       <img src={tmpl.thumbnail} alt={tmpl.title} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300" loading="lazy" />
                       <span className="absolute bottom-1 right-1 bg-black/70 px-1 rounded text-[10px]">{tmpl.duration}</span>
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button className="bg-white text-black p-1.5 rounded-full" onClick={() => onAdd({
                               id: `tmpl-${tmpl.id}-${Date.now()}`,
                               type: 'image', // Use image type for templates to render correctly
                               url: tmpl.thumbnail,
                               title: tmpl.title,
                               duration: 5
                          })}>
                            <Plus size={16} />
                          </button>
                       </div>
                     </div>
                     <h3 className="text-xs mt-1 text-gray-300 group-hover:text-white truncate">{tmpl.title}</h3>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        );

      case EditorMode.TEXT:
        return (
          <div className="p-4 h-full flex flex-col overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Text</h2>
            <div className="space-y-6">
               {TEXT_CATEGORIES.map((cat, idx) => (
                 <div key={idx}>
                    <div className="flex justify-between items-end mb-2">
                       <h3 className="text-sm font-bold text-gray-200">{cat.name}</h3>
                       <span className="text-[10px] text-indigo-400 cursor-pointer hover:underline">See all ({cat.count})</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                       {Array.from({length: Math.min(4, cat.count)}).map((_, i) => (
                         <div 
                            key={i} 
                            onClick={() => onAdd({
                                id: `txt-${cat.name}-${i}-${Date.now()}`,
                                type: 'text',
                                url: '',
                                title: `${cat.name} ${i+1}`,
                                duration: 5
                            })}
                            className="bg-[#262626] h-16 rounded border border-gray-700 hover:border-indigo-500 flex items-center justify-center cursor-pointer group relative overflow-hidden"
                         >
                            <span className={`text-gray-300 group-hover:text-white z-10 ${idx === 0 ? 'font-sans' : idx === 1 ? 'font-serif italic' : 'font-bold'}`}>Sample</span>
                            <div className="absolute right-1 bottom-1 opacity-0 group-hover:opacity-100 z-20"><Plus size={14} className="text-indigo-400" /></div>
                         </div>
                       ))}
                    </div>
                 </div>
               ))}
            </div>
          </div>
        );

      case EditorMode.CAPTIONS:
        return (
          <div className="p-4 h-full flex flex-col">
             <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
               <Captions size={20} className="text-indigo-400" />
               <span>Captions</span>
             </h2>
             <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
               <div className="bg-[#262626] p-4 rounded-full">
                 <Wand2 size={32} className="text-indigo-500" />
               </div>
               <p className="text-sm text-gray-400">
                 Automatically generate captions from your audio using AI.
               </p>
               <button 
                  onClick={() => onToggleCaptions(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-full text-sm font-medium"
                >
                 Turn on Auto-Captions
               </button>
             </div>
          </div>
        );

      case EditorMode.BACKGROUND:
         return (
            <div className="p-4 h-full flex flex-col overflow-y-auto">
               <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
                 <Palette size={20} className="text-indigo-400" />
                 <span>Background</span>
               </h2>
               <div className="grid grid-cols-3 gap-2">
                  {['#000000', '#ffffff', '#ef4444', '#22c55e', '#3b82f6', '#eab308', '#d946ef', '#06b6d4'].map(color => (
                     <div 
                       key={color} 
                       className="aspect-square rounded border border-gray-700 cursor-pointer hover:scale-105 transition-transform shadow-sm"
                       style={{ backgroundColor: color }}
                       onClick={() => onUpdateBackground(color)}
                     />
                  ))}
               </div>
               <h3 className="font-bold text-sm mt-6 mb-3">Patterns & Textures ({BACKGROUND_PATTERNS.length})</h3>
               <div className="grid grid-cols-2 gap-2">
                   {BACKGROUND_PATTERNS.slice(0, 20).map((item, i) => (
                      <div key={item.id} className="aspect-video bg-gray-800 rounded overflow-hidden cursor-pointer hover:ring-2 ring-indigo-500 relative group"
                        onClick={() => onAdd({
                            ...item,
                            id: `${item.id}-${Date.now()}`
                        })}
                      >
                         <img src={item.url} className="w-full h-full object-cover" alt="pattern" />
                         <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Plus className="text-white" />
                         </div>
                      </div>
                   ))}
               </div>
            </div>
         );

      case EditorMode.TRANSITIONS:
        return (
          <div className="p-4 h-full flex flex-col overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Transitions</h2>
            <div className="space-y-6">
              {['Fades & Blurs', 'Wipes', 'Zoom & Spins', 'Pushes', 'Cartoon', 'Glitches', '3D'].map((catName) => {
                 const catTrans = MOCK_TRANSITIONS.filter(t => t.category === catName);
                 return (
                  <div key={catName}>
                     <div className="flex justify-between items-center mb-2">
                        <h3 className="text-sm font-bold text-gray-200">{catName}</h3>
                        <span className="text-[10px] text-gray-500">{catTrans.length} items</span>
                     </div>
                     <div className="grid grid-cols-3 gap-2">
                       {catTrans.slice(0, 6).map((t, i) => (
                         <div 
                            key={i} 
                            onClick={() => onAdd({
                                id: `trans-${t.id}-${Date.now()}`,
                                type: 'transition',
                                url: '',
                                title: t.title,
                                duration: 1
                            })}
                            className="aspect-square bg-[#262626] rounded hover:bg-gray-700 flex flex-col items-center justify-center cursor-pointer border border-transparent hover:border-indigo-500 transition-all group"
                         >
                            <Layers size={20} className="text-gray-400 mb-1 group-hover:text-indigo-400" />
                            <span className="text-[10px] text-gray-400 text-center px-1 truncate w-full">{t.title.split(' ').slice(1).join(' ')}</span>
                         </div>
                       ))}
                     </div>
                  </div>
                 )
              })}
            </div>
          </div>
        );

      case EditorMode.BRAND_KIT:
        return (
          <div className="p-4 h-full overflow-y-auto">
             <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
               <Briefcase size={20} className="text-indigo-400" />
               <span>Brand Kit</span>
             </h2>
             <div className="space-y-6">
                <div className="bg-[#262626] p-4 rounded-lg border border-gray-800">
                  <h3 className="font-semibold text-sm mb-2">Colors</h3>
                  <div className="flex flex-wrap gap-3">
                    {MOCK_BRAND_KIT.colors.map((c, i) => (
                      <div 
                        key={i} 
                        className="w-10 h-10 rounded-full cursor-pointer ring-2 ring-offset-2 ring-offset-[#262626] ring-transparent hover:ring-white transition-all shadow-lg" 
                        style={{ backgroundColor: c.hex }}
                        onClick={() => onUpdateBackground(c.hex)}
                        title={`Set background to ${c.name}`}
                      ></div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-[#262626] p-4 rounded-lg border border-gray-800">
                  <h3 className="font-semibold text-sm mb-2">Fonts</h3>
                  <div className="space-y-2">
                     {MOCK_BRAND_KIT.fonts.map((f, i) => (
                       <div 
                         key={i} 
                         className="flex items-center justify-between bg-gray-800 p-3 rounded hover:bg-gray-700 cursor-pointer"
                         onClick={() => onAdd({
                            id: `brand-font-${i}-${Date.now()}`,
                            type: 'text',
                            url: '',
                            title: f.family,
                            duration: 5,
                            fontFamily: f.family
                         })}
                       >
                          <span className="text-sm font-medium" style={{ fontFamily: f.family }}>{f.family}</span>
                          <div className="flex items-center space-x-2">
                             <span className="text-base text-gray-500 font-serif">Aa</span>
                             <Plus size={14} className="text-indigo-400" />
                          </div>
                       </div>
                     ))}
                  </div>
                </div>

                <div className="bg-[#262626] p-4 rounded-lg border border-gray-800">
                  <h3 className="font-semibold text-sm mb-2">Logos</h3>
                  <div className="grid grid-cols-3 gap-2">
                     {MOCK_BRAND_KIT.logos.map((logoUrl, i) => (
                       <div 
                         key={i} 
                         className="aspect-square bg-gray-800 rounded p-2 flex items-center justify-center cursor-pointer hover:ring-2 ring-indigo-500 relative group"
                         onClick={() => onAdd({
                            id: `brand-logo-${i}-${Date.now()}`,
                            type: 'image',
                            url: logoUrl,
                            title: `Brand Logo ${i+1}`,
                            duration: 5,
                            category: 'Logo'
                         })}
                       >
                          <img src={logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                             <Plus className="text-white" size={16} />
                          </div>
                       </div>
                     ))}
                  </div>
                </div>
             </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-500 flex-col p-6 text-center">
            <Wand2 size={48} className="mb-4 opacity-20" />
            <h3 className="text-lg font-medium text-gray-400">Select a tool</h3>
          </div>
        );
    }
  };

  return (
    <div className="w-80 bg-[#1e1e1e] border-r border-[#262626] flex flex-col h-full animate-in slide-in-from-left duration-200 shadow-xl z-10">
      {renderContent()}
    </div>
  );
};

export default Drawer;