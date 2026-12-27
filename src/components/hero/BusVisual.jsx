import React from 'react';

/**
 * Photorealistic RideX yellow luxury coach visual with:
 *  - High-resolution extracted transparent coach PNG (exact match to reference)
 *  - Independently spinning front & rear machined rim overlays tied to scroll travel
 *  - Dynamic soft floor shadow & subtle warm headlight beam cone
 */
export const BusVisual = React.forwardRef(function BusVisual(
  { busIntroRef, frontWheelRef, rearWheelRef, headlightRef },
  ref
) {
  return (
    <div className="rx-bus-stage" aria-hidden="true">
      {/* Outer wrapper: driven strictly by scroll (0 -> left exit) */}
      <div ref={ref} className="rx-bus-scroll-track">
        {/* Inner wrapper: driven by automatic page-load entrance (right -> 0) */}
        <div ref={busIntroRef} className="rx-bus-rig">
          <div ref={headlightRef} className="rx-bus-headlight-cone" />
          <div className="rx-bus-shadow" />

          <img
            src="/images/ridex-bus.png"
            alt="RideX premium yellow luxury intercity coach bus"
            className="rx-bus-body"
            decoding="async"
            fetchPriority="high"
          />

          <div className="rx-wheel-anchor rx-wheel-anchor--front">
            <img
              ref={frontWheelRef}
              src="/images/ridex-wheel-front.png"
              alt=""
              className="rx-wheel-spin"
              decoding="async"
            />
          </div>

          <div className="rx-wheel-anchor rx-wheel-anchor--rear">
            <img
              ref={rearWheelRef}
              src="/images/ridex-wheel-rear.png"
              alt=""
              className="rx-wheel-spin"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </div>
  );
});
