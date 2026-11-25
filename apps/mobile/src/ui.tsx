/**
 * Tiny RN component kit built on the shared tokens — the native twin of
 * apps/web/src/styles.css. Same palette, same spacing scale.
 */
import { colors, fontSize, fontWeight, radius, space, swatchFor } from "@fairshare/theme";
import { useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function H1({ children }: { children: ReactNode }) {
  return <Text style={s.h1}>{children}</Text>;
}
export function H2({ children }: { children: ReactNode }) {
  return <Text style={s.h2}>{children}</Text>;
}
export function Muted({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.muted, style]}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  variant = "default",
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: "default" | "primary" | "ghost" | "danger";
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        variant === "primary" && s.btnPrimary,
        (variant === "ghost" || variant === "danger") && s.btnGhost,
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.45 },
      ]}
    >
      <Text
        style={[
          s.btnText,
          variant === "primary" && { color: colors.primaryText },
          variant === "danger" && { color: colors.danger },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.xs }}>
      <Text style={s.label}>{label}</Text>
      {children}
    </View>
  );
}

export function Input(props: TextInputProps) {
  return (
    <TextInput placeholderTextColor={colors.textMuted} {...props} style={[s.input, props.style]} />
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
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={[s.chip, selected && s.chipOn]}>
      <Text style={[s.chipText, selected && s.chipTextOn]}>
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
      <Pressable style={[s.input, s.dropdown]} onPress={() => setOpen((o) => !o)}>
        <Text style={{ color: colors.text, fontSize: fontSize.md }}>{labelFor(value)}</Text>
        <Text style={s.muted}>{open ? "▲" : "▼"}</Text>
      </Pressable>
      {open && (
        <View style={s.menu}>
          {options.map((o) => (
            <Pressable
              key={o}
              style={({ pressed }) => [
                s.menuItem,
                (pressed || o === value) && { backgroundColor: colors.primarySoft },
              ]}
              onPress={() => {
                onChange(o);
                setOpen(false);
              }}
            >
              <Text
                style={{
                  color: colors.text,
                  fontWeight: o === value ? fontWeight.semibold : fontWeight.regular,
                }}
              >
                {labelFor(o)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

export function Avatar({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: swatchFor(name),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: "#fff", fontWeight: fontWeight.bold, fontSize: size * 0.5 }}>
        {name.slice(0, 1).toUpperCase()}
      </Text>
    </View>
  );
}

export const s = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.md,
  },
  h1: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    color: colors.text,
    letterSpacing: -0.3,
  },
  h2: { fontSize: fontSize.md, fontWeight: fontWeight.bold, color: colors.text },
  muted: { color: colors.textMuted, fontSize: fontSize.sm },
  label: { color: colors.textMuted, fontSize: fontSize.sm, fontWeight: fontWeight.medium },
  btn: {
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
  },
  btnPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  btnGhost: { backgroundColor: "transparent", borderColor: "transparent" },
  btnText: { fontWeight: fontWeight.semibold, fontSize: fontSize.md, color: colors.text },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    fontSize: fontSize.md,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  dropdown: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  menu: {
    marginTop: space.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  menuItem: { paddingVertical: space.md, paddingHorizontal: space.md },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  chipOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  chipText: { fontSize: fontSize.sm, color: colors.text },
  chipTextOn: { color: colors.primary, fontWeight: fontWeight.semibold },
  row: { flexDirection: "row", alignItems: "center", gap: space.sm },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
});
