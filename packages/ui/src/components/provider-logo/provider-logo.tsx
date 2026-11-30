import type { ComponentProps, ComponentType } from "react";
import { cn } from "../../lib/cn";

export type ProviderLogoProps = ComponentProps<"svg">;

/**
 * Stripe's wordmark from its official logo kit (ADR 0090), drawn in `currentColor`. Stripe allows
 * only blurple, slate or white, so the colour is `text-brand-stripe-mark` (blurple on light,
 * white on dark), or `text-brand-stripe-foreground` on a Stripe button.
 */
export function StripeLogo({ className, ...props }: ProviderLogoProps) {
  return (
    <svg
      data-slot="stripe-logo"
      viewBox="0 0 360 150"
      role="img"
      aria-label="Stripe"
      className={cn("h-5 w-auto shrink-0 fill-current text-brand-stripe-mark", className)}
      {...props}
    >
      <path
        fillRule="evenodd"
        d="M360 77.4001C360 51.8001 347.6 31.6001 323.9 31.6001C300.1 31.6001 285.7 51.8001 285.7 77.2001C285.7 107.3 302.7 122.5 327.1 122.5C339 122.5 348 119.8 354.8 116V96.0001C348 99.4001 340.2 101.5 330.3 101.5C320.6 101.5 312 98.1001 310.9 86.3001H359.8C359.8 85.0001 360 79.8001 360 77.4001ZM310.6 67.9001C310.6 56.6001 317.5 51.9001 323.8 51.9001C329.9 51.9001 336.4 56.6001 336.4 67.9001H310.6Z"
      />
      <path
        fillRule="evenodd"
        d="M247.1 31.6001C237.3 31.6001 231 36.2001 227.5 39.4001L226.2 33.2001H204.2V149.8L229.2 144.5L229.3 116.2C232.9 118.8 238.2 122.5 247 122.5C264.9 122.5 281.2 108.1 281.2 76.4001C281.1 47.4001 264.6 31.6001 247.1 31.6001ZM241.1 100.5C235.2 100.5 231.7 98.4001 229.3 95.8001L229.2 58.7001C231.8 55.8001 235.4 53.8001 241.1 53.8001C250.2 53.8001 256.5 64.0001 256.5 77.1001C256.5 90.5001 250.3 100.5 241.1 100.5Z"
      />
      <path fillRule="evenodd" d="M169.8 25.7L194.9 20.3V0L169.8 5.3V25.7Z" />
      <path d="M194.9 33.3H169.8V120.8H194.9V33.3Z" />
      <path
        fillRule="evenodd"
        d="M142.9 40.7L141.3 33.3H119.7V120.8H144.7V61.5C150.6 53.8 160.6 55.2 163.7 56.3V33.3C160.5 32.1 148.8 29.9 142.9 40.7Z"
      />
      <path
        fillRule="evenodd"
        d="M92.8999 11.6001L68.4999 16.8001L68.3999 96.9001C68.3999 111.7 79.4999 122.6 94.2999 122.6C102.5 122.6 108.5 121.1 111.8 119.3V99.0001C108.6 100.3 92.7999 104.9 92.7999 90.1001V54.6001H111.8V33.3001H92.7999L92.8999 11.6001Z"
      />
      <path
        fillRule="evenodd"
        d="M25.3 58.7001C25.3 54.8001 28.5 53.3001 33.8 53.3001C41.4 53.3001 51 55.6001 58.6 59.7001V36.2001C50.3 32.9001 42.1 31.6001 33.8 31.6001C13.5 31.6001 0 42.2001 0 59.9001C0 87.5001 38 83.1001 38 95.0001C38 99.6001 34 101.1 28.4 101.1C20.1 101.1 9.5 97.7001 1.1 93.1001V116.9C10.4 120.9 19.8 122.6 28.4 122.6C49.2 122.6 63.5 112.3 63.5 94.4001C63.4 64.6001 25.3 69.9001 25.3 58.7001Z"
      />
    </svg>
  );
}

/**
 * Fortnox's symbol from fortnox.se (ADR 0090): three arcs in its brand colours around the F. The
 * F is `currentColor` (`text-brand-fortnox-mark`: green on light, white on dark), since the
 * original white F disappears on a light card.
 */
export function FortnoxLogo({ className, ...props }: ProviderLogoProps) {
  return (
    <svg
      data-slot="fortnox-logo"
      viewBox="0 0 159.76 159.78"
      role="img"
      aria-label="Fortnox"
      className={cn("size-5 shrink-0 text-brand-fortnox-mark", className)}
      {...props}
    >
      <path
        fill="currentColor"
        d="M79.84,31.22h25.08c1.81,0,2.79.98,2.79,2.79v13.38c0,1.81-.97,2.78-2.79,2.78h-25.08c-5.85,0-9.75,3.9-9.75,9.75v18.25h34.83c1.81,0,2.79.97,2.79,2.78v13.38c0,1.81-.97,2.79-2.79,2.79h-34.83v26.05c0,1.81-.98,2.79-2.79,2.79h-13.93c-1.81,0-2.79-.97-2.79-2.79v-62.7c0-17.41,11.84-29.26,29.26-29.26"
      />
      <path
        fill="var(--brand-fortnox)"
        d="M79.88,159.78c-15.29,0-30.41-4.38-43.47-12.85-16.18-10.49-28.01-26.47-33.31-44.98-5.25-18.33-3.8-37.93,4.09-55.18,1.26-2.76,4.53-3.98,7.29-2.71,2.76,1.26,3.98,4.53,2.71,7.29-6.8,14.87-8.05,31.77-3.52,47.58,4.57,15.96,14.77,29.74,28.72,38.78,16.55,10.73,36.96,13.85,56,8.54,2.93-.81,5.96.9,6.77,3.82.81,2.93-.9,5.96-3.82,6.77-7.06,1.97-14.28,2.93-21.47,2.93Z"
      />
      <path
        fill="var(--brand-fortnox-yellow)"
        d="M119.89,148.12c-1.82,0-3.6-.9-4.64-2.55-1.63-2.56-.88-5.96,1.68-7.59,8.36-5.33,15.35-12.25,20.75-20.59,20.67-31.87,11.56-74.62-20.31-95.29-1.04-.68-2.18-1.36-3.58-2.15-2.64-1.5-3.57-4.85-2.07-7.5,1.5-2.64,4.85-3.57,7.5-2.07,1.59.9,2.91,1.69,4.14,2.49,36.96,23.97,47.52,73.54,23.55,110.5-6.27,9.67-14.37,17.7-24.07,23.88-.92.58-1.94.86-2.95.86Z"
      />
      <path
        fill="var(--brand-fortnox-bright)"
        d="M24.12,36.17c-1.29,0-2.59-.45-3.63-1.37-2.28-2.01-2.5-5.48-.49-7.76C39.21,5.21,68.82-4.42,97.26,1.92c2.97.66,4.83,3.6,4.17,6.56-.66,2.96-3.6,4.83-6.56,4.17-24.53-5.46-50.06,2.84-66.63,21.65-1.09,1.23-2.6,1.87-4.13,1.87Z"
      />
    </svg>
  );
}

/**
 * A simple Swish mark (ADR 0100): two interlocking arcs in `currentColor`, not the official logo,
 * so it follows the text colour in light and dark mode.
 */
export function SwishLogo({ className, ...props }: ProviderLogoProps) {
  return (
    <svg
      data-slot="swish-logo"
      viewBox="0 0 24 24"
      role="img"
      aria-label="Swish"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      className={cn("size-5 shrink-0 text-foreground", className)}
      {...props}
    >
      <path d="M5.5 15.5A7 7 0 0 1 15 5.2" />
      <path d="M18.5 8.5A7 7 0 0 1 9 18.8" />
    </svg>
  );
}

/** A simple Visma mark (ADR 0100): a V in `currentColor`, not the official logo. */
export function VismaLogo({ className, ...props }: ProviderLogoProps) {
  return (
    <svg
      data-slot="visma-logo"
      viewBox="0 0 24 24"
      role="img"
      aria-label="Spiris"
      className={cn("size-5 shrink-0 fill-current text-foreground", className)}
      {...props}
    >
      <path d="M2 4h4.6L12 15.2 17.4 4H22l-8 16h-4z" />
    </svg>
  );
}

/** Each provider's mark, by its key in lower case (the provider keys are data, ADR 0100). */
const LOGOS: Record<string, ComponentType<ProviderLogoProps>> = {
  stripe: StripeLogo,
  fortnox: FortnoxLogo,
  swish: SwishLogo,
  visma: VismaLogo,
};

export type ProviderLogoByKeyProps = ProviderLogoProps & {
  /** The provider's key (`STRIPE`, `FORTNOX`, ...); an unknown key renders nothing. */
  provider: string;
};

/** The mark of a provider looked up by its key, for screens that render providers from data. */
export function ProviderLogo({ provider, ...props }: ProviderLogoByKeyProps) {
  const Logo = LOGOS[provider.toLowerCase()];
  return Logo ? <Logo {...props} /> : null;
}
