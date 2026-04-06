import React, { useMemo } from 'react';
import { ipToInt, intToIp } from '../utils/ipUtils';
import { motion } from 'framer-motion';
import { Server, Monitor, Info } from 'lucide-react';

export const NetworkSimulator = ({ subnetDetails }) => {
  if (!subnetDetails) return null;

  // We are going to generate essentially an array of block IPs to render.
  // To avoid DOM freeze for massive subnets like /8, we cap it logically.
  const MAX_RENDER = 256; 
  
  const blocks = useMemo(() => {
    const startInt = ipToInt(subnetDetails.networkAddress);
    const endInt = ipToInt(subnetDetails.broadcastAddress);
    
    // Total addresses including network & broadcast
    const totalCount = endInt - startInt + 1;
    const isTruncated = totalCount > MAX_RENDER;
    
    const countToRender = isTruncated ? MAX_RENDER : totalCount;
    const array = [];
    
    for(let i = 0; i < countToRender; i++) {
      const currentInt = startInt + i;
      let type = 'user';
      if (i === 0) type = 'network';
      else if (!isTruncated && i === countToRender - 1) type = 'broadcast';
      else if (isTruncated && i === countToRender - 1) type = 'truncation_warning';

      array.push({
        ip: intToIp(currentInt),
        type,
      });
    }

    // If truncated, forcefully wedge the broadcast at the very end
    if (isTruncated) {
        array.push({
            ip: subnetDetails.broadcastAddress,
            type: 'broadcast'
        });
    }

    return { data: array, isTruncated, totalCount };
  }, [subnetDetails]);

  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Server className="text-glow-blue" size={24} />
        <h3 className="text-xl font-bold text-white">Visual Cluster Registry</h3>
        {blocks.isTruncated && (
           <span className="ml-auto text-xs flex items-center gap-1 text-slate-400 bg-white/5 px-2 py-1 rounded">
              <Info size={14} /> Showing first {MAX_RENDER} nodes
           </span>
        )}
      </div>
      
      <div className="bg-black/40 border border-white/5 rounded-xl p-4 sm:p-6 overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
          
          {blocks.data.map((node, index) => {
            if (node.type === 'truncation_warning') {
               return (
                  <div key="warning" className="col-span-full py-4 text-center text-slate-500 font-mono text-xs border-y border-dashed border-white/10 my-2">
                     ... {blocks.totalCount - MAX_RENDER - 1} IPs hidden ...
                  </div>
               )
            }

            const isNetwork = node.type === 'network';
            const isBroadcast = node.type === 'broadcast';

            return (
               <motion.div 
                 initial={{ opacity: 0, scale: 0.8 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ delay: index < 100 ? index * 0.005 : 0 }} // Stop staggering after 100
                 key={node.ip} 
                 className={`flex flex-col items-center justify-center p-2 rounded border transition-colors
                   ${isNetwork ? 'bg-glow-blue/20 border-glow-blue text-glow-blue' : 
                     isBroadcast ? 'bg-glow-purple/20 border-glow-purple text-glow-purple' : 
                     'bg-white/5 border-white/10 hover:border-white/30 text-slate-400'}`}
                 title={isNetwork ? "Network Address (Reserved)" : isBroadcast ? "Broadcast Address (Reserved)" : "Usable Host IP"}
               >
                 <Monitor size={18} className={`mb-1 ${isNetwork || isBroadcast ? 'opacity-100' : 'opacity-40'}`} />
                 <span className="text-[10px] font-mono tracking-tight break-all text-center">{node.ip}</span>
                 {(isNetwork || isBroadcast) && (
                   <span className="text-[8px] uppercase font-bold mt-1 tracking-widest">{node.type}</span>
                 )}
               </motion.div>
            )
          })}

        </div>
      </div>
    </div>
  );
};
