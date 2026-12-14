export type ColorTokenDef = {
  name: string;
  variable: string;
  /** The text colour this fill is meant to carry. */
  fgVariable?: string;
  /** Where it is used. */
  role: string;
  /** The pair to use it with, in words. */
  description: string;
};

export type ColorGroup = {
  title: string;
  description: string;
  tokens: ColorTokenDef[];
};
