import React, { useState } from 'react';
import { personalInfo, contactInfo } from '../data/data';
import { Menu, X } from 'lucide-react';

export default function Navbar({ active = 'HOME' }) {
  const [open, setOpen] = useState(false);

  const navItems = ['HOME', 'ABOUT', 'PROJECTS', 'SKILLS', 'CERTIFICATION', 'CONTACT'];

  const handleNavClick = (item) => {
    const sectionId = item.toLowerCase();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    window.history.pushState(null, '', `#${sectionId}`);
    setOpen(false); // Close mobile menu after clicking
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 animate-fadeInDown">
      <nav className="relative w-full bg-[#0a0520]/95
                      backdrop-blur-none overflow-hidden 
                      animate-appGlow border-b border-transparent">

        {/* Gradient border top */}
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{
            background:
              'linear-gradient(90deg,transparent,rgba(150,80,255,0.6),rgba(255,80,200,0.6),rgba(0,200,255,0.5),transparent)'
          }} />

        {/* Purple glow bottom */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2
                      w-3/5 h-5 pointer-events-none"
          style={{
            background: 'rgba(150,80,255,0.06)',
            filter: 'blur(8px)'
          }} />

        {/* Scattered stars */}
        {[
          { l: '8%', t: '8px', s: 1, c: '#fff', a: '2s' },
          { l: '25%', t: '5px', s: 1, c: '#c8f', a: '3s' },
          { l: '50%', t: '12px', s: 1, c: '#fff', a: '2.5s' },
          { l: '72%', t: '7px', s: 1, c: '#ff80ff', a: '1.8s' },
          { l: '88%', t: '10px', s: 2, c: '#c8f', a: '2.2s' },
        ].map((s, i) => (
          <div key={i} className="absolute rounded-full
                                animate-starTwinkle
                                pointer-events-none hidden md:block"
            style={{
              left: s.l, top: s.t,
              width: s.s, height: s.s,
              background: s.c, opacity: 0.5,
              animationDuration: s.a,
              animationDelay: `${i * 0.4}s`
            }} />
        ))}

        {/* Shooting star */}
        <div className="absolute top-1/3 left-[8%] h-px
                      pointer-events-none animate-shootingStar
                      rounded-full hidden md:block"
          style={{
            width: 50,
            background: 'linear-gradient(90deg,transparent,rgba(255,120,255,0.7))',
            transform: 'rotate(22deg)'
          }} />

        <div className="flex items-center justify-between
                      px-4 md:px-6 lg:px-10 py-2.5 md:py-3">

          {/* Logo with orbiting dot */}
          <div className="flex items-center gap-2 md:gap-3">
            <div className="relative w-7 h-7 md:w-8 md:h-8 flex-shrink-0">
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 35% 35%, #7040d0, #2a1060)',
                  boxShadow: '0 0 12px rgba(150,80,255,0.6)'
                }} />
              <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 md:w-2 md:h-2
                            rounded-full bg-pink-400 animate-orbit"
                style={{
                  transformOrigin: '0 0',
                  boxShadow: '0 0 4px rgba(255,128,255,0.8)'
                }} />
            </div>
            <div>
              <div className="font-mono text-white text-[15px] md:text-[18px]
                            font-bold tracking-[2px] md:tracking-[3px]
                            animate-[glowPulseIntense_3s_ease-in-out_infinite] uppercase">
                {personalInfo.name.split(' ')[0]}
              </div>
              <div className="font-mono text-purple-400/80
                            text-[9px] md:text-[10px] tracking-[1px] md:tracking-[1.5px] font-medium">
                {personalInfo.status.split('•')[0].trim()}
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex gap-2">
            {navItems.map(item => {
              const sectionId = item.toLowerCase();

              const handleClick = (e) => {
                e.preventDefault();
                handleNavClick(item);
              };

              return (
                <a key={item}
                  href={`#${sectionId}`}
                  onClick={handleClick}
                  className="relative px-4 xl:px-5 py-2 group transition-all duration-200"
                  style={{
                    color: active === item ? '#e0c0ff' : 'rgba(200,160,255,0.5)',
                    textShadow: active === item ? '0 0 8px rgba(150,80,255,0.7)' : 'none'
                  }}
                  onMouseEnter={e => { if (active !== item) e.target.style.color = 'rgba(220,190,255,0.95)' }}
                  onMouseLeave={e => { if (active !== item) e.target.style.color = 'rgba(200,160,255,0.5)' }}>
                  <span className="font-mono text-[11px] xl:text-[13px] tracking-[3px]">
                    {item}
                  </span>
                  {/* Active underline */}
                  {active === item && (
                    <div className="absolute bottom-0 left-5 right-5 h-[1.5px]"
                      style={{
                        backgroundColor: 'rgba(150,80,255,0.7)',
                        boxShadow: '0 0 8px rgba(150,80,255,0.7)'
                      }} />
                  )}
                </a>
              );
            })}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* CV button - Hidden on small screens */}
            <a href={personalInfo.cvLink} download
              className="hidden sm:flex font-mono text-[11px] md:text-[13px] font-bold tracking-[2px]
                        text-pink-300 border border-pink-400/60
                        bg-pink-400/10 px-4 md:px-6 py-2 md:py-3 relative
                        overflow-hidden rounded-lg
                        hover:bg-pink-400/20 hover:border-pink-400 transition-all
                        group"
              style={{
                boxShadow:
                  '0 0 20px rgba(255,80,200,0.3)'
              }}>
              <div className="absolute inset-0 -left-full w-2/5
                            bg-gradient-to-r from-transparent
                            via-white/20 to-transparent
                            group-hover:left-[200%]
                            transition-all duration-700" />
              <span className="hidden md:inline">GET RESUME</span>
              <span className="md:hidden">RESUME</span>
              <span className="ml-1">↗</span>
            </a>

            {/* Mobile menu button */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 text-white hover:text-purple-300 transition-colors"
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="lg:hidden bg-[#14052a]/95 backdrop-blur-md border-t border-white/10 animate-fadeIn">
            <div className="flex flex-col py-4 px-6 gap-3">
              {navItems.map(item => {
                const sectionId = item.toLowerCase();

                return (
                  <button
                    key={item}
                    onClick={() => handleNavClick(item)}
                    className={`font-mono text-[14px] tracking-[2px] font-bold text-left py-2 px-4 rounded-lg transition-all
                    ${active === item
                        ? 'text-white bg-purple-500/20 border-l-4 border-purple-500'
                        : 'text-purple-300/60 hover:text-purple-200 hover:bg-white/5'}`}
                  >
                    {item}
                  </button>
                );
              })}

              {/* Mobile CV button */}
              <a href={personalInfo.cvLink} download
                className="sm:hidden font-mono text-[13px] font-bold tracking-[2px] text-center
                          text-pink-300 border border-pink-400/60
                          bg-pink-400/10 px-6 py-3 rounded-lg
                          hover:bg-pink-400/20 hover:border-pink-400 transition-all mt-2"
                style={{ boxShadow: '0 0 20px rgba(255,80,200,0.3)' }}>
                GET RESUME ↗
              </a>
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}