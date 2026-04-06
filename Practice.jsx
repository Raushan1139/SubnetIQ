import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Target, RefreshCw, Flame, Trophy } from 'lucide-react';
import { calculateSubnetDetails } from '../utils/ipUtils';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';

export const Practice = () => {
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null); // 'correct' | 'incorrect'
  
  // Score mechanics
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);

  const triggerConfetti = () => {
    const duration = 2000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#00f0ff', '#ff00ff']
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#00f0ff', '#ff00ff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const generateQuestion = () => {
    setFeedback(null);
    setAnswer('');
    
    // Generate random IP
    const r1 = Math.floor(Math.random() * 223) + 1; // Class A-C
    const r2 = Math.floor(Math.random() * 256);
    const r3 = Math.floor(Math.random() * 256);
    const r4 = Math.floor(Math.random() * 256);
    const ip = `${r1}.${r2}.${r3}.${r4}`;
    
    // Generate random CIDR based on realistic subnets
    const cidr = Math.floor(Math.random() * 22) + 8; // /8 to /30
    
    const details = calculateSubnetDetails(ip, cidr);
    
    const types = [
      { label: 'Network Address', key: 'networkAddress' },
      { label: 'Broadcast Address', key: 'broadcastAddress' },
      { label: 'First Usable IP', key: 'firstIP' },
      { label: 'Number of Usable Hosts', key: 'usableHosts' },
    ];
    
    const selectedType = types[Math.floor(Math.random() * types.length)];
    
    setQuestion({
      ip,
      cidr,
      type: selectedType,
      correctAnswer: details[selectedType.key].toString()
    });
  };

  useEffect(() => {
    generateQuestion();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setAttempts(a => a + 1);

    if (answer.trim() === question.correctAnswer) {
      setFeedback('correct');
      setScore(s => s + 1);
      setStreak(s => s + 1);
      triggerConfetti();
    } else {
      setFeedback('incorrect');
      setStreak(0);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      
      {/* Top Metrics Bar */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-4 flex items-center justify-between border-t-2 border-t-glow-blue">
           <div className="text-slate-400 font-medium">Score</div>
           <div className="text-2xl font-bold font-mono text-white flex items-center gap-2"><Trophy className="text-yellow-400" size={20}/> {score} / {attempts}</div>
        </div>
        <div className="glass-card p-4 flex items-center justify-between border-t-2 border-t-orange-500">
           <div className="text-slate-400 font-medium">Hot Streak</div>
           <div className="text-2xl font-bold font-mono text-white flex items-center gap-2">
             <Flame className={`${streak > 2 ? 'text-orange-500 animate-pulse' : 'text-slate-600'}`} size={20}/> {streak}
           </div>
        </div>
        <div className="glass-card p-4 flex items-center justify-between border-t-2 border-t-glow-purple">
           <div className="text-slate-400 font-medium">Accuracy</div>
           <div className="text-2xl font-bold font-mono text-white">
             {attempts === 0 ? '0' : Math.round((score / attempts) * 100)}%
           </div>
        </div>
      </div>

      <Card title="Training Simulator" icon={Target} className="neon-border mb-8">
        {question && (
          <div className="space-y-8 mt-4">
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-2 uppercase tracking-widest">Given Device IP</div>
              <div className="text-4xl font-mono font-bold tracking-tight text-white inline-flex items-center gap-2 bg-black/40 px-8 py-4 rounded-2xl border border-white/5 shadow-inner">
                {question.ip} <span className="text-glow-purple">/{question.cidr}</span>
              </div>
            </div>

            <div className="text-center p-6 bg-black/30 rounded-xl border border-white/5">
              <div className="text-xl text-slate-200">
                Identify the <span className="font-bold text-glow-cyan text-2xl px-2">{question.type.label}</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-4">
              <input
                type="text"
                value={answer}
                disabled={feedback !== null}
                onChange={(e) => setAnswer(e.target.value)}
                autoFocus
                placeholder="Enter your calculation..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-6 py-4 text-white text-lg focus:outline-none focus:border-glow-blue transition-colors focus:shadow-[0_0_15px_rgba(0,255,255,0.2)] font-mono disabled:opacity-50"
              />
              <button 
                type="submit"
                disabled={feedback !== null || !answer}
                className="bg-glow-blue text-black text-lg font-bold px-8 py-4 rounded-xl hover:bg-white hover:shadow-[0_0_20px_rgba(0,240,255,0.6)] cursor-pointer transition-all duration-300 disabled:opacity-50 btn-ripple"
              >
                Submit Validation
              </button>
            </form>

            <div className="h-20">
               <AnimatePresence mode="popLayout">
                 {feedback === 'correct' && (
                   <motion.div 
                     initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                     className="flex justify-between items-center bg-green-500/10 border border-green-500/30 text-green-400 px-6 py-4 rounded-xl"
                   >
                     <span className="flex items-center gap-3 font-medium text-lg"><Target size={24}/> Match Verified! Brilliant execution.</span>
                     <button onClick={generateQuestion} className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/40 px-5 py-2 rounded-lg transition-colors cursor-pointer font-bold text-white shadow-lg btn-ripple">
                       Deploy Next Sequence <RefreshCw size={16} />
                     </button>
                   </motion.div>
                 )}
                 {feedback === 'incorrect' && (
                   <motion.div 
                     initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                     className="bg-red-500/10 border border-red-500/30 text-red-100 px-6 py-4 rounded-xl flex items-center justify-between"
                   >
                      <span className="text-lg">Incorrect anomaly. The required parameter was <strong className="text-white font-mono bg-red-500/30 px-2 py-1 rounded">{question.correctAnswer}</strong>.</span>
                      <button onClick={generateQuestion} className="flex items-center gap-2 border border-red-500/30 hover:bg-red-500/20 px-5 py-2 rounded-lg transition-colors cursor-pointer text-white font-bold btn-ripple">
                       Bypass & Continue <RefreshCw size={16} />
                     </button>
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
