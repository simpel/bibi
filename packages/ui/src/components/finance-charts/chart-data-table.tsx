import { cva } from "class-variance-authority";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../table/table";
import type { ChartRow, ChartSeries } from "./chart-model";

export const chartDataTableVariants = cva("", {
  variants: { placement: { hidden: "sr-only", beside: "text-sm" } },
  defaultVariants: { placement: "hidden" },
});

export type ChartDataTableProps = {
  /** `hidden` = for screen readers only, `beside` = a visible alternative to the chart. */
  placement?: "hidden" | "beside";
  caption: string;
  /** The heading of the category column. */
  categoryLabel: string;
  series: ChartSeries[];
  rows: ChartRow[];
};

/** The chart's numbers for screen readers: a chart is an image to them (`ChartContainer`). */
export function ChartDataTable({
  caption,
  categoryLabel,
  series,
  rows,
  placement,
}: ChartDataTableProps) {
  return (
    <div data-slot="chart-data-table" className={chartDataTableVariants({ placement })}>
      <Table>
        <TableCaption>{caption}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>{categoryLabel}</TableHead>
            {series.map(({ label }) => (
              <TableHead key={label} className="text-right">
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ label, points }) => (
            <TableRow key={label}>
              <TableCell>{label}</TableCell>
              {points.map((point, index) => (
                <TableCell key={series[index]?.label ?? index} className="text-right tabular-nums">
                  {point.text}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
