import React, { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const WORDMARK_LETTERS = ['R', 'I', 'D', 'E', 'X'];

/**
 * Premium RideX Architectural Footer.
 * Pairs a bold closing CTA (using the signature dual-pill arrow-swap button)
 * with a clean 4-column navigation layout and oversized RIDEX wordmark that
 * performs a single staggered jelly jump when scrolled into view.
 */
export function RideXFooter({ onNavigate }) {
  const wordmarkRef = useRef(null);
  const letterRefs = useRef([]);

  useEffect(() => {
    const wordmark = wordmarkRef.current;
    if (!wordmark) return undefined;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return undefined;

    const letters = letterRefs.current.filter(Boolean);
    if (!letters.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(letters, {
        transformOrigin: 'center bottom',
        yPercent: 6,
        scaleX: 1.12,
        scaleY: 0.84,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wordmark,
          start: 'top 92%',
          once: true,
        },
      });

      letters.forEach((el, idx) => {
        const startAt = idx * 0.065;
        tl.to(
          el,
          {
            keyframes: [
              // Launch tall off the baseline (proportional across desktop & mobile)
              {
                yPercent: -20,
                scaleX: 0.84,
                scaleY: 1.24,
                color: 'rgba(255, 255, 255, 0.11)',
                duration: 0.24,
                ease: 'power2.out',
              },
              // Brief float near peak
              {
                yPercent: -22,
                scaleX: 0.96,
                scaleY: 1.05,
                duration: 0.09,
                ease: 'sine.inOut',
              },
              // Landing squash
              {
                yPercent: 0,
                scaleX: 1.17,
                scaleY: 0.78,
                color: 'rgba(255, 255, 255, 0.075)',
                duration: 0.2,
                ease: 'power3.in',
              },
              // Secondary mini hop
              {
                yPercent: -6,
                scaleX: 0.94,
                scaleY: 1.09,
                duration: 0.14,
                ease: 'power2.out',
              },
              // Elastic jelly settle
              {
                yPercent: 0,
                scaleX: 1,
                scaleY: 1,
                color: 'rgba(255, 255, 255, 0.055)',
                duration: 0.44,
                ease: 'elastic.out(1.2, 0.42)',
              },
            ],
          },
          startAt
        );
      });
    }, wordmark);

    return () => ctx.revert();
  }, []);

  const handleLink = (e, href) => {
    e.preventDefault();
    onNavigate?.(href);
  };

  return (
    <footer id="contact" className="rx-footer">
      <div className="rx-footer-inner">
        <div className="rx-footer-cta">
          <div>
            <span className="rx-footer-eyebrow">RideX Intercity</span>
            <h2 className="rx-footer-title">
              Ready for your next
              <br />
              smooth departure?
            </h2>
          </div>

          <div className="rx-footer-cta-actions">
            <a
              href="#home"
              className="rx-swap-btn"
              onClick={(e) => handleLink(e, '#home')}
            >
              <span className="rx-swap-circle rx-swap-circle--left" aria-hidden="true">
                <ArrowRight size={16} strokeWidth={2.2} />
              </span>
              <span className="rx-swap-label">Book Now</span>
              <span className="rx-swap-circle rx-swap-circle--right" aria-hidden="true">
                <ArrowRight size={16} strokeWidth={2.2} />
              </span>
            </a>

            <button
              type="button"
              className="rx-footer-top-btn"
              onClick={() => onNavigate?.('#home')}
              aria-label="Back to top"
            >
              <span>Back to top</span>
              <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="rx-footer-grid">
          <div className="rx-footer-brand">
            <a
              href="#home"
              className="rx-logo"
              aria-label="RideX Home"
              onClick={(e) => handleLink(e, '#home')}
            >
              <svg
                viewBox="0 0 180 54"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M6 21C29 4 71 2 106 11C74 6 35 9 11 23L6 21Z"
                  fill="#FFC400"
                />
                <path
                  d="M20 20C43 9 77 8 103 15C76 11 45 13 24 22L20 20Z"
                  fill="#FFC400"
                  opacity="0.88"
                />
                <text
                  x="16"
                  y="46"
                  fill="#F5F5F5"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                  fontSize="31"
                  fontWeight="800"
                  fontStyle="italic"
                  letterSpacing="-1.4"
                >
                  Ride
                  <tspan fill="#FFC400">X</tspan>
                </text>
              </svg>
            </a>
            <p className="rx-footer-desc">
              Travel safe, travel smart with reliable intercity coach travel,
              calm cabins, and scheduled midway stops across every corridor.
            </p>
          </div>

          <div className="rx-footer-col">
            <h3>Explore</h3>
            <ul>
              <li><a href="#home" onClick={(e) => handleLink(e, '#home')}>Home</a></li>
              <li><a href="#coach" onClick={(e) => handleLink(e, '#coach')}>The Coach</a></li>
              <li><a href="#blueprint" onClick={(e) => handleLink(e, '#blueprint')}>Architecture</a></li>
            </ul>
          </div>

          <div className="rx-footer-col">
            <h3>Experience</h3>
            <ul>
              <li><a href="#testimonials" onClick={(e) => handleLink(e, '#testimonials')}>Testimonials</a></li>
              <li><a href="#contact" onClick={(e) => handleLink(e, '#contact')}>Contact</a></li>
            </ul>
          </div>

          <div className="rx-footer-col">
            <h3>Travel Desk</h3>
            <ul>
              <li><a href="#coach" onClick={(e) => handleLink(e, '#coach')}>Cabin Highlights</a></li>
              <li><a href="#blueprint" onClick={(e) => handleLink(e, '#blueprint')}>3D Wireframe</a></li>
              <li><a href="#home" onClick={(e) => handleLink(e, '#home')}>Replay Showcase</a></li>
            </ul>
          </div>
        </div>

        <div
          ref={wordmarkRef}
          className="rx-footer-wordmark"
          aria-hidden="true"
        >
          {WORDMARK_LETTERS.map((char, idx) => (
            <span
              key={char}
              ref={(el) => {
                letterRefs.current[idx] = el;
              }}
              className="rx-footer-letter"
            >
              {char}
            </span>
          ))}
        </div>

        <div className="rx-footer-bottom">
          <span>© {new Date().getFullYear()} RideX Coach Travel</span>
          <span>Safe · Smart · On Schedule</span>
        </div>
      </div>
    </footer>
  );
}
