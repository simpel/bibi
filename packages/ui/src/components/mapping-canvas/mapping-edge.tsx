"use client";

import { BaseEdge, EdgeLabelRenderer, type EdgeProps, getBezierPath } from "@xyflow/react";
import { XIcon } from "lucide-react";
import type { MappingEdge } from "./build-graph";
import { useMappingContext } from "./mapping-context";

export function MappingEdgeView(props: EdgeProps<MappingEdge>) {
  const { id, data, selected } = props;
  const { labels, disabled, onDisconnect } = useMappingContext();
  const [path, labelX, labelY] = getBezierPath(props);
  // Selection is primary, attention the amber text colour; a normal line is a neutral hairline.
  const stroke = selected
    ? "var(--primary)"
    : data?.state === "attention"
      ? "var(--attention-fg)"
      : "var(--border-control)";
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        interactionWidth={20}
        style={{ stroke, strokeWidth: selected ? 2 : 1.5 }}
      />
      {disabled || !data ? null : (
        <EdgeLabelRenderer>
          <button
            type="button"
            aria-label={labels.removeLine}
            onClick={() => onDisconnect({ purposeId: data.purposeId })}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "all",
            }}
            className="nodrag nopan absolute flex size-7 items-center justify-center rounded-full border border-border bg-background text-fg-muted outline-none hover:text-fg max-md:size-touch focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <XIcon aria-hidden className="size-3" />
          </button>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
