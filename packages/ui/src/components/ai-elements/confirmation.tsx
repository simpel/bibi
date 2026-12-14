"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { type ComponentProps, createContext, type ReactNode, useContext } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";

export type ConfirmationState = "requested" | "pending" | "accepted" | "rejected";

const confirmationVariants = cva("grid gap-3 rounded-xl border p-4 text-body-sm", {
  variants: {
    state: {
      requested: "border-border bg-card",
      pending: "border-border bg-card",
      accepted: "border-border-subtle bg-subtle",
      rejected: "border-border-subtle bg-subtle",
    },
  },
  defaultVariants: { state: "requested" },
});

const StateContext = createContext<ConfirmationState>("requested");

export type ConfirmationProps = Omit<ComponentProps<"div">, "children"> &
  VariantProps<typeof confirmationVariants> & { state: ConfirmationState; children: ReactNode };

/** AI Elements `Confirmation`: the approval request of one proposed change and its outcome. */
export function Confirmation({ state, className, children, ...props }: ConfirmationProps) {
  return (
    <StateContext.Provider value={state}>
      <div
        data-slot="confirmation"
        data-state={state}
        className={cn(confirmationVariants({ state }), className)}
        {...props}
      >
        {children}
      </div>
    </StateContext.Provider>
  );
}

export function ConfirmationTitle({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="confirmation-title" className={cn("font-semibold", className)} {...props} />;
}

type WhenProps = ComponentProps<"div"> & { states: readonly ConfirmationState[] };

function When({ states, ...props }: WhenProps) {
  return states.includes(useContext(StateContext)) ? <div {...props} /> : null;
}

/** Shown while the user has not answered. */
export function ConfirmationRequest(props: ComponentProps<"div">) {
  return <When states={["requested", "pending"]} data-slot="confirmation-request" {...props} />;
}

/** Shown after the user approved. */
export function ConfirmationAccepted(props: ComponentProps<"div">) {
  return <When states={["accepted"]} data-slot="confirmation-accepted" {...props} />;
}

/** Shown after the user declined. */
export function ConfirmationRejected(props: ComponentProps<"div">) {
  return <When states={["rejected"]} data-slot="confirmation-rejected" {...props} />;
}

/** The buttons; only while the request is open. */
export function ConfirmationActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <When
      states={["requested", "pending"]}
      data-slot="confirmation-actions"
      className={cn("flex flex-col gap-2 sm:flex-row sm:flex-wrap", className)}
      {...props}
    />
  );
}

/**
 * One answer. Approve is the one primary (the default); pass `variant="secondary"` for Reject.
 * Full width and 44px tall on phones.
 */
export function ConfirmationAction({ className, ...props }: ComponentProps<typeof Button>) {
  return <Button type="button" size="sm" className={cn("max-sm:w-full", className)} {...props} />;
}
