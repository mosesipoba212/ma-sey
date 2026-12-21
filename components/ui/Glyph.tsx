/** Hairline glyphs drawn as 1px strokes. The only "icons" allowed by DESIGN.md. */
type Name = "close" | "plus" | "minus" | "arrow-right" | "arrow-left" | "menu";

const paths: Record<Name, string> = {
  close: "M4 4 L16 16 M16 4 L4 16",
  plus: "M10 3 V17 M3 10 H17",
  minus: "M3 10 H17",
  "arrow-right": "M2 10 H18 M13 5 L18 10 L13 15",
  "arrow-left": "M18 10 H2 M7 5 L2 10 L7 15",
  menu: "M2 7 H18 M2 13 H18",
};

export function Glyph({ name, size = 14, className }: { name: Name; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1}
      vectorEffect="non-scaling-stroke" aria-hidden="true" focusable="false" className={className}>
      <path d={paths[name]} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
