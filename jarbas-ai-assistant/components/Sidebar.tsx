
import React from 'react';
import { Bot, Home, LayoutGrid, Sparkles, Wand2, History, Settings, HelpCircle, PlusCircle } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const primaryNav = [
    { id: 'home', label: 'Dashboard', icon: <Home size={20} /> },
    { id: 'templates', label: 'Templates', icon: <LayoutGrid size={20} /> },
    { id: 'magic-tools', label: 'Magic Tools', icon: <Wand2 size={20} /> },
    { id: 'assistant', label: 'Jarbas AI', icon: <Bot size={20} /> },
  ];

  return (
    <aside className="w-64 h-screen sticky top-0 bg-zinc-950 border-r border-zinc-800 flex flex-col p-4 z-50 shadow-2xl">
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.3)]">
            <PlusCircle className="text-white" size={22} />
        </div>
        <span className="text-xl font-black tracking-tighter text-white uppercase italic">CapTube</span>
      </div>

      <div className="space-y-1.5">
        <p className="px-3 text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">Main Menu</p>
        {primaryNav.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              activeTab === item.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200'
            }`}
          >
            <span className={`${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'} transition-transform`}>
              {item.icon}
            </span>
            <span className="font-semibold text-sm">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-1.5">
        <p className="px-3 text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2">Workspace</p>
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200 transition-all">
          <History size={20} />
          <span className="font-semibold text-sm">Recent Projects</span>
        </button>
      </div>

      <div className="mt-auto space-y-4">
        <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/5 rounded-2xl p-5 border border-blue-500/20 backdrop-blur-sm relative overflow-hidden group cursor-pointer">
          <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-blue-500/10 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={16} className="text-blue-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">Cloud Space</span>
          </div>
          <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-2">
            <div className="w-1/3 h-full bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
          </div>
          <p className="text-[10px] text-zinc-400 font-medium">1.2 GB / 5 GB Used</p>
        </div>

        <div className="flex items-center gap-2 px-2">
          <button className="p-2 text-zinc-500 hover:text-white transition-colors bg-zinc-900 rounded-lg border border-zinc-800"><Settings size={18} /></button>
          <button className="p-2 text-zinc-500 hover:text-white transition-colors bg-zinc-900 rounded-lg border border-zinc-800"><HelpCircle size={18} /></button>
          <div className="ml-auto flex flex-col items-end">
             <span className="text-[10px] font-bold text-blue-500">PRO PLAN</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
