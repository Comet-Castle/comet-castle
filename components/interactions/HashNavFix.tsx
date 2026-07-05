"use client";

import { useEffect } from "react";

/**
 * HashNavFix — makes re-clicking a same-hash nav anchor scroll again.
 *
 * The browser only fires a navigation (and Next's `<Link>` only scrolls) when
 * the URL actually changes. If the hash already matches the target section
 * (e.g. the user clicked "Work", then scrolled away, then clicked "Work"
 * again), nothing happens. This listens for clicks on same-page hash links
 * and manually scrolls to the target whenever the hash isn't changing.
 * Renders nothing — it's a behaviour-only component, same pattern as
 * `ConfettiBurst`.
 */
export function HashNavFix() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Note: don't bail on `e.defaultPrevented` — Next's <Link> calls
      // preventDefault() in its own onClick (attached directly on the
      // anchor) to handle routing itself, which runs before this
      // document-level bubble listener sees the event.
      if (e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href^='#']");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const hash = anchor.hash;
      if (!hash || hash === "#") return;
      if (hash !== window.location.hash) return;

      const el = document.getElementById(hash.slice(1));
      if (!el) return;

      el.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
