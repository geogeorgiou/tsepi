import { useTsepi } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Text, View } from "react-native";
import { Glass } from "#shared/components/Glass";
import { useFloatingBar } from "#shared/hooks/useFloatingBar";

const VISIBLE_MS = 5000;
const ABOVE_TAB_BAR = 76;

export function DeletedGroupNotice() {
  const deleted = useTsepi((s) => s.deletedGroup);
  const [shown, setShown] = useState<number | null>(null);
  const { bottom } = useFloatingBar();
  const t = useT();
  const message = deleted ? t("group.deleteDialog.done", { name: deleted.groupName }) : "";

  useEffect(() => {
    if (!deleted) return;
    setShown(deleted.count);
    AccessibilityInfo.announceForAccessibility(message);
    const timer = setTimeout(() => setShown(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [deleted]);

  if (!deleted || shown !== deleted.count) return null;

  return (
    <View
      pointerEvents="none"
      className="absolute right-5 left-5 items-center"
      style={{ bottom: bottom + ABOVE_TAB_BAR }}
    >
      <Glass strong radius="full" className="px-5 py-3">
        <Text className="text-center text-sm font-semibold text-fg">{message}</Text>
      </Glass>
    </View>
  );
}
