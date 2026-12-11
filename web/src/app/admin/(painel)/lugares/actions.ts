"use server";

import { revalidatePath } from "next/cache";
import { adminFetch } from "@/lib/admin/session";

export type Op = "publish" | "release" | "hold" | "pair" | "media" | "remove-media";

/** One curation step on one place. Returns the API's refusal, or "" when it went through. */
export async function curate(placeId: number, op: Op, _: string, form: FormData): Promise<string> {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const base = `/places/${Math.trunc(Number(placeId))}`;
  const bodies: Partial<Record<Op, object>> = {
    hold: { reason: text("reason") },
    pair: { otherId: Number(text("otherId")), same: text("same") === "sim" },
    media: { url: text("url"), author: text("author"), license: text("license"), sourceUrl: text("sourceUrl") },
  };
  const res =
    op === "remove-media"
      ? await adminFetch(`${base}/media/${Math.trunc(Number(text("mediaId")))}`, { method: "DELETE" })
      : await adminFetch(`${base}/${op}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodies[op] ?? {}),
        });
  if (res.status === 422) return "Confira os campos: autor e licença são obrigatórios e os endereços começam com https://.";
  if (!res.ok) return ((await res.json().catch(() => ({}))) as { message?: string }).message ?? "Não foi possível salvar.";
  revalidatePath(`/admin/lugares/${placeId}`);
  return "";
}
