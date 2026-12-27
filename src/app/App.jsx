import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollController } from '../scroll/ScrollController.js';
import { RideXHero } from '../components/hero/RideXHero.jsx';
import { RideXCoach } from '../components/coach/RideXCoach.jsx';
import { RideXWireframeStory } from '../components/wireframe/RideXWireframeStory.jsx';
import { RideXTestimonials } from '../components/testimonials/RideXTestimonials.jsx';
import { RideXFooter } from '../components/footer/RideXFooter.jsx';
import { getDeviceProfile } from '../utils/device.js';

/**
 * RideX Cinematic Scroll-Driven Experience:
 *   1. Dark Hero Showcase -> white RideX Welcome slide
 *   2. Retained "The Coach" showcase
 *   3. Terminal-inspired notched split-screen 3D Wireframe Story
 *   4. Editorial Testimonials (scroll-driven minimalist white layout)
 *   5. Premium Obsidian Architectural Footer
 */
export function App() {
  const scrollRef = useRef(null);
  const heroContrastRef = useRef({ logo: false, pill: false });
  const [heroContrast, setHeroContrast] = useState({ logo: false, pill: false });
  const [activeSection, setActiveSection] = useState('home');
  const [navOverLight, setNavOverLight] = useState({ logo: false, pill: false });

  const handleHeroContrast = useCallback((next) => {
    const prev = heroContrastRef.current;
    if (prev.logo === next.logo && prev.pill === next.pill) return;
    heroContrastRef.current = next;
    setHeroContrast(next);
  }, []);

  useEffect(() => {
    const profile = getDeviceProfile();
    const scrollCtrl = new ScrollController({
      prefersReducedMotion: profile.prefersReducedMotion,
    });
    scrollRef.current = scrollCtrl;

    const ids = ['home', 'coach', 'blueprint', 'testimonials', 'contact'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const updateActive = () => {
      // Active nav link reflects the band the visitor is reading (~24% down viewport)
      const markerY = window.innerHeight * 0.24;
      let current = 'home';
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= markerY) {
          current = el.id;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));

      // Logo & pill contrast strictly inspects the actual section behind the navbar (y = 42px)
      const navY = 42;
      let navBand = 'home';
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= navY && rect.bottom > navY) {
          navBand = el.id;
          break;
        }
      }

      if (navBand === 'home') {
        const welcomeEl = document.getElementById('welcome');
        if (welcomeEl) {
          const wRect = welcomeEl.getBoundingClientRect();
          const logo = wRect.left <= 148;
          const pill = wRect.left <= window.innerWidth * 0.56;
          setNavOverLight((prev) =>
            prev.logo === logo && prev.pill === pill ? prev : { logo, pill }
          );
          return;
        }
      }

      const bandIsLight =
        navBand === 'coach' ||
        navBand === 'blueprint' ||
        navBand === 'testimonials';
      setNavOverLight((prev) =>
        prev.logo === bandIsLight && prev.pill === bandIsLight
          ? prev
          : { logo: bandIsLight, pill: bandIsLight }
      );
    };

    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    updateActive();

    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
      scrollCtrl.destroy();
    };
  }, []);

  const handleNavigate = (selector) => {
    scrollRef.current?.scrollTo(selector, { duration: 1.2 });
  };

  const handleScrollTo = (target, opts) => {
    scrollRef.current?.scrollTo(target, opts);
  };

  // While on the pinned #home stage, use the live pixel-synced welcome panel edge
  // so the logo never turns dark over the black hero background.
  const isLightLogo =
    activeSection === 'home' ? heroContrast.logo : navOverLight.logo;
  const isLightNav =
    activeSection === 'home' ? heroContrast.pill : navOverLight.pill;

  return (
    <main>
      <RideXHero
        onNavigate={handleNavigate}
        isLightNav={isLightNav}
        isLightLogo={isLightLogo}
        activeSection={activeSection}
        onHeroContrast={handleHeroContrast}
      />

      {/* Retained "The Coach" showcase */}
      <RideXCoach />

      {/* Terminal-inspired notched split-screen 3D wireframe scroll story */}
      <RideXWireframeStory />

      {/* Editorial Testimonials matching attached reference layout */}
      <RideXTestimonials onScrollTo={handleScrollTo} />

      {/* Premium Obsidian Architectural Footer */}
      <RideXFooter onNavigate={handleNavigate} />
    </main>
  );
}
