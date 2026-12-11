import { useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { ChevronLeft, Info } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { PrivacyLink } from "#shared/components/PrivacyLink";
import { PrivacyPolicy } from "#shared/components/PrivacyPolicy";
import { Sheet } from "#shared/components/Sheet";
import { usePalette } from "#shared/hooks/usePalette";

const BODY = ["deviceOnly", "clearing"] as const;

type Shown = "storage" | "privacy" | null;

export function DeviceStorageButton() {
  const palette = usePalette();
  const t = useT();
  const [view, setView] = useState<Shown>(null);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("deviceStorage.infoLabel")}
        onPress={() => setView("storage")}
        className="active:opacity-80"
      >
        <Glass radius="full" className="size-11 items-center justify-center">
          <Info size={20} strokeWidth={2.4} color={palette.fg} />
        </Glass>
      </Pressable>

      <Sheet
        open={view !== null}
        title={t(view === "privacy" ? "privacy.title" : "deviceStorage.title")}
        onClose={() => setView(null)}
      >
        {view === "privacy" ? (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => setView("storage")}
              hitSlop={8}
              className="min-h-11 flex-row items-center gap-1 self-start active:opacity-70"
            >
              <ChevronLeft size={18} strokeWidth={2.4} color={palette.primary} />
              <Text className={text({ variant: "link", class: "text-sm" })}>
                {t("privacy.back")}
              </Text>
            </Pressable>
            <PrivacyPolicy />
          </>
        ) : (
          <>
            {BODY.map((key) => (
              <Text key={key} className={cn(text({ variant: "muted" }), "text-md")}>
                {t(`deviceStorage.body.${key}`)}
              </Text>
            ))}
            <PrivacyLink className="self-start" onPress={() => setView("privacy")} />
          </>
        )}
      </Sheet>
    </>
  );
}
