import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Synchronizes Lenis smooth scrolling cleanly with GSAP ScrollTrigger
 * using a single RAF ticker (no competing animation loops).
 */
export class ScrollController {
  constructor({ prefersReducedMotion = false } = {}) {
    this.prefersReducedMotion = prefersReducedMotion;
    this.lenis = null;
    this.onTicker = null;

    if (!prefersReducedMotion) {
      this.lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.5,
      });

      this.lenis.on('scroll', ScrollTrigger.update);

      this.onTicker = (time) => {
        this.lenis?.raf(time * 1000);
      };
      gsap.ticker.add(this.onTicker);
      gsap.ticker.lagSmoothing(0);
    }
  }

  stop() {
    this.lenis?.stop();
  }

  start() {
    this.lenis?.start();
  }

  scrollTo(target, { offset = 0, duration = 1.4 } = {}) {
    if (this.lenis) {
      this.lenis.scrollTo(target, { offset, duration });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'auto' });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'auto' });
    }
  }

  refresh() {
    ScrollTrigger.refresh();
  }

  destroy() {
    if (this.onTicker) {
      gsap.ticker.remove(this.onTicker);
    }
    this.lenis?.destroy();
    this.lenis = null;
    ScrollTrigger.getAll().forEach((st) => st.kill());
  }
}
