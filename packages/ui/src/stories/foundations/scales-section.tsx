import { STEP_GROUPS } from "./scale-data";
import { ThemeScales } from "./scale-rows";
import { SectionHeading } from "./section-heading";

export function ScalesSection() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Scales"
        description="Five twelve-step scales, each shown in light and dark. Roles point at steps; components use the roles."
      />
      <dl className="grid grid-cols-1 gap-x-6 gap-y-1 text-body-sm sm:grid-cols-2 lg:grid-cols-5">
        {STEP_GROUPS.map((g) => (
          <div key={g.steps} className="flex flex-col">
            <dt className="font-semibold tabular-nums text-foreground">{g.steps}</dt>
            <dd className="text-muted-foreground">{g.use}</dd>
          </div>
        ))}
      </dl>
      <ThemeScales theme="light" />
      <ThemeScales theme="dark" />
    </section>
  );
}
