import { cn, input } from "@tsepi/theme/recipes";
import { TextInput, type TextInputProps } from "react-native";
import { useFieldLabel } from "./Field";

export function Input({ className, accessibilityLabel, ...props }: TextInputProps) {
  const fieldLabel = useFieldLabel();
  return (
    <TextInput
      placeholderTextColorClassName="accent-fg-muted"
      className={input({ class: cn("min-h-11", className) })}
      accessibilityLabel={accessibilityLabel ?? fieldLabel}
      {...props}
    />
  );
}
