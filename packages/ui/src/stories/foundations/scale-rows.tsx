import { SCALE_NAMES, SCALE_NOTES, SCALE_STEPS, type ScaleName } from "./scale-data";

type ScaleRowProps = {
  name: ScaleName;
};

function ScaleRow({ name }: ScaleRowProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <code className="text-body-sm font-semibold text-foreground">--{name}-1 to 12</code>
        <span className="text-caption text-muted-foreground">{SCALE_NOTES[name]}</span>
      </div>
      <div className="grid grid-cols-12 overflow-hidden rounded-control border border-border-subtle">
        {SCALE_STEPS.map((step) => (
          <div
            key={step}
            className="flex h-14 items-end p-1.5"
            style={{
              background: `var(--${name}-${step})`,
              color: step >= 9 ? "var(--primary-foreground)" : "var(--fg)",
            }}
          >
            <span className="text-caption tabular-nums">{step}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

type ThemeScalesProps = {
  theme: "light" | "dark";
};

/** The scales of one theme. The dark panel re-declares the variables through `.dark`. */
export function ThemeScales({ theme }: ThemeScalesProps) {
  return (
    <div
      className={`${theme === "dark" ? "dark " : ""}flex flex-col gap-4 rounded-surface border border-border-subtle bg-background p-4`}
    >
      <span className="text-label font-wide text-muted-foreground uppercase">{theme}</span>
      {SCALE_NAMES.map((name) => (
        <ScaleRow key={name} name={name} />
      ))}
    </div>
  );
}
