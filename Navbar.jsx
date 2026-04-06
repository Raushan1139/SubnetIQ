import React from 'react';
import { Bell, User as UserIcon,ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';

export const Navbar = () => {
  return (
    <div className="h-20 border-b border-white/10 bg-dark/70 backdrop-blur-xl flex items-center justify-between px-8 z-[100] sticky top-0 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-4">
        {/* Breadcrumb or title context can go here */}
      </div>

      <div className="flex items-center gap-6">
        {/* Notifications */}
        <motion.div 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative group cursor-pointer p-2 rounded-full hover:bg-white/5 transition-colors"
        >
          <Bell className="text-slate-400 group-hover:text-glow-purple transition-all duration-300" size={22} />
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-glow-purple rounded-full shadow-[0_0_10px_#ff00ff] animate-status-pulse" />
        </motion.div>

        {/* User Profile */}
        <motion.div 
          whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
          className="flex items-center gap-3 cursor-pointer group p-1.5 pr-3 rounded-xl border border-transparent hover:border-white/10 transition-all duration-300"
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-glow-blue/20 to-glow-purple/20 border border-white/10 flex items-center justify-center group-hover:border-glow-blue/50 transition-all duration-500 overflow-hidden hidden sm:flex">
                <UserIcon size={20} className="text-slate-300 group-hover:text-white transition-colors" />
                <motion.div 
                  className="absolute inset-0 bg-glow-blue/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  initial={false}
                />
            </div>
            {/* Online Status Dot */}
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-glow-blue rounded-full border-2 border-dark animate-online-pulse hidden sm:block" />
          </div>

          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white group-hover:text-glow-blue transition-colors">User</span>
              <ChevronDown size={14} className="text-slate-500 group-hover:text-white transition-colors" />
            </div>
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold group-hover:text-slate-300 transition-colors">Level 99 • Pro</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
