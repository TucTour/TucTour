import { notFound } from "next/navigation";
import type { components } from "@/api/schema";
import { toValues } from "@/lib/admin/destination-form";
import { adminFetch } from "@/lib/admin/session";
import { DestinationForm } from "../form";
import { Status } from "../status";

const DONE: Record<string, string> = {
  salvo: "Salvo.",
  publish: "Publicado. O site atualiza em até 5 minutos.",
  unpublish: "Despublicado. O site atualiza em até 5 minutos.",
};

export default async function DestinoPage({ params, searchParams }: PageProps<"/admin/destinos/[id]">) {
  const { id } = await params;
  const { feito } = await searchParams;
  const res = await adminFetch(`/destinations/${encodeURIComponent(id)}`);
  if (res.status === 404) notFound();
  if (!res.ok) return <p role="alert" className="py-6">A API não respondeu. Tente de novo.</p>;
  const body: components["schemas"]["AdminDestination"] = await res.json();
  return (
    <main className="space-y-4 py-6">
      <h1 className="font-titulo text-3xl">{body.destination.name}</h1>
      {typeof feito === "string" && DONE[feito] && <p role="status">{DONE[feito]}</p>}
      <Status id={id} updatedAt={body.updatedAt} published={body.published} everPublished={body.everPublished} />
      {/* A new version of the destination starts a new form. */}
      <DestinationForm key={body.updatedAt} initial={toValues(body.destination)} updatedAt={body.updatedAt} />
    </main>
  );
}
