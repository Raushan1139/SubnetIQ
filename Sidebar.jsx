import React from 'react';
import { Calculator, BookOpen, Target, Menu, Hexagon, Globe2 } from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  const navItems = [
    { id: 'calculator', label: 'Subnet Calculator', icon: Calculator },
    { id: 'practice', label: 'Practice Mode', icon: Target },
    { id: 'learn', label: 'Knowledge Base', icon: BookOpen },
    { id: 'realworld', label: 'Real-World Mode', icon: Globe2 },
  ];

  return (
    <div className={`fixed left-0 top-0 h-screen transition-all duration-300 z-[110] ${isOpen ? 'w-64' : 'w-20'} bg-[#050505]/90 backdrop-blur-xl border-r border-white/10 flex flex-col`}>
      <div className="p-4 flex items-center justify-between mt-4">
        {isOpen ? (
          <div className="flex items-center gap-3 overflow-hidden ml-2 cursor-default">
            <Hexagon className="text-glow-blue shrink-0 animate-pulse" size={32} strokeWidth={2.5} />
            <div>
               <div className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-glow-blue to-glow-purple whitespace-nowrap leading-none">
                 SubnetIQ
               </div>
               <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Network Intel</div>
            </div>
          </div>
        ) : (
          <Hexagon className="text-glow-blue mx-auto shrink-0 animate-pulse" size={28} />
        )}
      </div>

      <div className="flex-1 mt-10 flex flex-col gap-2 px-3 relative">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-200 group relative ${isActive ? 'bg-white/10 text-white shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
            >
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-glow-blue rounded-r-full shadow-[0_0_10px_#00f0ff]" />
              )}
              <Icon size={22} className={`shrink-0 ${isActive ? 'text-glow-blue drop-shadow-[0_0_5px_rgba(0,240,255,0.5)]' : ''}`} />
              {isOpen && <span className="font-medium whitespace-nowrap text-sm">{item.label}</span>}
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors group"
        >
          <Menu size={22} className="shrink-0 mx-auto group-hover:text-glow-purple transition-colors" />
          {isOpen && <span className="font-medium whitespace-nowrap text-sm">Collapse View</span>}
        </button>
      </div>
    </div>
  );
};
