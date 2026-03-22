import React, { useState, useEffect } from 'react';
import CartoonLanding from './components/CartoonLanding';
import ScrollScene from './components/ScrollScene';
import Navbar from './components/Navbar';
import FrameLoader from './components/FrameLoader';
import { loadScene } from './utils/preload';

const TOTAL_FRAMES = 480;

const App = () => {
  const [stage, setStage] = useState(1); // 1: Landing, 1.5: Loading, 2: Main
  const [activeSection, setActiveSection] = useState('HOME');
  const [loadedImages, setLoadedImages] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Background Preloading - starts when App mounts
  useEffect(() => {
    loadScene('frames', TOTAL_FRAMES, (progress) => {
      setLoadingProgress(progress);
    }).then((images) => {
      setLoadedImages(images.filter(img => img !== null));
    });
  }, []);

  const handleEnter = () => {
    if (loadingProgress < 100) {
      setStage(1.5); // Go to loading screen
    } else {
      setStage(2); // Go directly to scene
    }
  };

  const handleLoadingComplete = () => {
    setStage(2);
  };

  return (
    <>
      {stage === 1 && (
        <CartoonLanding onEnter={handleEnter} />
      )}

      {stage === 1.5 && (
        <FrameLoader 
          progress={loadingProgress} 
          onComplete={handleLoadingComplete} 
        />
      )}

      {stage === 2 && (
        <>
          <Navbar active={activeSection} />
          <ScrollScene 
            activeSection={activeSection} 
            setActiveSection={setActiveSection} 
            preloadedImages={loadedImages}
          />
        </>
      )}
    </>
  );
};

export default App;