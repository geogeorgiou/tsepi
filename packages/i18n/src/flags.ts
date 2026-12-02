export type FlagShape =
  | { kind: "rect"; x: number; y: number; width: number; height: number; fill: string }
  | { kind: "path"; d: string; stroke: string; strokeWidth: number };

export interface FlagArt {
  viewBox: string;
  squareCrop: "xMidYMid slice" | "xMinYMid slice";
  shapes: readonly FlagShape[];
}

const UK_BLUE = "#012169";
const UK_RED = "#C8102E";
const WHITE = "#FFFFFF";
const GR_BLUE = "#0D5EAF";

const unitedKingdom: FlagArt = {
  viewBox: "0 0 60 30",
  squareCrop: "xMidYMid slice",
  shapes: [
    { kind: "rect", x: 0, y: 0, width: 60, height: 30, fill: UK_BLUE },
    { kind: "path", d: "M0,0 L60,30 M60,0 L0,30", stroke: WHITE, strokeWidth: 6 },
    { kind: "path", d: "M0,0 L60,30 M60,0 L0,30", stroke: UK_RED, strokeWidth: 2 },
    { kind: "path", d: "M30,0 V30 M0,15 H60", stroke: WHITE, strokeWidth: 10 },
    { kind: "path", d: "M30,0 V30 M0,15 H60", stroke: UK_RED, strokeWidth: 6 },
  ],
};

const greeceStripes: FlagShape[] = [2, 6, 10, 14].map((y) => ({
  kind: "rect",
  x: 0,
  y,
  width: 27,
  height: 2,
  fill: WHITE,
}));

const greece: FlagArt = {
  viewBox: "0 0 27 18",
  squareCrop: "xMinYMid slice",
  shapes: [
    { kind: "rect", x: 0, y: 0, width: 27, height: 18, fill: GR_BLUE },
    ...greeceStripes,
    { kind: "rect", x: 0, y: 0, width: 10, height: 10, fill: GR_BLUE },
    { kind: "rect", x: 4, y: 0, width: 2, height: 10, fill: WHITE },
    { kind: "rect", x: 0, y: 4, width: 10, height: 2, fill: WHITE },
  ],
};

export const flags = { en: unitedKingdom, el: greece } as const;
