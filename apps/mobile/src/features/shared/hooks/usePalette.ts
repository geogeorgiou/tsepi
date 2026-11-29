import { palettes, type Palette } from "@tsepi/theme";
import { useScheme } from "./useScheme";

export function usePalette(): Palette {
  return palettes[useScheme()];
}
