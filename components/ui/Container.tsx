import type { ReactNode } from "react";

/**
 * Container — the shared page-width wrapper.
 *
 * Centers content and applies consistent horizontal padding. Pass extra
 * classes via `className` (merged last) to tweak spacing per section.
 */
export function Container({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-6 md:px-10 ${className}`}>
      {children}
    </div>
  );
}
