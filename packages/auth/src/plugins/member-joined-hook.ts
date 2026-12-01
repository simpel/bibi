import { trackEvent } from "@bibi/core";
import { type PrefillHookInput, prefillMemberHook } from "./prefill-member-hook";

/** `afterAcceptInvitation`: the prefill of every new member, plus the `member.joined` measurable. */
export async function memberJoinedHook({ user, organization }: PrefillHookInput): Promise<void> {
  await prefillMemberHook({ user, organization });
  trackEvent({
    event: "member.joined",
    organizationId: organization.id,
    userId: user.id,
    actorType: "user",
  });
}
