import { OFFLINE_MODE } from "@tsepi/core";
import { cn, text } from "@tsepi/theme/recipes";
import { CloudOff, Info } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { Glass } from "#shared/components/Glass";
import { Sheet } from "#shared/components/Sheet";
import { usePalette } from "#shared/hooks/usePalette";

export function OfflineBadge() {
  const palette = usePalette();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={OFFLINE_MODE.infoLabel}
        onPress={() => setOpen(true)}
        className="active:opacity-80"
      >
        <Glass radius="full" className="min-h-11 flex-row items-center gap-1.5 px-3.5">
          <CloudOff size={16} strokeWidth={2.4} color={palette.fgMuted} />
          <Text className="text-sm font-semibold text-fg-muted">{OFFLINE_MODE.label}</Text>
          <Info size={16} strokeWidth={2.4} color={palette.fgMuted} />
        </Glass>
      </Pressable>

      <Sheet open={open} title={OFFLINE_MODE.title} onClose={() => setOpen(false)}>
        {OFFLINE_MODE.body.map((p) => (
          <Text key={p} className={cn(text({ variant: "muted" }), "text-md")}>
            {p}
          </Text>
        ))}
      </Sheet>
    </>
  );
}
