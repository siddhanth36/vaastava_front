import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * `?t=<token>` from a signed link: kept for this tab only (survives a refresh) and removed from the address bar,
 * so it is not left in history, bookmarks, screenshots or a shared URL.
 */
export function useLinkToken(key: string) {
  const [search, setSearch] = useSearchParams();
  const [token] = useState<string | null>(() => {
    const t = search.get("t");
    try {
      if (t) sessionStorage.setItem(key, t);
      return t ?? sessionStorage.getItem(key);
    } catch {
      return t; // storage blocked: works until the next refresh
    }
  });
  useEffect(() => {
    if (search.get("t")) setSearch({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return token;
}
