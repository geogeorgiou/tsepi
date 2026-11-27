import { useSyncExternalStore } from "react";

/**
 * Hash routes, so pages are real links and the back button works:
 * `#/` dashboard, `#/new` new group, `#/group/<id>` a group, `#/group/<id>/add|settle` a group
 * scrolled to its add-expense form or its Settle up list.
 */
export type Route =
  | { page: "home" }
  | { page: "new" }
  | { page: "group"; id: string; focus?: GroupFocus };
export type GroupFocus = "add" | "settle";

export const href = {
  home: "#/",
  new: "#/new",
  group: (id: string, focus?: GroupFocus) =>
    `#/group/${encodeURIComponent(id)}${focus ? `/${focus}` : ""}`,
};

export function navigate(to: string) {
  location.hash = to.slice(1);
}

function parse(hash: string): Route {
  const [, page, id, focus] = hash.replace(/^#/, "").split("/");
  if (page === "new") return { page: "new" };
  if (page === "group" && id) {
    return {
      page: "group",
      id: decodeURIComponent(id),
      focus: focus === "add" || focus === "settle" ? focus : undefined,
    };
  }
  return { page: "home" };
}

const subscribe = (cb: () => void) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};

export function useRoute(): Route {
  return parse(useSyncExternalStore(subscribe, () => location.hash));
}
