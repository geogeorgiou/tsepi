import { balanceWord, categorySwatchIndex, rankCategories, shareText, type Id } from "@tsepi/core";
import { useTsepiActions, useGroup } from "@tsepi/core/react";
import { Trans, useCategoryLabel, useT, useTransferText } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { cn, row, text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, ChevronLeft, Plus } from "lucide-react";
import { useEffect } from "react";
import { Avatar } from "#shared/components/Avatar";
import { Button } from "#shared/components/Button";
import { Chip } from "#shared/components/Chip";
import { Glass } from "#shared/components/Glass";
import { Money } from "#shared/components/Money";
import { PillButton } from "#shared/components/PillButton";
import { href, type GroupFocus } from "#shared/utils/routes";
import { AddExpense } from "../components/AddExpense";
import { AvatarStack } from "../components/AvatarStack";
import { Card } from "../components/Card";
import { CategoryTile } from "../components/CategoryTile";
import { ExpenseRow } from "../components/ExpenseRow";
import { OptionsMenu } from "../components/OptionsMenu";
import { People } from "../components/People";
import { ADD_ID, reveal, SETTLE_ID } from "../utils/reveal";

const pill = "rounded-full px-3 py-1.5 text-sm";

const tone = (cents: number) =>
  cents > 0 ? "text-positive" : cents < 0 ? "text-negative" : "text-fg-muted";

export interface GroupPageProps {
  groupId: string;
  focus?: GroupFocus;
}

export function GroupPage({ groupId, focus }: GroupPageProps) {
  const actions = useTsepiActions();
  const t = useT();
  const categoryLabel = useCategoryLabel();
  const transfer = useTransferText();
  const { group, summary } = useGroup(groupId);

  useEffect(() => {
    if (focus) reveal(focus === "add" ? ADD_ID : SETTLE_ID);
  }, [focus]);

  if (!group || !summary) return null;

  const cur = group.currency;
  const nameOf = (id: Id) => group.members.find((m) => m.id === id)?.name ?? "?";
  const who = (id: Id) => (id === group.meId ? null : nameOf(id));
  const mine = summary.members.find((m) => m.member.id === group.meId);
  const setMe = (memberId: Id) => actions.setMe(groupId, memberId);
  const spending = group.expenses.filter((e) => e.kind !== "settlement").length;
  const categorySwatch = (c: string) => swatchAt(categorySwatchIndex(group, c));
  const categories = rankCategories(summary);
  const showCategories = group.trackCategories && categories.length > 0;

  return (
    <div className="mx-auto grid w-full max-w-[720px] items-start gap-4 @min-[960px]:max-w-none @min-[960px]:grid-cols-[minmax(0,1fr)_minmax(320px,380px)] @min-[960px]:gap-6">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <a href={href.home} aria-label={t("group.back")} className="shrink-0 rounded-full">
            <Glass radius="full" className="size-11 items-center justify-center">
              <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
            </Glass>
          </a>
          <AvatarStack members={group.members} />
          <OptionsMenu group={group} />
        </div>

        <div className="flex flex-col gap-1 px-1 pt-2 pb-1">
          <h1 className="text-sm font-medium text-fg-muted">
            {group.name} · {t("group.expenseCount", { count: spending })}
          </h1>
          <Money cents={summary.totalCents} currency={cur} hero size="clamp(44px, 11vw, 56px)" />
          {mine && (
            <div className={row({ wrap: true, class: "mt-2.5" })}>
              {mine.balanceCents === 0 ? (
                <span
                  className={cn(
                    pill,
                    "border border-glass-border bg-glass font-bold text-fg-muted",
                  )}
                >
                  {t("group.mine.settled")}
                </span>
              ) : mine.balanceCents > 0 ? (
                <span className={cn(pill, "bg-positive-soft font-bold text-positive")}>
                  <Trans
                    i18nKey="group.mine.getBack"
                    components={{ amount: <Money cents={mine.balanceCents} currency={cur} /> }}
                  />
                </span>
              ) : (
                <span
                  className={cn(
                    pill,
                    "border border-glass-border bg-glass font-bold text-negative",
                  )}
                >
                  <Trans
                    i18nKey="group.mine.owe"
                    components={{ amount: <Money cents={-mine.balanceCents} currency={cur} /> }}
                  />
                </span>
              )}
              <span className={cn(pill, "border border-glass-border bg-glass font-semibold")}>
                <Trans
                  i18nKey="group.mine.share"
                  components={{ amount: <Money cents={mine.shareCents} currency={cur} /> }}
                />
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2.5 @min-[960px]:hidden">
          <PillButton
            icon={ArrowLeftRight}
            label={t("group.settleUp")}
            className="h-14 flex-1 text-md"
            onClick={() => reveal(SETTLE_ID)}
          />
          <PillButton
            intent="primary"
            icon={Plus}
            label={t("group.addExpense")}
            className="h-14 flex-1 text-md"
            onClick={() => reveal(ADD_ID)}
          />
        </div>

        {!mine && group.members.length > 0 && (
          <Glass as="section" className="gap-2 p-4">
            <h2 className="text-md font-bold">{t("group.whoAreYou.title")}</h2>
            <p className={text({ variant: "muted" })}>{t("group.whoAreYou.body")}</p>
            <div className={row({ wrap: true })}>
              {group.members.map((m) => (
                <Chip key={m.id} label={m.name} onClick={() => setMe(m.id)} />
              ))}
            </div>
          </Glass>
        )}

        <ul
          aria-label={t("group.balances")}
          className="-mx-1 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1"
        >
          {summary.members.map((m) => {
            const word = t(`balance.${balanceWord(m.balanceCents, m.member.id === group.meId)}`);
            return (
              <li key={m.member.id} className="flex w-[calc((100%-20px)/3)] shrink-0 snap-start">
                <Glass radius="lg" className="min-w-0 flex-1 gap-1.5 p-3">
                  <Avatar name={m.member.name} size={28} />
                  <span className="truncate text-sm font-semibold">
                    {who(m.member.id) ?? t("common.you")}
                  </span>
                  <span className="truncate text-xs text-fg-muted">
                    <Trans
                      i18nKey="group.memberPaid"
                      components={{ amount: <Money cents={m.paidCents} currency={cur} /> }}
                    />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-xs text-fg-muted">{word}</span>
                    <Money
                      cents={m.balanceCents}
                      currency={cur}
                      signed
                      className={cn("text-sm font-bold", tone(m.balanceCents))}
                    />
                  </span>
                </Glass>
              </li>
            );
          })}
        </ul>

        {showCategories && (
          <Card
            title={t("group.categories.title")}
            aside={t("group.categories.count", { count: categories.length })}
          >
            <ul aria-label={t("group.categories.label")} className="flex flex-col">
              {categories.map((c, i) => (
                <li
                  key={c.category}
                  className={cn(
                    "flex items-center gap-3 py-2.5",
                    i > 0 && "border-t border-glass-divider",
                  )}
                >
                  <CategoryTile category={c.category} />
                  <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate">
                        <span className="text-[15px] font-semibold text-fg">
                          {categoryLabel(c.category)}
                        </span>{" "}
                        <span className="text-[13px] font-medium text-fg-muted">
                          · {shareText(c)}
                        </span>
                      </span>
                      <Money
                        cents={c.totalCents}
                        currency={cur}
                        className="text-[15px] font-bold text-fg"
                      />
                    </div>
                    <div aria-hidden="true" className="h-1.5 rounded-full bg-fg/8">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${c.barRatio * 100}%`,
                          background: categorySwatch(c.category),
                        }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Glass as="section" aria-labelledby="expenses-heading" className="px-4 py-1">
          <h2 id="expenses-heading" className="sr-only">
            {t("group.expenses")}
          </h2>
          {group.expenses.length === 0 ? (
            <p className={text({ variant: "muted", class: "py-4" })}>{t("group.empty")}</p>
          ) : (
            <ul>
              {group.expenses.map((e, i) => (
                <ExpenseRow
                  key={e.id}
                  expense={e}
                  first={i === 0}
                  currency={cur}
                  who={who}
                  onDelete={() => actions.deleteExpense(groupId, e.id)}
                />
              ))}
            </ul>
          )}
        </Glass>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <AddExpense group={group} />

        <Card id={SETTLE_ID} title={t("group.settleUp")} className="scroll-mt-6">
          {summary.settlements.length === 0 ? (
            <p className={text({ variant: "muted" })}>{t("settlement.everyoneSquare")}</p>
          ) : (
            <ul className="flex flex-col">
              {summary.settlements.map((s) => {
                const toMe = s.to === group.meId;
                const fromMe = s.from === group.meId;
                const phrase = transfer("pays", who(s.from), who(s.to));
                return (
                  <li
                    key={`${s.from}-${s.to}`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-glass-divider py-3 first:border-t-0"
                  >
                    <Avatar name={nameOf(fromMe ? s.to : s.from)} size={36} />
                    <span className="min-w-32 flex-1 text-md font-semibold">{phrase}</span>
                    <Money
                      cents={s.amountCents}
                      currency={cur}
                      className={cn(
                        "text-md font-bold",
                        toMe && "text-positive",
                        fromMe && "text-negative",
                      )}
                    />
                    <Button
                      className="ml-auto rounded-full border-primary/40 bg-transparent px-4 text-sm text-primary hover:bg-nav-active"
                      aria-label={t("settlement.markPaidLabel", { phrase })}
                      onClick={() => actions.recordSettlement(groupId, s)}
                    >
                      {t("settlement.markPaid")}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <People group={group} onSetMe={setMe} />
      </div>
    </div>
  );
}
