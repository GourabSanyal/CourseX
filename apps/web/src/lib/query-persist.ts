import type { QueryClient } from "@tanstack/react-query";

export const QUERY_CACHE_KEY = "coursex.rq.v1";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const PERSIST_ROOTS = new Set(["courses", "purchases", "admin"]);

function store() {
  return typeof window === "undefined" ? null : window.localStorage;
}

type PersistedQuery = {
  queryKey: readonly unknown[];
  data: unknown;
  updatedAt: number;
};

type PersistedCache = {
  savedAt: number;
  queries: PersistedQuery[];
};

function canPersist(queryKey: readonly unknown[]): boolean {
  return typeof queryKey[0] === "string" && PERSIST_ROOTS.has(queryKey[0]);
}

export function serializeQueryCache(client: QueryClient): PersistedCache {
  const queries = client
    .getQueryCache()
    .getAll()
    .filter(
      (query) =>
        query.state.status === "success" &&
        query.state.data !== undefined &&
        canPersist(query.queryKey),
    )
    .map((query) => ({
      queryKey: query.queryKey,
      data: query.state.data,
      updatedAt: query.state.dataUpdatedAt,
    }));

  return { savedAt: Date.now(), queries };
}

export function restoreQueryCache(
  client: QueryClient,
  storage: Pick<Storage, "getItem"> | null | undefined = store(),
): void {
  if (!storage) return;
  try {
    const raw = storage.getItem(QUERY_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as PersistedCache;
    if (!parsed?.savedAt || Date.now() - parsed.savedAt > MAX_AGE_MS) return;
    for (const entry of parsed.queries ?? []) {
      if (!Array.isArray(entry.queryKey) || !canPersist(entry.queryKey)) continue;
      client.setQueryData(entry.queryKey, entry.data, {
        updatedAt: entry.updatedAt,
      });
    }
  } catch {
    // Corrupt cache — start empty.
  }
}

export function persistQueryCache(
  client: QueryClient,
  storage: Pick<Storage, "setItem"> | null | undefined = store(),
): void {
  if (!storage) return;
  try {
    storage.setItem(QUERY_CACHE_KEY, JSON.stringify(serializeQueryCache(client)));
  } catch {
    // Quota / private mode.
  }
}

export function clearPersistedQueryCache(
  storage: Pick<Storage, "removeItem"> | null | undefined = store(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(QUERY_CACHE_KEY);
  } catch {
    // ignore
  }
}

export function subscribeQueryCachePersistence(client: QueryClient): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribe = client.getQueryCache().subscribe(() => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => persistQueryCache(client), 150);
  });
  return () => {
    if (timer) clearTimeout(timer);
    unsubscribe();
  };
}
