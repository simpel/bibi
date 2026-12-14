import { SCHEDULE_ITEMS } from "./schedule-data";

export function RunsheetScheduleView() {
  return (
    <div className="flex w-[56rem] max-w-full flex-col gap-6 p-6 font-sans">
      <div className="flex flex-col gap-1">
        <h2 className="text-heading text-foreground">Run sheet</h2>
        <p className="text-body-sm text-muted-foreground">
          Times use tabular figures so the start and end of each row line up. The header is a label.
        </p>
      </div>

      <div className="flex flex-col divide-y divide-border-subtle rounded-surface border border-border-subtle bg-card">
        <div className="flex gap-6 p-4 text-label font-wide text-muted-foreground uppercase">
          <span className="w-28">Time</span>
          <span>Activity</span>
        </div>
        {SCHEDULE_ITEMS.map((item) => (
          <div
            key={item.time}
            className="flex items-center justify-between p-4 transition-colors hover:bg-subtle"
          >
            <div className="flex items-center gap-6">
              <span className="w-28 text-body-sm font-semibold tabular-nums text-foreground">
                {item.time}
              </span>
              <div className="flex flex-col">
                <span className="text-body-sm font-semibold text-foreground">{item.title}</span>
                <span className="text-caption text-muted-foreground">{item.location}</span>
              </div>
            </div>
            <span className="text-caption text-muted-foreground">{item.note}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
