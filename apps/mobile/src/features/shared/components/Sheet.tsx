import { text } from "@fairshare/theme/recipes";
import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePalette } from "../hooks/usePalette";
import { Glass } from "./Glass";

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
          style={[StyleSheet.absoluteFill, { backgroundColor: palette.scrim }]}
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
