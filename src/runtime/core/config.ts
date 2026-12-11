/**
 * core/config — bundle L56456–56493 (`tc`, `af`).
 * The scene's settings per device class; `active` is the one in use.
 */
/** bundle `tc` */
export const isMobileUA = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

const pixelRatio = Math.min(window.devicePixelRatio, 2);

/** bundle `af` */
export const sceneConfig = {
  desktop: {
    enableBlur: false,
    enableBrightness: true,
    scene: {
      backgroundIntensity: 0.08,
      environmentIntensity: 1,
      fogColor: 1446422,
      fogNear: 1,
      fogFar: 1e3,
      toneMapping: 4,
      toneMappingExposure: 1.2,
    },
    sphere: { reflectionBrightness: 0.8, reflectionContrast: 1.2 },
    performance: { pixelRatio, antialias: true, precision: "highp" },
    effects: { rotationInfluence: 1, heroScrollProgress: 0, brightnessRange: [1, 0.05], blurRange: [0.2, 4] },
    particles: { enable: true, count: 500, radius: 15, opacity: { min: 0.1, max: 0.6 }, movement: { speed: 0.001, drift: 0.002 } },
  },
  mobile: {
    enableBlur: false,
    enableBrightness: true,
    scene: {
      backgroundIntensity: 0.07,
      environmentIntensity: 1,
      fogColor: 1446422,
      fogNear: 1,
      fogFar: 1e3,
      toneMapping: 4,
      toneMappingExposure: 1,
    },
    sphere: { reflectionBrightness: 0.8, reflectionContrast: 1.2 },
    performance: { pixelRatio, antialias: true, precision: "highp" },
    effects: { rotationInfluence: 0.5, heroScrollProgress: 0, brightnessRange: [1, 0.05], blurRange: [0, 2] },
    particles: { enable: true, count: 250, radius: 10, opacity: { min: 0.1, max: 0.4 }, movement: { speed: 5e-4, drift: 0.001 } },
  },
  active: {} as Record<string, unknown>,
};
sceneConfig.active = isMobileUA ? sceneConfig.mobile : sceneConfig.desktop;
