import React, { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

const LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'coach', label: 'The Coach', href: '#coach' },
  { id: 'blueprint', label: 'Architecture', href: '#blueprint' },
  { id: 'testimonials', label: 'Testimonials', href: '#testimonials' },
];

export function RideXNavbar({
  onNavigate,
  isLight = false,
  isLightLogo = isLight,
  activeSection = 'home',
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleNav = (e, href) => {
    e.preventDefault();
    setOpen(false);
    onNavigate?.(href);
  };

  return (
    <>
      <header
        className={`rx-nav ${isLight ? 'is-light' : ''} ${
          isLightLogo ? 'is-logo-light' : ''
        } ${scrolled ? 'is-scrolled' : ''}`}
      >
        <a
          href="#home"
          className="rx-logo"
          aria-label="RideX Home"
          onClick={(e) => handleNav(e, '#home')}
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
              className="rx-logo-ride"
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

        <nav className="rx-nav-pill" aria-label="Main navigation">
          <ul className="rx-nav-links">
            {LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={`rx-nav-link ${isActive ? 'is-active' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => handleNav(e, item.href)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="rx-nav-actions">
          <a
            href="#contact"
            className="rx-swap-btn rx-swap-btn--nav rx-book-btn--desktop"
            onClick={(e) => handleNav(e, '#contact')}
          >
            <span
              className="rx-swap-circle rx-swap-circle--left"
              aria-hidden="true"
            >
              <ArrowRight size={15} strokeWidth={2.2} />
            </span>
            <span className="rx-swap-label">Book Now</span>
            <span
              className="rx-swap-circle rx-swap-circle--right"
              aria-hidden="true"
            >
              <ArrowRight size={15} strokeWidth={2.2} />
            </span>
          </a>

          <button
            type="button"
            className="rx-mobile-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="rx-mobile-drawer"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
          </button>
        </div>
      </header>

      <div
        id="rx-mobile-drawer"
        className={`rx-mobile-drawer ${open ? 'is-open' : ''}`}
        aria-hidden={!open}
      >
        <div className="rx-mobile-drawer-links">
          {LINKS.map((item, idx) => (
            <a
              key={item.id}
              href={item.href}
              className={`rx-mobile-link ${activeSection === item.id ? 'is-active' : ''}`}
              onClick={(e) => handleNav(e, item.href)}
            >
              <span className="rx-mobile-idx">{String(idx + 1).padStart(2, '0')}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </div>

        <a
          href="#contact"
          className="rx-swap-btn rx-mobile-cta"
          onClick={(e) => handleNav(e, '#contact')}
        >
          <span
            className="rx-swap-circle rx-swap-circle--left"
            aria-hidden="true"
          >
            <ArrowRight size={16} strokeWidth={2.2} />
          </span>
          <span className="rx-swap-label">Book Now</span>
          <span
            className="rx-swap-circle rx-swap-circle--right"
            aria-hidden="true"
          >
            <ArrowRight size={16} strokeWidth={2.2} />
          </span>
        </a>
      </div>
    </>
  );
}
