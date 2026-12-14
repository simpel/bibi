import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CalendarIcon,
  CalendarRangeIcon,
  HouseIcon,
  MenuIcon,
  MessageSquareIcon,
} from "lucide-react";
import type { ComponentProps } from "react";
import { BottomNav, BottomNavItem } from "./bottom-nav";

const meta = {
  title: "Components/BottomNav",
  component: BottomNav,
  parameters: { viewport: { defaultViewport: "mobile1" }, layout: "fullscreen" },
} satisfies Meta<typeof BottomNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Stands in for the app's own link (next-intl `Link`), which gets the icon and label. */
const StoryLink = (props: ComponentProps<"a">) => <a {...props} />;

const Count = () => (
  <span className="flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-label text-destructive-foreground">
    3
  </span>
);

export const StaffApp: Story = {
  render: () => (
    <div className="h-96">
      <BottomNav aria-label="Main navigation" className="md:flex">
        <BottomNavItem asChild active icon={<HouseIcon />} label="My work" badge={<Count />}>
          <StoryLink href="#my-work" />
        </BottomNavItem>
        <BottomNavItem asChild icon={<CalendarRangeIcon />} label="Calendar">
          <StoryLink href="#calendar" />
        </BottomNavItem>
        <BottomNavItem asChild icon={<CalendarIcon />} label="Orders">
          <StoryLink href="#orders" />
        </BottomNavItem>
        <BottomNavItem asChild icon={<MessageSquareIcon />} label="Assistant">
          <StoryLink href="#assistant" />
        </BottomNavItem>
        <BottomNavItem icon={<MenuIcon />} label="More" aria-haspopup="dialog" />
      </BottomNav>
    </div>
  ),
};
