export type SkipLinkProps = { label: string };

/** First focusable element: jumps past the header to `#main`; visible only while focused. */
export function SkipLink({ label }: SkipLinkProps) {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow-lg focus:outline-2 focus:outline-ring"
    >
      {label}
    </a>
  );
}
