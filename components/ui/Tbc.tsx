import type { ReactNode } from "react";

/** Placeholder copy the designer still needs to write. Visibly marked so it can't pass as final. */
export function Tbc({ children, as: Tag = "p", className = "" }: { children: ReactNode; as?: "p" | "span" | "div"; className?: string }) {
  return (
    <Tag className={`text-mute ${className}`}>
      <span className="caps-sm mr-2 align-middle">[TBC — designer]</span>
      {children}
    </Tag>
  );
}
