import { useOverview } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { cn, text } from "@tsepi/theme/recipes";
import { ArrowLeftRight, Plus, UserPlus, X } from "lucide-react";
import { useRef } from "react";
import { Glass } from "#shared/components/Glass";
import { Money } from "#shared/components/Money";
import { PillButton } from "#shared/components/PillButton";
import { Tile } from "#shared/components/Tile";
import { SettleUpForm } from "#shared/components/SettleUpForm";
import { href, navigate, type GroupFocus } from "#shared/utils/routes";
import { ActivityRow } from "../components/ActivityRow";
import { GroupCard } from "../components/GroupCard";

const STATUS_CLASS = {
  owed: "border-positive/30 bg-positive-soft text-positive",
  owes: "border-negative/30 bg-negative/10 text-negative",
  settled: "border-glass-border bg-glass text-fg-muted",
} as const;

export function HomePage() {
  const overview = useOverview({ activityLimit: 5 });
  const t = useT();
  const picker = useRef<HTMLDialogElement>(null);
  const pickerFocus = useRef<GroupFocus>("add");
  const settleRef = useRef<HTMLHeadingElement>(null);
  const { net, groups, activity, toSettle } = overview;
  const unpicked = groups.filter((g) => g.myBalanceCents === null).length;

  const toGroup = (focus: GroupFocus) => {
    if (groups.length === 1) return navigate(href.group(groups[0]!.id, focus));
    pickerFocus.current = focus;
    picker.current?.showModal();
  };

  return (
    <>
      <Glass
        as="section"
        radius="2xl"
        aria-labelledby="net-label"
        className="flex-row flex-wrap items-end justify-between gap-7 p-6 sm:p-8"
      >
        <div className="flex flex-col gap-2.5">
          <span id="net-label" className="text-md font-medium text-fg-muted">
            {t("overview.netAcross", { count: net.groupCount })}
          </span>
          <Money cents={net.cents} signed hero size="clamp(48px, 14vw, 72px)" />
          <span
            className={cn(
              "mt-1.5 self-start rounded-full border px-3.5 py-1.5 text-sm font-semibold",
              STATUS_CLASS[net.status],
            )}
          >
            {t(`overview.status.${net.status}`)}
          </span>
          {unpicked > 0 && (
            <span className={text({ variant: "caption" })}>
              {t("overview.unpicked", { count: unpicked })}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <PillButton
            intent="primary"
            icon={Plus}
            label={t("home.actions.addExpense")}
            onClick={() => toGroup("add")}
          />
          <PillButton
            icon={ArrowLeftRight}
            label={t("home.actions.settleUp")}
            onClick={() => {
              settleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              settleRef.current?.focus({ preventScroll: true });
            }}
          />
          <PillButton
            icon={UserPlus}
            label={t("home.actions.newGroup")}
            onClick={() => navigate(href.new)}
          />
        </div>
      </Glass>

      <section aria-labelledby="groups-heading" className="flex flex-col gap-3.5">
        <h2 id="groups-heading" className="text-lg font-bold">
          {t("home.groups")}
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-4">
          {groups.map((g) => (
            <li key={g.id} className="flex">
              <GroupCard group={g} />
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] items-start gap-4">
        <Glass as="section" aria-labelledby="activity-heading" className="px-5 py-2">
          <h2 id="activity-heading" className="pt-3.5 pb-1.5 text-lg font-bold">
            {t("home.recentActivity")}
          </h2>
          {activity.length === 0 ? (
            <p className={text({ variant: "muted", class: "pb-4" })}>{t("home.activityEmpty")}</p>
          ) : (
            <ul>
              {activity.map((a, i) => (
                <ActivityRow key={a.id} item={a} first={i === 0} />
              ))}
            </ul>
          )}
        </Glass>

        <Glass as="section" aria-labelledby="settle-heading" className="gap-3.5 px-5 py-5.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="settle-heading"
              ref={settleRef}
              tabIndex={-1}
              className="scroll-mt-6 text-lg font-bold"
            >
              {t("home.toSettle")}
            </h2>
            <span className="text-sm text-fg-muted">
              {t("home.transfers", { count: toSettle.length })}
            </span>
          </div>
          {toSettle.length === 0 ? (
            <p className={text({ variant: "muted" })}>{t("home.settleEmpty")}</p>
          ) : (
            <SettleUpForm
              transfers={toSettle.map((s) => ({
                groupId: s.groupId,
                from: s.fromId,
                to: s.toId,
                amountCents: s.amountCents,
                caption: s.groupName,
              }))}
            />
          )}
        </Glass>
      </div>

      <dialog
        ref={picker}
        aria-labelledby="picker-heading"
        className="m-auto w-[min(400px,calc(100%-32px))] bg-transparent p-0 text-fg backdrop:bg-scrim"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <Glass strong className="gap-2 p-5 no-backdrop:bg-surface">
          <div className="flex items-center justify-between">
            <h2 id="picker-heading" className="text-lg font-bold">
              {t("home.whichGroup")}
            </h2>
            <button
              type="button"
              aria-label={t("common.close")}
              className="flex size-11 items-center justify-center rounded-full hover:bg-glass"
              onClick={() => picker.current?.close()}
            >
              <X size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>
          <ul className="flex flex-col">
            {groups.map((g) => (
              <li key={g.id}>
                <a
                  href={href.group(g.id, pickerFocus.current)}
                  onClick={() => picker.current?.close()}
                  className="flex min-h-11 items-center gap-3 rounded-[14px] px-2 py-2 hover:bg-glass"
                >
                  <Tile size={32} color={swatchAt(g.swatchIndex)}>
                    {g.initials}
                  </Tile>
                  <span className="flex-1 font-semibold">{g.name}</span>
                  <span className="text-sm text-fg-muted">
                    {t("group.memberCount", { count: g.memberCount })}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Glass>
      </dialog>
    </>
  );
}
