import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";

const meta = { title: "Components/Card", component: Card } satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Great hall</CardTitle>
        <CardDescription>Up to 120 people, theatre or table setup.</CardDescription>
      </CardHeader>
      <CardContent>Includes projector, sound and coffee.</CardContent>
      <CardFooter>
        <Button size="sm">Show rooms</Button>
      </CardFooter>
    </Card>
  ),
};

/** Flat: border, no shadow; title in sans; action on the title row. */
export const WithAction: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Great hall</CardTitle>
        <CardDescription>Up to 120 people, theatre or table setup.</CardDescription>
        <CardAction>
          <Button size="sm" variant="outline">
            Edit
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>Includes projector, sound and coffee.</CardContent>
    </Card>
  ),
};
