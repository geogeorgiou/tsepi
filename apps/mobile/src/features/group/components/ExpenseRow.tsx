import { type Expense, type Id, myCashFlow } from "@tsepi/core";
import { type Party, useT } from "@tsepi/i18n";
import { cn, text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, Trash2 } from "lucide-react-native";
import { useRef } from "react";
import { Pressable, Text, View } from "react-native";
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { type SharedValue, useAnimatedReaction } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Money } from "#shared/components/Money";
import { usePalette } from "#shared/hooks/usePalette";
import { haptics } from "#shared/utils/haptics";
import { useExpenseText } from "../hooks/useExpenseText";
import { CategoryTile } from "./CategoryTile";

const LIST_SURFACE_PADDING_X = 16;
const PILL_GAP = 8;
const PILL_WIDTH = 60;
const ACTION_WIDTH = PILL_GAP + PILL_WIDTH + LIST_SURFACE_PADDING_X;

export interface ExpenseRowProps {
  expense: Expense;
  currency: string;
  meId: Id | undefined;
  who: (id: Id) => Party;
  onAskDelete: () => void;
  onSwipeOpen?: (row: SwipeableMethods) => void;
}

export function ExpenseRow({
  expense: e,
  currency,
  meId,
  who,
  onAskDelete,
  onSwipeOpen,
}: ExpenseRowProps) {
  const palette = usePalette();
  const t = useT();
  const swipeable = useRef<SwipeableMethods>(null);
  const { settlement, title, detail } = useExpenseText(who)(e);
  const mine = myCashFlow(e, meId);

  const askDelete = () => {
    swipeable.current?.close();
    onAskDelete();
  };

  return (
    <ReanimatedSwipeable
      ref={swipeable}
      friction={1.5}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight={false}
      containerStyle={{ marginHorizontal: -LIST_SURFACE_PADDING_X }}
      onSwipeableWillOpen={() => {
        if (swipeable.current) onSwipeOpen?.(swipeable.current);
      }}
      renderRightActions={(progress) => (
        <DeleteAction
          progress={progress}
          label={
            settlement
              ? t("expense.deleteSettlementLabel")
              : t("expense.deleteLabel", { name: title })
          }
          color={palette.onDanger}
          background={palette.danger}
          onPress={askDelete}
        />
      )}
    >
      <View
        accessible
        accessibilityActions={[{ name: "delete", label: t("common.delete") }]}
        onAccessibilityAction={(ev) => {
          if (ev.nativeEvent.actionName === "delete") askDelete();
        }}
        className="bg-surface px-4"
      >
        <View className="flex-row items-center gap-3 py-3">
          <CategoryTile category={e.category}>
            {settlement ? (
              <ArrowLeftRight size={18} strokeWidth={2.6} color={palette.positive} />
            ) : undefined}
          </CategoryTile>
          <View className="flex-1 gap-0.5">
            <Text className={text({ variant: "strong" })} numberOfLines={1}>
              {title}
            </Text>
            <Text className={text({ variant: "caption" })} numberOfLines={1}>
              {detail}
            </Text>
          </View>
          <Money
            cents={mine ?? e.amountCents}
            currency={currency}
            signed={mine !== null}
            className={cn(
              "text-md font-bold",
              mine === null ? "text-fg" : mine > 0 ? "text-positive" : "text-negative",
            )}
          />
        </View>
      </View>
    </ReanimatedSwipeable>
  );
}

function DeleteAction({
  progress,
  label,
  color,
  background,
  onPress,
}: {
  progress: SharedValue<number>;
  label: string;
  color: string;
  background: string;
  onPress: () => void;
}) {
  useAnimatedReaction(
    () => progress.value >= 1,
    (revealed, was) => {
      if (revealed && was === false) scheduleOnRN(haptics.reveal);
    },
  );

  return (
    <View
      style={{
        width: ACTION_WIDTH,
        paddingLeft: PILL_GAP,
        paddingRight: LIST_SURFACE_PADDING_X,
        paddingVertical: PILL_GAP,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        className="flex-1 items-center justify-center rounded-xl active:opacity-80"
        style={{ backgroundColor: background }}
      >
        <Trash2 size={22} strokeWidth={2.4} color={color} />
      </Pressable>
    </View>
  );
}
