import { cn, input, text } from "@tsepi/theme/recipes";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useFieldLabel } from "./Field";

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  labelFor = (v) => v,
}: {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  labelFor?: (v: T) => string;
}) {
  const [open, setOpen] = useState(false);
  const fieldLabel = useFieldLabel();
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={fieldLabel}
        accessibilityValue={{ text: labelFor(value) }}
        accessibilityState={{ expanded: open }}
        className={input({ class: "min-h-11 flex-row items-center justify-between" })}
        onPress={() => setOpen((o) => !o)}
      >
        <Text className={text()}>{labelFor(value)}</Text>
        <Text className={text({ variant: "muted" })}>{open ? "▲" : "▼"}</Text>
      </Pressable>
      {open && (
        <View className="mt-1 overflow-hidden rounded-md border border-border bg-surface">
          {options.map((o) => (
            <Pressable
              key={o}
              accessibilityRole="button"
              accessibilityLabel={labelFor(o)}
              accessibilityState={{ selected: o === value }}
              className={cn("p-3 active:bg-primary-soft", o === value && "bg-primary-soft")}
              onPress={() => {
                onChange(o);
                setOpen(false);
              }}
            >
              <Text className={text({ variant: o === value ? "strong" : "body" })}>
                {labelFor(o)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
