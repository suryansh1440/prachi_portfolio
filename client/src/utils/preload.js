export const loadScene = async (folder, count, onProgress) => {
  const frames = [];
  let loaded = 0;
  
  for (let i = 1; i <= count; i++) {
    const frameNumber = i.toString().padStart(4, '0');
    const src = `/${folder}/frame_${frameNumber}.webp`;
    frames.push(new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        loaded++;
        if (onProgress) onProgress((loaded / count) * 100);
        resolve(img);
      };
      img.onerror = () => {
        loaded++;
        if (onProgress) onProgress((loaded / count) * 100);
        resolve(null);
      };
      img.src = src;
    }));
  }
  return Promise.all(frames);
};
