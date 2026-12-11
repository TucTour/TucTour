/**
 * The admin session. Server only (it reads cookies): the token lives in an HttpOnly cookie and never
 * reaches the page's JavaScript. The API is who validates it, on every call.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "tt_admin";

const trim = (url: string) => url.replace(/\/+$/, "");
const apiUrl = () => trim(process.env.API_URL ?? "http://localhost:8000");

const cookieOptions = { httpOnly: true, secure: true, sameSite: "strict", path: "/admin" } as const;

const asAdmin = (token: string, path: string, init: RequestInit = {}) =>
  fetch(`${apiUrl()}/admin${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
  });

export type SignIn = "ok" | "refused" | "unavailable";

/** E-mail and password against Supabase Auth; only an account the API accepts as admin gets a session. */
export async function signIn(email: string, password: string): Promise<SignIn> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return "unavailable";
  try {
    const res = await fetch(`${trim(url)}/auth/v1/token?grant_type=password`, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (res.status >= 500) return "unavailable";
    if (!res.ok) return "refused";
    const { access_token: token, expires_in: seconds } = await res.json();
    const me = await asAdmin(token, "/me");
    if (me.status === 401 || me.status === 403) return "refused";
    if (!me.ok) return "unavailable";
    // ponytail: no refresh token, the session ends with the access token (1 h by default).
    (await cookies()).set(SESSION_COOKIE, token, { ...cookieOptions, maxAge: seconds });
    return "ok";
  } catch {
    return "unavailable";
  }
}

export async function signOut(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

/** A call to `/admin/*` of the API with the session's token. No session, or one it refuses: the sign-in page. */
export async function adminFetch(path: string, init?: RequestInit): Promise<Response> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) redirect("/admin/entrar");
  const res = await asAdmin(token, path, init);
  if (res.status === 401 || res.status === 403) redirect("/admin/entrar");
  return res;
}
