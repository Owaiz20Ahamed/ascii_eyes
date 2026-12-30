import React, { useEffect, useRef } from 'react';
import { BACKGROUND_MUSIC_SRC } from '../config.js';

export default function BackgroundMusic() {
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const gestureEvents = ['pointerdown', 'keydown', 'touchstart'];
    const removeGestureListeners = () => {
      gestureEvents.forEach((eventName) => {
        window.removeEventListener(eventName, startFromGesture);
      });
    };
    const startPlayback = () => {
      audio.play().catch((error) => {
        if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
          console.error('Background music could not be played.', error);
        }
      });
    };
    const startFromGesture = () => {
      if (!audio.paused) return;
      audio.currentTime = 0;
      startPlayback();
    };

    audio.addEventListener('playing', removeGestureListeners);
    gestureEvents.forEach((eventName) => {
      window.addEventListener(eventName, startFromGesture);
    });
    startPlayback();

    return () => {
      removeGestureListeners();
      audio.removeEventListener('playing', removeGestureListeners);
    };
  }, []);

  return (
    <audio
      ref={audioRef}
      src={BACKGROUND_MUSIC_SRC}
      autoPlay
      loop
      preload="auto"
      hidden
    />
  );
}
