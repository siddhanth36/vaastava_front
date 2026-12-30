import manifest from "../data/images.json";

export type ImageKey = keyof typeof manifest;
export type ImageMeta = { w: number; h: number; widths: number[]; color: string; credit: string };

export const images = manifest as Record<ImageKey, ImageMeta>;

export const srcFor = (key: ImageKey, width: number) => {
  const meta = images[key];
  const w = meta.widths.find((x) => x >= width) ?? meta.widths[meta.widths.length - 1];
  return `/images/${key}-${w}.webp`;
};

export const srcSetFor = (key: ImageKey) =>
  images[key].widths.map((w) => `/images/${key}-${w}.webp ${w}w`).join(", ");
