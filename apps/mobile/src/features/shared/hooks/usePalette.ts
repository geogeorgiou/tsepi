import { palettes, type Palette } from "@fairshare/theme";
import { useScheme } from "./useScheme";

export function usePalette(): Palette {
  return palettes[useScheme()];
}
