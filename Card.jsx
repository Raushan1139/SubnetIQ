import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import toast from 'react-hot-toast';

export const Card = ({ children, className = '', title, icon: Icon, delay = 0 }) => {
  const cardRef = useRef(null);
  
  // 3D Tilt effect logic
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        transform: "translateZ(0)" // Stable stacking context
      }}
      transition={{ duration: 0.5, delay }}
      className={`glass-card p-6 w-full relative z-0 ${className}`}
    >
      <div style={{ transform: "translateZ(20px)" }}>
        {title && (
          <div className="flex items-center gap-3 mb-4">
            {Icon && <Icon className="text-glow-blue" size={24} />}
            <h3 className="text-xl font-semibold text-white tracking-wide">{title}</h3>
          </div>
        )}
        <div className="text-slate-300">
          {children}
        </div>
      </div>
    </motion.div>
  );
};

export const InfoRow = ({ label, value, highlight, copyable }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    toast.success('Copied ✅');
  };

  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0 group">
      <span className="text-slate-400">{label}</span>
      <div className="flex items-center gap-2">
        <span className={`font-mono font-medium ${highlight ? 'text-glow-cyan drop-shadow-[0_0_8px_rgba(0,255,255,0.4)]' : 'text-slate-200'}`}>
          {value}
        </span>
        {copyable && (
          <button 
            onClick={handleCopy}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded cursor-pointer"
            title="Copy"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 hover:text-white"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
          </button>
        )}
      </div>
    </div>
  );
};
