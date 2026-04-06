import React, { useState, useEffect, useRef } from 'react';
import { Network, Search, AlertCircle, Database, LayoutTemplate, Download, GitMerge, Type } from 'lucide-react';
import { Card, InfoRow } from '../components/common/Card';
import { calculateSubnetDetails, validateIP } from '../utils/ipUtils';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';
import { NetworkSimulator } from '../components/NetworkSimulator';

export const Calculator = () => {
  const [ipInput, setIpInput] = useState('');
  const [cidrInput, setCidrInput] = useState('24');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [isELI5, setIsELI5] = useState(false); // Explain Like I'm 5 View
  const [lineLeft, setLineLeft] = useState(null);

  const reportRef = useRef(null);
  const maskRowRef = useRef(null);

  // Recompute line position whenever results change or on resize
  useEffect(() => {
    if (!results || !maskRowRef.current) { setLineLeft(null); return; }
    const measure = () => {
      const container = maskRowRef.current;
      if (!container) return;
      const boundary = container.querySelector('[data-boundary="true"]');
      if (!boundary) return;
      const cRect = container.getBoundingClientRect();
      const bRect = boundary.getBoundingClientRect();
      // Place the line at the right edge of the last network bit
      setLineLeft(bRect.right - cRect.left);
    };
    // Give framer-motion a tick to mount spans, then measure
    const t = setTimeout(measure, 600);
    window.addEventListener('resize', measure);
    return () => { clearTimeout(t); window.removeEventListener('resize', measure); };
  }, [results]);

  useEffect(() => {
    if (!ipInput) {
      setResults(null);
      setError('');
      return;
    }
    
    if (!validateIP(ipInput)) {
      setError('Invalid IPv4 Address format');
      setResults(null);
      return;
    }

    const cidrNum = parseInt(cidrInput, 10);
    if (isNaN(cidrNum) || cidrNum < 0 || cidrNum > 32) {
      setError('CIDR must be between 0 and 32');
      setResults(null);
      return;
    }

    setError('');
  }, [ipInput, cidrInput]);

  const handleAnalyze = () => {
    if (error || !ipInput) return;
    setIsAnimating(true);
    setTimeout(() => {
      const data = calculateSubnetDetails(ipInput, cidrInput);
      setResults(data);
      setIsAnimating(false);
    }, 400); 
  };

  const exportPDF = async () => {
    if (!reportRef.current) return;
    const toastId = toast.loading('Generating Architecture Report...');
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#0A0A0B',
        scale: 2
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('SubnetIQ_Report.pdf');
      toast.success('Report Exported!', { id: toastId });
    } catch (e) {
      toast.error('Failed to generate PDF', { id: toastId });
    }
  };

  const pieData = results ? [
    { name: 'Network Bits', value: results.cidr },
    { name: 'Host Bits', value: 32 - results.cidr }
  ] : [];

  const barData = results ? [
    { name: 'Network Area', value: results.cidr, fill: '#00f0ff' },
    { name: 'Host Capacity', value: 32 - results.cidr, fill: '#ff00ff' }
  ] : [];

  const COLORS = ['#00f0ff', '#ff00ff'];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Input Panel */}
      <Card title="Network Intelligence" icon={Search} className="neon-border">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6">
            <label className="block text-sm font-medium text-slate-400 mb-2">IPv4 Address</label>
            <div className="relative group">
              <input
                type="text"
                placeholder="e.g. 192.168.1.1"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-glow-cyan focus:shadow-[0_0_15px_rgba(0,255,255,0.2)] transition-all font-mono"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
              />
            </div>
          </div>
          
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-slate-400 mb-2">CIDR</label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-500 font-mono">/</span>
              <input
                type="number"
                min="0"
                max="32"
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-glow-purple focus:shadow-[0_0_15px_rgba(255,0,255,0.2)] transition-all font-mono"
                value={cidrInput}
                onChange={(e) => setCidrInput(e.target.value)}
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              onClick={handleAnalyze}
              disabled={!!error || !ipInput || isAnimating}
              className={`w-full py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 btn-ripple
                ${(!error && ipInput) && !isAnimating ? 'bg-glow-blue text-black hover:bg-white hover:shadow-[0_0_20px_rgba(0,240,255,0.6)] cursor-pointer' 
                : 'bg-white/10 text-slate-500 cursor-not-allowed'}`}
            >
              {isAnimating ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                'Analyze Network'
              )}
            </button>
          </div>
        </div>
        
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-red-400 text-sm mt-4 flex items-center gap-2 bg-red-500/10 p-3 rounded-lg border border-red-500/20"
            >
              <AlertCircle size={16} />
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Results Section */}
      {results && !isAnimating && (
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, staggerChildren: 0.1 }}
          className="space-y-8"
        >
          {/* Action Bar */}
          <div className="flex justify-between items-center bg-white/5 p-2 rounded-xl backdrop-blur-md border border-white/10">
            <div className="flex bg-black/50 p-1 rounded-lg">
               <button 
                 onClick={() => setIsELI5(false)}
                 className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${!isELI5 ? 'bg-white/10 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
               >
                 Technical View
               </button>
               <button 
                 onClick={() => setIsELI5(true)}
                 className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${isELI5 ? 'bg-gradient-to-r from-glow-blue/20 to-glow-purple/20 text-white border border-white/10' : 'text-slate-400 hover:text-white'}`}
               >
                 <Type size={14} /> ELI5 Mode
               </button>
            </div>
            <button 
              onClick={exportPDF}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-colors text-slate-300 hover:text-white"
            >
              <Download size={16} /> Export PDF
            </button>
          </div>

          <div ref={reportRef} className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-1">
            
            {/* ELI5 Component */}
            {isELI5 && (
              <Card title="Smart Analyzer Explanation" className="lg:col-span-2 border-glow-blue/30 shadow-[0_0_30px_rgba(0,240,255,0.05)]" delay={0.1}>
                 <div className="space-y-4 text-slate-300 leading-relaxed text-lg">
                    <p>
                      Hello! Let's break down the network <strong>{results.ipAddress}/{results.cidr}</strong>.
                    </p>
                    <p>
                      First, because the IP starts with <strong>{results.ipAddress.split('.')[0]}</strong>, we classify it as a <strong className="text-glow-cyan">Class {results.networkClass}</strong> address. It is a <strong>{results.isPrivate ? 'Private' : 'Public'}</strong> address, meaning it {results.isPrivate ? "is meant for internal networks like your home or office." : "can be routed directly on the internet."}
                    </p>
                    <p>
                      Your subnet mask is set to <strong>/{results.cidr}</strong>. Imagine the 32 bits of an IP address as a pizza with 32 slices. 
                      You have reserved <strong>{results.cidr} slices</strong> for the network identifier, leaving exactly <strong>{32 - results.cidr} slices</strong> for the actual connected devices (computers, phones, etc).
                    </p>
                    <p>
                      Because you have {32 - results.cidr} bits for hosts, the math says you can have a maximum of <strong>{results.totalHosts.toLocaleString()} total addresses</strong>. 
                      However, the first address ({results.networkAddress}) is the reserved "Network Name" and the last ({results.broadcastAddress}) is the "Megaphone" (Broadcast). 
                      So practically, you can plug in exactly <strong className="text-glow-purple">{results.usableHosts.toLocaleString()} usable devices</strong>!
                    </p>
                 </div>
              </Card>
            )}

            {/* IP Specifications */}
            <Card title="IP Specifications" icon={LayoutTemplate} delay={0.1}>
              <div className="space-y-1">
                <InfoRow label="IP Address" value={results.ipAddress} copyable={true} />
                <InfoRow label="Subnet Mask" value={results.subnetMask} copyable={true} />
                <InfoRow label="Class Hierarchy" value={results.networkClass} highlight={true} />
                <InfoRow label="Routability" value={results.isPrivate ? 'Private (Local)' : 'Public (Global)'} highlight={true} />
              </div>
            </Card>

            {/* Network Details */}
            <Card title="Network Scope" icon={Network} delay={0.2}>
              <div className="space-y-1">
                <InfoRow label="Network Identifier" value={results.networkAddress} copyable={true} />
                <InfoRow label="Broadcast Node" value={results.broadcastAddress} copyable={true} />
                <InfoRow label="First Usable Host" value={results.firstIP} />
                <InfoRow label="Last Usable Host" value={results.lastIP} />
              </div>
            </Card>

            {/* Visualizer & Capacity */}
            <Card title="Capacity & Distribution" icon={Database} delay={0.3} className="lg:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                 <div className="col-span-1 h-56 relative flex items-center justify-center">
                   <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                          itemStyle={{ color: '#fff' }}
                        />
                      </PieChart>
                   </ResponsiveContainer>
                   <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-3xl font-bold text-white shadow-glow">{results.usableHosts}</span>
                      <span className="text-xs text-slate-400">Usable Hosts</span>
                   </div>
                 </div>

                 <div className="col-span-1 h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                         <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                         <XAxis dataKey="name" stroke="#ffffff50" axisLine={false} tickLine={false} />
                         <YAxis stroke="#ffffff50" axisLine={false} tickLine={false} />
                         <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: '#121214', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                         <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                 </div>

                 <div className="col-span-1 space-y-1 bg-black/30 p-6 rounded-xl border border-white/5">
                  <InfoRow label="Total Hosts" value={results.totalHosts.toLocaleString()} />
                  <InfoRow label="Usable Hosts" value={results.usableHosts.toLocaleString()} highlight={true} />
                  <InfoRow label="Wildcard Mask" value={results.wildcardMask} />
                 </div>
              </div>
            </Card>
            
            {/* Binary Visualizer */}
            <Card title="Binary Slice Architecture" icon={GitMerge} delay={0.4} className="lg:col-span-2">
                <div className="space-y-8">
                  <div>
                    <div className="text-xs text-slate-500 mb-2 uppercase tracking-widest">Base Address Data</div>
                    <div className="font-mono text-sm sm:text-base flex justify-between bg-black/60 p-4 rounded-xl border border-white/5 overflow-hidden">
                      {results.ipBinary.split('.').map((octet, i) => (
                        <span key={i} className="text-slate-300">{octet}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500 mb-2 uppercase tracking-widest flex items-center justify-between">
                       <span>Subnet Mask Mapping</span>
                       <span className="flex items-center gap-4 text-[10px]">
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-glow-cyan"></span>Network</span>
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-glow-purple"></span>Host</span>
                       </span>
                    </div>
                    
                    <div ref={maskRowRef} className="relative font-mono text-sm sm:text-[16px] tracking-widest flex bg-black/60 p-4 rounded-xl border border-white/10 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
                      {/* We dynamically split the entire 32 bit string and colorize it */}
                      <div className="flex w-full justify-between relative z-10 break-all leading-relaxed">
                         {(() => {
                           const str = results.maskBinary;
                           let bitCount = 0;
                           
                           return str.split('').map((char, i) => {
                             if (char === '.') return <span key={i} className="text-slate-600 mx-2">.</span>;
                             bitCount++;
                             const isNet = bitCount <= results.cidr;
                             const isBoundary = bitCount === results.cidr;
                             return (
                               <motion.span 
                                 key={i}
                                 data-boundary={isBoundary ? 'true' : undefined}
                                 initial={{ opacity: 0, y: 10 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 transition={{ delay: 0.5 + (i * 0.01) }}
                                 className={`${isNet ? 'text-glow-cyan drop-shadow-[0_0_5px_rgba(0,255,255,0.6)]' : 'text-glow-purple drop-shadow-[0_0_5px_rgba(255,0,255,0.6)]'}`}
                               >
                                 {char}
                               </motion.span>
                             )
                           });
                         })()}
                      </div>
                      
                      {/* Animated slicing line – positioned at real pixel boundary */}
                      {results.cidr > 0 && results.cidr < 32 && lineLeft !== null && (
                        <motion.div 
                           className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_12px_#fff,0_0_4px_#fff] z-20 origin-top"
                           initial={{ left: 0, scaleY: 0 }}
                           animate={{ left: lineLeft, scaleY: 1 }}
                           transition={{ duration: 0.8, ease: "easeOut" }}
                        />
                      )}
                    </div>
                  </div>
                </div>
            </Card>
            
            <div className="lg:col-span-2">
               <NetworkSimulator subnetDetails={results} />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
