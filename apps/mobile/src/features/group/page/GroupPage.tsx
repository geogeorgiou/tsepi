import { type Id } from "@tsepi/core";
import { useGroup } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, Plus } from "lucide-react-native";
import { useRef, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import { DeleteGroupForm } from "#shared/components/DeleteGroupForm";
import { Glass } from "#shared/components/Glass";
import { ListSurface } from "#shared/components/ListSurface";
import { Muted } from "#shared/components/Muted";
import { Sheet } from "#shared/components/Sheet";
import { SettleUpForm } from "#shared/components/SettleUpForm";
import { useFloatingBar } from "#shared/hooks/useFloatingBar";
import { usePalette } from "#shared/hooks/usePalette";
import type { GroupIntent } from "#shared/types";
import { AddExpenseForm } from "../components/AddExpenseForm";
import { DeleteExpenseForm } from "../components/DeleteExpenseForm";
import { ExpenseRow } from "../components/ExpenseRow";
import { GroupHeader } from "../components/GroupHeader";
import { GroupOptionsForm } from "../components/GroupOptionsForm";
import { PeopleForm } from "../components/PeopleForm";

type SheetKind = "add" | "settle" | "options" | "people" | "delete" | "deleteExpense";

const SHEET_TITLE = {
  add: "group.addExpense",
  settle: "group.settleUp",
  options: "group.options",
  people: "group.people",
} as const satisfies Record<Exclude<SheetKind, "delete" | "deleteExpense">, string>;

export interface GroupPageProps {
  groupId: string;
  intent?: GroupIntent;
  onBack: () => void;
}

export function GroupPage({ groupId, intent, onBack }: GroupPageProps) {
  const { group, summary } = useGroup(groupId);
  const palette = usePalette();
  const bar = useFloatingBar();
  const t = useT();

  const [sheetContent, setSheetContent] = useState<SheetKind>(intent ?? "add");
  const [open, setOpen] = useState(intent !== undefined);
  const openRow = useRef<SwipeableMethods | null>(null);
  const [expenseId, setExpenseId] = useState<Id | null>(null);

  if (!group || !summary) return null;

  const show = (kind: SheetKind) => {
    setSheetContent(kind);
    setOpen(true);
  };
  const cur = group.currency;
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  const who = (id: Id) => (id === group.meId ? null : nameOf(id));
  const expenseTotal = group.expenses.length;
  const pendingDelete = group.expenses.find((e) => e.id === expenseId);
  const sheetTitle =
    sheetContent === "delete"
      ? t("group.deleteDialog.heading")
      : sheetContent === "deleteExpense"
        ? t(
            pendingDelete?.kind === "settlement"
              ? "expense.deleteSettlementConfirm"
              : "expense.deleteConfirm",
          )
        : t(SHEET_TITLE[sheetContent]);

  return (
    <View className="flex-1">
      <FlatList
        data={group.expenses}
        keyExtractor={(e) => e.id}
        renderItem={({ item, index }) => (
          <ListSurface index={index} count={expenseTotal} divider className="overflow-hidden">
            <ExpenseRow
              expense={item}
              currency={cur}
              meId={group.meId}
              who={who}
              onAskDelete={() => {
                setExpenseId(item.id);
                show("deleteExpense");
              }}
              onSwipeOpen={(row) => {
                if (openRow.current !== row) openRow.current?.close();
                openRow.current = row;
              }}
            />
          </ListSurface>
        )}
        contentContainerClassName="px-5 pt-4"
        contentContainerStyle={{ paddingBottom: bar.contentPadding }}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => openRow.current?.close()}
        ListHeaderComponent={
          <GroupHeader
            group={group}
            summary={summary}
            who={who}
            onBack={onBack}
            onOptions={() => show("options")}
          />
        }
        ListEmptyComponent={
          <ListSurface index={0} count={1}>
            <Muted className="py-4">{t("group.emptyTap")}</Muted>
          </ListSurface>
        }
        ListFooterComponent={
          expenseTotal > 0 ? (
            <Text className={text({ variant: "caption", class: "mt-2 px-1" })}>
              {t("group.swipeHint")}
            </Text>
          ) : undefined
        }
      />

      <View className="absolute right-5 left-5 flex-row gap-2.5" style={{ bottom: bar.bottom }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => show("settle")}
          className="flex-1 active:opacity-85"
        >
          <Glass strong radius="full" className="h-14 flex-row items-center justify-center gap-2">
            <ArrowLeftRight size={20} strokeWidth={2.4} color={palette.fg} />
            <Text className="text-md font-semibold text-fg">{t("group.settleUp")}</Text>
          </Glass>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => show("add")}
          className="h-14 flex-1 flex-row items-center justify-center gap-2 rounded-full bg-primary active:opacity-85"
        >
          <Plus size={20} strokeWidth={2.6} color={palette.onPrimary} />
          <Text className="text-md font-bold text-on-primary">{t("group.addExpense")}</Text>
        </Pressable>
      </View>

      <Sheet
        open={open}
        title={sheetTitle}
        centerTitle={sheetContent === "delete" || sheetContent === "deleteExpense"}
        onClose={() => setOpen(false)}
      >
        {sheetContent === "add" && <AddExpenseForm group={group} onAdded={() => setOpen(false)} />}

        {sheetContent === "settle" &&
          (summary.settlements.length === 0 ? (
            <Muted>{t("settlement.everyoneSquare")}</Muted>
          ) : (
            <SettleUpForm
              transfers={summary.settlements.map((s) => ({ groupId, ...s }))}
              onSquare={() => setOpen(false)}
            />
          ))}

        {sheetContent === "options" && (
          <GroupOptionsForm
            group={group}
            onPeople={() => setSheetContent("people")}
            onDelete={() => setSheetContent("delete")}
          />
        )}

        {sheetContent === "people" && <PeopleForm group={group} />}

        {sheetContent === "deleteExpense" && expenseId && (
          <DeleteExpenseForm
            group={group}
            expenseId={expenseId}
            onCancel={() => setOpen(false)}
            onDeleted={() => setOpen(false)}
          />
        )}

        {sheetContent === "delete" && (
          <DeleteGroupForm
            groupId={groupId}
            onCancel={() => setOpen(false)}
            onDeleted={() => {
              setOpen(false);
              onBack();
            }}
          />
        )}
      </Sheet>
    </View>
  );
}
