import React, { useEffect, useRef } from 'react';
import { ASCII_CONFIG } from '../config.js';

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smoothstep = (value) => {
  const amount = clamp(value);
  return amount * amount * (3 - 2 * amount);
};

function createToneMap(characters) {
  const lookup = new Uint8Array(256);
  const maximumIndex = characters.length - 1;

  for (let value = 0; value < lookup.length; value += 1) {
    const luminance = Math.pow(value / 255, ASCII_CONFIG.gamma);
    const contrasted = (luminance - 0.5) * ASCII_CONFIG.contrast + 0.5;
    const adjusted = clamp(contrasted * ASCII_CONFIG.brightness);
    lookup[value] = Math.round(adjusted * maximumIndex);
  }

  return lookup;
}

export default function AsciiCanvas({ videoRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !video || !context) return undefined;

    const sampleCanvas = document.createElement('canvas');
    const sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!sampleContext) return undefined;

    const characters = ASCII_CONFIG.characters;
    const toneMap = createToneMap(characters);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const startedAt = performance.now();
    let columns = 0;
    let rows = 0;
    let cellWidth = 0;
    let lineHeight = 0;
    let canvasWidth = 0;
    let canvasHeight = 0;
    let pixelRatio = 1;
    let revealOffsets = new Float32Array(0);
    let animationFrame = 0;
    let lastFrame = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvasWidth = bounds.width;
      canvasHeight = bounds.height;
      const backingWidth = Math.max(1, Math.round(canvasWidth * pixelRatio));
      const backingHeight = Math.max(1, Math.round(canvasHeight * pixelRatio));

      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth;
        canvas.height = backingHeight;
      }
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.font = `${ASCII_CONFIG.fontSize}px ${ASCII_CONFIG.fontFamily}`;
      context.textBaseline = 'top';

      const measuredCharacterWidth = context.measureText('M').width;
      cellWidth = measuredCharacterWidth * ASCII_CONFIG.characterSpacing;
      lineHeight = ASCII_CONFIG.fontSize * 1.28;
      const nextColumns = Math.max(1, Math.floor(canvasWidth / cellWidth));
      const nextRows = Math.max(1, Math.floor(canvasHeight / lineHeight));

      if (columns !== nextColumns || rows !== nextRows) {
        columns = nextColumns;
        rows = nextRows;
        sampleCanvas.width = columns;
        sampleCanvas.height = rows;
        sampleContext.imageSmoothingEnabled = false;
        revealOffsets = new Float32Array(columns * rows);
        for (let index = 0; index < revealOffsets.length; index += 1) {
          revealOffsets[index] = Math.random() * 0.1;
        }
      }
    };

    const drawAsciiFrame = (time) => {
      if (
        video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA
        || video.paused
        || !video.videoWidth
        || !columns
        || !rows
      ) {
        return;
      }

      const sceneTime = time - startedAt;
      if (sceneTime < ASCII_CONFIG.eyeRevealDelay) {
        context.clearRect(0, 0, canvasWidth, canvasHeight);
        return;
      }

      const revealProgress = reducedMotion.matches
        ? 1
        : smoothstep((sceneTime - ASCII_CONFIG.eyeRevealDelay) / ASCII_CONFIG.revealDuration);
      const animatedEffectsEnabled = !reducedMotion.matches;
      const pulse = ASCII_CONFIG.enableBrightnessPulse && !reducedMotion.matches
        ? 1 + Math.sin(time / 520) * ASCII_CONFIG.brightnessPulseIntensity * (1 - revealProgress * 0.85)
        : 1;
      const sourceAspect = video.videoWidth / video.videoHeight;
      const targetAspect = canvasWidth / canvasHeight;
      let sourceX = 0;
      let sourceY = 0;
      let sourceWidth = video.videoWidth;
      let sourceHeight = video.videoHeight;

      if (sourceAspect > targetAspect) {
        sourceWidth = video.videoHeight * targetAspect;
        sourceX = (video.videoWidth - sourceWidth) / 2;
      } else {
        sourceHeight = video.videoWidth / targetAspect;
        sourceY = (video.videoHeight - sourceHeight) / 2;
      }

      sampleContext.fillStyle = '#000000';
      sampleContext.fillRect(0, 0, columns, rows);
      sampleContext.drawImage(
        video,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        columns,
        rows,
      );
      const frame = sampleContext.getImageData(0, 0, columns, rows).data;

      context.clearRect(0, 0, canvasWidth, canvasHeight);
      context.save();
      context.beginPath();
      context.rect(0, 0, canvasWidth, canvasHeight);
      context.clip();
      context.font = `${ASCII_CONFIG.fontSize}px ${ASCII_CONFIG.fontFamily}`;
      context.textBaseline = 'top';
      context.fillStyle = ASCII_CONFIG.textColor || '#ffffff';
      const disintegrationStart = ASCII_CONFIG.sceneDuration * 0.95;
      const disintegrationDuration = ASCII_CONFIG.sceneDuration * 0.04;
      const disintegrationActive = sceneTime >= disintegrationStart
        && sceneTime < ASCII_CONFIG.sceneDuration;
      const disintegrationProgress = animatedEffectsEnabled
        && ASCII_CONFIG.enableDisintegration
        && disintegrationActive
        ? smoothstep((sceneTime - disintegrationStart) / disintegrationDuration)
        : 0;

      for (let row = 0; row < rows; row += 1) {
        let rowOffset = 0;
        if (
          animatedEffectsEnabled
          && ASCII_CONFIG.enableGlitch
          && Math.random() < ASCII_CONFIG.glitchIntensity
        ) {
          rowOffset = (Math.random() < 0.5 ? -1 : 1) * cellWidth * (1 + Math.random() * 2);
        }

        const revealRow = (row / rows) * 0.82;
        for (let column = 0; column < columns; column += 1) {
          const cell = row * columns + column;
          const revealPoint = revealRow + (column / columns) * 0.08 + revealOffsets[cell];
          if (revealProgress < revealPoint) continue;

          if (
            disintegrationProgress > 0
            && Math.random() < disintegrationProgress * ASCII_CONFIG.disintegrationIntensity
          ) {
            continue;
          }

          const pixel = cell * 4;
          const luminance = Math.round(
            frame[pixel] * 0.2126
            + frame[pixel + 1] * 0.7152
            + frame[pixel + 2] * 0.0722,
          );
          let characterIndex = toneMap[luminance];
          if (characterIndex === 0) continue;

          if (
            animatedEffectsEnabled
            && ASCII_CONFIG.enableFlicker
            && Math.random() < ASCII_CONFIG.flickerIntensity
          ) {
            characterIndex = clamp(
              characterIndex + (Math.random() < 0.5 ? -1 : 1),
              1,
              characters.length - 1,
            );
          }

          const revealFade = smoothstep((revealProgress - revealPoint) / 0.14);
          const characterOpacity = ASCII_CONFIG.opacity
            * (0.16 + (characterIndex / (characters.length - 1)) * 0.84)
            * revealFade
            * pulse;
          const scatter = disintegrationProgress * ASCII_CONFIG.disintegrationIntensity;
          const scatterX = scatter > 0 ? (Math.random() - 0.5) * scatter * cellWidth * 3 : 0;
          const scatterY = scatter > 0 ? (Math.random() - 0.5) * scatter * lineHeight * 2 : 0;

          context.globalAlpha = characterOpacity;
          context.fillText(
            characters[characterIndex],
            column * cellWidth + rowOffset + scatterX,
            row * lineHeight + (lineHeight - ASCII_CONFIG.fontSize) / 2 + scatterY,
          );
        }
      }

      context.globalAlpha = 1;
      if (ASCII_CONFIG.enableScanlines && ASCII_CONFIG.scanlineOpacity > 0) {
        context.fillStyle = `rgba(255, 255, 255, ${ASCII_CONFIG.scanlineOpacity})`;
        const scanY = animatedEffectsEnabled ? ((sceneTime * 0.09) % canvasHeight) : 0;
        context.fillRect(0, scanY, canvasWidth, Math.max(1, lineHeight * 0.16));
        context.fillStyle = `rgba(0, 0, 0, ${ASCII_CONFIG.scanlineOpacity * 0.42})`;
        for (let y = lineHeight * 2; y < canvasHeight; y += lineHeight * 4) {
          context.fillRect(0, y, canvasWidth, 1);
        }
      }
      context.restore();
    };

    const frameInterval = 1000 / Math.max(1, ASCII_CONFIG.targetFPS);
    const renderLoop = (time) => {
      if (document.hidden || video.paused) {
        animationFrame = 0;
        return;
      }
      if (time - lastFrame >= frameInterval) {
        drawAsciiFrame(time);
        lastFrame = time;
      }
      animationFrame = window.requestAnimationFrame(renderLoop);
    };

    const startRendering = () => {
      if (document.hidden || video.paused || animationFrame) return;
      lastFrame = 0;
      animationFrame = window.requestAnimationFrame(renderLoop);
    };
    const stopRendering = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    };
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopRendering();
      } else {
        startRendering();
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    video.addEventListener('play', startRendering);
    video.addEventListener('pause', stopRendering);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    startRendering();

    return () => {
      stopRendering();
      resizeObserver.disconnect();
      video.removeEventListener('play', startRendering);
      video.removeEventListener('pause', stopRendering);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [videoRef]);

  return <canvas ref={canvasRef} className="ascii-canvas" aria-hidden="true" />;
}
