/**
 * Builds textures and geometry in small steps, yielding to the browser between them,
 * so the 3D scene never blocks the page for long before it mounts.
 */
import { torsoGeometry } from "./geometry";
import { buildLook } from "./looks";
import { tex } from "./materials";

const yieldToBrowser = () => new Promise<void>((r) => setTimeout(r, 0));

export async function prepare(lookId: string, hasModel: boolean) {
  const jobs: (() => unknown)[] = [
    () => tex("linen"),
    () => tex("wood"),
    () => tex("woodNormal"),
    () => torsoGeometry(),
    () => tex("leather"),
    () => tex("knit"),
    () => tex("marl"),
  ];
  if (!hasModel) jobs.push(() => buildLook(lookId));
  for (const job of jobs) {
    await yieldToBrowser();
    job();
  }
}
