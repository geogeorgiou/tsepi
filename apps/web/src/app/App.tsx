import { useFairshare, useOverview } from "@fairshare/core/react";
import { swatchAt } from "@fairshare/theme";
import { text } from "@fairshare/theme/recipes";
import { House, UserPlus } from "lucide-react";
import { useEffect } from "react";
import { GroupPage } from "../features/group";
import { HomePage, NewGroupPage } from "../features/home";
import { Tile } from "../features/shared/components/Tile";
import { href, navigate, useRoute } from "../features/shared/utils/routes";
import { BrandMark } from "./components/BrandMark";
import { NavLink } from "./components/NavLink";
import { Orbs } from "./components/Orbs";
import { SideNav } from "./components/SideNav";

export function App() {
  const { state, ready } = useFairshare();
  const overview = useOverview();
  const route = useRoute();
  const missing = route.page === "group" && !state.groups.some((g) => g.id === route.id);

  // A deleted (or mistyped) group falls back to the dashboard.
  useEffect(() => {
    if (ready && missing) navigate(href.home);
  }, [ready, missing]);

  // Each page starts at the top, unless it asked to scroll somewhere.
  const key = route.page === "group" ? `group/${route.id}` : route.page;
  useEffect(() => {
    scrollTo({ top: 0 });
  }, [key]);

  if (!ready) return null;
  const empty = state.groups.length === 0;

  return (
    <>
      <Orbs />
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-6 p-4 lg:p-6">
        <SideNav>
          <BrandMark />
          <NavLink href={href.home} icon={House} label="Home" active={route.page === "home"} />
          {overview.groups.length > 0 && (
            <span
              className={text({
                variant: "caption",
                class: "px-3 pt-4 pb-1 font-semibold max-[839px]:sr-only",
              })}
            >
              Groups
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
            label="New group"
            active={route.page === "new"}
          />
        </SideNav>

        <main className="@container flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          {route.page === "new" || empty ? (
            <NewGroupPage onCancel={empty ? undefined : () => history.back()} />
          ) : route.page === "group" && !missing ? (
            <GroupPage key={route.id} groupId={route.id} focus={route.focus} />
          ) : (
            <HomePage />
          )}
        </main>
      </div>
    </>
  );
}
