"use client";

import { memo, useEffect, useRef, useCallback } from "react";
import createGlobe from "cobe";

// ── City coordinates [latitude, longitude] ──────────────────────────────
// All data is declared as module-level constants so they are never
// re-allocated on renders and are shared across every instance.

// North America
const NEW_YORK: [number, number] = [40.7128, -74.006];
const SAN_FRANCISCO: [number, number] = [37.7749, -122.4194];
const TORONTO: [number, number] = [43.6532, -79.3832];
// South America
const SAO_PAULO: [number, number] = [-23.5505, -46.6333];
const BUENOS_AIRES: [number, number] = [-34.6037, -58.3816];
// Europe
const LONDON: [number, number] = [51.5074, -0.1278];
const STOCKHOLM: [number, number] = [59.3293, 18.0686];
// Africa
const LAGOS: [number, number] = [6.5244, 3.3792];
const CAPE_TOWN: [number, number] = [-33.9249, 18.4241];
const NAIROBI: [number, number] = [-1.2921, 36.8219];
// Middle East & South Asia
const DUBAI: [number, number] = [25.2048, 55.2708];
const LAHORE: [number, number] = [31.5204, 74.3587];
// East Asia & Oceania
const TOKYO: [number, number] = [35.6762, 139.6503];
const SINGAPORE: [number, number] = [1.3521, 103.8198];
const SYDNEY: [number, number] = [-33.8688, 151.2093];

const MARKERS: { location: [number, number]; size: number }[] = [
   { location: NEW_YORK, size: 0.03 },
   { location: SAN_FRANCISCO, size: 0.03 },
   { location: TORONTO, size: 0.03 },
   { location: SAO_PAULO, size: 0.03 },
   { location: BUENOS_AIRES, size: 0.03 },
   { location: LONDON, size: 0.03 },
   { location: STOCKHOLM, size: 0.03 },
   { location: LAGOS, size: 0.03 },
   { location: CAPE_TOWN, size: 0.03 },
   { location: NAIROBI, size: 0.03 },
   { location: DUBAI, size: 0.03 },
   { location: LAHORE, size: 0.03 },
   { location: TOKYO, size: 0.03 },
   { location: SINGAPORE, size: 0.03 },
   { location: SYDNEY, size: 0.03 },
];

// Dense arc network — connects every corner of the globe
const ARCS: { from: [number, number]; to: [number, number] }[] = [
   // Transatlantic
   { from: NEW_YORK, to: LONDON },
   { from: TORONTO, to: STOCKHOLM },
   { from: SAO_PAULO, to: LAGOS },
   // Americas
   { from: NEW_YORK, to: SAO_PAULO },
   { from: SAN_FRANCISCO, to: TORONTO },
   { from: SAO_PAULO, to: BUENOS_AIRES },
   // Europe ↔ Africa
   { from: LONDON, to: LAGOS },
   { from: STOCKHOLM, to: NAIROBI },
   { from: LAGOS, to: CAPE_TOWN },
   { from: CAPE_TOWN, to: NAIROBI },
   // Europe ↔ Middle East / Asia
   { from: LONDON, to: DUBAI },
   { from: STOCKHOLM, to: LAHORE },
   // Middle East ↔ Asia
   { from: DUBAI, to: LAHORE },
   { from: DUBAI, to: SINGAPORE },
   { from: LAHORE, to: TOKYO },
   { from: LAHORE, to: SINGAPORE },
   // East Asia & Oceania
   { from: TOKYO, to: SINGAPORE },
   { from: TOKYO, to: SYDNEY },
   { from: SINGAPORE, to: SYDNEY },
   // Transpacific
   { from: SAN_FRANCISCO, to: TOKYO },
   { from: SAN_FRANCISCO, to: SYDNEY },
   // Long-haul cross-globe
   { from: NEW_YORK, to: DUBAI },
   { from: CAPE_TOWN, to: SYDNEY },
   { from: BUENOS_AIRES, to: CAPE_TOWN },
];

// ── Animation constants ─────────────────────────────────────────────────
const INITIAL_PHI = 1.2;
const AUTO_ROTATE_SPEED = 0.005;
const DRAG_SENSITIVITY = 0.005;
const MOMENTUM_DECAY = 0.95;
const MOMENTUM_THRESHOLD = 0.0001;
const FRAME_BASELINE = 16.67; // ~60fps in ms

/**
 * High-performance 3D Earth globe using cobe (WebGL).
 *
 * Performance optimizations:
 * - `React.memo` prevents re-renders from parent state changes
 * - IntersectionObserver pauses the animation loop when off-screen
 * - ResizeObserver caches container width to avoid layout thrashing
 * - requestAnimationFrame with manual delta for frame-rate independence
 *   (removed GSAP ticker dependency — one less runtime in the bundle)
 * - All data arrays are module-level constants (zero GC pressure)
 * - devicePixelRatio capped at 2 to prevent GPU over-draw on 3x screens
 * - Canvas willReadFrequently=false (default) for GPU-composited path
 *
 * SEO / Accessibility:
 * - Decorative element → aria-hidden="true", role="presentation"
 * - Semantic <figure> wrapper for screen-reader context
 *
 * Next.js:
 * - "use client" boundary — only this leaf ships to the client bundle
 * - Should be imported via next/dynamic with { ssr: false } from parent
 */
function EarthModal() {
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const containerRef = useRef<HTMLDivElement>(null);

   // Stable ref for animation state (avoids stale closures)
   const stateRef = useRef({
      phi: INITIAL_PHI,
      isDragging: false,
      dragStartX: 0,
      dragVelocity: 0,
      isVisible: true,
      animFrameId: 0,
      lastTime: 0,
   });

   // ── Pointer handlers (useCallback = stable refs, no re-binds) ──────
   const onPointerDown = useCallback((e: PointerEvent) => {
      const s = stateRef.current;
      s.isDragging = true;
      s.dragStartX = e.clientX;
      s.dragVelocity = 0;
      (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
      (e.currentTarget as HTMLCanvasElement).style.cursor = "grabbing";
   }, []);

   const onPointerMove = useCallback((e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.isDragging) return;
      const delta = (e.clientX - s.dragStartX) * DRAG_SENSITIVITY;
      s.dragStartX = e.clientX;
      s.phi += delta;
      s.dragVelocity = delta;
   }, []);

   const onPointerUp = useCallback((e: PointerEvent) => {
      const s = stateRef.current;
      s.isDragging = false;
      (e.currentTarget as HTMLCanvasElement).releasePointerCapture(e.pointerId);
      (e.currentTarget as HTMLCanvasElement).style.cursor = "grab";
   }, []);

   useEffect(() => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const s = stateRef.current;

      // ── Cached width via ResizeObserver (no layout thrashing) ────────
      let currentWidth = container.clientWidth || 600;
      const ro = new ResizeObserver((entries) => {
         for (const entry of entries) {
            currentWidth =
               entry.contentBoxSize?.[0]?.inlineSize ?? container.clientWidth;
         }
      });
      ro.observe(container);

      // Cap DPR at 2 to prevent GPU over-draw on high-DPI screens
      const dpr = Math.min(window.devicePixelRatio ?? 1, 2);

      canvas.width = currentWidth * dpr;
      canvas.height = currentWidth * dpr;

      // ── Create cobe globe instance ──────────────────────────────────
      const globe = createGlobe(canvas, {
         devicePixelRatio: dpr,
         width: currentWidth * dpr,
         height: currentWidth * dpr,
         phi: INITIAL_PHI,
         theta: 0.25,
         dark: 1,
         diffuse: 1.2,
         mapSamples: 20000,
         mapBrightness: 9,
         baseColor: [0.15, 0.15, 0.2],
         markerColor: [0.3, 0.5, 1],
         glowColor: [0.6, 0.6, 0.65],
         markers: MARKERS,
         arcs: ARCS,
         arcColor: [0.7, 0.7, 0.7],
         arcWidth: 0.8,
         arcHeight: 0.2,
      });

      // ── IntersectionObserver: pause when off-screen ─────────────────
      const io = new IntersectionObserver(
         ([entry]) => {
            s.isVisible = entry.isIntersecting;
         },
         { threshold: 0.1 }
      );
      io.observe(container);

      // ── RAF animation loop (lighter than GSAP ticker) ───────────────
      const tick = (now: number) => {
         s.animFrameId = requestAnimationFrame(tick);

         // Skip rendering entirely when element is off-screen
         if (!s.isVisible) return;

         const delta = s.lastTime ? now - s.lastTime : FRAME_BASELINE;
         s.lastTime = now;
         const dr = delta / FRAME_BASELINE;

         if (!s.isDragging) {
            s.dragVelocity *= Math.pow(MOMENTUM_DECAY, dr);
            s.phi += s.dragVelocity;

            if (Math.abs(s.dragVelocity) < MOMENTUM_THRESHOLD) {
               s.phi += AUTO_ROTATE_SPEED * dr;
            }
         }

         const w = currentWidth * dpr;
         globe.update({ phi: s.phi, width: w, height: w });
      };
      s.animFrameId = requestAnimationFrame(tick);

      // ── Bind pointer events ─────────────────────────────────────────
      canvas.addEventListener("pointerdown", onPointerDown);
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", onPointerUp);
      canvas.addEventListener("pointerleave", onPointerUp);
      canvas.style.cursor = "grab";
      // Prevent canvas from triggering browser scroll/navigation gestures
      canvas.style.touchAction = "none";

      // ── Cleanup ─────────────────────────────────────────────────────
      return () => {
         cancelAnimationFrame(s.animFrameId);
         globe.destroy();
         ro.disconnect();
         io.disconnect();
         canvas.removeEventListener("pointerdown", onPointerDown);
         canvas.removeEventListener("pointermove", onPointerMove);
         canvas.removeEventListener("pointerup", onPointerUp);
         canvas.removeEventListener("pointerleave", onPointerUp);
      };
   }, [onPointerDown, onPointerMove, onPointerUp]);

   return (
      <figure
         ref={containerRef}
         className="inset-0 z-0 flex items-center justify-center"
         role="presentation"
         aria-hidden="true"
      >
         <canvas
            ref={canvasRef}
            className="w-full min-w-md aspect-square"
         />
      </figure>
   );
}

// React.memo — prevent re-renders when parent state changes
export default memo(EarthModal);
