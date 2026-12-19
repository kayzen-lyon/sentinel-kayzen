"use client";

import { useEffect, useRef } from "react";

/**
 * Mot décoratif en « poussière » animée (comme le hero de nexus.kayzen-lyon.com) :
 * le mot SENTINEL échantillonné en particules dorées/orangées qui scintillent et
 * flottent doucement. Boucle rAF légère, mise en pause hors écran et quand l'onglet
 * est caché ; rendu statique si l'utilisateur préfère réduire les animations.
 * Purement décoratif (aria-hidden), ignoré par le pointeur.
 */
export default function HeroDust() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const fam =
      getComputedStyle(document.documentElement).getPropertyValue("--font-heading").trim() ||
      "system-ui";
    const palette = ["#f3bd49", "#e16d47"];

    type P = { x: number; y: number; r: number; a: number; ph: number; sp: number; ax: number; ay: number };
    let particles: P[] = [];
    let w = 0;
    let h = 0;

    const build = () => {
      w = parent.clientWidth;
      h = parent.clientHeight;
      if (w < 2 || h < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = Math.round(w);
      off.height = Math.round(h);
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      const word = "SENTINEL";
      const size = Math.min(h * 0.82, (w * 2.1) / word.length);
      octx.font = `800 ${size}px ${fam}, system-ui, sans-serif`;
      octx.textBaseline = "middle";
      octx.textAlign = "center";
      octx.fillStyle = "#fff";
      octx.fillText(word, w * 0.82, h * 0.48);

      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(4, Math.round(size / 45));
      particles = [];
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (img[(y * off.width + x) * 4 + 3] < 128) continue;
          if (Math.random() > 0.5) continue;
          particles.push({
            x: x + (Math.random() - 0.5) * step * 1.2,
            y: y + (Math.random() - 0.5) * step * 1.2,
            r: Math.random() * 1.2 + 0.4,
            a: 0.35 + Math.random() * 0.45,
            ph: Math.random() * Math.PI * 2,
            sp: 0.6 + Math.random() * 1.1,
            ax: Math.random() * 2 + 1,
            ay: Math.random() * 2 + 1,
          });
        }
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const tt = t * 0.001;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const tw = 0.55 + 0.45 * Math.sin(tt * p.sp + p.ph);
        ctx.globalAlpha = p.a * tw;
        ctx.fillStyle = palette[i & 1];
        const dx = Math.sin(tt * 0.5 + p.ph) * p.ax;
        const dy = Math.cos(tt * 0.4 + p.ph) * p.ay;
        ctx.beginPath();
        ctx.arc(p.x + dx, p.y + dy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let visible = true;
    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      if (reduce || !visible || document.hidden) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      build();
      if (reduce) {
        draw(0);
        return;
      }
      run();
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) run();
        else cancelAnimationFrame(raf);
      },
      { threshold: 0 },
    );
    io.observe(parent);

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else run();
    };
    document.addEventListener("visibilitychange", onVis);

    const ro = new ResizeObserver(() => {
      build();
      if (reduce) draw(0);
    });
    ro.observe(parent);

    if (document.fonts?.ready) document.fonts.ready.then(start);
    else start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} className="hero-dust" aria-hidden="true" />;
}
