import type { ReactNode } from "react";

type PlaceholderProps = {
  children: ReactNode;
  tone?: "light" | "dark";
};

/**
 * Renders one of the site's unresolved business facts (bracketed token).
 * Keep these visible until the real details are supplied.
 */
export function Placeholder({ children, tone = "light" }: PlaceholderProps) {
  const styles =
    tone === "dark"
      ? "border-cream-50/25 bg-cream-50/5 text-cream-100/85"
      : "border-cream-300 bg-cream-100 text-ink-700";

  return (
    <span
      className={`inline-block rounded-md border border-dashed px-1.5 py-0.5 font-mono text-[0.82em] leading-snug ${styles}`}
    >
      {children}
    </span>
  );
}
