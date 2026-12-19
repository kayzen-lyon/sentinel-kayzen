/* eslint-disable @next/next/no-img-element -- petit logo local ; next/image impose un style en ligne que la CSP interdit */
import type { ComponentPropsWithoutRef } from "react";

type BrandLogoProps = Omit<ComponentPropsWithoutRef<"img">, "src"> & {
  /** Côté en px, appliqué à width et height si non fournis. Défaut 44. */
  size?: number;
};

/**
 * Logo Sentinel (marque seule). Source unique des ~8 usages d'affichage : sert
 * le WebP léger (public/logo-mark.webp) ; le PNG public/logo-mark.png reste la
 * source des données structurées JSON-LD/OG. Décoratif par défaut (alt="" +
 * aria-hidden) ; passer
 * `alt` le rend informatif. Les attributs img (className, loading,
 * fetchPriority, width, height…) sont transmis tels quels.
 */
export function BrandLogo({ size = 44, alt = "", width, height, ...rest }: BrandLogoProps) {
  return (
    <img
      src="/logo-mark.webp"
      width={width ?? size}
      height={height ?? size}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      decoding="async"
      {...rest}
    />
  );
}
