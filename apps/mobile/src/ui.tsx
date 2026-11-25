/**
 * Tiny RN component kit. All styling comes from the shared recipes in
 * @fairshare/theme/recipes (the same ones the web app uses) via Uniwind's `className`.
 */
import { swatchFor } from "@fairshare/theme";
import {
  avatar,
  button,
  card,
  chip,
  cn,
  input,
  text,
  type ButtonIntent,
} from "@fairshare/theme/recipes";
import { useState, type ReactNode } from "react";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <View className={card({ class: className })}>{children}</View>;
}

export function H1({ children }: { children: ReactNode }) {
  return <Text className={text({ variant: "title" })}>{children}</Text>;
}
export function H2({ children }: { children: ReactNode }) {
  return <Text className={text({ variant: "h2" })}>{children}</Text>;
}
export function Muted({ children, className }: { children: ReactNode; className?: string }) {
  return <Text className={text({ variant: "muted", class: className })}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  intent = "default",
  disabled,
}: {
  title: string;
  onPress: () => void;
  intent?: ButtonIntent;
  disabled?: boolean;
}) {
  const b = button({ intent });
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      className={b.root()}
    >
      <Text className={b.label()}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      <Text className={text({ variant: "label" })}>{label}</Text>
      {children}
    </View>
  );
}

export function Input({ className, ...props }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColorClassName="accent-fg-muted"
      className={input({ class: className })}
      {...props}
    />
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const c = chip({ selected });
  return (
    <Pressable onPress={onPress} disabled={!onPress} className={c.root()}>
      <Text className={c.label()}>
        {selected ? "✓ " : ""}
        {label}
      </Text>
    </Pressable>
  );
}

/** RN has no <select>; this is a minimal inline dropdown. */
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
  return (
    <View>
      <Pressable
        className={input({ class: "flex-row items-center justify-between" })}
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

export function Avatar({ name }: { name: string }) {
  const a = avatar();
  return (
    <View className={a.root()} style={{ backgroundColor: swatchFor(name) }}>
      <Text className={a.label()}>{name.slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}
