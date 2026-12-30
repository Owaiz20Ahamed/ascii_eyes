import React, { useEffect, useRef, useState } from 'react';
import AsciiCanvas from './AsciiCanvas.jsx';
import { ASCII_CONFIG, EYES_VIDEO_SRC } from '../config.js';

export default function EyeVideo() {
  const videoRef = useRef(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    // Hold the footage until the particle transition reveals the eye strip.
    const playbackTimer = window.setTimeout(() => {
      video.play().catch((error) => {
        if (error.name !== 'AbortError') {
          console.warn('Eye footage could not start playing.', error);
        }
      });
    }, ASCII_CONFIG.eyeRevealDelay);

    return () => {
      window.clearTimeout(playbackTimer);
      video.pause();
    };
  }, []);

  return (
    <section
      className={`eye-window${hasFailed ? ' has-failed' : ''}`}
      aria-label="Eye footage"
    >
      <video
        ref={videoRef}
        className="eye-footage"
        src={EYES_VIDEO_SRC}
        muted
        playsInline
        loop
        preload="auto"
        onError={(event) => {
          setHasFailed(true);
          console.warn('Eye footage could not be loaded.', event.currentTarget.error);
        }}
      />
      <AsciiCanvas videoRef={videoRef} />
      {ASCII_CONFIG.enableGlitch && <div className="signal-tear" aria-hidden="true" />}
    </section>
  );
}
