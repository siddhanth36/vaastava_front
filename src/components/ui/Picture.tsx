import type { CSSProperties, ImgHTMLAttributes } from "react";
import { images, srcFor, srcSetFor, type ImageKey } from "../../lib/images";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  name: ImageKey;
  alt: string;
  sizes?: string;
  priority?: boolean;
  position?: string;
};

/** Responsive WebP image with intrinsic size (no layout shift) and a dominant-colour placeholder. */
export function Picture({ name, alt, sizes = "100vw", priority = false, position, className = "", style, ...rest }: Props) {
  const meta = images[name];
  const s: CSSProperties = { backgroundColor: meta.color, objectPosition: position, ...style };
  return (
    <img
      src={srcFor(name, 1600)}
      srcSet={srcSetFor(name)}
      sizes={sizes}
      width={meta.w}
      height={meta.h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      className={className}
      style={s}
      {...rest}
    />
  );
}
