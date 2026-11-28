import { palettes, type Palette } from "@fairshare/theme";
import { useScheme } from "./useScheme";

/** Raw colours for props that can't take a class (icon `color`). */
export function usePalette(): Palette {
  return palettes[useScheme()];
}
