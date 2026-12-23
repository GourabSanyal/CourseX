import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import {
  QUERY_CACHE_KEY,
  restoreQueryCache,
  serializeQueryCache,
} from "./query-persist";

function memoryStorage() {
  const data: Record<string, string> = {};
  return {
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => {
      data[key] = value;
    },
    data,
  };
}

describe("query persist cache", () => {
  it("restores featured courses and a user's purchases", () => {
    const source = new QueryClient();
    source.setQueryData(["courses", "marquee"], [{ _id: "c1", title: "TypeScript" }]);
    source.setQueryData(["purchases", "user-1"], [{ _id: "c1" }]);
    source.setQueryData(["secret"], { token: "nope" });

    const storage = memoryStorage();
    storage.setItem(QUERY_CACHE_KEY, JSON.stringify(serializeQueryCache(source)));

    const restored = new QueryClient();
    restoreQueryCache(restored, storage);

    expect(restored.getQueryData(["courses", "marquee"])).toEqual([
      { _id: "c1", title: "TypeScript" },
    ]);
    expect(restored.getQueryData(["purchases", "user-1"])).toEqual([{ _id: "c1" }]);
    expect(restored.getQueryData(["secret"])).toBeUndefined();
  });
});
