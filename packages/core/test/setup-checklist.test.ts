import { describe, expect, it } from "vitest";
import {
  createExamplesPipelineSetup,
  type ExecuteContext,
  execute,
  getSetupChecklist,
  hideSetupChecklist,
  markSetupStep,
  type SetupStepKey,
} from "../src/index";
import { errorCode, testContext, unwrap } from "./helpers";
import { exampleInput, setUpOrg } from "./pipeline-setup-examples-helpers";

const checklist = async ({ context }: { context: ExecuteContext }) =>
  unwrap({ result: await execute({ operation: getSetupChecklist, input: {}, context }) });

const stepOf = async ({ context, key }: { context: ExecuteContext; key: SetupStepKey }) =>
  (await checklist({ context })).steps.find((step) => step.key === key);

describe("setupChecklist.get (spec: setup-checklist)", () => {
  it("lists an admin's steps undone in a fresh organization", async () => {
    const context = testContext();
    const result = await checklist({ context });
    const keys = result.steps.map((step) => step.key);
    expect(keys).toEqual(
      expect.arrayContaining(["brand", "rooms", "statuses", "invite", "accounting", "lists"]),
    );
    // No dining room, no billing, no examples: those steps do not apply.
    expect(keys).not.toContain("sittings");
    expect(keys).not.toContain("examples");
    expect(result.completed).toBe(0);
    expect(result.complete).toBe(false);
    expect(result.hidden).toBe(false);
  });

  it("shows a member only the steps they act on and their own", async () => {
    const admin = testContext();
    const member = testContext({ organizationId: admin.organizationId, access: "read" });
    const keys = (await checklist({ context: member })).steps.map((step) => step.key);
    expect(keys).toContain("workingHours");
    expect(keys).not.toContain("accounting");
    expect(keys).not.toContain("statuses");
  });

  it("tells the example orders apart from the venue's own", async () => {
    const context = await setUpOrg({ preset: "meeting-space" });
    const input = exampleInput({ space: "Meeting room" });
    const examples = unwrap({
      result: await execute({ operation: createExamplesPipelineSetup, input, context }),
    });
    const step = await stepOf({ context, key: "examples" });
    expect(step).toMatchObject({ done: false, subjectId: examples.customerId });
    expect(await stepOf({ context, key: "firstOrder" })).toMatchObject({ done: false });
  });
});

describe("setupChecklist.markStep", () => {
  it("ticks an organization step off for everyone and undoes it", async () => {
    const admin = testContext();
    const other = testContext({ organizationId: admin.organizationId });
    const input = { step: "statuses" as const, mark: "DONE" as const };
    unwrap({ result: await execute({ operation: markSetupStep, input, context: admin }) });
    expect(await stepOf({ context: other, key: "statuses" })).toMatchObject({
      done: true,
      detected: false,
      mark: "DONE",
    });
    const undo = { step: "statuses" as const, mark: null };
    unwrap({ result: await execute({ operation: markSetupStep, input: undo, context: admin }) });
    expect(await stepOf({ context: other, key: "statuses" })).toMatchObject({ done: false });
  });

  it("keeps a personal mark to the member who set it", async () => {
    const anna = testContext();
    const erik = testContext({ organizationId: anna.organizationId });
    const input = { step: "assistant" as const, mark: "SKIPPED" as const };
    unwrap({ result: await execute({ operation: markSetupStep, input, context: anna }) });
    expect(await stepOf({ context: anna, key: "assistant" })).toMatchObject({ mark: "SKIPPED" });
    expect(await stepOf({ context: erik, key: "assistant" })).toMatchObject({ mark: null });
  });

  it("refuses an organization step without its feature's write", async () => {
    const admin = testContext();
    const member = testContext({ organizationId: admin.organizationId, access: "read" });
    const input = { step: "accounting" as const, mark: "DONE" as const };
    const result = await execute({ operation: markSetupStep, input, context: member });
    expect(errorCode({ result })).toBe("FORBIDDEN");
  });
});

describe("setupChecklist.setHidden", () => {
  it("hides the checklist for the caller alone", async () => {
    const anna = testContext();
    const erik = testContext({ organizationId: anna.organizationId });
    const input = { hidden: true };
    unwrap({ result: await execute({ operation: hideSetupChecklist, input, context: anna }) });
    expect((await checklist({ context: anna })).hidden).toBe(true);
    expect((await checklist({ context: erik })).hidden).toBe(false);
    const show = { hidden: false };
    unwrap({
      result: await execute({ operation: hideSetupChecklist, input: show, context: anna }),
    });
    expect((await checklist({ context: anna })).hidden).toBe(false);
  });
});
