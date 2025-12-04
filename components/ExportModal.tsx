import React, { useState, useEffect } from 'react';
import { X, Download, Share2, FileVideo, CheckCircle, Smartphone, Youtube, Twitter, Facebook, Instagram, Film, Music } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  duration: number; // Video duration in seconds
  aspectRatio: string;
}

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, duration, aspectRatio }) => {
  const [activeTab, setActiveTab] = useState<'video' | 'social' | 'audio'>('video');
  const [fileName, setFileName] = useState('My Awesome Video');
  const [resolution, setResolution] = useState('1080p');
  const [frameRate, setFrameRate] = useState('30');
  const [format, setFormat] = useState('mp4');
  const [quality, setQuality] = useState('high');
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
      setProgress(0);
      setIsExporting(false);
      setShowSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // File size estimation logic
  const calculateFileSize = () => {
    // Base bitrate in Mbps
    let bitrate = 0;
    switch (resolution) {
      case '480p': bitrate = 2; break;
      case '720p': bitrate = 5; break;
      case '1080p': bitrate = 10; break;
      case '2k': bitrate = 20; break;
      case '4k': bitrate = 45; break;
      default: bitrate = 10;
    }

    // Adjust for frame rate
    if (frameRate === '60') bitrate *= 1.5;
    
    // Adjust for quality setting
    if (quality === 'low') bitrate *= 0.6;
    if (quality === 'medium') bitrate *= 0.8;
    if (quality === 'pro') bitrate *= 1.5;

    // Size in Megabytes = (Bitrate Mbps / 8) * Duration seconds
    const sizeMB = (bitrate / 8) * duration;
    
    // Format adjustment (GIF is inefficient)
    if (format === 'gif') return (sizeMB * 3).toFixed(1);
    if (format === 'mp3') return (duration * 0.15).toFixed(1); // Approx 192kbps

    return sizeMB.toFixed(1);
  };

  const estimatedSize = calculateFileSize();

  const handleExport = () => {
    setIsExporting(true);
    // Simulate export process
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 5;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setTimeout(() => {
           setIsExporting(false);
           setShowSuccess(true);
        }, 500);
      }
      setProgress(currentProgress);
    }, 200);
  };

  const SocialPreset = ({ icon: Icon, name, specs, onClick }: any) => (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center p-4 bg-[#262626] border border-[#333] hover:border-indigo-500 hover:bg-[#2d2d2d] rounded-lg transition-all group"
    >
      <div className="w-10 h-10 rounded-full bg-gray-800 group-hover:bg-indigo-500/20 flex items-center justify-center mb-2 text-gray-400 group-hover:text-indigo-400">
        <Icon size={20} />
      </div>
      <span className="text-xs font-bold text-gray-200">{name}</span>
      <span className="text-[10px] text-gray-500 mt-1">{specs}</span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#1e1e1e] w-[800px] h-[600px] rounded-xl border border-[#333] shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#333]">
          <div>
            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Export Video</h2>
            <p className="text-xs text-gray-500 mt-1">Ready to share your masterpiece?</p>
          </div>
          <button onClick={onClose} disabled={isExporting} className="text-gray-400 hover:text-white disabled:opacity-50">
            <X size={24} />
          </button>
        </div>

        {showSuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6">
              <CheckCircle size={40} />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Export Complete!</h3>
            <p className="text-gray-400 mb-8">Your video has been successfully rendered and saved.</p>
            <div className="flex space-x-4">
              <button onClick={() => setShowSuccess(false)} className="px-6 py-2 bg-[#262626] hover:bg-[#333] rounded-lg text-sm text-white border border-[#444]">
                Back to Editor
              </button>
              <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm text-white font-medium flex items-center shadow-lg shadow-indigo-500/20">
                <Download size={16} className="mr-2" /> Download Again
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden">
            {/* Sidebar Tabs */}
            <div className="w-48 bg-[#121212] border-r border-[#262626] p-4 space-y-2">
              <button 
                onClick={() => setActiveTab('video')}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium flex items-center space-x-3 transition-colors ${activeTab === 'video' ? 'bg-[#262626] text-white border border-[#333]' : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'}`}
              >
                <FileVideo size={16} /> <span>Video</span>
              </button>
              <button 
                onClick={() => setActiveTab('social')}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium flex items-center space-x-3 transition-colors ${activeTab === 'social' ? 'bg-[#262626] text-white border border-[#333]' : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'}`}
              >
                <Share2 size={16} /> <span>Social</span>
              </button>
              <button 
                onClick={() => { setActiveTab('audio'); setFormat('mp3'); }}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium flex items-center space-x-3 transition-colors ${activeTab === 'audio' ? 'bg-[#262626] text-white border border-[#333]' : 'text-gray-400 hover:text-white hover:bg-[#1a1a1a]'}`}
              >
                <Music size={16} /> <span>Audio Only</span>
              </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar relative">
              
              {/* Overlay while exporting */}
              {isExporting && (
                <div className="absolute inset-0 bg-[#121212]/90 z-20 flex flex-col items-center justify-center p-12 backdrop-blur-sm">
                  <div className="w-full max-w-md">
                     <div className="flex justify-between text-sm text-gray-300 mb-2">
                       <span>Rendering...</span>
                       <span>{Math.round(progress)}%</span>
                     </div>
                     <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                       <div className="h-full bg-indigo-500 transition-all duration-200" style={{ width: `${progress}%` }}></div>
                     </div>
                     <p className="text-center text-xs text-gray-500 mt-4">Please do not close this window</p>
                  </div>
                </div>
              )}

              {/* Settings Form */}
              <div className="space-y-6 max-w-lg">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase mb-2">File Name</label>
                  <input 
                    type="text" 
                    value={fileName}
                    onChange={(e) => setFileName(e.target.value)}
                    className="w-full bg-[#262626] border border-[#333] rounded px-3 py-2 text-white text-sm focus:border-indigo-500 outline-none"
                    placeholder="Enter video title"
                  />
                </div>

                {activeTab === 'video' && (
                  <>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Resolution</label>
                        <select 
                          value={resolution}
                          onChange={(e) => setResolution(e.target.value)}
                          className="w-full bg-[#262626] border border-[#333] rounded px-3 py-2 text-white text-sm focus:border-indigo-500 outline-none"
                        >
                          <option value="480p">480p (SD)</option>
                          <option value="720p">720p (HD)</option>
                          <option value="1080p">1080p (Full HD)</option>
                          <option value="2k">1440p (2K)</option>
                          <option value="4k">2160p (4K)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Format</label>
                        <select 
                          value={format}
                          onChange={(e) => setFormat(e.target.value)}
                          className="w-full bg-[#262626] border border-[#333] rounded px-3 py-2 text-white text-sm focus:border-indigo-500 outline-none"
                        >
                          <option value="mp4">MP4 (H.264)</option>
                          <option value="hevc">MP4 (HEVC)</option>
                          <option value="mov">MOV</option>
                          <option value="webm">WebM</option>
                          <option value="gif">GIF</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div>
                        <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Frame Rate</label>
                        <select 
                          value={frameRate}
                          onChange={(e) => setFrameRate(e.target.value)}
                          className="w-full bg-[#262626] border border-[#333] rounded px-3 py-2 text-white text-sm focus:border-indigo-500 outline-none"
                        >
                          <option value="24">24 FPS (Cinematic)</option>
                          <option value="30">30 FPS (Standard)</option>
                          <option value="60">60 FPS (Smooth)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-400 uppercase mb-2">Quality</label>
                        <div className="flex bg-[#262626] rounded border border-[#333] p-1">
                          {['low', 'medium', 'high'].map((q) => (
                             <button 
                                key={q}
                                onClick={() => setQuality(q)}
                                className={`flex-1 text-xs py-1 rounded capitalize ${quality === q ? 'bg-gray-600 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}
                             >
                               {q}
                             </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'social' && (
                  <div className="grid grid-cols-2 gap-3">
                    <SocialPreset 
                      icon={Youtube} name="YouTube" specs="1080p • 16:9" 
                      onClick={() => { setResolution('1080p'); setFrameRate('30'); setFormat('mp4'); }} 
                    />
                    <SocialPreset 
                      icon={Instagram} name="Instagram Reel" specs="1080p • 9:16" 
                      onClick={() => { setResolution('1080p'); setFrameRate('60'); setFormat('mp4'); }} 
                    />
                    <SocialPreset 
                      icon={Smartphone} name="TikTok" specs="1080p • 9:16" 
                      onClick={() => { setResolution('1080p'); setFrameRate('60'); setFormat('mp4'); }} 
                    />
                    <SocialPreset 
                      icon={Twitter} name="Twitter / X" specs="720p • 16:9" 
                      onClick={() => { setResolution('720p'); setFrameRate('30'); setFormat('mp4'); }} 
                    />
                  </div>
                )}

                {activeTab === 'audio' && (
                  <div className="bg-[#262626] p-4 rounded border border-[#333]">
                    <div className="flex items-center space-x-3 text-indigo-400 mb-2">
                      <Music size={20} />
                      <span className="font-bold">Audio Export</span>
                    </div>
                    <p className="text-xs text-gray-400 mb-4">Export the audio track only. Useful for podcasts or sound design.</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Format</label>
                        <select className="w-full bg-[#121212] border border-[#333] rounded px-2 py-1 text-sm text-gray-300">
                          <option>MP3</option>
                          <option>WAV</option>
                          <option>AAC</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Bitrate</label>
                        <select className="w-full bg-[#121212] border border-[#333] rounded px-2 py-1 text-sm text-gray-300">
                          <option>128 kbps</option>
                          <option>192 kbps</option>
                          <option>320 kbps</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* File Size Estimate */}
                <div className="pt-4 border-t border-[#333] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-gray-500 block">Estimated File Size</span>
                    <span className="text-lg font-bold text-white">{estimatedSize} MB</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 block">Duration</span>
                    <span className="text-sm font-medium text-gray-300">{Math.floor(duration / 60)}:{(duration % 60).toFixed(0).padStart(2, '0')}</span>
                  </div>
                </div>

              </div>
            </div>
            
            {/* Footer Action */}
            <div className="p-6 border-t border-[#333] bg-[#1a1a1a] flex justify-end">
               <button onClick={handleExport} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center justify-center transition-all hover:scale-[1.02]">
                 <Download size={18} className="mr-2" />
                 Export {activeTab === 'audio' ? 'Audio' : 'Video'}
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExportModal;
