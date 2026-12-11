import { useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { Info } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { PrivacyLink } from "#shared/components/PrivacyLink";
import { Sheet } from "#shared/components/Sheet";
import { usePalette } from "#shared/hooks/usePalette";

const BODY = ["deviceOnly", "clearing"] as const;

export function DeviceStorageButton() {
  const palette = usePalette();
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("deviceStorage.infoLabel")}
        onPress={() => setOpen(true)}
        className="active:opacity-80"
      >
        <Glass radius="full" className="size-11 items-center justify-center">
          <Info size={20} strokeWidth={2.4} color={palette.fg} />
        </Glass>
      </Pressable>

      <Sheet open={open} title={t("deviceStorage.title")} onClose={() => setOpen(false)}>
        {BODY.map((key) => (
          <Text key={key} className={cn(text({ variant: "muted" }), "text-md")}>
            {t(`deviceStorage.body.${key}`)}
          </Text>
        ))}
        <PrivacyLink className="self-start" />
      </Sheet>
    </>
  );
}
