import { useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { CloudOff, Info } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { Sheet } from "#shared/components/Sheet";
import { usePalette } from "#shared/hooks/usePalette";

const OFFLINE_BODY = ["deviceOnly", "clearing", "syncLater"] as const;

export function OfflineBadge() {
  const palette = usePalette();
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("offlineMode.infoLabel")}
        onPress={() => setOpen(true)}
        className="active:opacity-80"
      >
        <Glass radius="full" className="min-h-11 flex-row items-center gap-1.5 px-3.5">
          <CloudOff size={16} strokeWidth={2.4} color={palette.fgMuted} />
          <Text className="text-sm font-semibold text-fg-muted">{t("offlineMode.label")}</Text>
          <Info size={16} strokeWidth={2.4} color={palette.fgMuted} />
        </Glass>
      </Pressable>

      <Sheet open={open} title={t("offlineMode.title")} onClose={() => setOpen(false)}>
        {OFFLINE_BODY.map((key) => (
          <Text key={key} className={cn(text({ variant: "muted" }), "text-md")}>
            {t(`offlineMode.body.${key}`)}
          </Text>
        ))}
      </Sheet>
    </>
  );
}
