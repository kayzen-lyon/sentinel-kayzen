"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Porte de coffre vue de face, exemple fictif d'une remise en ordre : chaque contrôle est une
 * goupille. Mal réglée, elle reste sortie et montre sa bague orange ; corrigée, elle rentre.
 * Le cadran donne la note, de E à A, et le visiteur peut le tourner (glisser ou clavier).
 * La démonstration se joue une seule fois, en moins de cinq secondes.
 * CSP stricte : aucun attribut style, tout est dans globals.css (.coffre-*) ; seule la rotation
 * du cadran est posée par script.
 */
const NOTES = ["E", "D", "C", "B", "A"];
const PAS = 60;
/** `cran` : cran du cadran à partir duquel le contrôle est en ordre. */
const GOUPILLES = [
  { nom: "HTTPS", angle: 0, cran: 0 },
  { nom: "En-têtes", angle: 72, cran: 1 },
  { nom: "Cookies", angle: 144, cran: 2 },
  { nom: "Versions", angle: 216, cran: 3 },
  { nom: "Messagerie", angle: 288, cran: 4 },
];
const RAYON_PLAQUE = 177;

/** Position arrondie : le serveur et le navigateur écrivent le même nombre. */
const polaire = (angle: number, r: number) => ({
  x: Math.round(Math.sin((angle * Math.PI) / 180) * r * 10) / 10,
  y: Math.round(-Math.cos((angle * Math.PI) / 180) * r * 10) / 10,
});

export default function HeroCoffre() {
  const [cran, setCran] = useState(0);
  const racine = useRef<HTMLDivElement>(null);
  const disque = useRef<SVGGElement>(null);
  const demo = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const prise = useRef<{ depart: number; dernier: number; rotation: number } | null>(null);

  const aller = (n: number) => {
    clearInterval(demo.current);
    setCran(Math.min(NOTES.length - 1, Math.max(0, n)));
  };

  // Démonstration : un réglage corrigé par cran, une seule fois, quand la porte est visible.
  useEffect(() => {
    if (!racine.current) return;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (reduit) {
          setCran(2);
          return;
        }
        demo.current = setInterval(() => {
          setCran((c) => {
            if (c + 1 >= NOTES.length - 1) clearInterval(demo.current);
            return Math.min(c + 1, NOTES.length - 1);
          });
        }, 1050);
      },
      { threshold: 0.35 },
    );
    io.observe(racine.current);
    return () => {
      io.disconnect();
      clearInterval(demo.current);
    };
  }, []);

  useEffect(() => {
    if (disque.current && !prise.current) disque.current.style.transform = `rotate(${-cran * PAS}deg)`;
  }, [cran]);

  const angleDe = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180) / Math.PI;
  };
  const lacher = () => {
    if (!prise.current) return;
    prise.current = null;
    if (disque.current) disque.current.style.transform = `rotate(${-cran * PAS}deg)`;
  };

  const restent = GOUPILLES.filter((g) => g.cran > cran).map((g) => g.nom);

  return (
    <div className="coffre" ref={racine}>
      <div className="coffre-porte" data-ferme={restent.length === 0 || undefined}>
        <div className="coffre-dormant" />
        <div className="coffre-battant" />
        <svg viewBox="-300 -300 600 600" className="coffre-dessin" aria-hidden="true">
          <defs>
            <linearGradient id="coffre-tige" x1="0" x2="1">
              <stop offset="0" stopColor="#5d7290" />
              <stop offset=".32" stopColor="#f1f6fc" />
              <stop offset=".6" stopColor="#a5b6cc" />
              <stop offset="1" stopColor="#3b4f6c" />
            </linearGradient>
            <linearGradient id="coffre-bague" x1="0" x2="1">
              <stop offset="0" stopColor="#a5431f" />
              <stop offset=".32" stopColor="#ffa984" />
              <stop offset=".6" stopColor="#e16d47" />
              <stop offset="1" stopColor="#8c3517" />
            </linearGradient>
            <linearGradient id="coffre-fourreau" x1="0" x2="1">
              <stop offset="0" stopColor="#22354f" />
              <stop offset=".3" stopColor="#7a8fac" />
              <stop offset=".65" stopColor="#4a607e" />
              <stop offset="1" stopColor="#16253b" />
            </linearGradient>
            <linearGradient id="coffre-plaque" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#20344f" />
              <stop offset="1" stopColor="#0f1d32" />
            </linearGradient>
            <radialGradient id="coffre-rivet" cx=".35" cy=".3" r=".8">
              <stop offset="0" stopColor="#dfe8f3" />
              <stop offset=".45" stopColor="#8296b1" />
              <stop offset="1" stopColor="#22334b" />
            </radialGradient>
          </defs>

          {/* Rivets du dormant et vis du battant. */}
          {Array.from({ length: 20 }, (_, i) => i * 18 + 9).map((a) => (
            <circle key={a} {...centre(polaire(a, 274))} r="6" fill="url(#coffre-rivet)" stroke="#0c1728" strokeWidth="1.5" />
          ))}
          {[36, 108, 180, 252, 324].map((a) => {
            const p = polaire(a, 196);
            return (
              <g key={a} transform={`translate(${p.x} ${p.y}) rotate(${a * 2})`}>
                <circle r="11" fill="url(#coffre-rivet)" stroke="#142339" strokeWidth="1.5" />
                <path d="M-7 0H7" stroke="#142339" strokeWidth="2.6" />
              </g>
            );
          })}

          {GOUPILLES.map((g) => (
            <g key={g.nom} transform={`rotate(${g.angle})`} data-sortie={g.cran > cran || undefined} className="coffre-goupille">
              {/* Logement dans le dormant, tige mobile, fourreau fixe. */}
              <path d="M-19 -290V-250H19V-290Z" fill="#070e1a" />
              <path d="M-19 -290V-250M19 -290V-250" stroke="#7a8fac" strokeOpacity=".55" strokeWidth="1.5" />
              <g className="coffre-tige">
                <path d="M-14 -190V-242Q-14 -250 -6 -250H6Q14 -250 14 -242V-190Z" fill="url(#coffre-tige)" stroke="#142339" />
                <path d="M-14 -236V-209H14V-236Z" fill="url(#coffre-bague)" />
              </g>
              <path d="M-21 -238H21V-176H-21Z" fill="url(#coffre-fourreau)" stroke="#0c1728" strokeWidth="1.5" />
              <path d="M-21 -230H21M-21 -224H21" stroke="#0c1728" strokeOpacity=".7" strokeWidth="1.5" />
            </g>
          ))}
          {GOUPILLES.map((g) => {
            const p = polaire(g.angle, RAYON_PLAQUE);
            return (
              <g key={g.nom} transform={`translate(${p.x} ${p.y})`} data-sortie={g.cran > cran || undefined} className="coffre-plaque">
                <rect x="-64" y="-18" width="128" height="36" rx="7" fill="url(#coffre-plaque)" stroke="#8ea3bf" strokeOpacity=".6" strokeWidth="1.5" />
                <circle className="coffre-temoin" cx="-48" cy="0" r="9" />
                <path className="coffre-ok" d="m-52.5 .2 3.2 3.4 6-6.8" />
                <path className="coffre-ko" d="M-48 -5V.8M-48 4.6V4.8" />
                <text x="-35" y="6">{g.nom}</text>
              </g>
            );
          })}
        </svg>

        <div
          className="coffre-cadran"
          role="slider"
          tabIndex={0}
          aria-label="Cadran de l'exemple : tourner corrige les réglages un à un"
          aria-valuemin={0}
          aria-valuemax={NOTES.length - 1}
          aria-valuenow={cran}
          aria-valuetext={`Note ${NOTES[cran]}, ${restent.length ? `à corriger : ${restent.join(", ")}` : "tout est en ordre"}`}
          onPointerDown={(e) => {
            if (e.button) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            clearInterval(demo.current);
            const a = angleDe(e);
            prise.current = { depart: a, dernier: a, rotation: -cran * PAS };
            e.currentTarget.dataset.prise = "";
          }}
          onPointerMove={(e) => {
            const p = prise.current;
            if (!p || !disque.current) return;
            const a = angleDe(e);
            const delta = ((a - p.dernier + 540) % 360) - 180;
            p.dernier = a;
            p.rotation = Math.min(12, Math.max(-(NOTES.length - 1) * PAS - 12, p.rotation + delta));
            disque.current.style.transform = `rotate(${p.rotation}deg)`;
            setCran(Math.min(NOTES.length - 1, Math.max(0, Math.round(-p.rotation / PAS))));
          }}
          onPointerUp={(e) => {
            delete e.currentTarget.dataset.prise;
            lacher();
          }}
          onPointerCancel={(e) => {
            delete e.currentTarget.dataset.prise;
            lacher();
          }}
          onKeyDown={(e) => {
            const vers: Record<string, number> = {
              ArrowRight: cran + 1, ArrowUp: cran + 1, ArrowLeft: cran - 1, ArrowDown: cran - 1, Home: 0, End: NOTES.length - 1,
            };
            if (!(e.key in vers)) return;
            e.preventDefault();
            aller(vers[e.key]);
          }}
        >
          <svg viewBox="-120 -120 240 240" aria-hidden="true">
            <g ref={disque} className="coffre-disque">
              {/* Bord moleté, graduations et lettres. */}
              {Array.from({ length: 60 }, (_, i) => (
                <path key={i} d="M0 -112V-105" transform={`rotate(${i * 6})`} stroke="#0c1728" strokeWidth="3.4" />
              ))}
              {Array.from({ length: 60 }, (_, i) => (
                <path key={i} d={i % 5 ? "M0 -100V-95" : "M0 -100V-91"} transform={`rotate(${i * 6})`} stroke="#eaf0f8" strokeWidth={i % 5 ? 1.2 : 2.2} />
              ))}
              {NOTES.map((n, i) => (
                <text key={n} y="-60" transform={`rotate(${i * PAS})`} data-actif={i === cran || undefined}>
                  {n}
                </text>
              ))}
              {/* Poignée du bouton central. */}
              <circle r="40" className="coffre-bouton" />
              <path d="M-9 -34Q0 -38 9 -34L11 34Q0 38 -11 34Z" fill="url(#coffre-tige)" stroke="#142339" strokeWidth="1.5" />
              <path d="M0 -29V-16" stroke="#e16d47" strokeWidth="4" strokeLinecap="round" />
            </g>
            <path d="M0 -101 -9 -117H9Z" fill="#e16d47" stroke="#0c1728" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      <p className="coffre-legende">
        <strong>
          Exemple fictif : note <span>{NOTES[cran]}</span>
        </strong>
        {restent.length ? `Reste à corriger : ${restent.join(", ")}.` : "Tous les réglages sont en ordre."}
        <small>Tournez le cadran pour corriger les réglages un à un.</small>
      </p>
    </div>
  );
}

function centre({ x, y }: { x: number; y: number }) {
  return { cx: x, cy: y };
}
