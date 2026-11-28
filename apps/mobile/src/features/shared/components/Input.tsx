import { cn, input } from "@fairshare/theme/recipes";
import { TextInput, type TextInputProps } from "react-native";

export function Input({ className, ...props }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColorClassName="accent-fg-muted"
      className={input({ class: cn("min-h-11", className) })}
      {...props}
    />
  );
}
