import type { DateTimeFormat } from "@bibi/core/schemas";
import { ApiView } from "./api-view";
import { EmailView } from "./email-view";
import type { InboundMessageValue } from "./message-value";

export type MessageViewProps = {
  message: InboundMessageValue;
  /** When it came in, formatted by the caller (server or client). */
  received: string;
};

const VIEWS = { EMAIL: EmailView, API: ApiView } as const;

export type MessageViewInput = { message: InboundMessageValue; dates: DateTimeFormat };

/** When it came in, in the viewer's format. */
export const receivedText = ({ message, dates }: MessageViewInput) =>
  dates.dateTime({ instant: new Date(message.receivedAt) });

/**
 * One inbound message drawn the way its channel looks (ADR 0085): a mail as a mail, an API
 * request as a request. Who sent it and
 * when show here once, so the sheet and the page around it do not repeat them.
 */
export function MessageView({ message, received }: MessageViewProps) {
  const View = VIEWS[message.channel];
  return <View message={message} received={received} />;
}
