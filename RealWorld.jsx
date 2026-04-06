import React, { useState } from 'react';
import { Card, InfoRow } from '../components/common/Card';
import { Globe2, Server, Home, Building2, CheckCircle2 } from 'lucide-react';
import { calculateSubnetDetails } from '../utils/ipUtils';

const SCENARIOS = [
  {
    id: 'home',
    title: 'Smart Home Hub',
    icon: Home,
    description: 'A typical residential setup with IoT devices, personal computers, and media streaming.',
    expectedDevices: '10 - 50',
    recommendation: '192.168.1.0/26',
    rationale: 'A /26 provides 62 usable IP addresses. This comfortably accommodates family devices and smart home tech without wasting huge blocks like a default /24.',
  },
  {
    id: 'office',
    title: 'Medium Corporate Branch',
    icon: Building2,
    description: 'An office floor requiring phones, workstations, local printers, and a guest WiFi VLAN.',
    expectedDevices: '150 - 250',
    recommendation: '10.50.10.0/23',
    rationale: 'A /23 provides 510 usable hosts across a contiguous block, giving you room for employees, equipment, and future scaling without altering the subnet.',
  },
  {
    id: 'datacenter',
    title: 'Data Center / Cloud VPC',
    icon: Server,
    description: 'High density compute clusters, container orchestration nodes, and storage networks.',
    expectedDevices: '2000+',
    recommendation: '172.16.0.0/20',
    rationale: 'A /20 yields 4,094 usable IPs. It perfectly balances offering large subnet capacity for pods/containers while keeping broadcast domains manageable.',
  }
];

export const RealWorld = () => {
  const [selected, setSelected] = useState(SCENARIOS[0].id);
  
  const activeScenario = SCENARIOS.find(s => s.id === selected);
  
  // Extract base IP and CIDR from recommendation
  const [ip, cidrStr] = activeScenario.recommendation.split('/');
  const subDetails = calculateSubnetDetails(ip, cidrStr);

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-glow-blue to-glow-purple inline-block mb-4">
          Real-World Topology Solutions
        </h2>
        <p className="text-slate-400">Select an infrastructure scenario to receive an automated subnet architecture.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SCENARIOS.map(scenario => {
          const Icon = scenario.icon;
          const isActive = selected === scenario.id;
          return (
            <div 
              key={scenario.id} 
              onClick={() => setSelected(scenario.id)}
              className={`glass-card p-6 cursor-pointer transition-all duration-300 relative overflow-hidden group btn-ripple
                ${isActive ? 'border-glow-blue shadow-[0_0_20px_rgba(0,240,255,0.15)] bg-white/10' : 'border-white/5 hover:border-white/20 hover:bg-white/5'}`}
            >
               {isActive && (
                 <div className="absolute top-4 right-4 text-glow-cyan animate-pulse">
                   <CheckCircle2 size={24} />
                 </div>
               )}
               <Icon size={40} className={`mb-4 ${isActive ? 'text-glow-blue' : 'text-slate-500 group-hover:text-white transition-colors'}`} />
               <h3 className={`text-xl font-bold mb-2 ${isActive ? 'text-white' : 'text-slate-300'}`}>{scenario.title}</h3>
               <div className="text-sm text-slate-400 mb-4">{scenario.expectedDevices} Devices Max</div>
               <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">{scenario.description}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-8 relative">
         <Card className="neon-border">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div>
                 <div className="flex items-center gap-3 mb-6">
                    <Globe2 className="text-glow-purple" size={28} />
                    <h2 className="text-2xl font-bold text-white">Architecture Plan</h2>
                 </div>
                 
                 <div className="bg-black/50 p-6 rounded-xl border border-white/5 space-y-4">
                   <div>
                     <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Recommended Block</div>
                     <div className="text-3xl font-mono text-glow-cyan font-bold">{activeScenario.recommendation}</div>
                   </div>
                   <div className="pt-4 border-t border-white/5 leading-relaxed text-slate-300 text-sm">
                     {activeScenario.rationale}
                   </div>
                 </div>
               </div>

               <div className="space-y-1 mt-2">
                 <div className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-widest pl-2 border-l-2 border-glow-purple">Subnet Calculation Extracted</div>
                 <InfoRow label="Subnet Mask" value={subDetails.subnetMask} />
                 <InfoRow label="Network Node" value={subDetails.networkAddress} />
                 <InfoRow label="Broadcast Node" value={subDetails.broadcastAddress} />
                 <InfoRow label="Usable Allocation" value={`${subDetails.firstIP} - ${subDetails.lastIP}`} highlight={true} />
                 <InfoRow label="Total Capacity" value={subDetails.usableHosts.toLocaleString()} />
               </div>
            </div>
         </Card>
      </div>

    </div>
  );
};
