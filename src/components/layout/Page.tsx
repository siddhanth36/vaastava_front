import { useRef, type ReactNode } from "react";
import { useScrollAnimations } from "../animations/useScrollAnimations";

const ORIGIN = "https://vaastava.com";

/** Page wrapper: document metadata (React 19 hoists <title>/<meta>) + the shared scroll-motion system. */
export function Page({
  title,
  description,
  path,
  image = "/images/hero-residence-1600.webp",
  children,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollAnimations(ref, [path]);
  const full = title.includes("Vaastava") ? title : `${title} · Vaastava`;
  return (
    <div ref={ref}>
      <title>{full}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={ORIGIN + path} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={ORIGIN + path} />
      <meta property="og:image" content={image} />
      {children}
    </div>
  );
}
