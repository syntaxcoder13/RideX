import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Sample passenger testimonials highlighting the RideX travel experience.
 * Clearly labeled as illustrative sample copy until replaced with real guest reviews.
 */
const TESTIMONIALS = [
  {
    id: 'quote-1',
    quote:
      "RideX isn't just about getting to the next city—it's about stepping off calm, rested, and right on schedule. Every stretch feels unhurried.",
    source: 'Morning Express · Sample Passenger Review',
    badgeLabel: 'RideX Guest',
  },
  {
    id: 'quote-2',
    quote:
      'From luggage handling at the terminal door to the warm lighting inside the cabin, the entire trip ran quietly and smoothly from start to finish.',
    source: 'Weekend Corridor · Sample Passenger Review',
    badgeLabel: 'RideX Guest',
  },
  {
    id: 'quote-3',
    quote:
      'Well-timed rest stops, wide windows, and attentive staff assisting older travelers made a long highway ride feel remarkably effortless.',
    source: 'Family Travel · Sample Passenger Review',
    badgeLabel: 'RideX Guest',
  },
];

// Balanced target scroll progress inside the pinned timeline for each quote
// so clicking Prev/Next/ticks lands dead-center inside each quote's calm hold.
const QUOTE_STOPS = [0.06, 0.5, 0.92];

export function RideXTestimonials({ onScrollTo }) {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const ruleProgressRef = useRef(null);
  const quoteMarkRef = useRef(null);
  const slideRefs = useRef([]);
  const quoteTextRefs = useRef([]);
  const metaRefs = useRef([]);
  const badgeRefs = useRef([]);
  const stepFillRefs = useRef([]);
  const stRef = useRef(null);
  const lastActiveRef = useRef(0);

  const [activeIdx, setActiveIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return undefined;

    if (reducedMotion) {
      stRef.current = null;
      return undefined;
    }

    const total = TESTIMONIALS.length;

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: '(min-width: 901px)',
        isMobile: '(max-width: 900px)',
      },
      (context) => {
        const { isMobile } = context.conditions;

        // Initial visual state scoped inside matchMedia so resize reverts cleanly
        slideRefs.current.forEach((el, idx) => {
          if (!el) return;
          gsap.set(el, {
            autoAlpha: idx === 0 ? 1 : 0,
            pointerEvents: idx === 0 ? 'auto' : 'none',
          });
        });
        quoteTextRefs.current.forEach((el, idx) => {
          if (!el) return;
          gsap.set(el, { y: idx === 0 ? 0 : 52, opacity: idx === 0 ? 1 : 0 });
        });
        metaRefs.current.forEach((el, idx) => {
          if (!el) return;
          gsap.set(el, { y: idx === 0 ? 0 : 30, opacity: idx === 0 ? 1 : 0 });
        });
        badgeRefs.current.forEach((el, idx) => {
          if (!el) return;
          gsap.set(el, { rotate: idx === 0 ? 0 : -180 });
        });
        if (ruleProgressRef.current) {
          gsap.set(ruleProgressRef.current, { scaleX: 0 });
        }
        if (quoteMarkRef.current) {
          gsap.set(quoteMarkRef.current, { y: isMobile ? -8 : -18, scale: 0.96 });
        }

        // Build a single scrubbed timeline covering all 3 testimonials with
        // deliberate reading holds between transitions (forward & reverse).
        const tl = gsap.timeline({ paused: true });

        // Continuous top rule progress & subtle parallax on the giant quote mark
        if (ruleProgressRef.current) {
          tl.to(
            ruleProgressRef.current,
            { scaleX: 1, duration: 1, ease: 'none' },
            0
          );
        }
        if (quoteMarkRef.current) {
          tl.fromTo(
            quoteMarkRef.current,
            { y: isMobile ? -8 : -18, scale: 0.96 },
            { y: isMobile ? 18 : 42, scale: 1.04, duration: 1, ease: 'none' },
            0
          );
        }

        // Individual progress segment bars (one per testimonial)
        stepFillRefs.current.forEach((el, idx) => {
          if (!el) return;
          const segStart = idx / total;
          const segDur = 1 / total;
          tl.fromTo(
            el,
            { scaleX: 0 },
            { scaleX: 1, duration: segDur, ease: 'none' },
            segStart
          );
        });

        // Transition windows across 0.0 -> 1.0:
        //   0.00 - 0.22 : Hold Quote 01
        //   0.22 - 0.38 : Exit Quote 01 -> Enter Quote 02
        //   0.38 - 0.60 : Hold Quote 02
        //   0.60 - 0.76 : Exit Quote 02 -> Enter Quote 03
        //   0.76 - 1.00 : Hold Quote 03 before releasing to Footer
        const transitions = [
          { from: 0, to: 1, start: 0.22, dur: 0.16 },
          { from: 1, to: 2, start: 0.60, dur: 0.16 },
        ];

        transitions.forEach(({ from, to, start, dur }) => {
          const fromSlide = slideRefs.current[from];
          const fromText = quoteTextRefs.current[from];
          const fromMeta = metaRefs.current[from];
          const fromBadge = badgeRefs.current[from];

          const toSlide = slideRefs.current[to];
          const toText = quoteTextRefs.current[to];
          const toMeta = metaRefs.current[to];
          const toBadge = badgeRefs.current[to];

          // Exit outgoing quote upward with layered text/meta stagger
          if (fromText) {
            tl.to(
              fromText,
              { y: -44, opacity: 0, duration: dur * 0.56, ease: 'power2.in' },
              start
            );
          }
          if (fromMeta) {
            tl.to(
              fromMeta,
              { y: -24, opacity: 0, duration: dur * 0.48, ease: 'power2.in' },
              start + dur * 0.06
            );
          }
          if (fromBadge) {
            tl.to(
              fromBadge,
              { rotate: 180, duration: dur * 0.56, ease: 'power2.in' },
              start
            );
          }
          if (fromSlide) {
            tl.to(
              fromSlide,
              { autoAlpha: 0, pointerEvents: 'none', duration: dur * 0.12 },
              start + dur * 0.46
            );
          }

          // Enter incoming quote smoothly from below
          if (toSlide) {
            tl.to(
              toSlide,
              { autoAlpha: 1, pointerEvents: 'auto', duration: dur * 0.12 },
              start + dur * 0.40
            );
          }
          if (toText) {
            tl.fromTo(
              toText,
              { y: 52, opacity: 0 },
              { y: 0, opacity: 1, duration: dur * 0.58, ease: 'power3.out' },
              start + dur * 0.42
            );
          }
          if (toMeta) {
            tl.fromTo(
              toMeta,
              { y: 30, opacity: 0 },
              { y: 0, opacity: 1, duration: dur * 0.52, ease: 'power3.out' },
              start + dur * 0.50
            );
          }
          if (toBadge) {
            tl.fromTo(
              toBadge,
              { rotate: -180 },
              { rotate: 0, duration: dur * 0.58, ease: 'power3.out' },
              start + dur * 0.42
            );
          }
        });

        const st = ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: isMobile ? '+=180%' : '+=250%',
          pin: pin,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          animation: tl,
          onUpdate: (self) => {
            const p = self.progress;
            const nextIdx = p < 0.31 ? 0 : p < 0.69 ? 1 : 2;
            if (nextIdx !== lastActiveRef.current) {
              lastActiveRef.current = nextIdx;
              setActiveIdx(nextIdx);
            }
          },
        });

        stRef.current = st;

        return () => {
          st.kill();
          tl.kill();
          stRef.current = null;
        };
      }
    );

    return () => {
      mm.revert();
    };
  }, [reducedMotion]);

  // Clicking Prev/Next/Step smoothly scrubs the page to the corresponding quote stop
  // so scroll position and button controls always stay perfectly synchronized.
  const goToIndex = (targetIdx) => {
    const clamped =
      ((targetIdx % TESTIMONIALS.length) + TESTIMONIALS.length) %
      TESTIMONIALS.length;

    if (reducedMotion || !stRef.current) {
      setActiveIdx(clamped);
      lastActiveRef.current = clamped;
      return;
    }

    const st = stRef.current;
    const targetY = st.start + (st.end - st.start) * QUOTE_STOPS[clamped];
    if (onScrollTo) {
      onScrollTo(targetY, { duration: 1.0 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const handlePrev = () => goToIndex(activeIdx - 1);
  const handleNext = () => goToIndex(activeIdx + 1);

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className={`rx-test-section ${reducedMotion ? 'is-reduced' : ''}`}
      aria-labelledby="testimonials-heading"
    >
      <div ref={pinRef} className="rx-test-pin">
        <div className="rx-test-inner">
          {/* Crisp top rule with scroll-driven RideX yellow progress bar */}
          <div className="rx-test-topbar">
            <span
              ref={ruleProgressRef}
              className="rx-test-topbar-progress"
              aria-hidden="true"
            />
            <h2 id="testimonials-heading" className="rx-test-eyebrow">
              Testimonials
            </h2>
            <div className="rx-test-topbar-meta">
              <span className="rx-test-scroll-hint" aria-hidden="true">
                {reducedMotion ? 'Select review' : 'Scroll to read'}
              </span>
              <span className="rx-test-count" aria-live="polite">
                {String(activeIdx + 1).padStart(2, '0')} /{' '}
                {String(TESTIMONIALS.length).padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="rx-test-grid">
            {/* Left column: muted lead + step indicator + Prev/Next controls */}
            <div className="rx-test-left">
              <p className="rx-test-lead">
                What passengers say
                <br />
                about the ride.
              </p>

              <div className="rx-test-left-bottom">
                <div
                  className="rx-test-steps"
                  role="tablist"
                  aria-label="Testimonial slides"
                >
                  {TESTIMONIALS.map((item, idx) => {
                    const isActive = activeIdx === idx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Read testimonial ${idx + 1}`}
                        className={`rx-test-step ${isActive ? 'is-active' : ''}`}
                        onClick={() => goToIndex(idx)}
                      >
                        <span className="rx-test-step-track" aria-hidden="true">
                          <span
                            ref={(el) => {
                              stepFillRefs.current[idx] = el;
                            }}
                            className="rx-test-step-fill"
                            style={
                              reducedMotion
                                ? { transform: isActive ? 'scaleX(1)' : 'scaleX(0)' }
                                : undefined
                            }
                          />
                        </span>
                        <span className="rx-test-step-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className="rx-test-controls"
                  role="group"
                  aria-label="Testimonial controls"
                >
                  <button
                    type="button"
                    className="rx-test-nav-btn"
                    onClick={handlePrev}
                    aria-label="Previous testimonial"
                  >
                    <ChevronLeft size={18} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className="rx-test-nav-btn"
                    onClick={handleNext}
                    aria-label="Next testimonial"
                  >
                    <ChevronRight size={18} strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>

            {/* Right column: parallax giant quote mark + stacked scroll-driven quotes */}
            <div className="rx-test-right">
              <div
                ref={quoteMarkRef}
                className="rx-test-quote-mark"
                aria-hidden="true"
              >
                ”
              </div>

              <div className="rx-test-deck" aria-live="polite">
                {TESTIMONIALS.map((item, idx) => {
                  const isActive = activeIdx === idx;
                  return (
                    <article
                      key={item.id}
                      ref={(el) => {
                        slideRefs.current[idx] = el;
                      }}
                      className={`rx-test-slide ${isActive ? 'is-active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      <div
                        ref={(el) => {
                          quoteTextRefs.current[idx] = el;
                        }}
                        className="rx-test-quote-mask"
                      >
                        <blockquote className="rx-test-quote">
                          {item.quote}
                        </blockquote>
                      </div>

                      <div
                        ref={(el) => {
                          metaRefs.current[idx] = el;
                        }}
                        className="rx-test-meta"
                      >
                        <p className="rx-test-source">{item.source}</p>

                        <div className="rx-test-rating-row">
                          <div
                            ref={(el) => {
                              badgeRefs.current[idx] = el;
                            }}
                            className="rx-test-badge"
                            aria-hidden="true"
                          >
                            <span className="rx-test-badge-top" />
                            <span className="rx-test-badge-bottom" />
                          </div>

                          <div className="rx-test-stars-wrap">
                            <div
                              className="rx-test-stars"
                              aria-label="Five out of five stars"
                            >
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  fill="#0d0f14"
                                  stroke="#0d0f14"
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                            <span className="rx-test-badge-label">
                              {item.badgeLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
