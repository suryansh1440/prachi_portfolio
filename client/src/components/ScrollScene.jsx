import React, { useEffect, useRef, useState } from 'react';
import { loadScene } from '../utils/preload';
import { personalInfo, specializations, educationLog, capabilities, PROJECTS_DATA, groupedSkills, certificates, achievements, contactInfo } from '../data/data';
import emailjs from '@emailjs/browser';

const SCENE_CONFIG = [
  { folder: 'frames', count: 480 }
];

const TOTAL_FRAMES = 480;

// NAV HEIGHT constant — keep in sync with your Navbar's actual height
const NAV_HEIGHT = 72;

const ScrollScene = ({ activeSection, setActiveSection, preloadedImages = [] }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const portfolioRef = useRef(null);
  const [images, setImages] = useState(preloadedImages);
  const [loading, setLoading] = useState(preloadedImages.length === 0);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const scrollRef = useRef({ current: 0, target: 0 });
  const contentWrapperRef = useRef(null);
  const formRef = useRef(null);
  const [containerHeight, setContainerHeight] = useState('1000vh');

  useEffect(() => {
    if (preloadedImages.length > 0) {
      setImages(preloadedImages);
      setLoading(false);
    } else {
      loadScene('frames', TOTAL_FRAMES).then((loadedImages) => {
        setImages(loadedImages.filter(img => img !== null));
        setLoading(false);
      });
    }
  }, [preloadedImages]);

  // Intersection Observer for Scroll Animations + Active Section Tracking
  useEffect(() => {
    if (loading) return;

    // Reveal animation observer
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('opacity-0', 'translate-y-20');
            entry.target.classList.add('opacity-100', 'translate-y-0');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach(el => revealObserver.observe(el));

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionName = entry.target.id.toUpperCase();
            setActiveSection(sectionName);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: `-${NAV_HEIGHT}px 0px -40% 0px`
      }
    );

    const sections = ['home', 'about', 'projects', 'skills', 'certification', 'contact'];
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [loading, setActiveSection]);

  // Dynamic Height Calculation
  useEffect(() => {
    if (loading) return;

    const updateHeight = () => {
      if (contentWrapperRef.current) {
        const wrapperTop = (window.innerWidth >= 768 ? 300 : 320) * (window.innerHeight / 100);
        const totalHeight = wrapperTop + contentWrapperRef.current.offsetHeight;
        setContainerHeight(`${totalHeight}px`);
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    const timeout = setTimeout(updateHeight, 300);

    return () => {
      window.removeEventListener('resize', updateHeight);
      clearTimeout(timeout);
    };
  }, [loading, showAllProjects]);

  // Smooth Scroll & Canvas Rendering
  useEffect(() => {
    if (loading || images.length === 0) return;

    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const img = images[0];
    canvas.width = img.width || window.innerWidth;
    canvas.height = img.height || window.innerHeight;

    let animationFrameId;

    const render = () => {
      scrollRef.current.current += (scrollRef.current.target - scrollRef.current.current) * 0.1;

      const maxScroll = (containerRef.current?.offsetHeight || document.documentElement.scrollHeight) - window.innerHeight;
      const scrollFraction = Math.max(0, Math.min(1, scrollRef.current.current / maxScroll));

      const frameIndex = Math.min(TOTAL_FRAMES - 1, Math.floor(scrollFraction * TOTAL_FRAMES));

      if (images[frameIndex]) {
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(images[frameIndex], 0, 0, canvas.width, canvas.height);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    const handleScroll = () => {
      scrollRef.current.target = window.scrollY;
    };

    window.addEventListener('scroll', handleScroll);
    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, [loading, images]);

  const sendEmail = async (e) => {
    e.preventDefault();
    if (!formRef.current) return;

    setStatus('sending');

    try {
      await emailjs.sendForm(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        formRef.current,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      setStatus('success');
      formRef.current.reset();
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      console.error('EmailJS Error:', err);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 5000);
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', height: containerHeight, backgroundColor: 'black' }}>

      {/* Sticky Background Canvas */}
      <div style={{ position: 'sticky', top: 0, height: '100vh', width: '100%', overflow: 'hidden', zIndex: 0 }}>
        {loading ? (
          <div style={{ color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', fontSize: '14px', padding: '0 20px', textAlign: 'center' }}>
            Loading cinematic experience...
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.5)' }}
          />
        )}
      </div>

      {/* ─────────────────────────────────────────────
          HOME SECTION - Mobile Responsive
      ───────────────────────────────────────────── */}
      <div id="home" className="absolute top-[15vh] md:top-[20vh] left-[5vw] md:left-[8vw] right-[5vw] md:right-auto z-10 pointer-events-auto flex flex-col gap-2 md:gap-3 max-w-2xl animate-fadeInLeft scroll-mt-[15vh] md:scroll-mt-[20vh]" style={{ animationDelay: '0.2s' }}>

        <div className="flex items-center gap-2 md:gap-3 font-mono text-[11px] md:text-[12px] tracking-[3px] font-medium text-[#00ff88]"
             style={{
               textShadow: '0 0 10px rgba(0,255,136,0.7)',
               opacity: 0.95
             }}>
          <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#00ff88] animate-pulse" style={{ boxShadow: '0 0 10px #00ff88' }} />
          <span>{personalInfo.status}</span>
        </div>

        <div className="rounded-full p-[2px] transition-all duration-300 hover:shadow-[0_0_35px_rgba(150,100,255,0.4)]"
             style={{
               background: 'linear-gradient(135deg,rgba(150,80,255,0.8),rgba(255,80,200,0.7),rgba(0,200,255,0.6))',
               boxShadow: '0 0 20px rgba(150,80,255,0.4), 0 0 40px rgba(150,80,255,0.2)',
               width: 'fit-content'
             }}>
          <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full bg-[#0a0520] flex items-center justify-center overflow-hidden">
            <div className="absolute top-4 left-4 md:top-5 md:left-5 w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#ff50c8] shadow-[0_0_12px_#ff50c8] z-10 animate-pulse" />
            <img src={personalInfo.image} className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-500" alt={personalInfo.name} style={{ filter:'saturate(0.9) contrast(1.05)' }} />
          </div>
        </div>

        <div className="mt-0.5 md:mt-1">
          <h1 className="font-mono text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white tracking-[4px] md:tracking-[6px] leading-[1.0]"
              style={{
                textShadow: `
                  0 0 20px rgba(150,80,255,0.9),
                  0 0 40px rgba(150,80,255,0.6),
                  0 0 80px rgba(150,80,255,0.3),
                  2px 2px 0px rgba(0,0,0,0.8)
                `
              }}>
            {personalInfo.name.split(' ').map((word, i) => (
              <React.Fragment key={i}>
                {word}
                {i < personalInfo.name.split(' ').length - 1 && <br />}
              </React.Fragment>
            ))}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2 md:gap-3 mt-0">
          {contactInfo.socials.map((social) => (
            <a key={social.name} href={social.url} target="_blank" rel="noreferrer"
              className="flex items-center gap-1.5 md:gap-2 px-5 py-2.5 font-mono text-[10px] tracking-[2px] transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: 'rgba(150,80,255,0.12)',
                border: '0.5px solid rgba(150,80,255,0.55)',
                color: 'rgba(200,160,255,0.9)',
                boxShadow: '0 0 12px rgba(150,80,255,0.15), inset 0 0 8px rgba(150,80,255,0.05)',
                textShadow: '0 0 6px rgba(150,80,255,0.5)'
              }}>
              <span className="text-xs md:text-sm">▣ {social.icon}</span> {social.name.toUpperCase()}
            </a>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3 md:gap-4 mt-2 md:mt-4">
          <button 
            onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 border border-[#9664ff]/40 rounded-xl bg-gradient-to-r from-[#14052a]/80 to-[#0a0520]/80 text-[#9664ff] hover:border-[#9664ff] hover:shadow-[0_0_20px_rgba(150,100,255,0.4)] transition-all font-mono text-[12px] md:text-[14px] tracking-[3px] md:tracking-[4px] uppercase group"
          >
            <span className="text-[11px] md:text-[12px] group-hover:scale-125 transition-transform duration-300">▶</span> VIEW WORK
          </button>
          
          <a href={personalInfo.cvLink} download 
             className="flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 border border-[#ff50c8]/40 rounded-xl bg-transparent text-[#ff50c8] hover:bg-[#ff50c8]/10 hover:border-[#ff50c8] hover:shadow-[0_0_20px_rgba(255,80,200,0.4)] transition-all font-mono text-[12px] md:text-[14px] tracking-[3px] md:tracking-[4px] uppercase">
            <span className="text-[11px] md:text-[12px]">↓</span> DOWNLOAD CV
          </a>
        </div>
      </div>

      {/* HOME RIGHT — Specializations - Mobile Responsive */}
      <div className="absolute top-[80vh] md:top-[25vh] left-[5vw] right-[5vw] md:left-auto md:right-[8vw] z-10 pointer-events-auto flex flex-col gap-4 md:gap-5 w-auto md:w-72 lg:w-80 animate-fadeInRight" style={{ animationDelay: '0.4s' }}>
        <div className="font-mono text-[9px] md:text-[10px] tracking-[3px] md:tracking-[4px] text-white/50 mb-1 md:mb-2 pl-3 md:pl-4 border-l-2 border-[#b088f9] animate-pulse">
          // CURRENT ORBITS //
        </div>

        {specializations.map((spec) => {
          const c = {
            pink: { border: 'border-[#ff50c8]/30', hoverBorder: 'hover:border-[#ff50c8]', shadowHover: 'hover:shadow-[0_0_20px_rgba(255,80,200,0.3)]', accent: 'bg-[#ff50c8]/20', groupHoverBg: 'group-hover:bg-[#ff50c8]', groupHoverShadow: 'group-hover:shadow-[0_0_15px_#ff50c8]', text: 'text-[#ff50c8]' },
            cyan: { border: 'border-[#00c8ff]/30', hoverBorder: 'hover:border-[#00c8ff]', shadowHover: 'hover:shadow-[0_0_20px_rgba(0,200,255,0.3)]', accent: 'bg-[#00c8ff]/20', groupHoverBg: 'group-hover:bg-[#00c8ff]', groupHoverShadow: 'group-hover:shadow-[0_0_15px_#00c8ff]', text: 'text-[#00c8ff]' },
            green: { border: 'border-[#00ff88]/30', hoverBorder: 'hover:border-[#00ff88]', shadowHover: 'hover:shadow-[0_0_20px_rgba(0,255,136,0.3)]', accent: 'bg-[#00ff88]/20', groupHoverBg: 'group-hover:bg-[#00ff88]', groupHoverShadow: 'group-hover:shadow-[0_0_15px_#00ff88]', text: 'text-[#00ff88]' },
            purple: { border: 'border-[#9664ff]/30', hoverBorder: 'hover:border-[#9664ff]', shadowHover: 'hover:shadow-[0_0_20px_rgba(150,100,255,0.3)]', accent: 'bg-[#9664ff]/20', groupHoverBg: 'group-hover:bg-[#9664ff]', groupHoverShadow: 'group-hover:shadow-[0_0_15px_#9664ff]', text: 'text-[#9664ff]' },
            orange: { border: 'border-[#ffb347]/30', hoverBorder: 'hover:border-[#ffb347]', shadowHover: 'hover:shadow-[0_0_20px_rgba(255,179,71,0.3)]', accent: 'bg-[#ffb347]/20', groupHoverBg: 'group-hover:bg-[#ffb347]', groupHoverShadow: 'group-hover:shadow-[0_0_15px_#ffb347]', text: 'text-[#ffb347]' }
          }[spec.color] || { border: '', hoverBorder: '', shadowHover: '', accent: '', groupHoverBg: '', groupHoverShadow: '', text: '' };

          return (
            <div key={spec.id} className="animate-float" style={{ animationDelay: spec.delay }}>
              <div className={`group relative w-full rounded-xl border ${c.border} bg-gradient-to-r from-[#0a0520]/80 to-transparent p-4 md:p-5 backdrop-blur-md transition-all duration-500 ${c.hoverBorder} hover:translate-x-[-5px] md:hover:translate-x-[-10px] ${c.shadowHover} cursor-pointer`}>
                <div className={`absolute top-0 right-0 h-full w-1 ${c.accent} transition-all duration-500 ${c.groupHoverBg} ${c.groupHoverShadow}`} />
                <div className={`font-mono ${c.text} text-[13px] md:text-[15px] mb-1 md:mb-2 tracking-[2px] flex justify-between items-center`}>
                  <span>{spec.title}</span>
                  <span className="text-lg md:text-xl">{spec.icon}</span>
                </div>
                <div className="text-white/70 text-[12px] md:text-[13px] font-mono tracking-wide leading-relaxed">{spec.description}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cosmic Divider - Mobile Responsive */}
      <div className="absolute top-[100vh] left-0 w-full flex justify-center items-center z-10 pointer-events-none scroll-reveal opacity-0 px-4">
        <div className="w-1/4 md:w-1/3 h-px bg-gradient-to-r from-transparent via-[#9664ff]/50 to-transparent" />
        <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-[#9664ff] shadow-[0_0_15px_#9664ff] mx-2 md:mx-4 animate-glowPulse" />
        <div className="w-1/4 md:w-1/3 h-px bg-gradient-to-r from-[rgba(150,80,255,0.5)] via-[rgba(0,200,255,0.5)] to-transparent" />
      </div>

      {/* ─────────────────────────────────────────────
          ABOUT SECTION - Mobile Responsive
      ───────────────────────────────────────────── */}
      <div id="about" className="absolute top-[125vh] left-[5vw] right-[5vw] md:left-[8vw] md:right-[8vw] z-10 pointer-events-auto flex flex-col md:flex-row gap-8 md:gap-12 scroll-mt-[15vh] md:scroll-mt-[20vh]">

        <div className="flex-1 bg-[#0a0520]/60 backdrop-blur-md border border-[#9664ff]/30 p-5 md:p-8 rounded-2xl shadow-[0_0_30px_rgba(150,80,255,0.1)] relative overflow-hidden group hover:border-[#9664ff]/60 transition-colors scroll-reveal opacity-0" style={{ animationDelay: '0.2s' }}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#9664ff] to-[#00c8ff] opacity-50 group-hover:opacity-100 transition-opacity" />
          <h2 className="font-mono text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#b088f9] mb-4 md:mb-6 tracking-widest">ABOUT ME</h2>
          {personalInfo.aboutMe.map((para, i) => (
            <p key={i} className="font-mono text-white/80 text-sm md:text-base leading-relaxed mb-3 md:mb-4 tracking-wide">{para}</p>
          ))}
        </div>

        <div className="flex-1 flex flex-col gap-4 md:gap-6 scroll-reveal opacity-0" style={{ animationDelay: '0.4s' }}>
          <h2 className="font-mono text-2xl md:text-3xl font-bold text-white tracking-widest pl-3 border-l-4 border-[#00ff88]">EDUCATION LOG</h2>
          <div className="flex flex-col gap-4 md:gap-6 mt-1 md:mt-2">
            {educationLog.map((edu) => {
              const c = {
                green: { dot: 'bg-[#00ff88] shadow-[0_0_10px_#00ff88]', border: 'border-[#00ff88]/30', borderHover: 'hover:border-[#00ff88]', text: 'text-[#00ff88]' },
                cyan: { dot: 'bg-[#00c8ff] shadow-[0_0_10px_#00c8ff]', border: 'border-[#00c8ff]/30', borderHover: 'hover:border-[#00c8ff]', text: 'text-[#00c8ff]' },
                pink: { dot: 'bg-[#ff50c8] shadow-[0_0_10px_#ff50c8]', border: 'border-[#ff50c8]/30', borderHover: 'hover:border-[#ff50c8]', text: 'text-[#ff50c8]' }
              }[edu.color];
              return (
                <div key={edu.id} className={`relative pl-5 md:pl-6 border-l-2 ${c.border} ${c.borderHover} transition-colors`}>
                  <div className={`absolute left-[-6px] md:left-[-7px] top-1 w-2.5 h-2.5 md:w-3 md:h-3 rounded-full ${c.dot}`} />
                  <div className={`font-mono ${c.text} text-[10px] md:text-xs tracking-widest mb-1 font-bold`}>{edu.year}</div>
                  <div className="font-mono text-white font-bold text-base md:text-lg tracking-wide">{edu.degree}</div>
                  <div className="font-mono text-white/60 text-[10px] md:text-xs mt-1 md:mt-2 tracking-wide">{edu.institution}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          CAPABILITY SECTION (Radar Chart) - Mobile Responsive
      ───────────────────────────────────────────── */}
      <div className="absolute top-[215vh] left-[3vw] right-[3vw] md:left-[5vw] md:right-[5vw] z-10 pointer-events-auto flex flex-col items-center">
        <div className="w-full flex flex-col md:flex-row gap-6 md:gap-8 px-[2vw] md:px-[3vw] scroll-mt-[15vh] md:scroll-mt-[20vh]">
          {/* Radar Chart */}
          <div className="md:w-1/3 bg-[#060312]/80 backdrop-blur-md border border-[#00c8ff]/30 p-5 md:p-8 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden scroll-reveal opacity-0" style={{ animationDelay: '0.1s' }}>
            <div className="absolute top-0 right-0 w-6 h-6 md:w-8 md:h-8 border-t border-r border-[#00c8ff]/50 opacity-50 m-2" />
            <div className="absolute bottom-0 left-0 w-6 h-6 md:w-8 md:h-8 border-b border-l border-[#00c8ff]/50 opacity-50 m-2" />
            <div className="w-full flex justify-center relative min-h-[180px] md:min-h-[220px] mb-3 md:mb-4">
              <svg viewBox="0 0 200 200" className="w-full h-full max-w-[180px] md:max-w-[220px] overflow-visible">
                <polygon points="100,30 160,65 160,135 100,170 40,135 40,65" fill="none" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <polygon points="100,50 142,75 142,125 100,150 58,125 58,75" fill="none" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <polygon points="100,70 125,85 125,115 100,130 75,115 75,85" fill="none" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <line x1="100" y1="100" x2="100" y2="30" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <line x1="100" y1="100" x2="160" y2="65" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <line x1="100" y1="100" x2="160" y2="135" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <line x1="100" y1="100" x2="100" y2="170" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <line x1="100" y1="100" x2="40" y2="135" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <line x1="100" y1="100" x2="40" y2="65" stroke="rgba(0,200,255,0.1)" strokeWidth="1" />
                <polygon points="100,35 150,70 145,130 100,145 45,130 55,70" fill="rgba(0,200,255,0.15)" stroke="#00c8ff" strokeWidth="1.5" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px rgba(0,200,255,0.5))' }} />
                <circle cx="100" cy="35" r="3" fill="#00c8ff" />
                <circle cx="150" cy="70" r="3" fill="#00c8ff" />
                <circle cx="145" cy="130" r="3" fill="#00ff88" />
                <circle cx="100" cy="145" r="3" fill="#00c8ff" />
                <circle cx="45" cy="130" r="3" fill="#ffb347" />
                <circle cx="55" cy="70" r="3" fill="#00c8ff" />
                <text x="100" y="20" fill="white" fontSize="8" className="md:text-[9px]" fontFamily="monospace" textAnchor="middle" fontWeight="bold">FRONTEND</text>
                <text x="175" y="65" fill="white" fontSize="8" className="md:text-[9px]" fontFamily="monospace" textAnchor="middle" fontWeight="bold">PYTHON</text>
                <text x="175" y="140" fill="white" fontSize="8" className="md:text-[9px]" fontFamily="monospace" textAnchor="middle" fontWeight="bold">DATA SCIENCE</text>
                <text x="100" y="185" fill="white" fontSize="8" className="md:text-[9px]" fontFamily="monospace" textAnchor="middle" fontWeight="bold">ML</text>
                <text x="25" y="140" fill="white" fontSize="8" className="md:text-[9px]" fontFamily="monospace" textAnchor="middle" fontWeight="bold">SQL</text>
                <text x="25" y="65" fill="white" fontSize="8" className="md:text-[9px]" fontFamily="monospace" textAnchor="middle" fontWeight="bold">JAVA</text>
              </svg>
            </div>
            <div className="font-mono text-[9px] md:text-[10px] tracking-[3px] md:tracking-[4px] text-[#00c8ff] font-bold text-center mt-auto animate-pulse">// CAPABILITY STATUS</div>
          </div>

          {/* Capability Cards */}
          <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            {capabilities.map((cap) => {
              const c = {
                cyan: { border: 'border-[#00c8ff]/40', bg: 'bg-[#00c8ff]/10', text: 'text-[#00c8ff]', hover: 'hover:border-[#00c8ff] hover:shadow-[0_0_15px_rgba(0,200,255,0.2)]' },
                green: { border: 'border-[#00ff88]/40', bg: 'bg-[#00ff88]/10', text: 'text-[#00ff88]', hover: 'hover:border-[#00ff88] hover:shadow-[0_0_15px_rgba(0,255,136,0.2)]' },
                orange: { border: 'border-[#ffb347]/40', bg: 'bg-[#ffb347]/10', text: 'text-[#ffb347]', hover: 'hover:border-[#ffb347] hover:shadow-[0_0_15px_rgba(255,179,71,0.2)]' },
                purple: { border: 'border-[#9664ff]/40', bg: 'bg-[#9664ff]/10', text: 'text-[#9664ff]', hover: 'hover:border-[#9664ff] hover:shadow-[0_0_15px_rgba(150,100,255,0.2)]' }
              }[cap.color];
              return (
                <div key={cap.id} className={`flex flex-col p-4 md:p-6 border ${c.border} ${c.bg} backdrop-blur-sm rounded-xl transition-all duration-300 ${c.hover} scroll-reveal opacity-0 translate-y-20`} style={{ animationDelay: cap.delay }}>
                  <div className="flex items-center gap-3 md:gap-4 mb-3 md:mb-4">
                    <span className={`${c.text} text-2xl md:text-3xl`}>{cap.icon}</span>
                    <h3 className="font-mono text-white tracking-[2px] text-sm md:text-base font-bold">{cap.title}</h3>
                  </div>
                  <p className="font-mono text-white/70 text-xs md:text-sm leading-relaxed italic">{cap.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          PROJECTS SECTION - Mobile Responsive
      ───────────────────────────────────────────── */}
      <div
        id="projects"
        ref={contentWrapperRef}
        className="absolute top-[320vh] md:top-[300vh] left-[3vw] right-[3vw] md:left-[5vw] md:right-[5vw] z-10 pointer-events-auto flex flex-col items-center pb-[20vh] md:pb-[30vh] scroll-mt-[35vh] md:scroll-mt-[20vh]"
      >

        <div className="text-center mb-12 md:mb-16 scroll-reveal opacity-0 px-4" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-mono text-[11px] md:text-[12px] tracking-[3px] md:tracking-[4px] text-[#00c8ff] font-bold mb-3 md:mb-4 animate-pulse">// ORBITAL DEPLOYMENTS</h2>
          <h1 className="font-mono text-4xl sm:text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#b088f9] tracking-widest uppercase" style={{ textShadow: '0 0 20px rgba(176, 136, 249, 0.4)' }}>
            MISSION ARCHIVE
          </h1>
          <div className="w-16 md:w-24 h-px bg-gradient-to-r from-transparent via-[#00c8ff] to-transparent mx-auto mt-4 md:mt-6 shadow-[0_0_8px_rgba(0,200,255,0.5)]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 w-full max-w-6xl">
          {(showAllProjects ? PROJECTS_DATA : PROJECTS_DATA.slice(0, 4)).map((project, index) => (
            <div key={project.id} className={`group relative bg-[#060312]/80 backdrop-blur-md rounded-2xl border ${project.border} overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(176,136,249,0.15)] scroll-reveal opacity-0 translate-y-20`} style={{ animationDelay: `${0.1 + (index % 4) * 0.1}s` }}>

              <div className={`absolute top-0 left-0 w-full h-1 ${project.bg} opacity-50 group-hover:opacity-100 transition-opacity`} />

              <div className="flex flex-col h-full">
                <div className="w-full h-40 sm:h-48 md:h-56 lg:h-64 shrink-0 relative overflow-hidden border-b border-white/5 group-hover:border-white/20 transition-all duration-500">
                  <div className={`absolute inset-0 ${project.bg} opacity-10`} />
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#0a0520] to-[#1a0f3c] flex items-center justify-center">
                    {!project.image && <span className="font-mono text-white/30 text-[10px] md:text-xs tracking-widest relative z-10">NO SIGNAL</span>}
                  </div>
                  {project.image && (
                    <>
                      <img src={project.image} alt={project.title} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                      <div className={`absolute inset-0 ${project.bg} mix-blend-overlay opacity-60 group-hover:opacity-20 transition-opacity duration-700 pointer-events-none`} />
                      <div className="absolute inset-0 shadow-[inset_0_0_30px_rgba(6,3,18,0.9)] pointer-events-none" />
                    </>
                  )}
                </div>

                <div className="w-full flex-grow p-4 md:p-6 flex flex-col justify-start">
                  <div className="flex justify-between items-center mb-3 md:mb-4">
                    <span className="font-mono text-white/40 text-[11px] md:text-[12px] tracking-[2px] md:tracking-[3px]">MISSION_{project.id}</span>
                    <div className={`flex items-center gap-1.5 md:gap-2 px-1.5 md:px-2 py-0.5 md:py-1 rounded text-[10px] md:text-[11px] font-mono tracking-widest font-bold ${project.bg} ${project.color} border ${project.border}`}>
                      <div className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-current animate-pulse" />
                      {project.status}
                    </div>
                  </div>

                  <h3 className="font-mono text-2xl md:text-3xl font-bold text-white tracking-widest mb-2 md:mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[#b088f9] transition-all">
                    {project.title}
                  </h3>
                  <p className="font-mono text-white/60 text-xs md:text-sm leading-relaxed mb-4 md:mb-6 italic min-h-[40px] md:min-h-[50px]">{project.description}</p>

                  <div className="flex flex-wrap gap-1.5 md:gap-2 mb-4 md:mb-6">
                    {project.technologies.slice(0, 4).map(tech => (
                      <span key={tech} className="font-mono text-[8px] md:text-[9px] text-white/70 px-1.5 md:px-2 py-0.5 md:py-1 rounded border border-white/10 bg-white/5 tracking-wider">{tech}</span>
                    ))}
                    {project.technologies.length > 4 && (
                      <span className="font-mono text-[8px] md:text-[9px] text-white/40 px-1.5 md:px-2 py-0.5 md:py-1 tracking-wider">+{project.technologies.length - 4} MORE</span>
                    )}
                  </div>

                  <div className="mt-auto pt-3 md:pt-4 border-t border-white/10 flex flex-col gap-3 md:gap-4">
                    <div className={`w-full ${project.color}`}>
                      <div className="flex justify-between font-mono text-[8px] md:text-[9px] text-white/50 mb-1 tracking-widest">
                        <span>COMPLETION [{project.year}]</span>
                        <span className="text-current font-bold">{project.progress}%</span>
                      </div>
                      <div className="w-full h-0.5 md:h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-current shadow-[0_0_10px_currentColor] transition-all duration-1000" style={{ width: `${project.progress}%` }} />
                      </div>
                    </div>
                    <div className="flex gap-4 md:gap-6 mt-0.5 md:mt-1">
                      {project.github && (
                        <a href={project.github} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 md:gap-2 font-mono text-[9px] md:text-[10px] text-white/50 hover:text-white transition-colors tracking-widest border-b border-transparent hover:border-white pb-0.5 md:pb-1">
                          <span className="text-xs md:text-sm">◈</span> REPO
                        </a>
                      )}
                      {project.live && (
                        <a href={project.live} target="_blank" rel="noreferrer" className={`flex items-center gap-1.5 md:gap-2 font-mono text-[9px] md:text-[10px] ${project.color} hover:text-white transition-colors tracking-widest border-b border-transparent hover:border-current pb-0.5 md:pb-1`}>
                          <span className="text-xs md:text-sm">▶</span> DEPLOY
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {PROJECTS_DATA.length > 4 && (
          <div className="mt-12 md:mt-16 scroll-reveal opacity-0 translate-y-10" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={() => setShowAllProjects(!showAllProjects)}
              className="group relative px-6 md:px-8 py-2.5 md:py-3 bg-[#0a0520]/80 backdrop-blur-md rounded-lg border border-[#00c8ff]/30 text-white font-mono text-[10px] md:text-[11px] tracking-[2px] md:tracking-[3px] overflow-hidden hover:border-[#00c8ff]/80 transition-all duration-300 shadow-[0_0_15px_rgba(0,200,255,0.1)] hover:shadow-[0_0_25px_rgba(0,200,255,0.3)]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00c8ff]/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative z-10 flex items-center gap-2">
                {showAllProjects ? 'COLLAPSE ARCHIVE' : 'EXPAND ARCHIVE'}
                <span className={`transition-transform duration-300 ${showAllProjects ? 'rotate-180' : ''}`}>▾</span>
              </span>
            </button>
          </div>
        )}


        {/* ─────────────────────────────────────────────
            TECHNICAL SKILLS SECTION - Mobile Responsive
        ───────────────────────────────────────────── */}
        <div id="skills" className="w-full mt-12 md:mt-16 flex flex-col items-center w-full scroll-mt-[15vh] md:scroll-mt-[20vh]">

          {/* Section Header */}
          <div className="text-center mb-12 md:mb-16 scroll-reveal opacity-0 px-4" style={{ animationDelay: '0.1s' }}>
            <h2 className="font-mono text-[11px] md:text-[12px] tracking-[3px] md:tracking-[4px] text-[#00ff88] font-bold mb-3 md:mb-4 animate-pulse">
              // ARSENAL OF EXPERTISE
            </h2>
            <h1 className="font-mono text-4xl sm:text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#00ff88] tracking-widest uppercase" style={{ textShadow: '0 0 20px rgba(0, 255, 136, 0.4)' }}>
              TECHNICAL SKILLS
            </h1>
            <div className="w-16 md:w-24 h-px bg-gradient-to-r from-transparent via-[#00ff88] to-transparent mx-auto mt-4 md:mt-6 shadow-[0_0_8px_rgba(0,255,136,0.5)]" />
          </div>

          {/* Skills Grid — redesigned cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 w-full max-w-6xl px-2">
            {groupedSkills.map((group, index) => (
              <div
                key={group.category}
                className={`relative group bg-[#060312]/90 backdrop-blur-md rounded-2xl border ${group.border} overflow-hidden transition-all duration-500 hover:-translate-y-2 md:hover:-translate-y-3 scroll-reveal opacity-0 translate-y-20`}
                style={{
                  animationDelay: `${0.1 + (index % 3) * 0.12}s`,
                  boxShadow: '0 0 0px transparent',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 40px ${group.glowColor || 'rgba(150,100,255,0.2)'},0 0 80px ${group.glowColor || 'rgba(150,100,255,0.08)'}`; }}
                onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 0 0px transparent'; }}
              >
                {/* Ambient background glow blob */}
                <div
                  className={`absolute -top-12 md:-top-16 -right-12 md:-right-16 w-36 h-36 md:w-48 md:h-48 rounded-full ${group.bg} opacity-30 group-hover:opacity-60 blur-[60px] transition-all duration-700 pointer-events-none`}
                />

                {/* Top scan-line accent */}
                <div className={`absolute top-0 left-0 w-full h-[2px] ${group.bg} opacity-60 group-hover:opacity-100 transition-opacity`}
                  style={{ background: `linear-gradient(90deg, transparent, ${group.glowColor || '#9664ff'}, transparent)` }}
                />

                {/* Subtle corner brackets — space terminal feel */}
                <div className={`absolute top-2 md:top-3 left-2 md:left-3 w-3 h-3 md:w-4 md:h-4 border-t border-l opacity-40 group-hover:opacity-80 transition-opacity ${group.color.replace('text-', 'border-')}`} />
                <div className={`absolute top-2 md:top-3 right-2 md:right-3 w-3 h-3 md:w-4 md:h-4 border-t border-r opacity-40 group-hover:opacity-80 transition-opacity ${group.color.replace('text-', 'border-')}`} />
                <div className={`absolute bottom-2 md:bottom-3 left-2 md:left-3 w-3 h-3 md:w-4 md:h-4 border-b border-l opacity-40 group-hover:opacity-80 transition-opacity ${group.color.replace('text-', 'border-')}`} />
                <div className={`absolute bottom-2 md:bottom-3 right-2 md:right-3 w-3 h-3 md:w-4 md:h-4 border-b border-r opacity-40 group-hover:opacity-80 transition-opacity ${group.color.replace('text-', 'border-')}`} />

                <div className="relative z-10 p-5 md:p-7 flex flex-col h-full">

                  {/* Card header */}
                  <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-5">
                    {/* Icon planet */}
                    <div className={`relative w-12 h-12 md:w-14 md:h-14 rounded-xl ${group.bg} border ${group.border} flex items-center justify-center text-xl md:text-2xl shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}
                      style={{ boxShadow: `0 0 20px ${group.glowColor || 'rgba(150,100,255,0.3)'}` }}>
                      <span className={`${group.color}`} style={{ filter: `drop-shadow(0 0 8px currentColor)` }}>{group.icon}</span>
                      {/* Orbit ring */}
                      <div className={`absolute inset-[-5px] md:inset-[-6px] rounded-xl border ${group.border} opacity-0 group-hover:opacity-40 transition-opacity scale-110`} />
                    </div>

                    <div>
                      <div className={`font-mono text-[10px] md:text-[11px] tracking-[2px] md:tracking-[3px] ${group.color} opacity-70 mb-0.5 md:mb-1`}>SYS.MODULE</div>
                      <h3 className="font-mono text-white text-sm md:text-base tracking-[2px] md:tracking-[3px] font-bold leading-tight">{group.category}</h3>
                    </div>

                    {/* Live indicator dot */}
                    <div className="ml-auto flex flex-col items-center gap-0.5 md:gap-1">
                      <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${group.color.replace('text-', 'bg-')} animate-pulse`}
                        style={{ boxShadow: `0 0 8px currentColor` }} />
                      <div className="font-mono text-[7px] md:text-[8px] text-white/30 tracking-widest">LIVE</div>
                    </div>
                  </div>

                  {/* Divider line with node count */}
                  <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-5">
                    <div className={`flex-1 h-px opacity-20 ${group.border.replace('border-', 'bg-')}`}
                      style={{ background: `linear-gradient(90deg, ${group.glowColor || '#9664ff'}40, transparent)` }} />
                    <span className={`font-mono text-[8px] md:text-[9px] ${group.color} opacity-50 tracking-widest`}>{group.skills.length} MODULES</span>
                  </div>

                  {/* Skill pills — styled as terminal module tags */}
                  <div className="flex flex-wrap gap-1.5 md:gap-2">
                    {group.skills.map((skill, i) => (
                      <div
                        key={skill}
                        className={`relative font-mono text-[11px] md:text-[12px] tracking-wider px-2 md:px-3 py-1 md:py-1.5 rounded-md border ${group.border} bg-[#0a0520]/60 cursor-default overflow-hidden
                          transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0a0520]`}
                        style={{
                          transitionDelay: `${i * 25}ms`,
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.boxShadow = `0 0 12px ${group.glowColor || 'rgba(150,100,255,0.4)'}`; e.currentTarget.style.borderColor = group.glowColor || '#9664ff'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = ''; }}
                      >
                        {/* Subtle left accent bar */}
                        <span className={`absolute left-0 top-0 w-[2px] h-full ${group.color.replace('text-', 'bg-')} opacity-0 group-hover:opacity-60 transition-opacity`} />
                        <span className={`${group.color} opacity-90`}>{skill}</span>
                      </div>
                    ))}
                  </div>

                  {/* Bottom progress bar — visual flair */}
                  <div className="mt-4 md:mt-5 pt-3 md:pt-4 border-t border-white/5">
                    <div className="flex justify-between font-mono text-[7px] md:text-[8px] text-white/30 tracking-widest mb-1.5 md:mb-2">
                      <span>PROFICIENCY INDEX</span>
                      <span className={group.color}>OPERATIONAL</span>
                    </div>
                    <div className="w-full h-0.5 md:h-1 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000`}
                        style={{
                          width: '85%',
                          background: `linear-gradient(90deg, ${group.glowColor || '#9664ff'}, ${group.glowColor || '#9664ff'}88)`,
                          boxShadow: `0 0 8px ${group.glowColor || '#9664ff'}`,
                        }}
                      />
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-[15vh] md:h-[25vh] w-full" />

        {/* ─────────────────────────────────────────────
            CERTS & ACHIEVEMENTS - Mobile Responsive
        ───────────────────────────────────────────── */}
        <div id="certification" className="w-full flex flex-col xl:flex-row gap-8 md:gap-12 max-w-7xl justify-center items-stretch pb-[30vh] md:pb-[40vh] scroll-mt-[15vh] md:scroll-mt-[20vh]">

          {/* Certificates */}
          <div className="flex-1 flex flex-col items-center xl:items-start w-full">
            <div className="text-center xl:text-left mb-8 md:mb-12 scroll-reveal opacity-0 px-4" style={{ animationDelay: '0.1s' }}>
              <h2 className="font-mono text-[11px] md:text-[12px] tracking-[3px] md:tracking-[4px] text-[#00c8ff] font-bold mb-3 md:mb-4 animate-pulse">// VERIFIED CREDENTIALS</h2>
              <h1 className="font-mono text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#00c8ff] tracking-widest uppercase" style={{ textShadow: '0 0 15px rgba(0, 200, 255, 0.4)' }}>
                CERTIFICATIONS
              </h1>
              <div className="w-12 md:w-16 h-px bg-gradient-to-r from-transparent via-[#00c8ff] to-transparent mx-auto xl:mx-0 mt-3 md:mt-4 opacity-50" />
            </div>

            <div className="flex flex-col gap-4 md:gap-6 w-full max-w-2xl px-4 xl:px-0">
              {certificates.map((cert, i) => (
                <div key={cert.title}
                  className={`group relative bg-[#060312]/60 backdrop-blur-md rounded-xl border ${cert.border} p-4 md:p-6 overflow-hidden transition-all duration-500 hover:-translate-y-2 scroll-reveal opacity-0 translate-y-20`}
                  style={{ animationDelay: `${0.1 + i * 0.1}s` }}
                  onMouseEnter={(e) => e.currentTarget.style.boxShadow = `0 0 25px ${cert.shadow}`}
                  onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
                >
                  <div className={`absolute top-0 left-0 w-1 h-full ${cert.bg.replace('/5', '/50')} group-hover:bg-gradient-to-b group-hover:from-white group-hover:to-transparent transition-all duration-500`} />
                  <div className="flex gap-3 md:gap-5 items-center">
                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-lg bg-[#0a0520] border ${cert.border} flex items-center justify-center text-2xl md:text-3xl shrink-0 group-hover:scale-110 transition-transform duration-500 ${cert.color}`}>
                      <span style={{ filter: `drop-shadow(0 0 8px ${cert.shadow})` }}>{cert.icon}</span>
                    </div>
                    <div className="flex-1 pr-12">
                      <h3 className="font-mono text-white text-base md:text-lg tracking-wider font-bold mb-1.5 md:mb-2">{cert.title}</h3>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 font-mono text-[9px] md:text-[10px] text-white/50 tracking-widest">
                        <span>{cert.issuer}</span>
                        <span className="hidden sm:block w-1 h-1 rounded-full bg-white/20" />
                        <span className={`${cert.color} border border-current/20 px-1.5 md:px-2 py-0.5 rounded-sm w-fit`}>{cert.date}</span>
                      </div>
                    </div>
                    {cert.link && cert.link !== '#' && (
                      <a 
                        href={cert.link.startsWith('http') ? cert.link : `https://${cert.link}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className={`absolute right-4 md:right-6 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full border ${cert.border} flex items-center justify-center ${cert.color} hover:bg-white/10 transition-all group/btn shadow-[0_0_10px_rgba(255,255,255,0.05)] hover:shadow-[0_0_15px_currentColor]`}
                      >
                        <span className="text-[10px] md:text-xs font-bold font-mono group-hover/btn:scale-110 transition-transform">VIEW</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="flex-1 flex flex-col items-center xl:items-start w-full mt-12 md:mt-16 xl:mt-0">
            <div className="text-center xl:text-left mb-8 md:mb-12 scroll-reveal opacity-0 px-4" style={{ animationDelay: '0.1s' }}>
              <h2 className="font-mono text-[11px] md:text-[12px] tracking-[3px] md:tracking-[4px] text-[#b088f9] font-bold mb-3 md:mb-4 animate-pulse">// MILESTONES & HONORS</h2>
              <h1 className="font-mono text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#b088f9] tracking-widest uppercase" style={{ textShadow: '0 0 15px rgba(176, 136, 249, 0.4)' }}>
                ACHIEVEMENTS
              </h1>
              <div className="w-12 md:w-16 h-px bg-gradient-to-r from-transparent via-[#b088f9] to-transparent mx-auto xl:mx-0 mt-3 md:mt-4 opacity-50" />
            </div>

            <div className="flex flex-col gap-4 md:gap-6 w-full max-w-2xl px-4 xl:px-0">
              {achievements.map((ach, i) => (
                <div key={ach.title}
                  className={`group relative bg-[#060312]/60 backdrop-blur-md rounded-xl border ${ach.border} p-4 md:p-6 overflow-hidden transition-all duration-500 hover:-translate-y-2 scroll-reveal opacity-0 translate-y-20`}
                  style={{ animationDelay: `${0.2 + i * 0.1}s` }}
                  onMouseEnter={(e) => e.currentTarget.style.boxShadow = `0 0 25px ${ach.shadow}`}
                  onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
                >
                  <div className={`absolute top-0 right-0 w-full h-1 ${ach.bg.replace('/5', '/50')} group-hover:bg-gradient-to-r group-hover:from-transparent group-hover:to-white transition-all duration-500`} />
                  <div className="flex gap-3 md:gap-5">
                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-lg bg-[#0a0520] border ${ach.border} flex items-center justify-center text-2xl md:text-3xl shrink-0 group-hover:scale-110 transition-transform duration-500 ${ach.color}`}>
                      <span style={{ filter: `drop-shadow(0 0 8px ${ach.shadow})` }}>{ach.icon}</span>
                    </div>
                    <div className="flex-1 pr-12">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2 md:mb-3">
                        <h3 className="font-mono text-white text-base md:text-lg tracking-wider font-bold pr-0 sm:pr-4">{ach.title}</h3>
                        <span className={`shrink-0 font-mono text-[8px] md:text-[9px] px-1.5 md:px-2 py-0.5 md:py-1 rounded border ${ach.border} ${ach.bg} ${ach.color} tracking-widest w-fit`}>{ach.year}</span>
                      </div>
                      <p className="font-mono text-[12px] md:text-[13px] leading-relaxed text-white/60 italic group-hover:text-white/80 transition-colors">{ach.description}</p>
                    </div>
                    {ach.link && ach.link !== '#' && (
                      <a 
                        href={ach.link.startsWith('http') ? ach.link : `https://${ach.link}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className={`absolute right-4 md:right-6 top-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full border ${ach.border} flex items-center justify-center ${ach.color} hover:bg-white/10 transition-all group/btn shadow-[0_0_10px_rgba(255,255,255,0.05)] hover:shadow-[0_0_15px_currentColor]`}
                      >
                        <span className="text-[10px] md:text-xs font-bold font-mono group-hover/btn:scale-110 transition-transform">VIEW</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>



        {/* ─────────────────────────────────────────────
            CONTACT SECTION - Mobile Responsive
        ───────────────────────────────────────────── */}
        <div id="contact" className="w-full flex flex-col items-center pb-[20vh] md:pb-[30vh] scroll-mt-[15vh] md:scroll-mt-[20vh]">
          <div className="text-center mb-12 md:mb-16 scroll-reveal opacity-0 px-4" style={{ animationDelay: '0.1s' }}>
            <h2 className="font-mono text-[11px] md:text-[12px] tracking-[3px] md:tracking-[4px] text-[#ff50c8] font-bold mb-3 md:mb-4 animate-pulse">// INITIATE TRANSMISSION</h2>
            <h1 className="font-mono text-4xl sm:text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#ff50c8] tracking-widest uppercase" style={{ textShadow: '0 0 20px rgba(255, 80, 200, 0.4)' }}>
              CONTACT ME
            </h1>
            <div className="w-16 md:w-24 h-px bg-gradient-to-r from-transparent via-[#ff50c8] to-transparent mx-auto mt-4 md:mt-6 shadow-[0_0_8px_rgba(255,80,200,0.5)]" />
          </div>

          <div className="flex flex-col lg:flex-row gap-6 md:gap-8 w-full max-w-5xl px-4 xl:px-0">

            <div className="flex-1 flex flex-col gap-4 md:gap-6">
              <div className="bg-[#060312]/60 backdrop-blur-md rounded-2xl border border-white/10 p-6 md:p-8 hover:border-[#ff50c8]/40 transition-colors duration-500 scroll-reveal opacity-0 translate-y-10" style={{ animationDelay: '0.2s' }}>
                <h3 className="font-mono text-white text-xl md:text-2xl font-bold mb-4 md:mb-6 tracking-widest">CONNECT</h3>
                <p className="font-mono text-white/60 text-xs md:text-sm mb-6 md:mb-8 leading-relaxed">
                  Ready to collaborate on pushing the boundaries of the digital frontier? Open a channel and let's explore what we can build together.
                </p>
                <div className="flex flex-col gap-3 md:gap-4">
                  <a href={`mailto:${contactInfo.email}`} className="flex items-center gap-3 md:gap-4 group">
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60 group-hover:text-[#ff50c8] group-hover:border-[#ff50c8]/40 group-hover:bg-[#ff50c8]/10 transition-all">✉</div>
                    <span className="font-mono text-white/80 text-xs md:text-sm tracking-wider group-hover:text-white transition-colors break-all">{contactInfo.email}</span>
                  </a>
                  <div className="flex items-center gap-3 md:gap-4 group cursor-default">
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60 group-hover:text-[#00c8ff] group-hover:border-[#00c8ff]/40 group-hover:bg-[#00c8ff]/10 transition-all">✆</div>
                    <span className="font-mono text-white/80 text-xs md:text-sm tracking-wider group-hover:text-white transition-colors">{contactInfo.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 md:gap-4 group cursor-default">
                    <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60 group-hover:text-[#00ff88] group-hover:border-[#00ff88]/40 group-hover:bg-[#00ff88]/10 transition-all">📍</div>
                    <span className="font-mono text-white/80 text-xs md:text-sm tracking-wider group-hover:text-white transition-colors">{contactInfo.location}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 md:gap-4 scroll-reveal opacity-0 translate-y-10" style={{ animationDelay: '0.3s' }}>
                {contactInfo.socials.map((social) => (
                  <a key={social.name} href={social.url} target="_blank" rel="noreferrer"
                    className={`group relative bg-[#060312]/60 backdrop-blur-md rounded-xl border ${social.border} p-3 md:p-4 flex flex-col items-center justify-center gap-2 md:gap-3 overflow-hidden hover:-translate-y-1 transition-all duration-300`}
                    onMouseEnter={(e) => e.currentTarget.style.boxShadow = `0 0 20px ${social.shadow}`}
                    onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
                  >
                    <div className={`absolute inset-0 ${social.bg.replace('/5', '/20')} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                    <span className={`text-xl md:text-2xl relative z-10 ${social.color} group-hover:scale-110 transition-transform`} style={{ filter: `drop-shadow(0 0 8px ${social.shadow})` }}>{social.icon}</span>
                    <span className="font-mono text-[8px] md:text-[9px] tracking-widest text-white/60 group-hover:text-white relative z-10">{social.name}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Contact Form with EmailJS-ready structure */}
            <div className="flex-[1.5] w-full mt-8 lg:mt-0 bg-[#060312]/60 backdrop-blur-md rounded-2xl border border-white/10 p-6 md:p-8 scroll-reveal opacity-0 translate-y-20 relative overflow-hidden" style={{ animationDelay: '0.4s' }}>
              <div className="absolute -top-24 md:-top-32 -right-24 md:-right-32 w-48 h-48 md:w-64 md:h-64 bg-[#ff50c8] opacity-10 rounded-full blur-[80px] pointer-events-none" />

              <form ref={formRef} className="relative z-10 flex flex-col gap-4 md:gap-6" onSubmit={sendEmail}>
                <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                  <div className="flex-1 flex flex-col gap-1.5 md:gap-2">
                    <label className="font-mono text-[11px] md:text-[12px] text-white/50 tracking-widest uppercase">Designation / Name</label>
                    <input
                      type="text"
                      name="from_name"
                      required
                      className="w-full bg-[#0a0520]/80 hover:bg-[#060312] border border-white/10 hover:border-white/30 rounded-lg px-3 md:px-4 py-2 md:py-3 font-mono text-xs md:text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#ff50c8] focus:bg-[#ff50c8]/10 focus:shadow-[0_0_20px_rgba(255,80,200,0.15)] transition-all duration-300"
                      placeholder="GUEST_001"
                    />
                  </div>
                  <div className="flex-1 flex flex-col gap-1.5 md:gap-2">
                    <label className="font-mono text-[11px] md:text-[12px] text-white/50 tracking-widest uppercase">Comm Channel (Email)</label>
                    <input
                      type="email"
                      name="reply_to"
                      required
                      className="w-full bg-[#0a0520]/80 hover:bg-[#060312] border border-white/10 hover:border-white/30 rounded-lg px-3 md:px-4 py-2 md:py-3 font-mono text-xs md:text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#ff50c8] focus:bg-[#ff50c8]/10 focus:shadow-[0_0_20px_rgba(255,80,200,0.15)] transition-all duration-300"
                      placeholder="signal@domain.com"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:gap-2">
                  <label className="font-mono text-[11px] md:text-[12px] text-white/50 tracking-widest uppercase">Signal Classification</label>
                  <div className="relative">
                    <select
                      name="subject"
                      defaultValue=""
                      required
                      className="w-full appearance-none bg-[#0a0520]/80 hover:bg-[#060312] border border-white/10 hover:border-white/30 rounded-lg px-3 md:px-4 py-2 md:py-3 font-mono text-xs md:text-sm text-white focus:outline-none focus:border-[#ff50c8] focus:bg-[#ff50c8]/10 focus:shadow-[0_0_20px_rgba(255,80,200,0.15)] transition-all duration-300 cursor-pointer"
                    >
                      <option value="" disabled className="bg-[#0a0520] text-white/40">Select Transmission Purpose...</option>
                      <option value="Project Collaboration" className="bg-[#0a0520] text-white">Project Collaboration</option>
                      <option value="Recruitment / Hire" className="bg-[#0a0520] text-[#00ff88]">Recruitment / Hire</option>
                      <option value="General Inquiry" className="bg-[#0a0520] text-[#00c8ff]">General Inquiry</option>
                    </select>
                    <div className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#ff50c8] font-mono text-xs">▾</div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:gap-2">
                  <label className="font-mono text-[11px] md:text-[12px] text-white/50 tracking-widest uppercase">Encrypted Message</label>
                  <textarea
                    rows="4"
                    name="message"
                    required
                    className="w-full bg-[#0a0520]/80 hover:bg-[#060312] border border-white/10 hover:border-white/30 rounded-lg px-3 md:px-4 py-2 md:py-3 font-mono text-xs md:text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#ff50c8] focus:bg-[#ff50c8]/10 focus:shadow-[0_0_20px_rgba(255,80,200,0.15)] transition-all duration-300 resize-none"
                    placeholder="Initiating sequence..."
                  />
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4 mt-2 md:mt-4">
                  <div className="font-mono text-[9px] md:text-[10px] tracking-widest uppercase text-center md:text-left">
                    {status === 'success' && <span className="text-[#00ff88] animate-pulse">✓ Signal transmitted successfully</span>}
                    {status === 'error' && <span className="text-red-500 animate-pulse">⚠ Transmission failure. Check logs.</span>}
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className={`group relative w-full md:w-auto px-8 md:px-10 py-3 md:py-4 bg-[#ff50c8]/10 backdrop-blur-md rounded-lg border border-[#ff50c8]/30 text-white font-mono text-[10px] md:text-xs tracking-[3px] md:tracking-[4px] overflow-hidden hover:border-[#ff50c8] hover:bg-[#ff50c8]/20 transition-all duration-300 shadow-[0_0_15px_rgba(255,80,200,0.1)] hover:shadow-[0_0_30px_rgba(255,80,200,0.4)] ${status === 'sending' ? 'opacity-50 cursor-wait' : ''}`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#ff50c8]/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    <span className="relative z-10 flex items-center justify-center gap-2 md:gap-3">
                      {status === 'sending' ? 'TRANSMITTING...' : 'TRANSMIT SIGNAL'}
                      <span className={`text-[#ff50c8] group-hover:translate-x-2 transition-transform ${status === 'sending' ? 'animate-ping' : ''}`}>→</span>
                    </span>
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>

      </div>{/* end contentWrapperRef */}
    </div>
  );
};

export default ScrollScene;