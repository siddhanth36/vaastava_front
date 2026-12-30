import type { ReactNode } from "react";
import { Picture } from "../ui/Picture";
import type { ImageKey } from "../../lib/images";
import { TLink } from "../ui/TLink";

/** Ivory editorial page header used by inner pages. */
export function PageHero({
  label,
  title,
  intro,
  image,
  imageAlt = "",
  crumbs = [],
  aside,
  position,
}: {
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  image?: ImageKey;
  imageAlt?: string;
  crumbs?: { label: string; to: string }[];
  aside?: ReactNode;
  position?: string;
}) {
  return (
    <header className="page-hero grain relative overflow-hidden pt-[calc(var(--nav-h)+clamp(3rem,9vh,6rem))]">
      <div className="shell">
        <nav aria-label="Breadcrumb" className="t-label flex flex-wrap gap-2 text-ink-muted" data-reveal="up">
          <TLink to="/" className="link-r">
            Home
          </TLink>
          {crumbs.map((c) => (
            <span key={c.to} className="flex gap-2">
              <span aria-hidden>/</span>
              <TLink to={c.to} className="link-r">
                {c.label}
              </TLink>
            </span>
          ))}
          <span aria-hidden>/</span>
          <span aria-current="page" className="text-bronze-ink">
            {label}
          </span>
        </nav>
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <h1 data-reveal="words" className="t-display lg:col-span-8">
            {title}
          </h1>
          {(intro || aside) && (
            <div className="lg:col-span-4" data-reveal="up">
              {intro && <div className="t-lead text-ink-muted">{intro}</div>}
              {aside}
            </div>
          )}
        </div>
      </div>
      {image ? (
        <div className="shell mt-[clamp(3rem,8vh,5rem)]">
          <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[21/9]" data-reveal="clip">
            <Picture name={image} alt={imageAlt} priority sizes="100vw" className="img-cover scale-[1.12]" data-parallax="0.06" position={position} />
          </div>
        </div>
      ) : (
        <div className="shell mt-16">
          <div data-reveal="line" className="h-px bg-charcoal/15" />
        </div>
      )}
    </header>
  );
}
