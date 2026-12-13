import { SectionHeading } from "./section-heading";
import {
  RADIUS_STEPS,
  type RadiusStep,
  SHADOW_STEPS,
  type ShadowStep,
  SIZE_STEPS,
  SPACING_STEPS,
  type SpacingStep,
} from "./spacing-data";

type SpacingRowProps = {
  s: SpacingStep;
};

function SpacingRow({ s }: SpacingRowProps) {
  return (
    <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex w-44 items-baseline gap-2">
        <code className="text-body-sm font-semibold text-foreground">space-{s.step}</code>
        <span className="text-caption tabular-nums text-muted-foreground">{s.px}px</span>
      </div>
      <div className="flex flex-1 items-center gap-4">
        <div
          className="h-4 rounded-sm border border-accent-fg bg-accent-subtle"
          style={{ width: `${s.px * 2}px` }}
        />
        <span className="text-caption text-muted-foreground">{s.usage}</span>
      </div>
    </div>
  );
}

export function SpacingScaleSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Spacing"
        description="A 4px grid. Prefer more space between groups over borders."
      />
      <div className="flex flex-col divide-y divide-border-subtle rounded-surface border border-border-subtle bg-card">
        {SPACING_STEPS.map((s) => (
          <SpacingRow key={s.step} s={s} />
        ))}
      </div>
    </section>
  );
}

type RadiusCardProps = {
  r: RadiusStep;
};

function RadiusCard({ r }: RadiusCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-surface border border-border-subtle bg-card p-4">
      <div
        className={`size-14 shrink-0 border border-border-control bg-muted ${r.className}`}
        aria-hidden="true"
      />
      <div className="flex flex-col gap-0.5">
        <code className="text-body-sm font-semibold text-foreground">{r.name}</code>
        <span className="text-caption tabular-nums text-muted-foreground">{r.calc}</span>
        <span className="text-caption text-muted-foreground">{r.usage}</span>
      </div>
    </div>
  );
}

export function RadiusSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Radius"
        description="Three steps: 4px, 8px for controls and 12px for surfaces."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {RADIUS_STEPS.map((r) => (
          <RadiusCard key={r.name} r={r} />
        ))}
      </div>
    </section>
  );
}

type ShadowCardProps = {
  sh: ShadowStep;
};

function ShadowCard({ sh }: ShadowCardProps) {
  return (
    <div
      className={`flex flex-col gap-2 rounded-surface border border-border-subtle bg-card p-5 ${sh.className}`}
    >
      <code className="text-body-sm font-semibold text-foreground">{sh.name}</code>
      <p className="text-caption text-muted-foreground">{sh.usage}</p>
    </div>
  );
}

export function ShadowSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Depth"
        description="Content is flat. Only layers that float over the page cast a shadow."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SHADOW_STEPS.map((sh) => (
          <ShadowCard key={sh.name} sh={sh} />
        ))}
      </div>
    </section>
  );
}

export function SizeSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Sizes"
        description="Named heights and widths for controls and layout."
      />
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SIZE_STEPS.map((s) => (
          <div
            key={s.className}
            className="flex flex-col gap-0.5 rounded-surface border border-border-subtle bg-card p-4"
          >
            <dt className="flex items-baseline justify-between">
              <code className="text-body-sm font-semibold text-foreground">{s.className}</code>
              <span className="text-caption tabular-nums text-muted-foreground">{s.value}</span>
            </dt>
            <dd className="text-caption text-muted-foreground">{s.usage}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
