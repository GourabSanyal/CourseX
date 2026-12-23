import { describe, expect, it } from "vitest";
import {
  parseSessionHint,
  sessionHintFromUser,
  SESSION_HINT_KEY,
  readSessionHint,
  writeSessionHint,
  clearSessionHint,
} from "./session-hint";

function memoryStorage(initial?: Record<string, string>) {
  const data = { ...(initial ?? {}) };
  return {
    getItem: (key: string) => data[key] ?? null,
    setItem: (key: string, value: string) => {
      data[key] = value;
    },
    removeItem: (key: string) => {
      delete data[key];
    },
    data,
  };
}

describe("session hint cache", () => {
  it("treats a missing hint as logged out", () => {
    expect(parseSessionHint(null)).toBeNull();
    expect(sessionHintFromUser(null)).toEqual({ signedIn: false });
  });

  it("round-trips a signed-in learner hint", () => {
    const storage = memoryStorage();
    writeSessionHint(
      sessionHintFromUser({ id: "u1" }),
      storage,
    );
    expect(readSessionHint(storage)).toEqual({
      signedIn: true,
      userId: "u1",
    });
    clearSessionHint(storage);
    expect(storage.data[SESSION_HINT_KEY]).toBeUndefined();
  });

  it("rejects malformed payloads", () => {
    expect(parseSessionHint("{")).toBeNull();
    expect(parseSessionHint(JSON.stringify({ signedIn: "yes" }))).toBeNull();
  });
});
