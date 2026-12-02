import {
  balanceWord,
  categorySwatchIndex,
  formatMoney,
  rankCategories,
  shareText,
  type Group,
  type GroupSummary,
  type Id,
} from "@tsepi/core";
import { useTsepiActions } from "@tsepi/core/react";
import { type Party, Trans, useCategoryLabel, useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { balanceTone, cn, row, text } from "@tsepi/theme/recipes";
import { ChevronLeft, Ellipsis } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";
import { Avatar } from "#shared/components/Avatar";
import { Card } from "#shared/components/Card";
import { Chip } from "#shared/components/Chip";
import { Glass } from "#shared/components/Glass";
import { H2 } from "#shared/components/H2";
import { IconButton } from "#shared/components/IconButton";
import { Money } from "#shared/components/Money";
import { Muted } from "#shared/components/Muted";
import { AvatarStack } from "./AvatarStack";
import { CategoryTile } from "./CategoryTile";

const pill = "rounded-full px-3 py-1.5";
const TONE = { positive: "text-positive", negative: "text-negative", settled: "text-fg-muted" };

export interface GroupHeaderProps {
  group: Group;
  summary: GroupSummary;
  who: (id: Id) => Party;
  onBack: () => void;
  onOptions: () => void;
}

export function GroupHeader({ group, summary, who, onBack, onOptions }: GroupHeaderProps) {
  const actions = useTsepiActions();
  const t = useT();
  const categoryLabel = useCategoryLabel();
  const spokenShare = (c: { percent: number; tiny: boolean }) =>
    c.tiny ? t("category.spokenShareTiny") : t("category.spokenShare", { percent: c.percent });
  const cur = group.currency;
  const categorySwatch = (c: string) => swatchAt(categorySwatchIndex(group, c));
  const mine = summary.members.find((m) => m.member.id === group.meId);
  const expenseCount = group.expenses.filter((e) => e.kind !== "settlement").length;
  const categories = rankCategories(summary);
  const manyMembers = summary.members.length > 3;

  const memberCards = summary.members.map((m) => {
    const tone = balanceTone(m.balanceCents);
    const word = t(`balance.${balanceWord(m.balanceCents, m.member.id === group.meId)}`);
    return (
      <Glass
        key={m.member.id}
        radius="lg"
        className={cn("gap-1.5 p-3", manyMembers ? "w-28" : "flex-1")}
      >
        <Avatar name={m.member.name} className="size-7" />
        <Text className="text-sm font-semibold text-fg" numberOfLines={1}>
          {who(m.member.id) ?? t("common.you")}
        </Text>
        <Text className={text({ variant: "caption" })} numberOfLines={1}>
          <Trans
            i18nKey="group.memberPaid"
            components={{ amount: <Money cents={m.paidCents} currency={cur} /> }}
          />
        </Text>
        <View>
          <Money
            cents={m.balanceCents}
            currency={cur}
            signed
            className={cn("text-sm font-bold", TONE[tone])}
          />
          <Text className={cn("text-xs font-medium", TONE[tone])}>{word}</Text>
        </View>
      </Glass>
    );
  });

  return (
    <View className="gap-4 pb-4">
      <View className="flex-row items-center justify-between">
        <IconButton icon={ChevronLeft} label={t("group.back")} onPress={onBack} />
        <AvatarStack members={group.members} />
        <IconButton icon={Ellipsis} label={t("group.options")} onPress={onOptions} />
      </View>

      <View className="gap-1 px-1 pt-2 pb-1">
        <Text className={text({ variant: "label" })}>
          {group.name} · {t("group.expenseCount", { count: expenseCount })}
        </Text>
        <Money cents={summary.totalCents} currency={cur} hero size={48} />
        {mine && (
          <View className={row({ wrap: true, class: "mt-2.5" })}>
            {mine.balanceCents === 0 ? (
              <View className={cn(pill, "border border-glass-border")}>
                <Text className="text-sm font-bold text-fg-muted">{t("group.mine.settled")}</Text>
              </View>
            ) : mine.balanceCents > 0 ? (
              <View className={cn(pill, "bg-positive-soft")}>
                <Text className="text-sm font-bold text-positive">
                  <Trans
                    i18nKey="group.mine.getBack"
                    components={{ amount: <Money cents={mine.balanceCents} currency={cur} /> }}
                  />
                </Text>
              </View>
            ) : (
              <View className={cn(pill, "border border-glass-border")}>
                <Text className="text-sm font-bold text-negative">
                  <Trans
                    i18nKey="group.mine.owe"
                    components={{ amount: <Money cents={-mine.balanceCents} currency={cur} /> }}
                  />
                </Text>
              </View>
            )}
            <View className={cn(pill, "border border-glass-border bg-glass")}>
              <Text className="text-sm font-semibold text-fg">
                <Trans
                  i18nKey="group.mine.share"
                  components={{ amount: <Money cents={mine.shareCents} currency={cur} /> }}
                />
              </Text>
            </View>
          </View>
        )}
      </View>

      {!mine && group.members.length > 0 && (
        <Card>
          <H2>{t("group.whoAreYou.title")}</H2>
          <Muted>{t("group.whoAreYou.body")}</Muted>
          <View className={row({ wrap: true })}>
            {group.members.map((m) => (
              <Chip key={m.id} label={m.name} onPress={() => actions.setMe(group.id, m.id)} />
            ))}
          </View>
        </Card>
      )}

      {manyMembers ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="-mx-5"
          contentContainerClassName="gap-2.5 px-5"
        >
          {memberCards}
        </ScrollView>
      ) : (
        summary.members.length > 0 && <View className="flex-row gap-2.5">{memberCards}</View>
      )}

      {group.trackCategories && categories.length > 0 && (
        <Glass className="gap-3 p-4">
          <View className={row({ between: true })}>
            <H2>{t("group.categories.title")}</H2>
            <Text className={text({ variant: "caption" })}>
              {t("group.categories.count", { count: categories.length })}
            </Text>
          </View>
          <View>
            {categories.map((c, i) => (
              <View
                key={c.category}
                accessible
                accessibilityLabel={`${categoryLabel(c.category)}, ${spokenShare(c)}, ${formatMoney(c.totalCents, cur)}`}
                className={cn(
                  "flex-row items-center gap-3 py-2.5",
                  i > 0 && "border-t border-glass-divider",
                )}
              >
                <CategoryTile category={c.category} />
                <View className="flex-1 gap-[7px]">
                  <View className="flex-row items-baseline justify-between gap-3">
                    <Text className="flex-1" numberOfLines={1}>
                      <Text className="text-[15px] font-semibold text-fg">
                        {categoryLabel(c.category)}
                      </Text>
                      <Text className="text-[13px] font-medium text-fg-muted">
                        {" "}
                        · {shareText(c)}
                      </Text>
                    </Text>
                    <Money
                      cents={c.totalCents}
                      currency={cur}
                      className="text-[15px] font-bold text-fg"
                    />
                  </View>
                  <View
                    importantForAccessibility="no-hide-descendants"
                    accessibilityElementsHidden
                    className="h-1.5 rounded-full bg-fg/8"
                  >
                    <View
                      className="h-full rounded-full"
                      style={{
                        width: `${c.barRatio * 100}%`,
                        backgroundColor: categorySwatch(c.category),
                      }}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </Glass>
      )}
    </View>
  );
}
