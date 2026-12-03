import { useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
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

export function Sheet({
  open,
  title,
  centerTitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  centerTitle?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  const t = useT();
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
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: palette.scrim }]}
        />
        <Glass
          strong
          radius="2xl"
          flatBottom
          style={{ maxHeight: "88%", paddingBottom: insets.bottom + 12 }}
        >
          <View
            className={cn(
              "flex-row items-center py-2",
              centerTitle ? "justify-center px-13" : "justify-between pr-2 pl-5",
            )}
          >
            <Text
              accessibilityRole="header"
              className={text({
                variant: "h2",
                class: centerTitle
                  ? "text-center text-xl font-extrabold tracking-tight"
                  : "text-lg",
              })}
            >
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
              onPress={onClose}
              className={cn(
                "size-11 items-center justify-center active:opacity-70",
                centerTitle && "absolute top-2 right-2",
              )}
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
