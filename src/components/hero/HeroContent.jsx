import React from 'react';

export const HeroContent = React.forwardRef(function HeroContent(_, ref) {
  return (
    <div ref={ref} className="rx-hero-content">
      <h1 className="rx-headline">
        <span className="rx-headline-line">
          Smart Bus <span className="rx-headline-highlight">Travel Solutions</span>
        </span>
        <span className="rx-headline-line">for a Better Journey</span>
      </h1>

      <div className="rx-copy-block">
        <p className="rx-copy">
          Travel safe, travel smart with our reliable and comfortable bus
          services, anytime, anywhere.
        </p>
      </div>
    </div>
  );
});
