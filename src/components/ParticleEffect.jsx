import React, { useEffect, useRef } from 'react';

const LOOP_SECONDS = 21;
const PARTICLES_BEGIN = 7.5;
const PARTICLES_FULL = 8.25;
const PARTICLES_END = 10.7;
const PARTICLES_FADE = 9.8;

function smoothstep(value) {
  const amount = Math.max(0, Math.min(1, value));
  return amount * amount * (3 - 2 * amount);
}

export default function ParticleEffect() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return undefined;

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let particles = [];
    const startedAt = performance.now();

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.max(210, Math.min(650, Math.round(width * 0.52)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: (Math.random() * 2 - 1) * 0.46,
        size: 0.35 + Math.random() * 1.05,
        opacity: 0.18 + Math.random() * 0.7,
        drift: 0.6 + Math.random() * 2.3,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (time) => {
      context.clearRect(0, 0, width, height);

      const seconds = ((time - startedAt) / 1000) % LOOP_SECONDS;
      const fadeIn = smoothstep((seconds - PARTICLES_BEGIN) / (PARTICLES_FULL - PARTICLES_BEGIN));
      const fadeOut = 1 - smoothstep((seconds - PARTICLES_FADE) / (PARTICLES_END - PARTICLES_FADE));
      const intensity = fadeIn * fadeOut;

      if (intensity > 0.005) {
        context.fillStyle = `rgba(0, 0, 0, ${0.9 * intensity})`;
        context.fillRect(0, 0, width, height);

        particles.forEach((particle) => {
          const drift = Math.sin(time / 1600 * particle.drift + particle.phase);
          const x = particle.x * width + drift * 3;
          const y = height * (0.5 + particle.y * 0.55) + Math.cos(time / 2100 + particle.phase) * 2;
          const twinkle = 0.55 + Math.sin(time / 420 + particle.phase) * 0.35;

          context.globalAlpha = Math.max(0, Math.min(1, intensity * particle.opacity * twinkle));
          context.fillStyle = particle.size > 1 ? '#ffffff' : '#c7c7c7';
          context.beginPath();
          context.arc(x, y, particle.size, 0, Math.PI * 2);
          context.fill();
        });
        context.globalAlpha = 1;
      }

      animationFrame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    animationFrame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-effect" aria-hidden="true" />;
}
