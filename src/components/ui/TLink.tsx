import { forwardRef, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { useApp } from "../layout/AppContext";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** Internal link that plays the curtain transition. Modifier-clicks behave like normal links. */
export const TLink = forwardRef<HTMLAnchorElement, Props>(function TLink({ to, onClick, ...rest }, ref) {
  const { go } = useApp();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };
  return <a ref={ref} href={to} onClick={handle} {...rest} />;
});
