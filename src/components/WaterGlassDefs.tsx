import { useEffect } from "react";

/**
 * Water-lens filter for `.water-glass.water-lens` (bottom menu and top bar).
 * Only Chromium (Android app, Chrome, Edge) can bend the backdrop with an SVG
 * filter; the iPhone (WebKit) and Firefox keep the plain water-drop glass.
 * The `lens-ok` class exists only while this filter is in the page, so the
 * CSS never points at a filter that is missing.
 */
function canBendBackdrop() {
  const ua = navigator.userAgent;
  if (!/Chrome\//.test(ua) || /iPhone|iPad|iPod|Firefox/.test(ua)) return false;
  if (window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return false;
  return true;
}

export function WaterGlassDefs() {
  useEffect(() => {
    if (!canBendBackdrop()) return;
    const root = document.documentElement;
    root.classList.add("lens-ok");
    return () => root.classList.remove("lens-ok");
  }, []);

  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute">
      <filter id="water-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.022" numOctaves="2" seed="7" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2.5" result="ripples" />
        <feDisplacementMap in="SourceGraphic" in2="ripples" scale="38" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
