import { cn } from "@bibi/ui";
import Image from "next/image";

/** Screenshots of the demo organization in `public/site/screenshots/<locale>/`, sizes in pixels (taken at 2×). */
const SHOTS = {
  pipeline: { width: 2400, height: 1500 },
  order: { width: 1800, height: 1817 },
  tables: { width: 1800, height: 1283 },
  phone: { width: 780, height: 1328 },
  "run-sheet": { width: 1800, height: 1256 },
} as const;

export type SiteShot = keyof typeof SHOTS;

export type SiteScreenshotProps = {
  shot: SiteShot;
  locale: string;
  alt: string;
  /** The `sizes` attribute: how wide the picture is drawn at each width. */
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** A real screenshot of the app in a hairline frame; the Swedish page shows the Swedish app. */
export function SiteScreenshot({
  shot,
  locale,
  alt,
  sizes,
  priority,
  className,
}: SiteScreenshotProps) {
  const folder = locale === "sv" ? "sv" : "en";
  return (
    <Image
      src={`/site/screenshots/${folder}/${shot}.webp`}
      alt={alt}
      {...SHOTS[shot]}
      sizes={sizes}
      priority={priority}
      className={cn("h-auto w-full rounded-lg border bg-background", className)}
    />
  );
}
