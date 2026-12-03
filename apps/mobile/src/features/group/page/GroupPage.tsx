import { type Id } from "@tsepi/core";
import { useTsepiActions, useGroup } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, Plus } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { DeleteGroupForm } from "#shared/components/DeleteGroupForm";
import { Glass } from "#shared/components/Glass";
import { Muted } from "#shared/components/Muted";
import { Sheet } from "#shared/components/Sheet";
import { SettleUpForm } from "#shared/components/SettleUpForm";
import { useFloatingBar } from "#shared/hooks/useFloatingBar";
import { usePalette } from "#shared/hooks/usePalette";
import type { GroupIntent } from "#shared/types";
import { listSurface } from "#shared/utils/listSurface";
import { AddExpenseForm } from "../components/AddExpenseForm";
import { ExpenseRow } from "../components/ExpenseRow";
import { GroupHeader } from "../components/GroupHeader";
import { GroupOptionsForm } from "../components/GroupOptionsForm";
import { PeopleForm } from "../components/PeopleForm";

type SheetKind = "add" | "settle" | "options" | "people" | "delete";

const SHEET_TITLE = {
  add: "group.addExpense",
  settle: "group.settleUp",
  options: "group.options",
  people: "group.people",
} as const satisfies Record<Exclude<SheetKind, "delete">, string>;

export interface GroupPageProps {
  groupId: string;
  intent?: GroupIntent;
  onBack: () => void;
}

export function GroupPage({ groupId, intent, onBack }: GroupPageProps) {
  const actions = useTsepiActions();
  const { group, summary } = useGroup(groupId);
  const palette = usePalette();
  const bar = useFloatingBar();
  const t = useT();

  const [sheetContent, setSheetContent] = useState<SheetKind>(intent ?? "add");
  const [open, setOpen] = useState(intent !== undefined);

  if (!group || !summary) return null;

  const show = (kind: SheetKind) => {
    setSheetContent(kind);
    setOpen(true);
  };
  const cur = group.currency;
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  const who = (id: Id) => (id === group.meId ? null : nameOf(id));
  const expenseTotal = group.expenses.length;

  return (
    <View className="flex-1">
      <FlatList
        data={group.expenses}
        keyExtractor={(e) => e.id}
        renderItem={({ item, index }) => (
          <View className={listSurface(index, expenseTotal)}>
            <ExpenseRow
              expense={item}
              currency={cur}
              first={index === 0}
              who={who}
              onDelete={() => actions.deleteExpense(groupId, item.id)}
            />
          </View>
        )}
        contentContainerClassName="px-5 pt-4"
        contentContainerStyle={{ paddingBottom: bar.contentPadding }}
        keyboardShouldPersistTaps="handled"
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
          <View className={listSurface(0, 1)}>
            <Muted className="py-4">{t("group.emptyTap")}</Muted>
          </View>
        }
        ListFooterComponent={
          expenseTotal > 0 ? (
            <Text className={text({ variant: "caption", class: "mt-2 px-1" })}>
              {t("group.longPressHint")}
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
        title={
          sheetContent === "delete" ? t("group.deleteDialog.heading") : t(SHEET_TITLE[sheetContent])
        }
        centerTitle={sheetContent === "delete"}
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
