// Replace this filename with the eye-footage file you add to public/assets/.
const ASSET_BASE_URL = import.meta.env.BASE_URL;

export const EYES_VIDEO_SRC = `${ASSET_BASE_URL}assets/eyes.mp4`;
export const BACKGROUND_MUSIC_SRC = `${ASSET_BASE_URL}assets/alvida%20alvida.mp3`;
export const FLORAL_FRAME_SRC = `${ASSET_BASE_URL}assets/floral-frame.png`;

export const ASCII_CONFIG = {
  characters: ' .:-=+*#%@',
  fontFamily: 'monospace',
  fontSize: 5,
  characterSpacing: 1.08,
  brightness: 1.5,
  contrast: 1.3,
  gamma: 0.58,
  opacity: 0.86,
  targetFPS: 30,
  flickerIntensity: 0.015,
  brightnessPulseIntensity: 0.06,
  scanlineOpacity: 0.055,
  glitchIntensity: 0.008,
  disintegrationIntensity: 0.16,
  revealDuration: 1800,
  eyeRevealDelay: 10_290,
  sceneDuration: 21_000,
  enableFilmGrain: true,
  enableFlicker: true,
  enableBrightnessPulse: true,
  enableGlitch: true,
  enableScanlines: true,
  enableDisintegration: true,
};
