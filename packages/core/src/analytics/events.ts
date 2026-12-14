import type { EventRule } from "./props";
import { MONEY_RULES } from "./rules-money";
import { PRODUCT_RULES } from "./rules-product";
import { RESERVATION_RULES } from "./rules-reservation";
import { SETUP_RULES, WORK_RULES } from "./rules-setup";

/** Operation name → analytics event. Only listed operations emit; noisy ones (reorders, toggles) never do. */
export const ANALYTICS_RULES: ReadonlyMap<string, EventRule> = new Map(
  Object.entries({
    ...PRODUCT_RULES,
    ...SETUP_RULES,
    ...WORK_RULES,
    ...MONEY_RULES,
    ...RESERVATION_RULES,
  }),
);
