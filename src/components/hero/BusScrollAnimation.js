import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Dual-layer GSAP choreography for the RideX Hero coach + Realistic Tire Smoke:
 *
 * 1. AUTOMATIC LOAD ENTRANCE (no scroll needed):
 *    `busIntroRef` automatically glides RIGHT (+116vw) -> CENTER (0) with
 *    smooth automotive deceleration and spinning wheels. Zero smoke at rest.
 *
 * 2. SCROLL-DRIVEN DEPARTURE + AUTHENTIC UNDER-TIRE SMOKE ENGULF:
 *    - 0.00 -> 0.09 : Brief resting frame dead center.
 *    - 0.09 -> 0.72 : Bus accelerates CENTER -> completely off-screen LEFT.
 *    - 0.09 -> 0.92 : Real procedural fBm smoke puffs erupt directly from under
 *                     BOTH front and rear tires, trailing rightward, rising and
 *                     billowing organically until thick smoke blankets the whole
 *                     screen before the next section emerges cleanly above it.
 */
export function setupBusScrollAnimation({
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
}) {
  const outer = outerRef.current;
  const pin = pinRef.current;
  const busScroll = busScrollRef.current;
  const busIntro = busIntroRef.current;
  if (!outer || !pin || !busScroll || !busIntro) return () => { };

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion) {
    gsap.set(busIntro, { x: 0 });
    gsap.set(busScroll, { x: 0 });
    return () => { };
  }

  const mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: '(min-width: 769px)',
      isMobile: '(max-width: 768px)',
    },
    (context) => {
      const { isMobile } = context.conditions;

      const getStartX = () => window.innerWidth * (isMobile ? 1.25 : 1.16);
      const getExitX = () => -window.innerWidth * (isMobile ? 1.32 : 1.22);
      const getWheelRadiusPx = () => {
        const busWidth =
          busIntro.getBoundingClientRect().width || window.innerWidth * 0.83;
        return Math.max(20, busWidth * 0.0492);
      };

      const motion = {
        introX: getStartX(),
        scrollX: 0,
      };

      const syncWheels = () => {
        const radius = getWheelRadiusPx();
        const totalX = motion.introX + motion.scrollX;
        const angleDeg = (totalX / radius) * (180 / Math.PI);
        if (frontWheelRef.current) {
          gsap.set(frontWheelRef.current, { rotation: angleDeg, force3D: true });
        }
        if (rearWheelRef.current) {
          gsap.set(rearWheelRef.current, { rotation: angleDeg, force3D: true });
        }
        if (smokeStateRef?.current) {
          smokeStateRef.current.scrollX = motion.scrollX;
        }
      };

      gsap.set(busIntro, { x: motion.introX, force3D: true });
      gsap.set(busScroll, { x: 0, force3D: true });
      if (welcomePanelRef?.current) {
        gsap.set(welcomePanelRef.current, { x: 0, y: 0, xPercent: 100, yPercent: 0, force3D: true });
      }
      if (welcomeCoachRef?.current) {
        gsap.set(welcomeCoachRef.current, { x: 64, y: 0, xPercent: 0, force3D: true });
      }
      if (welcomeHeadingRef?.current) {
        gsap.set(welcomeHeadingRef.current.querySelectorAll('.rx-welcome-line'), {
          y: 68,
          opacity: 0,
          force3D: true,
        });
      }
      if (welcomeRightColRef?.current) {
        gsap.set(welcomeRightColRef.current, {
          y: 72,
          opacity: 0,
          force3D: true,
        });
      }
      const curveLens = (welcomeCurvesRef?.current || []).map((path) => {
        if (!path) return null;
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len * 0.65 });
        return { path, len };
      });
      if (smokeStateRef?.current) {
        smokeStateRef.current.progress = 0;
        smokeStateRef.current.scrollX = 0;
      }
      if (fogStageRef?.current) gsap.set(fogStageRef.current, { opacity: 1 });
      syncWheels();

      // -------------------------------------------------------------------
      // 1. AUTO ON-LOAD ENTRANCE: RIGHT -> CENTER (runs once automatically)
      // -------------------------------------------------------------------
      const introTl = gsap.timeline({ delay: 0.16 });

      introTl.to(
        motion,
        {
          introX: 0,
          duration: isMobile ? 1.35 : 1.65,
          ease: 'power3.out',
          onUpdate: () => {
            gsap.set(busIntro, { x: motion.introX, force3D: true });
            syncWheels();
          },
        },
        0
      );

      if (speedAccentRef.current) {
        introTl.fromTo(
          speedAccentRef.current,
          { x: '110vw', opacity: 0.9 },
          { x: '-20vw', opacity: 0, duration: 1.2, ease: 'power2.out' },
          0.08
        );
      }

      if (spotlightRef.current) {
        introTl.fromTo(
          spotlightRef.current,
          { opacity: 0.25, scale: 0.92 },
          { opacity: 0.95, scale: 1.0, duration: 1.4, ease: 'power2.out' },
          0.1
        );
      }

      if (headlightRef.current) {
        introTl.fromTo(
          headlightRef.current,
          { opacity: 0.95 },
          { opacity: 0.65, duration: 1.5, ease: 'power2.out' },
          0
        );
      }

      // -------------------------------------------------------------------
      // 2. SCROLL-DRIVEN EXIT + UNDER-TIRE SMOKY FOG + NEXT SECTION
      // -------------------------------------------------------------------
      const syncHeroContrast = () => {
        if (!onHeroContrast || !welcomePanelRef?.current) return;
        const left = welcomePanelRef.current.getBoundingClientRect().left;
        onHeroContrast({
          logo: left <= 148,
          pill: left <= window.innerWidth * 0.56,
        });
      };

      const scrollTl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: outer,
          start: 'top top',
          end: isMobile ? '+=275%' : '+=340%',
          pin: pin,
          scrub: 0.85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressFillRef.current) {
              gsap.set(progressFillRef.current, { scaleX: self.progress });
            }
            if (smokeStateRef?.current) {
              smokeStateRef.current.progress = self.progress;
              smokeStateRef.current.scrollX = motion.scrollX;
            }
            syncHeroContrast();
          },
        },
      });

      // Brief clean hold dead-center before rolling forward
      scrollTl.to({}, { duration: 0.08 }, 0);

      // Bus accelerates smoothly CENTER -> completely LEFT off-screen
      scrollTl.to(
        motion,
        {
          scrollX: () => getExitX(),
          duration: 0.64,
          ease: 'power2.inOut',
          onUpdate: () => {
            gsap.set(busScroll, { x: motion.scrollX, force3D: true });
            syncWheels();
          },
        },
        0.08
      );

      // Subtle localized tire smoke fades naturally as bus leaves viewport —
      // no full-screen gray wash!
      if (washRef?.current) {
        gsap.set(washRef.current, { opacity: 0 });
      }

      // Exit subtle speed line gliding left with the bus
      if (speedAccentRef.current) {
        scrollTl.fromTo(
          speedAccentRef.current,
          { x: '70vw', opacity: 0 },
          {
            x: '-40vw',
            opacity: 0.85,
            duration: 0.26,
            ease: 'power1.in',
            immediateRender: false,
          },
          0.12
        );
        scrollTl.to(
          speedAccentRef.current,
          { x: '-115vw', opacity: 0, duration: 0.28, ease: 'power2.out' },
          0.38
        );
      }

      if (headlightRef.current) {
        scrollTl.fromTo(
          headlightRef.current,
          { opacity: 0.65 },
          { opacity: 1.0, duration: 0.3, ease: 'power1.in', immediateRender: false },
          0.12
        );
      }
      if (spotlightRef.current) {
        scrollTl.fromTo(
          spotlightRef.current,
          { opacity: 0.95, scale: 1.0 },
          { opacity: 0.28, scale: 0.94, duration: 0.55, ease: 'power2.in', immediateRender: false },
          0.14
        );
      }

      // Subtle background parallax
      if (arcLeftRef.current) {
        scrollTl.to(arcLeftRef.current, { x: isMobile ? -18 : -52, duration: 1.0 }, 0);
      }
      if (arcRightRef.current) {
        scrollTl.to(arcRightRef.current, { x: isMobile ? 18 : 44, duration: 1.0 }, 0);
      }

      // Hero text stays still until bus hits HALFWAY (0.36), then sweeps LEFT
      // with jelly stretch & finishes exiting AT THE EXACT SAME MOMENT as the bus (0.72)!
      if (contentRef.current) {
        const line1 = contentRef.current.querySelector('.rx-headline-line:nth-child(1)');
        const line2 = contentRef.current.querySelector('.rx-headline-line:nth-child(2)');
        const copyBlock = contentRef.current.querySelector('.rx-copy-block');
        const jellyParts = [
          { el: line1, skewPeak: isMobile ? 14 : 20, stretchX: isMobile ? 1.14 : 1.2 },
          { el: line2, skewPeak: isMobile ? 16 : 23, stretchX: isMobile ? 1.16 : 1.22 },
          { el: copyBlock, skewPeak: isMobile ? 12 : 18, stretchX: isMobile ? 1.12 : 1.18 },
        ].filter((item) => item.el);

        jellyParts.forEach(({ el, skewPeak, stretchX }) => {
          gsap.set(el, { transformOrigin: 'center center', willChange: 'transform, opacity' });

          // Starts at 0.36 (bus halfway) -> ends at 0.72 (EXACT same end as bus!)
          scrollTl.to(
            el,
            {
              x: () => getExitX(),
              duration: 0.36,
              ease: 'power2.in',
            },
            0.36
          );

          // Elastic jelly stretch & lean peaking mid-sweep, settling as it exits
          scrollTl.to(
            el,
            {
              skewX: skewPeak,
              scaleX: stretchX,
              scaleY: 0.88,
              duration: 0.16,
              ease: 'power2.out',
            },
            0.36
          );
          scrollTl.to(
            el,
            {
              skewX: 6,
              scaleX: 1.05,
              scaleY: 0.96,
              duration: 0.2,
              ease: 'power2.inOut',
            },
            0.52
          );
        });
      }
      if (scrollBarRef.current) {
        scrollTl.to(
          scrollBarRef.current,
          { opacity: 0, duration: 0.2, ease: 'power1.out' },
          0.62
        );
      }

      // Slide pure-white RideX Welcome section IN FROM THE RIGHT (0.36 -> 0.72)
      // right behind the exiting bus & jelly text — always visible at opacity: 1!
      if (welcomePanelRef?.current) {
        scrollTl.fromTo(
          welcomePanelRef.current,
          { x: 0, xPercent: 100 },
          {
            x: 0,
            xPercent: 0,
            duration: 0.36,
            ease: 'power2.inOut',
            immediateRender: false,
            onUpdate: syncHeroContrast,
          },
          0.36
        );
      }

      // Gentle 3/4 coach glide settling smoothly into the upper-right composition
      if (welcomeCoachRef?.current) {
        scrollTl.to(
          welcomeCoachRef.current,
          {
            x: 0,
            duration: 0.38,
            ease: 'power3.out',
          },
          0.42
        );
      }

      // Subtle golden SVG route lines finish drawing smoothly as white section locks in
      curveLens.forEach((item, idx) => {
        if (!item) return;
        scrollTl.to(
          item.path,
          { strokeDashoffset: 0, duration: 0.34, ease: 'power2.out' },
          0.44 + idx * 0.03
        );
      });

      // ONLY bus shows when the white section arrives (0.36 -> 0.72).
      // On further scroll (0.74 -> 0.96), headline lines + dual yellow pills & copy
      // rise smoothly UP from the bottom!
      if (welcomeHeadingRef?.current) {
        scrollTl.to(
          welcomeHeadingRef.current.querySelectorAll('.rx-welcome-line'),
          {
            y: 0,
            opacity: 1,
            duration: 0.16,
            stagger: 0.035,
            ease: 'power3.out',
          },
          0.74
        );
      }
      if (welcomeRightColRef?.current) {
        scrollTl.to(
          welcomeRightColRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.18,
            ease: 'power3.out',
          },
          0.79
        );
      }

      return () => {
        introTl.kill();
        scrollTl.scrollTrigger?.kill();
        scrollTl.kill();
      };
    }
  );

  return () => {
    mm.revert();
  };
}
