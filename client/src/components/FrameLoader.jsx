import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FrameLoader = ({ progress, onComplete }) => {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      const timer = setTimeout(onComplete, 1000);
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-[#060312] flex flex-col items-center justify-center overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(150,80,255,0.1),transparent_70%)]" />
      
      {/* Central Animated Element */}
      <div className="relative w-64 h-64 flex items-center justify-center">
        {/* Rotating Orbits */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border-2 border-dashed border-purple-500/20 rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          className="absolute inset-4 border border-cyan-500/10 rounded-full"
        />
        
        {/* Pulsing Core */}
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.5, 0.8, 0.5]
          }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-32 h-32 rounded-full bg-gradient-to-tr from-purple-600/30 to-cyan-400/30 blur-2xl shadow-[0_0_40px_rgba(150,80,255,0.3)]"
        />

        {/* Progress Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-mono text-4xl font-bold text-white tracking-widest glow-text-intense"
          >
            {Math.round(progress)}%
          </motion.span>
        </div>
      </div>

      {/* Loading Bar Container */}
      <div className="w-80 mt-12 px-4">
        <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden border border-white/10">
          <motion.div 
            className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 shadow-[0_0_15px_rgba(236,72,153,0.5)]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", damping: 20, stiffness: 50 }}
          />
        </div>
        
        {/* Status Text */}
        <div className="flex justify-between mt-4">
          <span className="font-mono text-[10px] tracking-[4px] text-purple-400/80 animate-pulse uppercase">
            Buffering Stream{dots}
          </span>
          <span className="font-mono text-[10px] tracking-[4px] text-cyan-400/80 uppercase">
            Ready for Transmission
          </span>
        </div>
      </div>

      {/* Scanline Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-20 scanline-container" />
    </div>
  );
};

export default FrameLoader;
