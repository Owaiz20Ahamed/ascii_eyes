import React from 'react';
import EyeVideo from './components/EyeVideo.jsx';
import FilmGrain from './components/FilmGrain.jsx';
import ParticleEffect from './components/ParticleEffect.jsx';
import AnimatedText from './components/AnimatedText.jsx';
import BackgroundMusic from './components/BackgroundMusic.jsx';
import { ASCII_CONFIG, FLORAL_FRAME_SRC } from './config.js';

export default function App() {
  return (
    <main className="experience" aria-label="Cinematic eyes">
      <BackgroundMusic />
      <img
        className="floral-frame"
        src={FLORAL_FRAME_SRC}
        alt=""
        aria-hidden="true"
      />
      <div className="composition">
        <EyeVideo />
        <ParticleEffect />
        <AnimatedText />
      </div>
      {ASCII_CONFIG.enableFilmGrain && <FilmGrain />}
      {ASCII_CONFIG.enableScanlines && <div className="scanlines" aria-hidden="true" />}
    </main>
  );
}
