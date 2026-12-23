export const SESSION_HINT_KEY = "coursex.sessionHint.v1";

export type SessionHint = {
  signedIn: boolean;
  userId?: string;
};

function store() {
  return typeof window === "undefined" ? null : window.localStorage;
}

export function parseSessionHint(raw: string | null): SessionHint | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as SessionHint;
    if (typeof value?.signedIn !== "boolean") return null;
    return {
      signedIn: value.signedIn,
      userId: typeof value.userId === "string" ? value.userId : undefined,
    };
  } catch {
    return null;
  }
}

export function readSessionHint(
  storage: Pick<Storage, "getItem"> | null | undefined = store(),
): SessionHint | null {
  if (!storage) return null;
  try {
    return parseSessionHint(storage.getItem(SESSION_HINT_KEY));
  } catch {
    return null;
  }
}

export function writeSessionHint(
  hint: SessionHint,
  storage: Pick<Storage, "setItem"> | null | undefined = store(),
): void {
  if (!storage) return;
  try {
    storage.setItem(SESSION_HINT_KEY, JSON.stringify(hint));
  } catch {
    // Private mode / quota — ignore.
  }
}

export function clearSessionHint(
  storage: Pick<Storage, "removeItem"> | null | undefined = store(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(SESSION_HINT_KEY);
  } catch {
    // ignore
  }
}

export function sessionHintFromUser(user?: { id?: string } | null): SessionHint {
  if (!user?.id) return { signedIn: false };
  return { signedIn: true, userId: user.id };
}
