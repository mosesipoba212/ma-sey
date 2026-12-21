/* eslint-disable @next/next/no-img-element -- SVG logo: next/image adds nothing for vector files */
export function WovenLabel({ sway = false, size = 9 }: { sway?: boolean; size?: number }) {
  return (
    <span className={`woven ${sway ? "sway" : ""}`}>
      <img src="/logo/ma-sey-logo-tight.svg" alt="MA SEY" width={Math.round(size * 7.7)} height={size} style={{ height: size, width: "auto", opacity: 0.85 }} />
    </span>
  );
}
