"use client";

const TOKEN_KEY = "iexchange_token";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787";

export type AuthUser = {
  id: string;
  email: string | null;
  name: string | null;
  phone: string | null;
  showPhone: boolean;
  role: string;
};

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  window.localStorage.removeItem(TOKEN_KEY);
}

const GUEST_TOKEN_KEY = "iexchange_guest_token";

export function getGuestToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(GUEST_TOKEN_KEY);
}

export function ensureGuestToken(): string {
  if (typeof window === "undefined") return "";
  let token = window.localStorage.getItem(GUEST_TOKEN_KEY);
  if (!token || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) {
    token = crypto.randomUUID().replace(/-/g, "");
    window.localStorage.setItem(GUEST_TOKEN_KEY, token);
  }
  return token;
}

export function clearGuestToken(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(GUEST_TOKEN_KEY);
  }
}

// Claim anonymous chat threads into the freshly signed-in account.
export async function claimGuestConversations(): Promise<void> {
  const token = getToken();
  const guestToken = getGuestToken();
  if (!token || !guestToken) return;
  try {
    await fetch(`${API_URL}/conversations/claim-guest`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ token: guestToken }),
    });
    clearGuestToken();
  } catch {
    // Claiming is best-effort; the guest token stays valid for later.
  }
}

export async function fetchMe(): Promise<AuthUser | null> {
  const token = getToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      if (response.status === 401) clearToken();
      return null;
    }
    const data = (await response.json()) as { user?: AuthUser };
    return data.user ?? null;
  } catch {
    return null;
  }
}

type AuthResult = { user?: AuthUser; error?: string };

async function postJson(
  path: string,
  body: Record<string, unknown>,
): Promise<AuthResult & { token?: string }> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as {
      token?: string;
      user?: AuthUser;
      error?: string;
    };
    if (!response.ok) {
      return { error: data.error ?? "request_failed" };
    }
    return data;
  } catch {
    return { error: "network_error" };
  }
}

export async function login(
  email: string,
  password: string,
): Promise<AuthResult> {
  const result = await postJson("/auth/login", { email, password });
  if (result.token) {
    setToken(result.token);
    return { user: result.user };
  }
  return { error: result.error };
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<AuthResult> {
  const result = await postJson("/auth/register", { name, email, password });
  if (result.token) {
    setToken(result.token);
    return { user: result.user };
  }
  return { error: result.error };
}

export async function logout(): Promise<void> {
  const token = getToken();
  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: token ? { authorization: `Bearer ${token}` } : undefined,
    });
  } catch {
    // Ignore network errors on logout.
  }
  clearToken();
}
