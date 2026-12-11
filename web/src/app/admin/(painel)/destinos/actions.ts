"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { fromValues, type Values } from "@/lib/admin/destination-form";
import { adminFetch } from "@/lib/admin/session";

export type FormState = { values: Values; message: string; errors: Record<string, string> } | null;

type ApiError = { message?: string; errors?: { field: string; message: string }[] };

async function refusal(res: Response) {
  const body: ApiError = await res.json().catch(() => ({}));
  const errors: Record<string, string> = {};
  // "body.destination.minDays" and "attractions.0.name" both point at the form field of their first name.
  for (const e of body.errors ?? []) errors[e.field.replace(/^body\.?/, "").replace(/^destination\.?/, "").split(".")[0]] = e.message;
  const message = res.status === 422 ? "Confira os campos." : (body.message ?? "Não foi possível salvar.");
  return { message, errors, detail: body.message ?? "" };
}

// In the background: expiring it at once (updateTag) broke navigations of whoever was browsing.
const refreshSite = () => revalidateTag("catalog", "max");

const path = (id: string) => `/destinations/${encodeURIComponent(id)}`;
const send = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/** `updatedAt` empty: a new destination. */
export async function save(updatedAt: string, _: FormState, form: FormData): Promise<FormState> {
  const values: Values = {};
  for (const [key, value] of form) if (!key.startsWith("$")) values[key] = String(value).replace(/\r\n/g, "\n");
  const destination = fromValues(values);
  const res = updatedAt
    ? await adminFetch(path(destination.id), send("PUT", { updatedAt, destination }))
    : await adminFetch("/destinations", send("POST", destination));
  if (!res.ok) {
    const { message, errors, detail } = await refusal(res);
    // A rule over the whole destination has no field of its own.
    return { values, message: errors[""] ? `${message} ${detail}` : message, errors };
  }
  refreshSite();
  redirect(`/admin/destinos/${encodeURIComponent(destination.id)}?feito=salvo`);
}

export type Step = "publish" | "unpublish" | "delete";

export async function changeStatus(id: string, updatedAt: string, step: Step): Promise<string> {
  const res =
    step === "delete"
      ? await adminFetch(`${path(id)}?updatedAt=${encodeURIComponent(updatedAt)}`, { method: "DELETE" })
      : await adminFetch(`${path(id)}/${step}`, send("POST", { updatedAt }));
  if (!res.ok) {
    if (step === "publish" && res.status === 422) return "Para publicar, o destino precisa de pelo menos uma fonte e uma foto.";
    return (await refusal(res)).message;
  }
  refreshSite();
  redirect(step === "delete" ? "/admin/destinos" : `/admin/destinos/${encodeURIComponent(id)}?feito=${step}`);
}
