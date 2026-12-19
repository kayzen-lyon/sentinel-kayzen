"use client";

import { useEffect, useRef } from "react";

/**
 * Mot décoratif en « poussière » (comme le hero de nexus.kayzen-lyon.com) : le mot
 * SENTINEL échantillonné en particules dorées/orangées, rendu UNE SEULE FOIS sur un
 * canvas (puis au redimensionnement) — pas de boucle d'animation, donc sans coût CPU
 * continu. Purement décoratif (aria-hidden), ignoré par le pointeur.
 */
export default function HeroDust() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fam =
      getComputedStyle(document.documentElement).getPropertyValue("--font-heading").trim() ||
      "system-ui";

    const render = () => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w < 2 || h < 2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Masque : le mot dessiné sur un canvas hors écran, puis échantillonné.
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
      // décalé à droite, partiellement sorti du cadre (overflow clippé) comme Nexus
      octx.fillText(word, w * 0.82, h * 0.48);

      const img = octx.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(3, Math.round(size / 55));
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (img[(y * off.width + x) * 4 + 3] < 128) continue;
          if (Math.random() > 0.62) continue;
          const jx = x + (Math.random() - 0.5) * step * 1.4;
          const jy = y + (Math.random() - 0.5) * step * 1.4;
          ctx.globalAlpha = 0.35 + Math.random() * 0.45;
          ctx.fillStyle = Math.random() > 0.5 ? "#f3bd49" : "#e16d47";
          ctx.beginPath();
          ctx.arc(jx, jy, Math.random() * 1.2 + 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    let disposed = false;
    const run = () => {
      if (!disposed) render();
    };
    // Attendre le chargement des polices pour échantillonner le bon tracé.
    if (document.fonts?.ready) document.fonts.ready.then(run);
    else run();
    const ro = new ResizeObserver(run);
    ro.observe(parent);
    return () => {
      disposed = true;
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="hero-dust" aria-hidden="true" />;
}
