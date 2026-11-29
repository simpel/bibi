import type { AnalyticsProps } from "@bibi/analytics";

export type RuleArgs = { input: unknown; output: unknown };

/**
 * One operation that becomes an analytics event. `when` skips outcomes that are not the
 * measurable (a webhook that changed nothing); `props` returns coarse primitives only, never a
 * DTO (spec: docs/specs/analytics.md).
 */
export type EventRule = {
  event: string;
  when?: (args: RuleArgs) => boolean;
  props?: (args: RuleArgs) => AnalyticsProps;
};

export type FieldOfInput = { value: unknown; key: string };

/** A field of an unknown object, `undefined` when there is none. */
export function fieldOf({ value, key }: FieldOfInput): unknown {
  if (typeof value !== "object" || value === null) return undefined;
  return (value as Record<string, unknown>)[key];
}

/** A fixed prop for every emit of a rule, e.g. who acted. */
export function constant({ props }: { props: AnalyticsProps }): () => AnalyticsProps {
  return () => props;
}

const SMALL_PARTY = 2;
const FAMILY_PARTY = 4;
const LARGE_PARTY = 8;

/** The size of a party as a bucket (`1-2`, `3-4`, `5-8`, `9+`); `undefined` when not a number. */
export function partySizeBucket({ size }: { size: unknown }): string | undefined {
  if (typeof size !== "number" || !Number.isFinite(size)) return undefined;
  if (size <= SMALL_PARTY) return "1-2";
  if (size <= FAMILY_PARTY) return "3-4";
  return size <= LARGE_PARTY ? "5-8" : "9+";
}

/** `{ channel, partySize? }` for a reservation event. */
export function reservationProps({
  channel,
}: {
  channel: "guest" | "staff";
}): (args: RuleArgs) => AnalyticsProps {
  return ({ input }) => {
    const bucket = partySizeBucket({ size: fieldOf({ value: input, key: "partySize" }) });
    const props: AnalyticsProps = { channel };
    if (bucket) props.partySize = bucket;
    return props;
  };
}
