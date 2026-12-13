import type { Meta, StoryObj } from "@storybook/react-vite";
import { SparklesIcon } from "lucide-react";
import {
  Confirmation,
  ConfirmationAccepted,
  ConfirmationAction,
  ConfirmationActions,
  ConfirmationRejected,
  ConfirmationRequest,
  ConfirmationTitle,
} from "./confirmation";
import { Conversation, ConversationContent, ConversationEmptyState } from "./conversation";
import { Message, MessageContent, MessageResponse } from "./message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "./prompt-input";
import { Shimmer } from "./shimmer";
import { Suggestion, Suggestions } from "./suggestion";

const meta = { title: "Components/AI Elements" } satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Chat: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="flex h-screen flex-col">
      <Conversation>
        <ConversationContent>
          <Message from="user">
            <MessageContent>Show all venues</MessageContent>
          </Message>
          <Message from="assistant">
            <MessageContent>
              <MessageResponse>
                {"There are **3** venues:\n\n- Hall A\n- Hall B\n- Hall C"}
              </MessageResponse>
            </MessageContent>
          </Message>
        </ConversationContent>
      </Conversation>
      <div className="p-3">
        <PromptInput onSubmit={() => undefined}>
          <PromptInputBody>
            <PromptInputTextarea placeholder="Ask something…" />
          </PromptInputBody>
          <PromptInputFooter>
            <span />
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <ConversationEmptyState
      title="What can I help you with?"
      description="I can search, show and propose changes."
      icon={<SparklesIcon className="size-6" />}
    >
      <Suggestions>
        <Suggestion suggestion="Show all venues" />
        <Suggestion suggestion="Which skills are available?" />
      </Suggestions>
    </ConversationEmptyState>
  ),
};

const ConfirmationExample = ({ state }: { state: "requested" | "accepted" | "rejected" }) => (
  <Confirmation state={state} className="max-w-md">
    <ConfirmationTitle>Create my first version</ConfirmationTitle>
    <ConfirmationRequest>Nothing is saved until you approve.</ConfirmationRequest>
    <ConfirmationAccepted>Your first version is saved.</ConfirmationAccepted>
    <ConfirmationRejected>Not saved.</ConfirmationRejected>
    <ConfirmationActions>
      <ConfirmationAction>Create my first version</ConfirmationAction>
      <ConfirmationAction variant="secondary">Change something</ConfirmationAction>
    </ConfirmationActions>
  </Confirmation>
);

export const ConfirmationRequested: Story = {
  render: () => <ConfirmationExample state="requested" />,
};
export const ConfirmationApproved: Story = {
  render: () => <ConfirmationExample state="accepted" />,
};
export const ConfirmationDeclined: Story = {
  render: () => <ConfirmationExample state="rejected" />,
};

/** "Thinking": static muted text with a spinner, no shimmer or pulse. */
export const Thinking: Story = { render: () => <Shimmer>Thinking…</Shimmer> };
