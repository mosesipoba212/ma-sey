import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

/** Brand OG card: photo on the left, woven label + caption on white. JPG sources only (Satori has no WebP). */
export async function ogCard({ photo, eyebrow, title }: { photo: string; eyebrow: string; title: string }) {
  const pub = join(process.cwd(), "public");
  const img = await readFile(join(pub, photo.replace(/\.jpg$/, "-sm.jpg")), "base64");
  const logo = await readFile(join(pub, "logo/ma-sey-logo-tight.svg"), "utf8");
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo.replace(/currentColor/g, "#2a2c2e")).toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#fbfbfa" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/jpeg;base64,${img}`} width={473} height={630} style={{ objectFit: "cover" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 72px" }}>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", background: "#d9dde0", padding: "16px 34px" }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
              <img src={logoSrc} width={170} height={22} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 18, letterSpacing: 6, color: "#626669", textTransform: "uppercase" }}>{eyebrow}</div>
            <div style={{ fontSize: 56, color: "#111", marginTop: 16, lineHeight: 1.1 }}>{title}</div>
          </div>
          <div style={{ fontSize: 16, letterSpacing: 6, color: "#626669", textTransform: "uppercase" }}>London · Collection 01</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
