import { navItem } from "@fairshare/theme/recipes";
import type { LucideIcon } from "lucide-react-native";
import { Pressable } from "react-native";
import { Glass } from "#shared/components/Glass";
import { useFloatingBar } from "#shared/hooks/useFloatingBar";
import { usePalette } from "#shared/hooks/usePalette";

export interface TabItem<T extends string> {
  key: T;
  label: string;
  icon: LucideIcon;
}

/**
 * Floating glass tab bar: 64px pill, 20px side inset, 52×44 items, the active one on the green
 * `nav-active` pill. Render it last inside a full-screen container; content scrolls under it.
 */
export function TabBar<T extends string>({
  items,
  active,
  onSelect,
}: {
  items: readonly TabItem<T>[];
  active: T;
  onSelect: (key: T) => void;
}) {
  const palette = usePalette();
  const { bottom } = useFloatingBar();
  return (
    <Glass
      strong
      radius="full"
      accessibilityRole="tabbar"
      className="absolute right-5 left-5 h-16 flex-row items-center justify-around px-2.5"
      style={{ bottom }}
    >
      {items.map(({ key, label, icon: Icon }) => {
        const selected = key === active;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => onSelect(key)}
            className={navItem({ active: selected }).root({ class: "w-13" })}
          >
            <Icon size={22} strokeWidth={2.4} color={palette.fg} />
          </Pressable>
        );
      })}
    </Glass>
  );
}
