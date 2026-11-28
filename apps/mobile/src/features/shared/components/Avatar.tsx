import { swatchFor } from "@fairshare/theme";
import { avatar } from "@fairshare/theme/recipes";
import { Text, View } from "react-native";

/** A member's initial on their swatch. Decorative; `className` sizes it (default 24px). */
export function Avatar({
  name,
  className,
  labelClassName,
}: {
  name: string;
  className?: string;
  labelClassName?: string;
}) {
  const a = avatar();
  return (
    <View
      className={a.root({ class: className })}
      style={{ backgroundColor: swatchFor(name) }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text className={a.label({ class: labelClassName })}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}
