import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { href, navigate, useRoute } from "./routes";

afterEach(() => {
  location.hash = "";
});

const routeAt = (hash: string) => {
  location.hash = hash;
  return renderHook(() => useRoute()).result.current;
};

describe("routes", () => {
  it("round-trips home and new group", () => {
    expect(routeAt(href.home)).toEqual({ page: "home" });
    expect(routeAt(href.new)).toEqual({ page: "new" });
  });

  it("round-trips a group id, even one that needs encoding", () => {
    expect(href.group("a/b c")).toBe("#/group/a%2Fb%20c");
    expect(routeAt(href.group("a/b c"))).toEqual({ page: "group", id: "a/b c" });
  });

  it("round-trips a group's add and settle focus", () => {
    expect(routeAt(href.group("g1", "add"))).toEqual({ page: "group", id: "g1", focus: "add" });
    expect(routeAt(href.group("g1", "settle"))).toEqual({
      page: "group",
      id: "g1",
      focus: "settle",
    });
    expect(routeAt("#/group/g1/elsewhere")).toEqual({ page: "group", id: "g1" });
  });

  it("falls back to home for an unknown hash", () => {
    expect(routeAt("#/nowhere")).toEqual({ page: "home" });
    expect(routeAt("#/group")).toEqual({ page: "home" });
  });

  it("navigate updates location.hash, and useRoute follows it", async () => {
    const { result } = renderHook(() => useRoute());
    expect(result.current).toEqual({ page: "home" });
    await act(async () => {
      navigate(href.group("g1"));
      await new Promise((r) => setTimeout(r));
    });
    expect(location.hash).toBe("#/group/g1");
    expect(result.current).toEqual({ page: "group", id: "g1" });
  });
});
