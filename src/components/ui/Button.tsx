import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { TLink } from "./TLink";
import { Magnetic } from "./Magnetic";

type Variant = "solid" | "bronze" | "ivory" | "ghost";
type Common = { children: ReactNode; variant?: Variant; className?: string; magnetic?: boolean };

const cls = (variant: Variant, className: string) => `btn btn-${variant} ${className}`;

/** Internal route button (with page transition). */
export function ButtonLink({ to, children, variant = "solid", className = "", magnetic = true }: Common & { to: string }) {
  const el = (
    <TLink to={to} className={cls(variant, className)}>
      <span>{children}</span>
      <ArrowRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />
    </TLink>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

/** External / tel / mailto button. External http links open in a new tab and say so. */
export function ButtonA({ href, children, variant = "solid", className = "", magnetic = true }: Common & { href: string }) {
  const external = href.startsWith("http");
  const el = (
    <a
      href={href}
      className={cls(variant, className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <span>{children}</span>
      <ArrowUpRight aria-hidden className="btn-icon size-4" strokeWidth={1.5} />
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
