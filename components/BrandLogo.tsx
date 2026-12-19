/* eslint-disable @next/next/no-img-element -- petit logo local ; next/image impose un style en ligne que la CSP interdit */
import type { ComponentPropsWithoutRef } from "react";

type BrandLogoProps = Omit<ComponentPropsWithoutRef<"img">, "src"> & {
  /** Côté en px, appliqué à width et height si non fournis. Défaut 44. */
  size?: number;
};

/**
 * Logo Sentinel (marque seule). Source unique pour les ~8 usages du fichier
 * public/logo-mark.png. Décoratif par défaut (alt="" + aria-hidden) ; passer
 * `alt` le rend informatif. Les attributs img (className, loading,
 * fetchPriority, width, height…) sont transmis tels quels.
 */
export function BrandLogo({ size = 44, alt = "", width, height, ...rest }: BrandLogoProps) {
  return (
    <img
      src="/logo-mark.png"
      width={width ?? size}
      height={height ?? size}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      decoding="async"
      {...rest}
    />
  );
}
