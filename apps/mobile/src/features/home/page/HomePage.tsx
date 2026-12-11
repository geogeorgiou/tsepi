import { balanceWord } from "@tsepi/core";
import { useTsepi, useHydrated, useOverview } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { balance, balanceTone, cn, text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, Plus, UserPlus, X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { ActionButton } from "#shared/components/ActionButton";
import { ActivityRow } from "#shared/components/ActivityRow";
import { Card } from "#shared/components/Card";
import { DeleteGroupForm } from "#shared/components/DeleteGroupForm";
import { Glass } from "#shared/components/Glass";
import { H2 } from "#shared/components/H2";
import { Mark } from "#shared/components/Mark";
import { Money } from "#shared/components/Money";
import { Muted } from "#shared/components/Muted";
import { Sheet } from "#shared/components/Sheet";
import { useFloatingBar } from "#shared/hooks/useFloatingBar";
import { usePalette } from "#shared/hooks/usePalette";
import type { GroupIntent } from "#shared/types";
import { LanguageButton } from "../components/LanguageButton";
import { NewGroupForm } from "../components/NewGroupForm";
import { DeviceStorageButton } from "../components/DeviceStorageButton";

const STATUS = {
  owed: {
    pill: "border border-positive bg-positive-soft",
    tone: "text-positive",
  },
  owes: { pill: "border border-glass-border", tone: "text-negative" },
  settled: { pill: "border border-glass-border", tone: "text-fg-muted" },
} as const;

const SHEET_TITLE = {
  new: "newGroup.title",
  add: "home.addToWhichGroup",
  settle: "home.settleWhichGroup",
} as const;

const CORNER_BUTTON_HALF = 44 / 2;
const CARD_RADIUS_XL = 24;
const CORNER_ARC_INSET = Math.round(CARD_RADIUS_XL * (1 - Math.SQRT1_2));
const CORNER_BUTTON_POSITION = { top: CORNER_ARC_INSET, right: CORNER_ARC_INSET } as const;
const CARD_CONTAINING_CORNER_BUTTON_TOUCHES = {
  paddingTop: CORNER_BUTTON_HALF,
  paddingRight: CORNER_BUTTON_HALF,
  marginTop: -CORNER_BUTTON_HALF,
  marginRight: -CORNER_BUTTON_HALF,
} as const;

type SheetKind = "new" | GroupIntent | "delete";

export interface HomePageProps {
  onOpen: (groupId: string, intent?: GroupIntent) => void;
}

export function HomePage({ onOpen }: HomePageProps) {
  const ready = useHydrated();
  const empty = useTsepi((s) => s.groups.length === 0);
  const overview = useOverview({ activityLimit: 3 });
  const t = useT();
  const { contentPadding } = useFloatingBar();
  const palette = usePalette();
  const [sheetContent, setSheetContent] = useState<SheetKind>("new");
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<{ id: string; name: string } | null>(null);

  const show = (kind: SheetKind) => {
    setSheetContent(kind);
    setOpen(true);
  };

  if (!ready) return null;

  const status = STATUS[overview.net.status];

  const askDelete = (g: { id: string; name: string }) => {
    setTarget({ id: g.id, name: g.name });
    show("delete");
  };

  const sheetTitle =
    sheetContent === "delete" ? t("group.deleteDialog.heading") : t(SHEET_TITLE[sheetContent]);

  const quick = (intent: GroupIntent) => {
    const only = overview.groups.length === 1 ? overview.groups[0] : undefined;
    if (only) onOpen(only.id, intent);
    else show(intent);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerClassName="gap-6 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: contentPadding }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="min-h-11 flex-row items-center gap-2.5">
          <Mark size={36} radius={24} />
          <Text className="flex-1 text-lg font-bold tracking-tight text-fg">Tsepi</Text>
          <View className="flex-row gap-2">
            <DeviceStorageButton />
            <LanguageButton />
          </View>
        </View>

        {empty ? (
          <Card>
            <H2>{t("home.firstGroup.title")}</H2>
            <Muted>{t("home.firstGroup.body")}</Muted>
            <NewGroupForm onCreated={(id) => onOpen(id)} />
          </Card>
        ) : (
          <>
            <View className="items-center gap-1.5 pt-3">
              <Text className={text({ variant: "label" })}>
                {t("overview.netAcross", { count: overview.net.groupCount })}
              </Text>
              <Money cents={overview.net.cents} signed hero />
              <View className={cn("mt-2 rounded-full px-3.5 py-1.5", status.pill)}>
                <Text className={cn("text-sm font-semibold", status.tone)}>
                  {t(`overview.status.${overview.net.status}`)}
                </Text>
              </View>
              {overview.net.groupCount === 0 && (
                <Muted className="mt-1 text-center">{t("overview.noneCounted")}</Muted>
              )}
            </View>

            <View className="flex-row justify-around">
              <ActionButton
                icon={Plus}
                label={t("home.actions.add")}
                onPress={() => quick("add")}
              />
              <ActionButton
                icon={ArrowLeftRight}
                label={t("home.actions.settle")}
                onPress={() => quick("settle")}
              />
              <ActionButton
                icon={UserPlus}
                label={t("home.actions.newGroup")}
                onPress={() => show("new")}
              />
            </View>

            <View className="gap-3">
              <H2>{t("home.groups")}</H2>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="-mx-5 -mt-6"
                contentContainerClassName="gap-4 px-5 pt-6"
              >
                {overview.groups.map((g) => (
                  <View key={g.id} style={CARD_CONTAINING_CORNER_BUTTON_TOUCHES}>
                    <Pressable
                      onPress={() => onOpen(g.id)}
                      accessibilityRole="button"
                      accessibilityActions={[{ name: "delete", label: t("group.deleteGroup") }]}
                      onAccessibilityAction={(e) => {
                        if (e.nativeEvent.actionName === "delete") askDelete(g);
                      }}
                      className="active:opacity-85"
                    >
                      <Glass className="h-37 w-39 justify-between p-3.5">
                        <View
                          className="size-9 items-center justify-center rounded-md"
                          style={{ backgroundColor: swatchAt(g.swatchIndex) }}
                        >
                          <Text className="text-sm font-bold text-on-swatch">{g.initials}</Text>
                        </View>
                        <View className="gap-0.5">
                          <Text className={text({ variant: "strong" })} numberOfLines={1}>
                            {g.name}
                          </Text>
                          <Text className={text({ variant: "caption" })} numberOfLines={1}>
                            {t("group.memberCount", { count: g.memberCount })} ·{" "}
                            <Money cents={g.totalCents} currency={g.currency} />
                          </Text>
                          {g.myBalanceCents === null ? (
                            <Text className="mt-1 text-sm font-semibold text-primary">
                              {t("home.pickWhoYouAre")}
                            </Text>
                          ) : (
                            <View>
                              <Text
                                className={balance({
                                  tone: balanceTone(g.myBalanceCents),
                                  class: "font-bold",
                                })}
                                numberOfLines={1}
                              >
                                <Money cents={g.myBalanceCents} currency={g.currency} signed />
                              </Text>
                              <Text
                                className={balance({
                                  tone: balanceTone(g.myBalanceCents),
                                  class: "mt-0 text-xs font-medium",
                                })}
                              >
                                {t(`balance.${balanceWord(g.myBalanceCents, true)}`)}
                              </Text>
                            </View>
                          )}
                        </View>
                      </Glass>
                    </Pressable>
                    <Pressable
                      onPress={() => askDelete(g)}
                      accessibilityRole="button"
                      accessibilityLabel={t("group.deleteGroupLabel", { name: g.name })}
                      style={CORNER_BUTTON_POSITION}
                      className="absolute size-11 items-center justify-center active:opacity-60"
                    >
                      <View className="size-6 items-center justify-center rounded-full border border-glass-border bg-surface">
                        <X size={12} strokeWidth={2.8} color={palette.fg} />
                      </View>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            </View>

            {overview.activity.length > 0 && (
              <View className="gap-3">
                <H2>{t("home.recentActivity")}</H2>
                <Glass className="px-4 py-1.5">
                  {overview.activity.map((a, i) => (
                    <ActivityRow
                      key={a.id}
                      item={a}
                      first={i === 0}
                      onPress={() => onOpen(a.groupId)}
                    />
                  ))}
                </Glass>
              </View>
            )}
          </>
        )}
      </ScrollView>

      <Sheet
        open={open}
        title={sheetTitle}
        centerTitle={sheetContent === "delete"}
        onClose={() => setOpen(false)}
      >
        {sheetContent === "delete" ? (
          target && (
            <DeleteGroupForm
              groupId={target.id}
              onCancel={() => setOpen(false)}
              onDeleted={() => setOpen(false)}
            />
          )
        ) : sheetContent === "new" ? (
          <NewGroupForm
            onCreated={(id) => {
              setOpen(false);
              onOpen(id);
            }}
          />
        ) : (
          <View>
            {overview.groups.map((g, i) => (
              <Pressable
                key={g.id}
                accessibilityRole="button"
                onPress={() => {
                  setOpen(false);
                  onOpen(g.id, sheetContent);
                }}
                className={cn(
                  "min-h-14 flex-row items-center gap-3 py-2.5 active:opacity-80",
                  i > 0 && "border-t border-glass-divider",
                )}
              >
                <View
                  className="size-9 items-center justify-center rounded-md"
                  style={{ backgroundColor: swatchAt(g.swatchIndex) }}
                >
                  <Text className="text-sm font-bold text-on-swatch">{g.initials}</Text>
                </View>
                <Text className={text({ variant: "strong", class: "flex-1" })}>{g.name}</Text>
                {g.myBalanceCents !== null && (
                  <View className="items-end">
                    <Text
                      className={balance({ tone: balanceTone(g.myBalanceCents), class: "mt-0" })}
                    >
                      <Money cents={g.myBalanceCents} currency={g.currency} signed />
                    </Text>
                    <Text
                      className={balance({
                        tone: balanceTone(g.myBalanceCents),
                        class: "mt-0 text-xs font-medium",
                      })}
                    >
                      {t(`balance.${balanceWord(g.myBalanceCents, true)}`)}
                    </Text>
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </Sheet>
    </KeyboardAvoidingView>
  );
}
