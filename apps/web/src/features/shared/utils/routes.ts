import { useSyncExternalStore } from "react";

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

export const privacyHref = (language: string) => `/privacy?lang=${language}`;
