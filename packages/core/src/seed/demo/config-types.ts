import type {
  EntityBase,
  ItemCapability,
  ResourceKind,
} from "../../features/entity-type/capability-kinds";
import type { FieldKind } from "../../features/field-definition/field-kinds";
import type { PRICE_EFFECTS } from "../../features/item/customisation-group-schema";
import type { PRICE_UNITS } from "../../features/item/schema";
import type { HoursPattern } from "../../hours/schema";
import type {
  ItemStateTemplateKey,
  ItemStateTemplateState,
} from "../../templates/item-states/item-state-templates";
import type { VocabularyTemplateKey } from "../../templates/vocabularies/vocabulary-templates";

/** A field on a demo type. `list` is the name of one of the org's lists. */
export type DemoField = {
  name: string;
  kind: FieldKind;
  list?: string;
  options?: readonly string[];
  /** A `LINK` field's target: the name of a type listed before this one (ADR 0056). */
  linkType?: string;
};

export type DemoType = {
  base: EntityBase;
  name: string;
  /** The name for several of them, e.g. "Conference rooms". */
  pluralName?: string;
  capabilities?: readonly ItemCapability[];
  fields?: readonly DemoField[];
  /**
   * Item types: the states the type gets (ADR 0044), from a template by key or the organization's
   * own in its language, initial state first; default one "Active".
   */
  states?: ItemStateTemplateKey | readonly ItemStateTemplateState[];
  /** Item types: the item type group by name (ADR 0101); left out = `groupOfDemoType`. */
  group?: string;
  /** Item types: default setup and teardown minutes around each booking (ADR 0059). */
  setupMinutes?: number;
  teardownMinutes?: number;
  /** Item types: the items of the type are interchangeable units of one pool (ADR 0059). */
  pool?: boolean;
  /** Item types: EQUIPMENT (default) or PERSON (ADR 0059). */
  resourceKind?: ResourceKind;
  /** Customer types: BUSINESS (default) or PRIVATE, taken by their customers (ADR 0106). */
  buyerKind?: "BUSINESS" | "PRIVATE";
};

/**
 * What a demo item asks of a pool (ADR 0059): `quantity` (default 1) units of the item type
 * named `pool`, held for `windows` of every line booking the item; mandatory unless `optional`.
 */
export type DemoDemand = {
  pool: string;
  windows: readonly ("SETUP" | "BOOKING" | "TEARDOWN")[];
  quantity?: number;
  optional?: boolean;
};

/** A part of a BUNDLE demo item, by the name of an item seeded before it. */
export type DemoPart = {
  name: string;
  quantity?: number;
  offsetMinutes?: number;
  durationMinutes?: number;
  required?: boolean;
};

/** A customisation option by the name of an item seeded before it; INCLUDED unless given. */
export type DemoOption = { name: string; priceEffect?: (typeof PRICE_EFFECTS)[number] };

/**
 * A customisation group (CUSTOMISATIONS, on any item, ADR 0059): pick `pick` (default 1) of the
 * options; `minPick` (default `pick`) 0 makes the group skippable. `split` (ADR 0082) gives each
 * chosen option its own quantity.
 */
export type DemoCustomisationGroup = {
  name: string;
  pick?: number;
  minPick?: number;
  split?: boolean;
  options: readonly DemoOption[];
};

/** Field values by field name; choice values by value or option name. */
export type DemoFieldValues = Readonly<
  Record<string, string | number | boolean | readonly string[]>
>;

/**
 * A demo item. Field values are given by field name; choice values by value or option name.
 * `layouts` maps layout name → typed capacity (ADR 0103), `parts` and `customisations` list earlier items by name. Prices are in kronor excl. VAT.
 */
export type DemoItem = {
  type: string;
  name: string;
  fields?: DemoFieldValues;
  priceKr?: number;
  priceUnit?: (typeof PRICE_UNITS)[number];
  /** VAT in percent; left out = the venue's default (25 %). */
  vatRatePercent?: number;
  layouts?: Readonly<Record<string, number>>;
  /** SETUPS: the room's people limit; left out = its largest layout's capacity (ADR 0103). */
  maxPeople?: number;
  parts?: readonly DemoPart[];
  customisations?: readonly DemoCustomisationGroup[];
  /** BOOKABLE: default booking length in minutes. */
  durationMinutes?: number;
  /** Overrides of the type's setup and teardown minutes (ADR 0059). */
  setupMinutes?: number;
  teardownMinutes?: number;
  /** What the item asks of pools (ADR 0059), seeded with `itemDemand.create` after the item. */
  demands?: readonly DemoDemand[];
  /** A Lucide icon name; left out = `DEMO_ITEM_ICONS` by name, else its type's. */
  icon?: string;
};

/** One piece in a demo drawing (ADR 0099): a library kind by name, centre in centimetres. */
export type DemoFloorPiece = {
  kind: string;
  x: number;
  y: number;
  rotation?: number;
  label?: string;
  /** Own chairs per side of a rectangular piece; left out = the kind's. */
  seatsTop?: number;
  seatsBottom?: number;
  /** A door or window that is an emergency exit (ADR 0103). */
  emergencyExit?: boolean;
  /** Own size and chairs around a round piece; left out = the kind's. */
  seats?: number;
  widthCm?: number;
  depthCm?: number;
  /** A table's party range and whether guests get it online (ADR 0119). */
  minCovers?: number;
  maxCovers?: number;
  onlineBookable?: boolean;
};

/** A drawn layout (ADR 0102, 0103), by name: the item's layout of that name, or a new one.
 * `useSeats` clears the typed capacity so the seats count. */
export type DemoLayout = {
  name: string;
  pieces: readonly DemoFloorPiece[];
  useSeats?: boolean;
};

/** A demo floor plan with its fixed parts (doors and windows snap to a wall) and layouts. */
export type DemoFloorPlan = {
  item: string;
  widthCm: number;
  depthCm: number;
  /** The walls as [x, y] points in cm, clockwise; omitted = a width × depth rectangle. */
  outline?: readonly (readonly [number, number])[];
  fixed: readonly DemoFloorPiece[];
  layouts: readonly DemoLayout[];
};

/** A sitting (ADR 0119) by names: the layout, weekdays (0 = Monday) and `HH:MM` starts. */
export type DemoDiningService = {
  name: string;
  layout: string;
  weekdays: readonly number[];
  first: string;
  last: string;
  maxCoversPerSlot: number;
  turnTimes: readonly { upToParty: number; minutes: number }[];
  depositFromParty?: number;
  depositPerCoverMinor?: number;
  /** A date of the seed year (`month`, `day`) that closes the sitting or changes its starts. */
  exceptions?: readonly {
    month: number;
    day: number;
    closed?: boolean;
    first?: string;
    last?: string;
    note?: string;
  }[];
};

/** A restaurant room set up for table booking (ADR 0119, `docs/demo-seed.md`). */
export type DemoDining = {
  /** The room item; its drawn floor plan holds `tableLayout`. */
  item: string;
  slug: string;
  /** Bookings open this many days after the seed's today, to the end of that local day. */
  openDays: number;
  tableLayout: string;
  /** Layouts copied from `tableLayout` with `layout.create` (`copyFromId`). */
  copies: readonly string[];
  /** Combinations of `tableLayout` by table labels. */
  combinations: readonly {
    name: string;
    tables: readonly string[];
    minCovers: number;
    maxCovers: number;
    onlineBookable: boolean;
  }[];
  services: readonly DemoDiningService[];
  /** The seeded staff reservations: times and weekdays (0 = Monday) per meal, over the next days. */
  reservations: {
    lunchTimes: readonly string[];
    dinnerTimes: readonly string[];
    lunchWeekdays: readonly number[];
    dinnerWeekdays: readonly number[];
    days: number;
    /** A seated, a completed, a cancelled and a no-show reservation. */
    outcomes: boolean;
    /** Tables kept online-only tonight (17:00-23:00). */
    blockTables?: readonly string[];
    /** The block's note; left out = "Kept for walk-ins". */
    blockNote?: string;
  };
  /** Guests the seeded reservations rotate through, and list values for need counts. */
  guests: readonly { name: string; phone: string }[];
  needs: readonly { list: string; value: string }[];
  /** The organization's one booking page (its address is the organization's slug); set on one room. */
  page?: {
    intro: { sv: string; en: string };
    policy: { sv: string; en: string };
  };
};

/** Slice 2 of ADR 0025: what the organization configures (`docs/demo-seed.md`). */
export type DemoConfig = {
  listTemplates: readonly VocabularyTemplateKey[];
  lists: readonly { name: string; values: readonly string[] }[];
  /** Layout name → its setup minutes in every room (ADR 0103, formerly the setup's changeover). */
  layoutMinutes: Readonly<Record<string, number>>;
  types: readonly DemoType[];
  /** `timeZone` is the venue's own zone; left out = the organization's (ADR 0064). */
  venue: {
    name: string;
    streetAddress: string;
    postalCode: string;
    city: string;
    timeZone?: string;
  };
  /**
   * The organization's brand on its booking, quote and payment pages and customer emails, and
   * its quote validity days (ADR 0124), set with `organizationProfile.update`.
   */
  brand?: {
    accentColor: string;
    contactPhone: string;
    contactEmail: string;
    quoteValidityDays?: number;
  };
  /** The venue's opening hours (ADR 0064 rule 10), set with `venueHours.set`. */
  venueHours: HoursPattern;
  /** Seeded in the venue. Slice 2 seeds the bookable spaces, slice 3 the rest of the catalog. */
  items: readonly DemoItem[];
  /** The item type groups in order (ADR 0101); left out = `DEMO_TYPE_GROUPS`. */
  typeGroups?: readonly string[];
  /** The starter furniture library's names renamed after the import (ADR 0099), by template name. */
  furnitureNames?: Readonly<Record<string, string>>;
  /** Drawn rooms (ADR 0099), seeded after the items with the starter furniture library. */
  floorPlans?: readonly DemoFloorPlan[];
  /** A restaurant room open for table booking (ADR 0119), seeded after the floor plans. */
  dining?: readonly DemoDining[];
  /** Org-specific checks (`docs/demo-seed.md`, Checks), e.g. check 2. */
  checks: { absentLists?: readonly string[]; listSizes?: Readonly<Record<string, number>> };
};
