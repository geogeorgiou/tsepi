import { useTsepi, useHydrated, useOverview } from "@tsepi/core/react";
import { isLanguage, useT } from "@tsepi/i18n";
import { swatchAt } from "@tsepi/theme";
import { text } from "@tsepi/theme/recipes";
import { House, UserPlus } from "lucide-react";
import { useEffect } from "react";
import { GroupPage } from "#features/group";
import { HomePage, LanguageButton, NewGroupPage, DeviceStorageButton } from "#features/home";
import { Tile } from "#shared/components/Tile";
import { href, navigate, useRoute } from "#shared/utils/routes";
import { BrandMark } from "./components/BrandMark";
import { DeletedGroupNotice } from "./components/DeletedGroupNotice";
import { LanguageScreen } from "./components/LanguageScreen";
import { NavLink } from "./components/NavLink";
import { Orbs } from "./components/Orbs";
import { SideNav } from "./components/SideNav";

export function App() {
  const ready = useHydrated();
  const overview = useOverview();
  const route = useRoute();
  const t = useT();
  const empty = useTsepi((s) => s.groups.length === 0);
  const chosen = useTsepi((s) => isLanguage(s.language));
  const missing = useTsepi(
    (s) => route.page === "group" && !s.groups.some((g) => g.id === route.id),
  );

  useEffect(() => {
    if (ready && missing) navigate(href.home);
  }, [ready, missing]);

  const key = route.page === "group" ? `group/${route.id}` : route.page;
  useEffect(() => {
    scrollTo({ top: 0 });
  }, [key]);

  if (!ready) return null;

  if (!chosen) {
    return (
      <>
        <Orbs />
        <LanguageScreen />
      </>
    );
  }

  return (
    <>
      <Orbs />
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-6 p-4 lg:p-6">
        <SideNav>
          <BrandMark />
          <NavLink
            href={href.home}
            icon={House}
            label={t("nav.home")}
            active={route.page === "home"}
          />
          {overview.groups.length > 0 && (
            <span
              className={text({
                variant: "caption",
                class: "px-3 pt-4 pb-1 font-semibold max-[839px]:sr-only",
              })}
            >
              {t("nav.groups")}
            </span>
          )}
          {overview.groups.map((g) => (
            <NavLink
              key={g.id}
              href={href.group(g.id)}
              active={route.page === "group" && route.id === g.id}
              lead={
                <Tile size={24} color={swatchAt(g.swatchIndex)} className="rounded-md text-[10px]">
                  {g.initials}
                </Tile>
              }
              label={g.name}
            />
          ))}
          <NavLink
            href={href.new}
            icon={UserPlus}
            label={t("nav.newGroup")}
            active={route.page === "new"}
          />
        </SideNav>

        <main className="@container flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          {route.page === "home" && (
            <div className="-mb-3 flex justify-end gap-3">
              <DeviceStorageButton />
              <LanguageButton />
            </div>
          )}
          {route.page === "new" || empty ? (
            <NewGroupPage onCancel={empty ? undefined : () => history.back()} />
          ) : route.page === "group" && !missing ? (
            <GroupPage key={route.id} groupId={route.id} focus={route.focus} />
          ) : (
            <HomePage />
          )}
        </main>
      </div>
      <DeletedGroupNotice />
    </>
  );
}
