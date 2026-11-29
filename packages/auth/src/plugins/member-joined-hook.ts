import { trackEvent } from "@bibi/core";
import { type PrefillHookInput, prefillMemberHook } from "./prefill-member-hook";

/** `afterAcceptInvitation`: the prefill of every new member, plus the `member.joined` measurable. */
export async function memberJoinedHook(input: PrefillHookInput): Promise<void> {
  await prefillMemberHook(input);
  trackEvent({
    event: "member.joined",
    organizationId: input.organization.id,
    userId: input.user.id,
    actorType: "user",
  });
}
