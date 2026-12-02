import { useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { CloudOff } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Glass } from "#shared/components/Glass";
import { Sheet } from "#shared/components/Sheet";
import { usePalette } from "#shared/hooks/usePalette";

const OFFLINE_BODY = ["deviceOnly", "clearing", "syncLater"] as const;

export function OfflineButton() {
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
        <Glass radius="full" className="size-11 items-center justify-center">
          <CloudOff size={20} strokeWidth={2.4} color={palette.fg} />
          <View
            pointerEvents="none"
            className="absolute top-[7px] right-[7px] size-3 rounded-full border-2 border-canvas bg-warning"
          />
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
