import React, { useState } from 'react';
import { Card } from '../components/common/Card';
import { BookOpen, Cpu, Globe, Lock } from 'lucide-react';

export const Learn = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-glow-blue to-glow-purple inline-block mb-4">
          Knowledge Base
        </h2>
        <p className="text-slate-400">Master the fundamentals of IP Addressing and Subnetting</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="IPv4 Anatomy" icon={Cpu}>
          <p className="text-sm leading-relaxed mb-4">
            An IPv4 address is a 32-bit number that uniquely identifies a network interface on a machine. It is typically written in dotted-decimal format.
          </p>
          <div className="bg-black/50 p-4 rounded-xl border border-white/5 font-mono text-center flex justify-around">
             <span className="text-glow-blue">192</span>
             <span className="text-slate-500">.</span>
             <span className="text-glow-purple">168</span>
             <span className="text-slate-500">.</span>
             <span className="text-glow-cyan">1</span>
             <span className="text-slate-500">.</span>
             <span className="text-white">100</span>
          </div>
          <p className="text-xs text-slate-500 mt-3 text-center">4 Octets × 8 bits = 32 bits</p>
        </Card>

        <Card title="Public vs Private IP" icon={Globe}>
          <p className="text-sm leading-relaxed mb-4">
            Private IP ranges are reserved for internal networks and are not routable on the public internet.
          </p>
          <ul className="text-sm space-y-2 mt-4 font-mono bg-white/5 p-4 rounded-lg border border-white/5">
            <li className="flex justify-between border-b border-white/10 pb-2"><span className="text-glow-blue">Class A:</span> <span>10.0.0.0 - 10.255.255.255</span></li>
            <li className="flex justify-between border-b border-white/10 py-2"><span className="text-glow-purple">Class B:</span> <span>172.16.0.0 - 172.31.255.255</span></li>
            <li className="flex justify-between pt-2"><span className="text-glow-cyan">Class C:</span> <span>192.168.0.0 - 192.168.255.255</span></li>
          </ul>
        </Card>

        <Card title="CIDR Notation" icon={BookOpen} className="md:col-span-2">
          <p className="text-sm leading-relaxed mb-4">
            Classless Inter-Domain Routing (CIDR) notation is a compact representation of an IP address and its associated routing prefix. E.g., <span className="text-glow-cyan font-mono">/24</span> means the first 24 bits are the network portion.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[ 
              { cidr: '/8', mask: '255.0.0.0', hosts: '16M+' },
              { cidr: '/16', mask: '255.255.0.0', hosts: '65,534' },
              { cidr: '/24', mask: '255.255.255.0', hosts: '254' },
              { cidr: '/30', mask: '255.255.255.252', hosts: '2' },
            ].map((item) => (
              <div key={item.cidr} className="bg-black/30 p-3 rounded-lg border border-white/5 text-center transition-all hover:border-glow-blue/50 group cursor-default">
                <div className="font-mono text-glow-blue text-lg mb-1">{item.cidr}</div>
                <div className="text-xs text-slate-400 font-mono mb-2">{item.mask}</div>
                <div className="flex items-center justify-center gap-1 text-xs text-slate-300">
                  <Lock size={12} className="group-hover:text-glow-purple transition-colors" /> {item.hosts}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
