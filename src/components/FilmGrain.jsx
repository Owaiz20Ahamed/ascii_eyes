import React, { useEffect, useRef } from 'react';

export default function FilmGrain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return undefined;

    let animationFrame = 0;
    let lastFrame = 0;
    let imageData;
    let pixelCount = 0;

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.55;
      canvas.width = Math.max(1, Math.ceil(window.innerWidth * scale));
      canvas.height = Math.max(1, Math.ceil(window.innerHeight * scale));
      imageData = context.createImageData(canvas.width, canvas.height);
      pixelCount = canvas.width * canvas.height;
    };

    const render = (time) => {
      if (time - lastFrame > 72) {
        const pixels = imageData.data;
        for (let index = 0; index < pixelCount; index += 1) {
          const offset = index * 4;
          const value = Math.random() > 0.5 ? 255 : 0;
          pixels[offset] = value;
          pixels[offset + 1] = value;
          pixels[offset + 2] = value;
          pixels[offset + 3] = 16 + Math.random() * 32;
        }
        context.putImageData(imageData, 0, 0);
        lastFrame = time;
      }
      animationFrame = window.requestAnimationFrame(render);
    };

    resize();
    window.addEventListener('resize', resize);
    animationFrame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="film-grain" aria-hidden="true" />;
}
