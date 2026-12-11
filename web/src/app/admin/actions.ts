"use server";

// Server Actions refuse a POST whose Origin is not this site (Next.js built-in), which covers CSRF here.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { allowAttempt, forgetAttempts } from "@/lib/admin/rate-limit";
import { signIn, signOut } from "@/lib/admin/session";

export async function login(_: string | null, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  // Set by the host from the connection; locally there is none and everyone shares one count.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!allowAttempt(ip)) return "Muitas tentativas. Espere alguns minutos e tente de novo.";
  const result = await signIn(email, password);
  if (result === "unavailable") return "Não foi possível entrar agora.";
  if (result === "refused") return "E-mail ou senha incorretos.";
  forgetAttempts(ip);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await signOut();
  redirect("/admin/entrar");
}
