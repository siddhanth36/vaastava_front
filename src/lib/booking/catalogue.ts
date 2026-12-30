import { useEffect, useState } from "react";
import { loadCatalogue, type CatalogueKind, type Category } from "./api";

/** Shared catalogue hook for pages that display live prices. */
export function useCatalogue(kind: CatalogueKind = "vastu") {
  const [state, setState] = useState<{ categories: Category[] | null; error: string | null }>({ categories: null, error: null });
  useEffect(() => {
    let live = true;
    loadCatalogue(kind).then(
      (categories) => live && setState({ categories, error: null }),
      (e: Error) => live && setState({ categories: null, error: e.message }),
    );
    return () => {
      live = false;
    };
  }, [kind]);
  return state;
}
