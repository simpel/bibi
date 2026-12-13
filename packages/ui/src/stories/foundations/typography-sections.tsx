import { SectionHeading } from "./section-heading";
import { SPECIMENS } from "./type-specimens-data";

type Face = {
  use: string;
  sampleClass: string;
  sample: string;
  text: string;
  token: string;
};

const FACES: Face[] = [
  {
    use: "Page titles only",
    sampleClass: "font-serif font-normal text-title text-foreground",
    sample: "Source Serif 4",
    text: "Regular 400 with optical sizes. Never for section headings, buttons or tables.",
    token: "font-serif",
  },
  {
    use: "Everything read or clicked",
    sampleClass: "text-title font-semibold text-foreground",
    sample: "Schibsted Grotesk",
    text: "Headings at 600, body text, inputs, buttons, tables.",
    token: "font-sans",
  },
  {
    use: "Wayfinding",
    sampleClass: "font-wide text-title font-semibold text-foreground",
    sample: "Archivo Expanded",
    text: "Width 125, 600, tabular figures. Small uppercase labels and key figures. Never sentences.",
    token: "font-wide",
  },
];

export function TypefaceCards() {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {FACES.map((face) => (
        <div
          key={face.token}
          className="flex flex-col gap-2 rounded-surface border border-border-subtle bg-card p-5"
        >
          <span className="text-label font-wide text-muted-foreground uppercase">{face.use}</span>
          <p className={face.sampleClass}>{face.sample}</p>
          <p className="text-body-sm text-muted-foreground">{face.text}</p>
          <code className="mt-2 text-caption text-accent-fg">{face.token}</code>
        </div>
      ))}
    </section>
  );
}

export function TypeScaleSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Type scale"
        description="Each class sets size, line height and, where the role needs it, weight and letter spacing."
      />
      <div className="flex flex-col divide-y divide-border-subtle rounded-surface border border-border-subtle bg-card">
        {SPECIMENS.map((spec) => (
          <div
            key={spec.role}
            className="flex flex-col gap-3 p-5 sm:flex-row sm:items-baseline sm:justify-between"
          >
            <div className="flex w-64 shrink-0 flex-col gap-1">
              <code className="text-body-sm font-semibold text-foreground">{spec.role}</code>
              <span className="text-caption tabular-nums text-muted-foreground">
                {spec.font} · {spec.size}
              </span>
              <span className="text-caption text-muted-foreground">{spec.meta}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className={spec.tokenClass}>{spec.sample}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
