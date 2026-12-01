// One source of truth for how the hero image is cropped.
// The CSS still image and the particle canvas must use the same numbers.
export const PORTRAIT_QUERY = "(orientation: portrait)";

export const ART = {
  landscape: { src: "/img/hero-desktop.webp", posX: 0.7, posY: 0.65 },
  portrait: { src: "/img/hero-mobile.webp", posX: 0.5, posY: 1 },
} as const;
