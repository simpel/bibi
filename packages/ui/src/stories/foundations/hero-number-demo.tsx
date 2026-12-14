import { useState } from "react";
import { HeroNumber } from "../../components/hero-number/hero-number";

const INITIAL_TOTAL = 184500;

const LINE_ITEMS = [
  { label: "Room hire", amount: "45 000 SEK" },
  { label: "Meals (240 guests)", amount: "96 000 SEK" },
  { label: "Equipment and hosts", amount: "43 500 SEK" },
];

const BUTTON_BASE =
  "h-control rounded-control border border-border-control bg-background px-3 text-body-sm font-semibold text-foreground transition-colors hover:bg-subtle";

type TotalControlsProps = {
  setTotal: (update: (value: number) => number) => void;
};

function TotalControls({ setTotal }: TotalControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setTotal((v) => v + 15000)} className={BUTTON_BASE}>
        +15 000 SEK
      </button>
      <button
        type="button"
        onClick={() => setTotal((v) => Math.max(0, v - 20000))}
        className={BUTTON_BASE}
      >
        -20 000 SEK
      </button>
      <button type="button" onClick={() => setTotal(() => INITIAL_TOTAL)} className={BUTTON_BASE}>
        Reset
      </button>
    </div>
  );
}

function LineItems() {
  return (
    <div className="border-t border-border-subtle pt-4">
      <span className="text-label font-wide text-muted-foreground uppercase">Lines</span>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {LINE_ITEMS.map((item) => (
          <div key={item.label} className="flex flex-col rounded-control bg-muted p-3">
            <span className="text-caption text-muted-foreground">{item.label}</span>
            <span className="text-body-sm font-semibold tabular-nums text-foreground">
              {item.amount}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DemoIntro() {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-heading text-foreground">Key figures with Number Flow</h2>
      <p className="max-w-measure text-body-sm text-muted-foreground">
        A key figure is the one number a view is about, such as an order total. It uses{" "}
        <code className="text-accent-fg">@number-flow/react</code> so digits roll when the value
        changes, and tabular figures so the width stays steady.
      </p>
    </div>
  );
}

export function InteractiveHeroNumberDemo() {
  const [total, setTotal] = useState(INITIAL_TOTAL);

  return (
    <div className="flex w-[48rem] max-w-full flex-col gap-6 p-6 font-sans">
      <DemoIntro />
      <div className="flex flex-col gap-6 rounded-surface border border-border-subtle bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <HeroNumber
            value={total}
            label="Order total (excl. VAT)"
            suffix=" SEK"
            statusBadge="Confirmed"
            size="xl"
          />
          <TotalControls setTotal={setTotal} />
        </div>
        <LineItems />
      </div>
    </div>
  );
}
