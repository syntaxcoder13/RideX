import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { RideXNavbar } from './RideXNavbar.jsx';
import { HeroContent } from './HeroContent.jsx';
import { BusVisual } from './BusVisual.jsx';
import { FogFireTransition } from './FogFireTransition.jsx';
import { RideXWelcome } from '../welcome/RideXWelcome.jsx';
import { setupBusScrollAnimation } from './BusScrollAnimation.js';

/**
 * RideX Cinematic Scroll-Driven Hero + Seamless Welcome Slide:
 *   1. On load: Yellow coach enters automatically RIGHT -> CENTER.
 *   2. Scroll 0.08 -> 0.36: Coach drives center halfway left (with compact under-tire smoke).
 *   3. Scroll 0.36 -> 0.72: Bus + jelly text sweep OFF LEFT simultaneously while
 *      the pure-white RideX Welcome section slides in RIGHT -> CENTER right behind them!
 *   4. After 1.00: Pinned stage releases directly into the full-screen 16-frame Journey film.
 */
export function RideXHero({
  onNavigate,
  isLightNav = false,
  isLightLogo = false,
  activeSection = 'home',
  onHeroContrast,
}) {
  const outerRef = useRef(null);
  const pinRef = useRef(null);
  const busScrollRef = useRef(null);
  const busIntroRef = useRef(null);
  const frontWheelRef = useRef(null);
  const rearWheelRef = useRef(null);
  const headlightRef = useRef(null);
  const spotlightRef = useRef(null);
  const arcLeftRef = useRef(null);
  const arcRightRef = useRef(null);
  const speedAccentRef = useRef(null);
  const contentRef = useRef(null);
  const progressFillRef = useRef(null);
  const scrollBarRef = useRef(null);
  const fogStageRef = useRef(null);
  const smokeStateRef = useRef({ progress: 0, scrollX: 0 });
  const washRef = useRef(null);

  const welcomePanelRef = useRef(null);
  const welcomeCoachRef = useRef(null);
  const welcomeCurvesRef = useRef([]);
  const welcomeHeadingRef = useRef(null);
  const welcomeRightColRef = useRef(null);

  useEffect(() => {
    const introCtx = gsap.context(() => {
      gsap.from('.rx-headline', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.rx-copy-block', {
        y: 18,
        opacity: 0,
        duration: 0.85,
        delay: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pinRef);

    const cleanupScroll = setupBusScrollAnimation({
      outerRef,
      pinRef,
      busScrollRef,
      busIntroRef,
      frontWheelRef,
      rearWheelRef,
      headlightRef,
      spotlightRef,
      arcLeftRef,
      arcRightRef,
      speedAccentRef,
      contentRef,
      progressFillRef,
      scrollBarRef,
      fogStageRef,
      smokeStateRef,
      washRef,
      welcomePanelRef,
      welcomeCoachRef,
      welcomeCurvesRef,
      welcomeHeadingRef,
      welcomeRightColRef,
      onHeroContrast,
    });

    return () => {
      cleanupScroll();
      introCtx.revert();
    };
  }, [onHeroContrast]);

  return (
    <div id="home" ref={outerRef} className="rx-hero-outer">
      <RideXNavbar
        onNavigate={onNavigate}
        isLight={isLightNav}
        isLightLogo={isLightLogo}
        activeSection={activeSection}
      />

      <section ref={pinRef} className="rx-hero" aria-label="RideX hero showcase">
        {/* Atmospheric dark-slate curved studio backdrop */}
        <div className="rx-hero-backdrop" aria-hidden="true">
          <div ref={arcLeftRef} className="rx-backdrop-arc" />
          <div ref={arcRightRef} className="rx-backdrop-arc rx-backdrop-arc--right" />
          <div ref={spotlightRef} className="rx-center-spotlight" />
        </div>

        <div className="rx-horizon-floor" aria-hidden="true" />
        <div className="rx-horizon-line" aria-hidden="true" />
        <div ref={speedAccentRef} className="rx-speed-accent" aria-hidden="true" />

        {/* Upper headline & right description */}
        <HeroContent ref={contentRef} />

        {/* Auto-entering & scroll-exiting RideX yellow luxury coach */}
        <BusVisual
          ref={busScrollRef}
          busIntroRef={busIntroRef}
          frontWheelRef={frontWheelRef}
          rearWheelRef={rearWheelRef}
          headlightRef={headlightRef}
        />

        {/* Compact low-lying under-tire smoky trail moving with the bus */}
        <FogFireTransition
          ref={fogStageRef}
          smokeStateRef={smokeStateRef}
          busScrollRef={busScrollRef}
          busIntroRef={busIntroRef}
          washRef={washRef}
        />

        {/* Minimal bottom scroll indicator & timeline progress bar */}
        <div ref={scrollBarRef} className="rx-scroll-bar" aria-hidden="true">
          <div className="rx-scroll-hint">
            <span className="rx-scroll-mouse" />
            <span>Scroll to drive</span>
          </div>

          <div className="rx-progress-track">
            <div ref={progressFillRef} className="rx-progress-fill" />
          </div>
        </div>

        {/* Pure-white RideX Welcome Showcase sliding RIGHT -> CENTER right behind exiting text */}
        <RideXWelcome
          ref={welcomePanelRef}
          onNavigate={onNavigate}
          coachRef={welcomeCoachRef}
          curvePathsRef={welcomeCurvesRef}
          headingRef={welcomeHeadingRef}
          rightColRef={welcomeRightColRef}
        />
      </section>
    </div>
  );
}
