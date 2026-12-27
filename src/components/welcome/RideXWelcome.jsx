import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * Pure-White Editorial RideX Welcome Showcase (Emons-inspired layout).
 * Embedded directly inside the pinned hero stage so it slides in seamlessly
 * from the RIGHT the exact moment the hero bus & jelly text sweep LEFT.
 */
export const RideXWelcome = React.forwardRef(function RideXWelcome(
  { onNavigate, coachRef, curvePathsRef, headingRef, rightColRef },
  ref
) {
  const handleLink = (e, href) => {
    e.preventDefault();
    onNavigate?.(href);
  };

  return (
    <div
      id="welcome"
      ref={ref}
      className="rx-welcome rx-welcome--embedded"
      aria-label="Welcome to RideX"
    >
      {/* Delicate thin sweeping amber-gold geometric route curves */}
      <svg
        className="rx-welcome-curves"
        viewBox="0 0 1440 820"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          ref={(el) => {
            if (curvePathsRef?.current) curvePathsRef.current[0] = el;
          }}
          d="M-40 340 C120 260, 260 320, 315 510 C370 695, 430 780, 520 860"
          stroke="#E0A500"
          strokeWidth="1.35"
          strokeOpacity="0.52"
        />
        <path
          ref={(el) => {
            if (curvePathsRef?.current) curvePathsRef.current[1] = el;
          }}
          d="M990 -30 C1120 70, 1290 210, 1345 430 C1385 595, 1320 730, 1220 860"
          stroke="#E0A500"
          strokeWidth="1.35"
          strokeOpacity="0.48"
        />
        <path
          ref={(el) => {
            if (curvePathsRef?.current) curvePathsRef.current[2] = el;
          }}
          d="M780 340 C970 320, 1085 450, 965 565 C845 680, 690 540, 745 410"
          stroke="#E0A500"
          strokeWidth="1.2"
          strokeOpacity="0.42"
        />
        <path
          ref={(el) => {
            if (curvePathsRef?.current) curvePathsRef.current[3] = el;
          }}
          d="M-30 570 C115 520, 240 580, 210 740 C195 810, 165 845, 135 860"
          stroke="#E0A500"
          strokeWidth="1.15"
          strokeOpacity="0.36"
        />
      </svg>

      <div className="rx-welcome-inner">
        {/* Upper-Right Heroic 3/4 RideX Coach PNG */}
        <div className="rx-welcome-coach-wrap">
          <img
            ref={coachRef}
            src="/images/ridex-bus-3quarter.png"
            alt="RideX flagship yellow luxury intercity coach bus"
            className="rx-welcome-coach"
            decoding="async"
          />
        </div>

        {/* Lower Editorial Split Grid */}
        <div className="rx-welcome-bottom">
          <h2 ref={headingRef} className="rx-welcome-heading">
            <span className="rx-welcome-line">Your journey.</span>
            <span className="rx-welcome-line">Our mission.</span>
            <span className="rx-welcome-line">
              Welcome to <span className="rx-welcome-brand">RideX.</span>
            </span>
          </h2>

          <div ref={rightColRef} className="rx-welcome-right">
            <div className="rx-welcome-actions">
              <a
                href="#blueprint"
                className="rx-swap-btn"
                onClick={(e) => handleLink(e, '#blueprint')}
              >
                <span className="rx-swap-circle rx-swap-circle--left" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.1} />
                </span>
                <span className="rx-swap-label">Architecture</span>
                <span className="rx-swap-circle rx-swap-circle--right" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.1} />
                </span>
              </a>

              <a
                href="#contact"
                className="rx-swap-btn"
                onClick={(e) => handleLink(e, '#contact')}
              >
                <span className="rx-swap-circle rx-swap-circle--left" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.1} />
                </span>
                <span className="rx-swap-label">Book a seat</span>
                <span className="rx-swap-circle rx-swap-circle--right" aria-hidden="true">
                  <ArrowRight size={16} strokeWidth={2.1} />
                </span>
              </a>
            </div>

            <p className="rx-welcome-copy">
              Built around punctuality, comfort, and safety on every intercity
              corridor. With modern luxury coaches, trained crews, and curated
              midway stops, RideX connects major cities seamlessly from
              departure terminal to final arrival.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});
