/**
 * The link-preview pictures (`app/opengraph-image.png`, `app/twitter-image.png`). A segment that sets
 * `openGraph` or `twitter` replaces the parent's whole object, and with it the inherited file images,
 * so every segment that sets them names the pictures again.
 */
export const shareImages = ({ alt }: { alt: string }) => ({
  openGraph: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt }],
  twitter: [{ url: "/twitter-image.png", width: 1200, height: 630, alt }],
});
