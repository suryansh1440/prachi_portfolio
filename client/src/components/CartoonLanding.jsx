import React, { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Instagram, Linkedin, PenTool, CornerDownLeft, Mouse } from 'lucide-react';
import { personalInfo, contactInfo } from '../data/data';
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

const CartoonLanding = ({ onEnter }) => {

  const particlesInit = useCallback(async engine => {
    await loadSlim(engine);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        startTransition();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEnter]);

  const startTransition = () => {
    if (document.startViewTransition) {
      document.startViewTransition(() => onEnter());
    } else {
      onEnter();
    }
  };

  const particlesOptions = {
    background: { color: { value: "transparent" } },
    fpsLimit: 60,
    interactivity: {
      events: {
        onHover: { enable: true, mode: "bubble" },
        resize: true,
      },
      modes: {
        bubble: { distance: 250, size: 4, duration: 2, opacity: 1 },
      },
    },
    particles: {
      color: { value: ["#ffffff", "#d8b4fe", "#ec4899", "#8b5cf6"] },
      links: { enable: false },
      move: {
        direction: "none",
        enable: true,
        outModes: { default: "out" },
        random: true,
        speed: 0.3,
        straight: false,
      },
      number: { density: { enable: true, area: 800 }, value: 120 },
      opacity: {
        value: { min: 0.1, max: 0.8 },
        animation: { enable: true, speed: 1, minimumValue: 0.1, sync: false }
      },
      shape: { type: "circle" },
      size: {
        value: { min: 1, max: 3 },
        animation: { enable: true, speed: 2, minimumValue: 0.5, sync: false }
      },
    },
    detectRetina: true,
  };

  return (
    <div 
      className="relative w-screen h-screen overflow-hidden bg-[#0c051a] font-sans selection:bg-purple-500 text-white screen-glow glow-filter scanline-container edge-bloom"
    >
      {/* Background Image (Planet & Astronaut) with subtle zoom animation & brightness reduction */}
      <motion.div 
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 5, ease: "easeOut" }}
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ 
          backgroundImage: 'url(/landing.jpg)',
          filter: 'brightness(0.8)' 
        }}
      />
      
      {/* Interactive Particles Overlay */}
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={particlesOptions}
        className="absolute inset-0 z-0 opacity-80"
      />

      {/* Content Overlay */}
      <div className="relative z-10 w-full h-full flex flex-col pt-4 md:pt-8 pb-8 md:pb-12 px-4 md:px-8">
        
        {/* Top Header Placeholder */}
        <div className="flex justify-end pr-4 md:pr-8 h-4">
        </div>

        {/* Left Social Icons Container - Staggered Entry */}
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
          className="absolute left-2 md:left-8 flex flex-col gap-3 md:gap-6 top-1/2 -translate-y-1/2"
        >
          {contactInfo.socials.map((social, idx) => {
            const Icon = {
              GitHub: Github,
              LinkedIn: Linkedin,
              Instagram: Instagram,
              Twitter: PenTool,
            }[social.name] || PenTool;

            return (
              <motion.a 
                key={social.name} 
                href={social.url} 
                target="_blank" 
                rel="noreferrer" 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.8 + (idx * 0.1), type: "spring", stiffness: 200 }}
                whileHover={{ scale: 1.2, backgroundColor: 'rgba(255, 255, 255, 0.2)' }}
                className="p-1.5 md:p-2 bg-white/5 rounded-full transition backdrop-blur-sm glow-border-soft flex items-center justify-center w-8 h-8 md:w-10 md:h-10"
              >
                <Icon size={16} className="md:w-5 md:h-5" />
              </motion.a>
            );
          })}
        </motion.div>

        {/* Center Main Text - Slide Up & Float */}
        <motion.div 
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="flex flex-col items-center mt-6 md:mt-12 space-y-2 md:space-y-4 px-4"
        >
          <div className="flex flex-col items-center">
            {/* Top Line & Subtext */}
            <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-xs font-semibold tracking-widest text-cyan-200 pointer-events-none glow-text-soft">
              <div className="w-8 md:w-16 lg:w-32 h-px bg-cyan-400/50 shadow-[0_0_8px_rgba(96,216,255,0.5)]"></div>
              <span className="whitespace-nowrap">A MESSAGE FROM EARTH</span>
              <div className="w-8 md:w-16 lg:w-32 h-px bg-cyan-400/50 shadow-[0_0_8px_rgba(96,216,255,0.5)]"></div>
            </div>

            {/* Huge Main Header */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black tracking-widest text-white glow-text-intense uppercase text-center mt-2 pointer-events-none px-2">
              Hello Fellow Galaxy Member
            </h1>
            
            {/* Bottom Line & Subtext */}
            <div className="flex items-center gap-2 md:gap-4 text-[10px] md:text-xs font-semibold tracking-widest text-purple-200 pt-2 pointer-events-none">
              <span className="whitespace-nowrap">A MESSAGE FROM EARTH</span>
              <div className="w-16 md:w-32 lg:w-64 h-px border-t border-purple-400 opacity-50"></div>
            </div>

            {/* Subheader - Dynamic Name */}
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white glow-text-medium mt-4 md:mt-8 tracking-widest pointer-events-none">
              I AM {personalInfo.name}
            </h2>
          </div>
        </motion.div>

        {/* Bottom UI Elements */}
        <div className="absolute bottom-6 md:bottom-12 left-0 right-0 px-4 md:px-12 flex justify-between items-end">
          
          {/* Bottom Left: PRESS ENTER - Hidden on mobile */}
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="hidden md:flex flex-col items-center gap-2 group cursor-pointer" 
            onClick={startTransition}
          >
            <span className="text-sm font-bold tracking-widest group-hover:text-cyan-300 transition-colors glow-text-soft">PRESS</span>
            <motion.div 
              whileHover={{ scale: 1.1, boxShadow: '0 0 20px rgba(96, 216, 255, 0.4)' }}
              className="p-3 bg-white/5 border border-cyan-400/30 rounded-xl transition-all"
            >
              <CornerDownLeft size={24} className="text-cyan-400" />
            </motion.div>
          </motion.div>

          {/* Center Button: CLICK TO OPEN */}
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.8, duration: 0.8 }}
            onClick={startTransition}
            className="flex flex-col items-center justify-center cursor-pointer animate-float mb-4 md:mb-12 mx-auto md:mx-0"
          >
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="relative group p-4 md:p-6"
            >
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-3 h-3 md:w-4 md:h-4 border-t-2 border-l-2 border-cyan-400 shadow-[0_0_10px_rgba(96,216,255,0.8)]"></div>
              <div className="absolute bottom-0 right-0 w-3 h-3 md:w-4 md:h-4 border-b-2 border-r-2 border-cyan-400 shadow-[0_0_10px_rgba(96,216,255,0.8)]"></div>
              
              <div className="text-cyan-100 font-bold tracking-[0.2em] text-sm md:text-base text-center leading-tight group-hover:text-white glow-text-medium transition-all">
                CLICK<br/>
                TO OPEN
              </div>
            </motion.div>
          </motion.div>

          {/* Bottom Right Placeholder - Hidden on mobile */}
          <div className="hidden md:block w-20" />

        </div>
      </div>
    </div>
  );
};

export default CartoonLanding;