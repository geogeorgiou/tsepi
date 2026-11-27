/**
 * Tiny RN component kit. All styling comes from the shared recipes in
 * @fairshare/theme/recipes (the same ones the web app uses) via Uniwind's `className`.
 */
import { currencySymbol, formatCentsParts, formatMoney } from "@fairshare/core";
import {
  blur,
  fontSize,
  orbs,
  palettes,
  swatchFor,
  type ColorScheme,
  type Palette,
} from "@fairshare/theme";
import {
  actionButton,
  avatar,
  button,
  chip,
  cn,
  glassCard,
  input,
  navItem,
  solidCard,
  text,
  type ButtonIntent,
  type GlassRadius,
} from "@fairshare/theme/recipes";
import { BlurView } from "expo-blur";
import { X, type LucideIcon } from "lucide-react-native";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  useWindowDimensions,
  View,
  type TextInputProps,
  type ViewProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

/* ---------- Scheme, palette, transparency ---------- */

export function useScheme(): ColorScheme {
  return useColorScheme() === "dark" ? "dark" : "light";
}

/** Raw colours for props that can't take a class (icon `color`). */
export function usePalette(): Palette {
  return palettes[useScheme()];
}

/** iOS "Reduce transparency". Always false on Android (it has no such setting). */
export function useReduceTransparency(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceTransparencyEnabled()
      .then((v) => alive && setReduce(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceTransparencyChanged", setReduce);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

/* ---------- Glass ---------- */

const InsideGlass = createContext(false);

/**
 * Frosted glass panel: expo-blur `BlurView` inside a bordered, translucent `View` that clips to
 * its radius. Solid `surface` + `border` instead when the OS reduces transparency, and on
 * Android by default (blur there is costly and uneven). Never nest glass: an inner Glass
 * renders as a plain View so blurs don't stack.
 */
export function Glass({
  radius,
  strong,
  className,
  children,
  ...props
}: ViewProps & { radius?: GlassRadius; strong?: boolean; className?: string }) {
  const nested = useContext(InsideGlass);
  const reduce = useReduceTransparency();
  const scheme = useScheme();
  if (__DEV__ && nested) console.warn("Glass inside Glass: the inner one is plain.");

  const solid = reduce || Platform.OS === "android";
  const cls = nested
    ? className
    : solid
      ? solidCard({ radius, class: className })
      : glassCard({ radius, strong, class: className });

  return (
    <View className={cls} {...props}>
      {!nested && !solid && (
        <BlurView
          intensity={blur.lg}
          tint={scheme}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      )}
      <InsideGlass.Provider value>{children}</InsideGlass.Provider>
    </View>
  );
}

/** A screen-sized glass list/card with padding, the mobile twin of the old `Card`. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <Glass className={cn("gap-3 p-4", className)}>{children}</Glass>;
}

/* ---------- Orbs ---------- */

/**
 * Soft circles of colour behind the glass, drawn as SVG radial gradients (RN has no CSS blur).
 * Put it first inside a `relative` full-screen container. Decorative: ignores touches, hidden
 * from screen readers, and gone when transparency is reduced.
 */
export function Orbs() {
  const scheme = useScheme();
  const reduce = useReduceTransparency();
  const { width } = useWindowDimensions();
  if (reduce) return null;
  return (
    <View
      style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="overflow-hidden"
    >
      <Svg width="100%" height="100%">
        <Defs>
          {orbs[scheme].map((o, i) => {
            const r = o.size / 2 + o.blur;
            const core = Math.max(0, (o.size / 2 - o.blur) / r);
            return (
              <RadialGradient key={i} id={`orb${i}`} cx="50%" cy="50%" r="50%">
                <Stop offset={0} stopColor={o.color} stopOpacity={o.opacity} />
                <Stop offset={core} stopColor={o.color} stopOpacity={o.opacity * 0.85} />
                <Stop offset={1} stopColor={o.color} stopOpacity={0} />
              </RadialGradient>
            );
          })}
        </Defs>
        {orbs[scheme].map((o, i) => (
          <Circle
            key={i}
            cx={o.x * width}
            cy={o.y}
            r={o.size / 2 + o.blur}
            fill={`url(#orb${i})`}
          />
        ))}
      </Svg>
    </View>
  );
}

/* ---------- Money ---------- */

const tabular = { fontVariant: ["tabular-nums" as const] };

/**
 * An amount in the glass format, € after the number, tabular digits. `hero` draws the big
 * balance: integer at `size`, muted decimals at ~0.57×, the symbol at 0.5×. Nests inside
 * another `<Text>`.
 */
export function Money({
  cents,
  currency = "EUR",
  signed,
  hero,
  size = fontSize["3xl"],
  className,
}: {
  cents: number;
  currency?: string;
  signed?: boolean;
  hero?: boolean;
  size?: number;
  className?: string;
}) {
  const label = formatMoney(cents, currency, { signed });
  if (!hero) {
    return (
      <Text className={className} style={tabular}>
        {label}
      </Text>
    );
  }
  const p = formatCentsParts(cents, { signed });
  const { symbol, position } = currencySymbol(currency);
  const symbolStyle = { fontSize: Math.round(size * 0.5) };
  return (
    <Text
      accessibilityLabel={label}
      className={cn("font-extrabold text-fg", className)}
      style={[tabular, { fontSize: size, lineHeight: size * 1.1, letterSpacing: -size * 0.04 }]}
    >
      {p.sign}
      {position === "before" && (
        <Text className="font-bold" style={symbolStyle}>
          {symbol}
        </Text>
      )}
      {p.int}
      <Text className="text-fg-muted" style={{ fontSize: Math.round(size * 0.57) }}>
        .{p.dec}
      </Text>
      {position === "after" && (
        <Text className="font-bold" style={symbolStyle}>
          {" "}
          {symbol}
        </Text>
      )}
    </Text>
  );
}

/* ---------- ActionButton ---------- */

/** Round glass quick action with a label underneath. Icon: Lucide, stroke 2.6. */
export function ActionButton({
  icon: Icon,
  label,
  onPress,
  intent,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  intent?: "default" | "primary";
  disabled?: boolean;
}) {
  const a = actionButton({ intent });
  const palette = usePalette();
  const icon = (
    <Icon
      size={22}
      strokeWidth={2.6}
      color={intent === "primary" ? palette.onPrimary : palette.fg}
    />
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      className={a.root()}
    >
      {intent === "primary" ? (
        <View className={a.circle()}>{icon}</View>
      ) : (
        <Glass radius="full" className={a.circle()}>
          {icon}
        </Glass>
      )}
      <Text className={a.label()}>{label}</Text>
    </Pressable>
  );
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
      className={b.root({ class: "min-h-11" })}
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
      className={input({ class: cn("min-h-11", className) })}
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
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      disabled={!onPress}
      className={c.root({ class: "min-h-11 justify-center" })}
    >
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
        accessibilityRole="button"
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

/* ---------- Icon button ---------- */

/** 44px glass circle holding one icon. Icon-only, so `label` is its accessibility label. */
export function IconButton({
  icon: Icon,
  label,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="active:opacity-80"
    >
      <Glass radius="full" className="size-11 items-center justify-center">
        <Icon size={20} strokeWidth={2.4} color={palette.fg} />
      </Glass>
    </Pressable>
  );
}

/* ---------- Floating bars ---------- */

/**
 * Where floating bars sit: 24px up, or on the home-indicator inset when that is taller.
 * `contentPadding` is the scroll padding that keeps the last item clear of a 64px bar (~112px).
 */
export function useFloatingBar(): { bottom: number; contentPadding: number } {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(24, insets.bottom);
  return { bottom, contentPadding: bottom + 88 };
}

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

/* ---------- Bottom sheet ---------- */

/**
 * A glass bottom sheet over a dimmed screen. Use one `Sheet` per screen and switch its content
 * with state: iOS can't present a second Modal while the first one is still dismissing.
 */
export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        className="flex-1 justify-end"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0, 0, 0, 0.35)" }]}
        />
        <Glass
          strong
          radius="2xl"
          className="rounded-b-none"
          style={{ maxHeight: "88%", paddingBottom: insets.bottom + 12 }}
        >
          <View className="flex-row items-center justify-between py-2 pr-2 pl-5">
            <Text className={text({ variant: "h2", class: "text-lg" })}>{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              className="size-11 items-center justify-center active:opacity-70"
            >
              <X size={22} strokeWidth={2.4} color={palette.fgMuted} />
            </Pressable>
          </View>
          <ScrollView
            contentContainerClassName="gap-4 px-5 pb-4"
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </Glass>
      </KeyboardAvoidingView>
    </Modal>
  );
}
