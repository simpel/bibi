import { Card, CardContent } from "../card/card";
import { StatusBadge } from "../data-table/data-table-column-helpers";
import { type SetupSelection, SetupSelectionContext, useSetupSelection } from "./setup-selection";
import { SetupTargetCard } from "./setup-target";
import { type PathStatus, StatusPath } from "./status-path";

export type SetupPanelLabels = {
  empty: string;
  note: string;
  unsaved: string;
  sell: string;
  path: string;
  /** How to point at an element; shown only when the panel is selectable. */
  hint?: string;
};

export type SetupPanelProps = {
  /** Item type names of the draft; `null` while there is no draft yet. */
  itemTypes: string[] | null;
  statuses: PathStatus[];
  labels: SetupPanelLabels;
  /** Makes item types and statuses selectable, each with a comment box; read-only without it. */
  selection?: SetupSelection;
};

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <Card className="max-w-sm">
        <CardContent className="p-6 text-center text-body-sm text-fg-muted">{text}</CardContent>
      </Card>
    </div>
  );
}

function SellSection({ itemTypes, label }: { itemTypes: string[]; label: string }) {
  return (
    <section aria-labelledby="setup-sell" className="flex flex-col gap-3">
      <h2 id="setup-sell" className="text-heading text-fg">
        {label}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {itemTypes.map((name) => (
          <li key={name}>
            <SetupTargetCard
              target={{ kind: "itemType", name }}
              className="text-body-sm"
              contentClassName="px-4 py-3"
            >
              {name}
            </SetupTargetCard>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PathSection({ statuses, label }: { statuses: PathStatus[]; label: string }) {
  const readOnly = useSetupSelection() === null;
  return (
    <section aria-labelledby="setup-path" className="flex flex-col gap-3">
      <h2 id="setup-path" className="text-heading text-fg">
        {label}
      </h2>
      <StatusPath statuses={statuses} label={label} />
      {readOnly ? (
        <ol className="sr-only">
          {statuses.map((orderStatus) => (
            <li key={orderStatus.name}>{orderStatus.name}</li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

/** The first version in plain words: what you sell, and the statuses a request moves through. */
export function SetupPanel({ itemTypes, statuses, labels, selection }: SetupPanelProps) {
  if (!itemTypes) return <EmptyState text={labels.empty} />;
  return (
    <SetupSelectionContext value={selection ?? null}>
      <div data-slot="setup-panel" className="flex flex-col gap-8 p-8">
        <SellSection itemTypes={itemTypes} label={labels.sell} />
        <PathSection statuses={statuses} label={labels.path} />
        {selection && labels.hint ? (
          <p className="-mt-4 text-body-sm text-fg-muted">{labels.hint}</p>
        ) : null}
        <footer className="flex flex-wrap items-center gap-2 text-body-sm text-fg-muted">
          <span>{labels.note}</span>
          <StatusBadge label={labels.unsaved} color="var(--warning)" />
        </footer>
      </div>
    </SetupSelectionContext>
  );
}
