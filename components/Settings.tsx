import React from 'react';
import { X, Save } from 'lucide-react';

interface SettingsProps {
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#1e1e1e] w-[500px] rounded-xl border border-[#333] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-[#333]">
          <h2 className="text-xl font-bold">Settings</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          <div>
             <h3 className="text-sm font-semibold text-gray-300 mb-3">General</h3>
             <div className="space-y-4">
               <div>
                  <label className="text-xs text-gray-400 block mb-1">Project Name</label>
                  <input type="text" defaultValue="Untitled Project" className="w-full bg-[#121212] border border-[#333] rounded p-2 text-sm focus:border-indigo-500 outline-none" />
               </div>
               <div>
                  <label className="text-xs text-gray-400 block mb-1">Aspect Ratio</label>
                  <select className="w-full bg-[#121212] border border-[#333] rounded p-2 text-sm focus:border-indigo-500 outline-none">
                    <option>16:9 (Widescreen)</option>
                    <option>9:16 (Portrait)</option>
                    <option>1:1 (Square)</option>
                    <option>4:5 (Social)</option>
                  </select>
               </div>
             </div>
          </div>

          <div>
             <h3 className="text-sm font-semibold text-gray-300 mb-3">Export Settings</h3>
             <div className="space-y-4">
               <div>
                  <label className="text-xs text-gray-400 block mb-1">Resolution</label>
                  <select className="w-full bg-[#121212] border border-[#333] rounded p-2 text-sm focus:border-indigo-500 outline-none">
                    <option>1080p (HD)</option>
                    <option>720p (HD)</option>
                    <option>480p (SD)</option>
                    <option>4k (UHD)</option>
                  </select>
               </div>
               <div>
                  <label className="text-xs text-gray-400 block mb-1">Quality</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="radio" name="quality" className="text-indigo-500" defaultChecked />
                      <span className="text-sm">High</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="radio" name="quality" className="text-indigo-500" />
                      <span className="text-sm">Standard</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input type="radio" name="quality" className="text-indigo-500" />
                      <span className="text-sm">Low</span>
                    </label>
                  </div>
               </div>
             </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-300 mb-3">Integrations</h3>
            <div className="flex items-center justify-between bg-[#121212] p-3 rounded border border-[#333]">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded bg-white flex items-center justify-center">
                  <span className="text-black font-bold text-xs">G</span>
                </div>
                <div>
                   <div className="text-sm font-medium">Google Drive</div>
                   <div className="text-xs text-gray-500">Not connected</div>
                </div>
              </div>
              <button className="text-xs bg-[#262626] hover:bg-[#333] px-3 py-1 rounded border border-[#444]">Connect</button>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-[#333] flex justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-400 hover:text-white mr-2">Cancel</button>
          <button onClick={onClose} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium flex items-center">
             <Save size={16} className="mr-2" />
             Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
