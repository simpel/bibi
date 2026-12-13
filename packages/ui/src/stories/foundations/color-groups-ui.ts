import type { ColorGroup } from "./color-types";

export const UI_COLOR_GROUPS: ColorGroup[] = [
  {
    title: "shadcn names",
    description: "The component library's names, mapped onto the roles above.",
    tokens: [
      {
        name: "background",
        variable: "background",
        fgVariable: "foreground",
        role: "= bg",
        description: "Pair with foreground. Card and popover use the same values.",
      },
      {
        name: "muted",
        variable: "muted",
        fgVariable: "muted-foreground",
        role: "= bg-muted",
        description: "Quiet fill. Pair with muted-foreground.",
      },
      {
        name: "accent",
        variable: "accent",
        fgVariable: "accent-foreground",
        role: "= bg-muted",
        description: "A quiet grey hover fill, not the interactive blue. Use primary for that.",
      },
      {
        name: "destructive",
        variable: "destructive",
        fgVariable: "destructive-foreground",
        role: "= danger",
        description: "Delete and cancel actions. Pair with destructive-foreground.",
      },
      {
        name: "warning",
        variable: "warning",
        fgVariable: "warning-foreground",
        role: "= attention",
        description: "Expiring holds, capacity warnings. Pair with warning-foreground.",
      },
      {
        name: "input",
        variable: "input",
        role: "= border-control",
        description: "Edge of text inputs, selects and checkboxes.",
      },
      {
        name: "ring",
        variable: "ring",
        role: "= focus",
        description: "Keyboard focus outline.",
      },
      {
        name: "sidebar",
        variable: "sidebar",
        fgVariable: "sidebar-foreground",
        role: "= bg-subtle",
        description: "Navigation surface. Sidebar-accent is the hover fill.",
      },
    ],
  },
  {
    title: "Charts",
    description: "Categorical series only, never a status. Label every series in text.",
    tokens: [
      { name: "chart-1", variable: "chart-1", role: "Series 1", description: "Blue." },
      { name: "chart-2", variable: "chart-2", role: "Series 2", description: "Teal." },
      { name: "chart-3", variable: "chart-3", role: "Series 3", description: "Ochre." },
      { name: "chart-4", variable: "chart-4", role: "Series 4", description: "Orchid." },
      { name: "chart-5", variable: "chart-5", role: "Series 5", description: "Green." },
    ],
  },
  {
    title: "Providers",
    description: "Only on a provider's own mark and connect button. Never redrawn or recoloured.",
    tokens: [
      {
        name: "brand-stripe",
        variable: "brand-stripe",
        fgVariable: "brand-stripe-foreground",
        role: "Stripe",
        description: "Pair with brand-stripe-foreground. The mark turns white on dark.",
      },
      {
        name: "brand-fortnox",
        variable: "brand-fortnox",
        fgVariable: "brand-fortnox-foreground",
        role: "Fortnox",
        description: "Pair with brand-fortnox-foreground. The mark turns white on dark.",
      },
    ],
  },
];
