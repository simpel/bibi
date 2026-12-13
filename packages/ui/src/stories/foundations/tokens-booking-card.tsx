function BookingSummary() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="text-label font-wide text-muted-foreground uppercase">Order 1042</span>
          <span className="rounded-full bg-success-subtle px-2 py-0.5 text-caption font-semibold text-success-fg">
            Paid
          </span>
        </div>
        <h3 className="font-serif text-title font-normal text-foreground">Autumn planning day</h3>
        <p className="text-body-sm text-muted-foreground">Main hall and terrace · Sample venue</p>
      </div>

      <div className="flex flex-col items-start gap-1 sm:items-end">
        <span className="text-label font-wide text-muted-foreground uppercase">
          Total (excl. VAT)
        </span>
        <span className="font-wide text-figure tabular-nums text-foreground">184 500 kr</span>
      </div>
    </div>
  );
}

type FactProps = {
  label: string;
  value: string;
};

function Fact({ label, value }: FactProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-label font-wide text-muted-foreground uppercase">{label}</span>
      <span className="text-body-sm font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  );
}

function BookingActions() {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="h-control rounded-control bg-primary px-4 text-body-sm font-semibold text-primary-foreground transition-colors hover:bg-accent-hover"
      >
        Create run sheet
      </button>
      <button
        type="button"
        className="h-control rounded-control bg-secondary px-4 text-body-sm font-semibold text-secondary-foreground transition-colors hover:bg-emphasis"
      >
        View kitchen order
      </button>
      <button
        type="button"
        className="h-control rounded-control border border-border-control px-4 text-body-sm font-semibold text-foreground transition-colors hover:bg-subtle"
      >
        Export PDF
      </button>
    </div>
  );
}

export function BookingCompositionCard() {
  return (
    <div className="rounded-surface border border-border-subtle bg-card p-6">
      <BookingSummary />
      <div className="my-5 border-t border-border-subtle" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Fact label="Date and time" value="24 Nov 2026 · 08:30–17:00" />
        <Fact label="Guests" value="180, theatre seating" />
        <Fact label="Food" value="Coffee and two-course lunch" />
      </div>
      <BookingActions />
    </div>
  );
}
