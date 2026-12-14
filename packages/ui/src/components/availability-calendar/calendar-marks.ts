import type { CSSProperties } from "react";
import type { CalendarAudience, CalendarState } from "./calendar-types";

/*
 * The calendar's symbol vocabulary. Bars are neutral; each visual property carries one meaning:
 * - Dot      = the line's state, in the organization's own colour (data), before the label.
 * - Fill     = the hold: a quiet grey fill blocks (hard), a pale amber with a dashed attention edge
 *              may overlap (soft, the only dashed edge left), a plain outline holds nothing.
 * - Edge     = dotted for setup and teardown.
 * - Red      = a clash, and nothing else.
 * - External = a plain card with an outline: customers never see states, so never a hue.
 * - Focus    = the order in focus gets an outline; the rest keeps its look.
 */

const mix = ({ color, percent }: { color: string; percent: number }) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

/**
 * @deprecated Soft holds are a flat pale fill with a dashed attention edge, no hatch. Returns
 * that flat fill as a `background-image` so existing callers keep working.
 */
export const softHatch = ({ color }: { color: string }) => {
  const fill = mix({ color, percent: 18 });
  return `linear-gradient(${fill}, ${fill})`;
};

/** What a customer sees: a plain card with an outline, no state and no grey fill. */
const EXTERNAL_MARK: CSSProperties = {
  backgroundColor: "var(--card)",
  borderColor: "var(--border-control)",
  color: "var(--fg)",
};

const HARD_MARK: CSSProperties = {
  backgroundColor: "var(--bg-emphasis)",
  borderColor: "var(--border)",
  color: "var(--fg)",
};

const SOFT_MARK: CSSProperties = {
  backgroundColor: "var(--attention-subtle)",
  borderColor: "var(--attention-edge)",
  borderStyle: "dashed",
  color: "var(--attention-fg)",
};

const NONE_MARK: CSSProperties = {
  backgroundColor: "transparent",
  borderColor: "var(--border-control)",
  color: "var(--fg)",
};

/** The booking mark: neutral, fill and edge from its hold; the state is the label's dot. */
export function markStyle({
  state,
  audience,
}: {
  state: CalendarState;
  audience: CalendarAudience;
}): CSSProperties {
  if (audience === "external") return EXTERNAL_MARK;
  if (state.hold === "hard") return HARD_MARK;
  if (state.hold === "soft") return SOFT_MARK;
  return NONE_MARK;
}

/**
 * A task's room hold (ADR 0120): the control hairline of a task, never a state's look. A book
 * (hard) has a muted fill that blocks; a prebook (soft) stays unfilled and may overlap.
 */
export function taskHoldStyle({ state }: { state: CalendarState }): CSSProperties {
  return {
    backgroundColor: state.hold === "soft" ? "transparent" : "var(--bg-muted)",
    borderColor: "var(--border-control)",
    borderStyle: "solid",
    color: "var(--fg)",
  };
}

/** Setup and teardown (ADR 0059): faint, thinner and dotted. Internal only. */
export function bufferStyle({ state: _state }: { state: CalendarState }): CSSProperties {
  return {
    backgroundColor: "var(--bg-muted)",
    borderColor: "var(--border)",
    borderStyle: "dotted",
  };
}

/** The state as a dot for lists and labels: the organization's colour, outlined unless hard. */
export function dotStyle({
  state,
  audience,
}: {
  state: CalendarState;
  audience: CalendarAudience;
}): CSSProperties {
  if (audience === "external") return { backgroundColor: "var(--fg)" };
  if (state.hold === "hard") return { backgroundColor: state.color };
  return { backgroundColor: "transparent", border: `1.5px solid ${state.color}` };
}
