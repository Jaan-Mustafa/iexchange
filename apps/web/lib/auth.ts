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
