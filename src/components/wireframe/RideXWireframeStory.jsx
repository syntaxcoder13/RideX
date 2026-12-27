import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Drop-in replacement path for the right-side wireframe bus video.
 * Swap `public/videos/ridex-wireframe.mp4` with any external AI-generated or
 * Three.js-rendered wireframe MP4 without changing component code.
 */
const WIREFRAME_VIDEO_SRC = '/videos/ridex-wireframe.mp4';

const STORY_COPY = [
  'Start with quiet comfort from the moment you step aboard,',
  'then let every mile unfold smoothly.',
  'From coordinated terminal hubs and luggage care',
  'to panoramic glass, warm cabin lighting,',
  'and scheduled midway breaks—',
  'every detail works together for an unhurried, on-time arrival.',
];

const CHAPTER_MARKERS = ['01', '02', '03'];

/**
 * Terminal-Industries-inspired split-screen scroll story for RideX.
 *   Left  : Crisp white editorial column with progressive scroll-linked word
 *           emphasis (upcoming words ghosted -> active obsidian -> completed).
 *   Right : Pinned dark CAD-wireframe video panel with the signature angular
 *           notched left cutout, scrubbing `ridex-wireframe.mp4` smoothly
 *           forward & backward as the 3D wireframe coach recedes into depth.
 */
export function RideXWireframeStory() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const videoRef = useRef(null);
  const wordRefs = useRef([]);
  const progressFillRef = useRef(null);

  const targetTimeRef = useRef(0);
  const smoothTimeRef = useRef(0);
  const lastStepRef = useRef(0);

  const [activeStep, setActiveStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Flatten lines into indexed words while preserving natural line structure
  const linesWithIndices = useMemo(() => {
    let cursor = 0;
    return STORY_COPY.map((line) => {
      const words = line.split(' ').map((word) => ({
        word,
        index: cursor++,
      }));
      return words;
    });
  }, []);

  const totalWords = useMemo(
    () => linesWithIndices.reduce((sum, line) => sum + line.length, 0),
    [linesWithIndices]
  );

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
    const video = videoRef.current;
    if (!section || !pin || !video) return undefined;

    const applyWordEmphasis = (progress) => {
      const clamped = Math.max(0, Math.min(1, progress));
      // Sweep word illumination smoothly across 0.04 -> 0.90
      const litCount = Math.floor(((clamped - 0.03) / 0.87) * totalWords);
      wordRefs.current.forEach((el, idx) => {
        if (!el) return;
        if (idx <= litCount) {
          el.classList.add('is-active');
          el.classList.remove('is-upcoming');
        } else {
          el.classList.remove('is-active');
          el.classList.add('is-upcoming');
        }
      });

      const step = clamped < 0.34 ? 0 : clamped < 0.68 ? 1 : 2;
      if (step !== lastStepRef.current) {
        lastStepRef.current = step;
        setActiveStep(step);
      }

      if (progressFillRef.current) {
        gsap.set(progressFillRef.current, { scaleX: clamped });
      }
    };

    if (reducedMotion) {
      wordRefs.current.forEach((el) => {
        if (!el) return;
        el.classList.add('is-active');
        el.classList.remove('is-upcoming');
      });
      return undefined;
    }

    video.pause();
    video.load();
    applyWordEmphasis(0.08);

    // Silky rAF lerp damper for buttery forward & reverse MP4 scroll scrubbing
    let rafId = null;
    const tick = () => {
      rafId = requestAnimationFrame(tick);

      if (video.readyState >= 1 && video.duration > 0) {
        const diff = targetTimeRef.current - smoothTimeRef.current;
        if (Math.abs(diff) > 0.008) {
          smoothTimeRef.current += diff * 0.24;
          const clampedTime = Math.max(
            0,
            Math.min(video.duration - 0.04, smoothTimeRef.current)
          );
          if (!video.seeking && Math.abs(video.currentTime - clampedTime) > 0.012) {
            try {
              video.currentTime = clampedTime;
            } catch {
              // Ignore transient seek guards prior to metadata readiness
            }
          }
        }
      }
    };
    rafId = requestAnimationFrame(tick);

    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: '(min-width: 961px)',
        isMobile: '(max-width: 960px)',
      },
      (context) => {
        const { isMobile } = context.conditions;

        const st = ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: isMobile ? '+=260%' : '+=340%',
          pin: pin,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (video.duration > 0) {
              targetTimeRef.current = p * Math.max(0, video.duration - 0.05);
            }
            applyWordEmphasis(p);
          },
        });

        return () => st.kill();
      }
    );

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, [reducedMotion, totalWords]);

  return (
    <section
      id="blueprint"
      ref={sectionRef}
      className={`rx-wf-section ${reducedMotion ? 'is-reduced' : ''}`}
      aria-labelledby="wireframe-story-heading"
    >
      <div ref={pinRef} className="rx-wf-pin">
        <div className="rx-wf-grid">
          {/* LEFT: Crisp White Editorial Column with Progressive Word Emphasis */}
          <div className="rx-wf-left">
            <div className="rx-wf-step-rail" aria-hidden="true">
              {CHAPTER_MARKERS.map((num, i) => (
                <span
                  key={num}
                  className={`rx-wf-step-num ${activeStep === i ? 'is-active' : ''}`}
                >
                  {num}
                </span>
              ))}
            </div>

            <div className="rx-wf-copy-inner">
              <span className="rx-wf-eyebrow">Coach Architecture</span>
              <h2 id="wireframe-story-heading" className="rx-wf-headline">
                Engineered for Every Mile
              </h2>

              <p className="rx-wf-story" aria-live="polite">
                {linesWithIndices.map((words, lineIdx) => (
                  <span key={lineIdx} className="rx-wf-story-line">
                    {words.map(({ word, index }) => (
                      <span
                        key={index}
                        ref={(el) => {
                          wordRefs.current[index] = el;
                        }}
                        className="rx-wf-word is-upcoming"
                      >
                        {word}{' '}
                      </span>
                    ))}
                  </span>
                ))}
              </p>

              <div className="rx-wf-bottom-meta">
                <div className="rx-wf-progress-track" aria-hidden="true">
                  <div ref={progressFillRef} className="rx-wf-progress-fill" />
                </div>
                <span className="rx-wf-scroll-hint">
                  Scroll to advance wireframe
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Pinned Notched Dark CAD Wireframe Coach Video Panel */}
          <div className="rx-wf-right">
            <div className="rx-wf-notch-frame">
              <video
                ref={videoRef}
                className="rx-wf-video"
                src={WIREFRAME_VIDEO_SRC}
                muted
                playsInline
                preload="auto"
                aria-label="Overhead 3D wireframe RideX coach driving away down a terminal corridor"
              />

              {/* Subtle restrained bottom vignette keeping video ultra crisp */}
              <div className="rx-wf-video-scrim" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
