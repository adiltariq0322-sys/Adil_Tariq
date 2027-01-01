import { memo, useEffect, useRef } from "react";

/**
 * AmbientGlow — original neuron / constellation background layer.
 *
 * A fixed, full-viewport canvas that sits behind the page content
 * (z-0, pointer-events-none, aria-hidden) so the network is clearly
 * visible behind the hero and keeps moving — with scroll parallax —
 * all the way down the page, instead of ending at the hero fold.
 *
 * Motion contract (desktop + mobile):
 * - Nodes drift slowly on their own (ambient), each at its own depth.
 * - Scrolling shifts nodes against the page at a depth-based rate
 *   (parallax), smoothed with a lerp so the field glides rather than
 *   jumping with every scroll tick — touch scroll included.
 * - The pointer (mouse, or touch while it moves) gently attracts
 *   nearby nodes and links to them; the pull is small and eased.
 * - Cream identity is kept: lines/nodes are the brand blue with gold
 *   accents, opaque enough to read on cream, light enough that body
 *   text and cards (which paint above this layer) stay readable.
 *
 * Performance + accessibility contract:
 * - DPR capped at 1.5; node count scales with viewport area and is
 *   deliberately lower on phones (fewer nodes, shorter link range).
 * - Animation pauses when the tab is hidden (visibilitychange) or
 *   the layer leaves the viewport (IntersectionObserver).
 * - `prefers-reduced-motion: reduce` renders one static frame:
 *   no drift, no parallax, no pointer attraction, no loop.
 * - Mobile URL-bar show/hide (height-only resize) never reseeds the
 *   field, so nodes don't jump while scrolling on a phone.
 * - Plain strokes/fills only — no shadowBlur or filters in the loop.
 */
const AmbientGlow = memo(() => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = false;
    let inView = true;
    let width = 0;
    let height = 0;
    let linkDist = 150;

    // Smoothed scroll position: parallax eases toward the real scroll
    // offset each frame, so fast flicks glide instead of snapping.
    let scrollTarget = window.scrollY || 0;
    let scrollSmooth = scrollTarget;

    // Pointer position in viewport coords; -9999 = no pointer.
    const pointer = { x: -9999, y: -9999, active: false };

    type Node = {
      x: number; // base position (drifts, wraps at edges)
      y: number;
      vx: number;
      vy: number;
      r: number;
      depth: number; // 0.35 (far) .. 1 (near) — drives parallax rate
      gold: boolean;
      hub: boolean;
      phase: number;
      ox: number; // eased pointer-attraction offset
      oy: number;
      rx: number; // rendered position this frame
      ry: number;
    };
    let nodes: Node[] = [];

    // Deterministic PRNG: same relative layout on every load/resize,
    // so the composition is stable (and screenshots are comparable).
    const mulberry32 = (seed: number) => () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const seed = () => {
      const rand = mulberry32(20270101);
      const small = width < 640;
      linkDist = small ? 118 : 165;
      // Area-based count with hard caps: ~30 on a phone, ~79 desktop.
      const count = Math.round(
        Math.min(small ? 40 : 84, Math.max(small ? 30 : 52, (width * height) / 16500)),
      );
      nodes = Array.from({ length: count }, (_, i) => {
        const depth = 0.35 + rand() * 0.65;
        return {
          x: rand() * width,
          y: rand() * height,
          vx: (rand() - 0.5) * 0.16 * depth,
          vy: (rand() - 0.5) * 0.16 * depth,
          r: 1.4 + depth * 1.9,
          depth,
          gold: rand() > 0.74,
          hub: i % 11 === 0,
          phase: rand() * Math.PI * 2,
          ox: 0,
          oy: 0,
          rx: 0,
          ry: 0,
        };
      });
    };

    const BLUE = "220, 68%, 42%"; // brand primary
    const GOLD = "32, 74%, 40%"; // warm gold that still reads on cream

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const margin = linkDist;
      const spanY = height + margin * 2;

      // Resolve rendered positions: base drift + scroll parallax
      // (wrapped so the field is endless) + eased pointer pull.
      for (const n of nodes) {
        const parallax = reduced ? 0 : scrollSmooth * 0.08 * n.depth;
        let ry = (n.y - parallax) % spanY;
        if (ry < 0) ry += spanY;
        ry -= margin;

        let tx = 0;
        let ty = 0;
        if (pointer.active && !reduced) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - ry;
          const d = Math.hypot(dx, dy);
          const pullRange = 190;
          if (d > 1 && d < pullRange) {
            const pull = (1 - d / pullRange) * 16 * n.depth;
            tx = (dx / d) * pull;
            ty = (dy / d) * pull;
          }
        }
        n.ox += (tx - n.ox) * 0.06;
        n.oy += (ty - n.oy) * 0.06;
        n.rx = n.x + n.ox;
        n.ry = ry + n.oy;
      }

      // Connecting lines — the part that must be unmistakably visible.
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.rx - b.rx;
          if (dx > linkDist || dx < -linkDist) continue;
          const dy = a.ry - b.ry;
          if (dy > linkDist || dy < -linkDist) continue;
          const d = Math.hypot(dx, dy);
          if (d >= linkDist) continue;
          const alpha = (1 - d / linkDist) * 0.5;
          ctx.beginPath();
          ctx.moveTo(a.rx, a.ry);
          ctx.lineTo(b.rx, b.ry);
          ctx.strokeStyle = `hsla(${a.gold || b.gold ? GOLD : BLUE}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = a.hub || b.hub ? 1.25 : 1;
          ctx.stroke();
        }
      }

      // Lines from the pointer to nearby nodes (mouse + touch move).
      if (pointer.active && !reduced) {
        const range = 180;
        for (const n of nodes) {
          const d = Math.hypot(pointer.x - n.rx, pointer.y - n.ry);
          if (d >= range) continue;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(n.rx, n.ry);
          ctx.strokeStyle = `hsla(${n.gold ? GOLD : BLUE}, ${((1 - d / range) * 0.4).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Nodes on top of the lines, with a soft halo on hub nodes.
      for (const n of nodes) {
        const pulse = reduced ? 0 : Math.sin(time * 0.0011 + n.phase) * 0.14;
        const alpha = Math.min(0.95, 0.62 + n.depth * 0.3 + pulse);
        if (n.hub) {
          ctx.beginPath();
          ctx.arc(n.rx, n.ry, n.r + 5.5, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${n.gold ? GOLD : BLUE}, 0.28)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(n.rx, n.ry, n.hub ? n.r + 0.9 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${n.gold ? GOLD : BLUE}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    const tick = (time: number) => {
      if (!running) return;
      scrollSmooth += (scrollTarget - scrollSmooth) * 0.085;
      const margin = linkDist;
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -margin) n.x = width + margin;
        if (n.x > width + margin) n.x = -margin;
        if (n.y < -margin) n.y = height + margin;
        if (n.y > height + margin) n.y = -margin;
      }
      draw(time);
      raf = requestAnimationFrame(tick);
    };

    const updateRunning = () => {
      const shouldRun = !reduced && inView && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Phone URL bar collapsing changes height only — keep the same
      // field (just a taller/shorter canvas) instead of reseeding.
      const heightOnly = w === width && Math.abs(h - height) < 160 && nodes.length > 0;
      width = Math.max(1, w);
      height = Math.max(1, h);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!heightOnly) seed();
      draw(performance.now());
    };

    const onScroll = () => {
      scrollTarget = window.scrollY || 0;
    };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerEnd = (e: PointerEvent) => {
      // Mouse keeps attracting until it leaves the window; a lifted
      // finger releases the field.
      if (e.pointerType !== "mouse") pointer.active = false;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    resize();
    updateRunning();

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        updateRunning();
      },
      { threshold: 0.01 },
    );
    io.observe(parent);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!reduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerEnd, { passive: true });
      window.addEventListener("pointercancel", onPointerEnd, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", updateRunning);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", updateRunning);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      data-neuron-background=""
    >
      {/* Soft radial glows under the network: gradient paint only. */}
      <div className="ambient-glow ambient-glow-a" />
      <div className="ambient-glow ambient-glow-b" />
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  );
});

AmbientGlow.displayName = "AmbientGlow";
export default AmbientGlow;
