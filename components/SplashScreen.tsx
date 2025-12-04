
import React, { useEffect, useState } from 'react';
import { Play } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onFinish, 500); // Wait for fade out animation
    }, 2500); // Display time

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div 
      className={`fixed inset-0 z-[100] bg-[#0a0a0a] flex flex-col items-center justify-center transition-opacity duration-500 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      <div className="relative flex items-center justify-center">
        {/* Animated Rings */}
        <div className="absolute w-24 h-24 border-2 border-indigo-500/30 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
        <div className="absolute w-32 h-32 border border-purple-500/20 rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '0.5s' }}></div>
        
        {/* Main Logo Container */}
        <div className="relative w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/40 animate-in zoom-in duration-700">
          <Play size={40} fill="white" className="text-white ml-1" />
        </div>
      </div>
      
      <div className="mt-8 text-center animate-in slide-in-from-bottom-4 fade-in duration-1000 delay-300">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-200 to-gray-400 tracking-tight">
          Reelo
        </h1>
        <p className="text-gray-500 text-sm mt-2 tracking-widest uppercase">Video Creation Suite</p>
      </div>
    </div>
  );
};

export default SplashScreen;
