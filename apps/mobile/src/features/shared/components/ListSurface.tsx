import { cn } from "@tsepi/theme/recipes";
import type { ReactNode } from "react";
import { View } from "react-native";

const OVERLAY_ABOVE_SWIPEABLE_ROW = { zIndex: 1 } as const;

export function ListSurface({
  index,
  count,
  divider,
  className,
  children,
}: {
  index: number;
  count: number;
  divider?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const first = index === 0;
  const last = index === count - 1;
  const radius = cn(first && "rounded-t-xl", last && "rounded-b-xl");
  return (
    <View className={cn("bg-surface px-4", radius, first && "pt-1", last && "pb-1", className)}>
      {children}
      {divider && !first && (
        <View
          pointerEvents="none"
          className="absolute top-0 right-4 left-4 h-px bg-glass-divider"
          style={OVERLAY_ABOVE_SWIPEABLE_ROW}
        />
      )}
      <View
        pointerEvents="none"
        style={OVERLAY_ABOVE_SWIPEABLE_ROW}
        className={cn(
          "absolute inset-0 border-x border-border",
          radius,
          first && "border-t",
          last && "border-b",
        )}
      />
    </View>
  );
}
