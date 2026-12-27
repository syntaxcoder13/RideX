import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Approved RideX Coach highlights — grounded strictly in existing project
 * copy and imagery, with zero invented technical specs or route claims.
 */
const COACH_HIGHLIGHTS = [
  {
    id: 'comfort',
    title: 'Comfort',
    caption: 'Plush seating & warm ambient cabin lighting',
  },
  {
    id: 'care',
    title: 'Care',
    caption: 'Assisted boarding & attentive luggage handling',
  },
  {
    id: 'pacing',
    title: 'Pacing',
    caption: 'Scheduled midway breaks & smooth arrivals',
  },
];

/**
 * "The Coach" — Clean retained showcase stage directly after RideX Welcome.
 * Preserves the approved white studio stage, RideX yellow/charcoal ribbon,
 * centered 3/4 flagship coach, and three vertical-ruled passenger highlights
 * with NO 01/02 numbering and NO second windshield/cabin sequence.
 * Flows seamlessly down into the RideX travel services grid.
 */
export function RideXCoach() {
  const sectionRef = useRef(null);
  const ribbonRef = useRef(null);
  const coachImgRef = useRef(null);
  const highlightsRef = useRef([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;

    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      const hlEls = highlightsRef.current.filter(Boolean);

      gsap.set(ribbonRef.current, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(coachImgRef.current, { y: 34, scale: 0.96, opacity: 0 });
      gsap.set(hlEls, { y: 24, opacity: 0 });

      // Smooth reversible scroll-linked entrance as The Coach enters view
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          end: 'center 52%',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      tl.to(
        ribbonRef.current,
        { scaleX: 1, duration: 0.45, ease: 'power2.out' },
        0
      )
        .to(
          coachImgRef.current,
          { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: 'power3.out' },
          0.08
        )
        .to(
          hlEls,
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.08,
            ease: 'power3.out',
          },
          0.32
        );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="coach"
      ref={sectionRef}
      className={`rx-coach-section ${reducedMotion ? 'is-reduced' : ''}`}
      aria-labelledby="coach-heading"
    >
      <div className="rx-coach-inner">
        <div className="rx-coach-topbar">
          <span className="rx-coach-eyebrow">The Coach</span>
          <h2 id="coach-heading" className="rx-coach-sr-only">
            The Coach — Built around the passenger
          </h2>
          <span className="rx-coach-meta">Flagship Coach</span>
        </div>

        <div className="rx-coach-stage">
          <div ref={ribbonRef} className="rx-coach-ribbon" aria-hidden="true">
            <span className="rx-coach-ribbon-band rx-coach-ribbon-band--yellow" />
            <span className="rx-coach-ribbon-band rx-coach-ribbon-band--dark" />
          </div>

          <div className="rx-coach-floor-shadow" aria-hidden="true" />

          <img
            ref={coachImgRef}
            src="/images/ridex-bus-3quarter.png"
            alt="RideX yellow luxury intercity coach viewed from front three-quarter angle"
            className="rx-coach-hero-img"
            decoding="async"
          />
        </div>

        <div
          className="rx-coach-highlights"
          role="list"
          aria-label="Passenger highlights"
        >
          {COACH_HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                highlightsRef.current[idx] = el;
              }}
              className="rx-coach-highlight"
              role="listitem"
            >
              <span className="rx-coach-highlight-title">{item.title}</span>
              <span className="rx-coach-highlight-caption">{item.caption}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
