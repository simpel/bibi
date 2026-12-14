import { SectionHeading } from "./section-heading";
import { CORE_COLORS, PURPOSE_CARDS, RADIUS_TOKENS, SHADOW_TOKENS } from "./tokens-data";

export function CorePaletteSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Colour roles"
        description="Light greys with one interactive blue. Status colours are pale pills with dark text. The full scales are on the Colors page."
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CORE_COLORS.map((c) => (
          <div
            key={c.name}
            className="flex flex-col overflow-hidden rounded-surface border border-border-subtle bg-card"
          >
            <div
              className="flex h-16 items-end border-b border-border-subtle p-2.5"
              style={{ background: `var(--${c.name})`, color: `var(--${c.fg})` }}
            >
              <span className="text-body-sm font-semibold">Sample</span>
            </div>
            <div className="p-2">
              <p className="text-caption font-semibold text-foreground">{c.label}</p>
              <code className="text-caption text-muted-foreground">--{c.name}</code>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TypographyPurposeSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Type by purpose"
        description="Three faces with fixed roles. Serif for the page title, Archivo Expanded never for sentences."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {PURPOSE_CARDS.map((card) => (
          <div
            key={card.label}
            className="flex flex-col gap-2 rounded-surface border border-border-subtle bg-card p-4"
          >
            <span className="text-caption text-muted-foreground">{card.label}</span>
            <p className={card.sampleClass}>{card.sample}</p>
            <p className="text-caption text-muted-foreground">{card.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function GeometrySection() {
  return (
    <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        <SectionHeading title="Radius" description="4px, 8px for controls, 12px for surfaces." />
        <div className="flex gap-3">
          {RADIUS_TOKENS.map((r) => (
            <div
              key={r.name}
              className={`flex size-16 flex-col items-center justify-center border border-border-control bg-card text-center ${r.className}`}
            >
              <span className="text-caption font-semibold text-foreground">{r.name}</span>
              <span className="text-caption tabular-nums text-muted-foreground">{r.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <SectionHeading
          title="Depth"
          description="Flat surfaces. Only floating layers cast a shadow."
        />
        <div className="flex gap-3">
          {SHADOW_TOKENS.map((s) => (
            <div
              key={s.name}
              className={`flex size-16 flex-col items-center justify-center rounded-surface border border-border-subtle bg-card text-center ${s.className}`}
            >
              <span className="text-caption font-semibold text-foreground">{s.name}</span>
              <span className="text-caption text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
