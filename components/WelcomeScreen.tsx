
import React from 'react';
import { Plus, Video, Smartphone, Instagram, Search, Clock, MoreVertical, Play, ArrowRight, LayoutTemplate } from 'lucide-react';
import { MOCK_TEMPLATES } from '../constants';

interface WelcomeScreenProps {
  onCreateProject: (aspectRatio: string) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onCreateProject }) => {
  const recentProjects = [
    { id: 1, title: 'Summer Vacation Vlog', date: '2 hours ago', thumbnail: 'https://picsum.photos/300/169?random=p1', duration: '2:15' },
    { id: 2, title: 'Product Launch Teaser', date: 'Yesterday', thumbnail: 'https://picsum.photos/300/169?random=p2', duration: '0:45' },
    { id: 3, title: 'Instagram Story - Sales', date: '3 days ago', thumbnail: 'https://picsum.photos/169/300?random=p3', duration: '0:15', isPortrait: true },
    { id: 4, title: 'Gaming Highlights', date: 'Last week', thumbnail: 'https://picsum.photos/300/169?random=p4', duration: '10:30' },
  ];

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-white font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-64 border-r border-[#262626] bg-[#121212] flex flex-col p-6">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-indigo-500/20">
             <Play size={20} fill="white" className="ml-1" />
          </div>
          <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Reelo</span>
        </div>

        <nav className="space-y-2 flex-1">
          <button className="w-full flex items-center space-x-3 px-4 py-3 bg-[#262626] text-white rounded-lg font-medium transition-colors border border-[#333]">
            <div className="bg-indigo-500/20 p-1.5 rounded text-indigo-400"><Plus size={18} /></div>
            <span>Home</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded-lg transition-colors">
            <LayoutTemplate size={20} />
            <span>Templates</span>
          </button>
          <button className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-[#1a1a1a] rounded-lg transition-colors">
            <Video size={20} />
            <span>Brand Kit</span>
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-[#262626]">
           <div className="flex items-center space-x-3 px-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 border-2 border-[#121212]"></div>
              <div>
                 <div className="text-sm font-medium">Pro Workspace</div>
                 <div className="text-xs text-gray-500">Free Plan</div>
              </div>
           </div>
           <button className="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg text-sm font-bold shadow-lg shadow-indigo-500/25 hover:scale-[1.02] transition-transform">
              Upgrade to Pro
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-8 border-b border-[#262626] bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-20">
           <div className="relative w-96">
              <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
              <input 
                type="text" 
                placeholder="Search your videos..." 
                className="w-full bg-[#1a1a1a] border border-[#333] rounded-full pl-10 pr-4 py-2 text-sm focus:border-indigo-500 outline-none transition-all focus:ring-1 focus:ring-indigo-500"
              />
           </div>
           <div className="flex items-center space-x-4">
              <button className="w-8 h-8 rounded-full bg-[#262626] flex items-center justify-center hover:bg-[#333] transition-colors">
                 <Clock size={16} className="text-gray-400" />
              </button>
              <button onClick={() => onCreateProject('16:9')} className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold hover:bg-gray-200 transition-colors">
                 Create Video
              </button>
           </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {/* Quick Start Section */}
          <section className="mb-12 animate-in slide-in-from-bottom-4 duration-500">
             <h1 className="text-3xl font-bold mb-2">Let's create something amazing.</h1>
             <p className="text-gray-400 mb-6">Start from scratch or choose a format.</p>
             
             <div className="grid grid-cols-4 gap-4">
                <button 
                  onClick={() => onCreateProject('16:9')}
                  className="group bg-gradient-to-br from-[#1a1a1a] to-[#121212] p-6 rounded-xl border border-[#262626] hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all text-left relative overflow-hidden"
                >
                   <div className="w-12 h-12 bg-indigo-500/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Video className="text-indigo-400" size={24} />
                   </div>
                   <h3 className="font-bold text-lg mb-1 group-hover:text-indigo-400 transition-colors">16:9 Video</h3>
                   <p className="text-xs text-gray-500">YouTube, Web</p>
                   <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight size={20} className="text-indigo-500" />
                   </div>
                </button>

                <button 
                  onClick={() => onCreateProject('9:16')}
                  className="group bg-gradient-to-br from-[#1a1a1a] to-[#121212] p-6 rounded-xl border border-[#262626] hover:border-pink-500/50 hover:shadow-xl hover:shadow-pink-500/10 transition-all text-left relative overflow-hidden"
                >
                   <div className="w-12 h-12 bg-pink-500/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Smartphone className="text-pink-400" size={24} />
                   </div>
                   <h3 className="font-bold text-lg mb-1 group-hover:text-pink-400 transition-colors">9:16 Portrait</h3>
                   <p className="text-xs text-gray-500">TikTok, Reels, Shorts</p>
                </button>

                <button 
                  onClick={() => onCreateProject('1:1')}
                  className="group bg-gradient-to-br from-[#1a1a1a] to-[#121212] p-6 rounded-xl border border-[#262626] hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10 transition-all text-left relative overflow-hidden"
                >
                   <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Instagram className="text-purple-400" size={24} />
                   </div>
                   <h3 className="font-bold text-lg mb-1 group-hover:text-purple-400 transition-colors">1:1 Square</h3>
                   <p className="text-xs text-gray-500">Instagram Post</p>
                </button>

                <div 
                   className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 p-6 rounded-xl border border-indigo-500/30 flex flex-col justify-center items-center text-center cursor-pointer hover:border-indigo-500 transition-colors"
                   onClick={() => onCreateProject('16:9')}
                >
                   <Plus className="w-10 h-10 text-white mb-2" />
                   <h3 className="font-bold">Custom Size</h3>
                </div>
             </div>
          </section>

          {/* Recent Projects */}
          <section className="mb-12 animate-in slide-in-from-bottom-8 duration-700">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Recent projects</h2>
                <button className="text-sm text-indigo-400 hover:text-indigo-300">View all</button>
             </div>
             
             <div className="grid grid-cols-4 gap-6">
                {recentProjects.map((project) => (
                   <div key={project.id} className="group cursor-pointer" onClick={() => onCreateProject(project.isPortrait ? '9:16' : '16:9')}>
                      <div className={`bg-gray-800 rounded-lg overflow-hidden relative mb-3 border border-transparent group-hover:border-indigo-500 transition-all ${project.isPortrait ? 'aspect-[9/16] w-2/3 mx-auto' : 'aspect-video w-full'}`}>
                         <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                         <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg transform scale-0 group-hover:scale-100 transition-transform duration-300">
                               <Play size={16} fill="black" className="ml-1 text-black" />
                            </div>
                         </div>
                         <span className="absolute bottom-2 right-2 bg-black/70 px-1.5 py-0.5 rounded text-[10px] font-mono">{project.duration}</span>
                      </div>
                      <div className={project.isPortrait ? "text-center" : ""}>
                        <h3 className="font-medium text-sm text-gray-200 group-hover:text-white truncate">{project.title}</h3>
                        <p className="text-xs text-gray-500">{project.date}</p>
                      </div>
                   </div>
                ))}
             </div>
          </section>

          {/* Templates Section */}
          <section className="animate-in slide-in-from-bottom-10 duration-1000">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Start with a template</h2>
                <button className="text-sm text-indigo-400 hover:text-indigo-300">Browse all templates</button>
             </div>
             
             <div className="flex space-x-4 overflow-x-auto pb-6 custom-scrollbar">
                {MOCK_TEMPLATES.slice(0, 6).map((tmpl, i) => (
                   <div key={tmpl.id} className="min-w-[240px] group cursor-pointer" onClick={() => onCreateProject('16:9')}>
                      <div className="aspect-video bg-gray-800 rounded-lg overflow-hidden relative mb-2">
                         <img src={tmpl.thumbnail} alt={tmpl.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                         <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                            <span className="text-xs font-bold">{tmpl.category}</span>
                         </div>
                      </div>
                      <h3 className="text-sm font-medium text-gray-300 group-hover:text-white truncate">{tmpl.title}</h3>
                   </div>
                ))}
             </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
