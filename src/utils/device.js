/**
 * Device capability detection & adaptive rendering configuration.
 */

export function detectWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function getDeviceProfile() {
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isTouch: false,
      prefersReducedMotion: false,
      maxPixelRatio: 2,
      enableBloom: true,
      enableShadows: true,
      particleCount: 160,
    };
  }

  const width = window.innerWidth;
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    isMobile,
    isTablet,
    isTouch,
    prefersReducedMotion,
    maxPixelRatio: isMobile ? 1.5 : Math.min(window.devicePixelRatio || 1, 2),
    enableBloom: !isMobile && !prefersReducedMotion,
    enableShadows: !isMobile,
    particleCount: isMobile ? 48 : isTablet ? 96 : 160,
  };
}
