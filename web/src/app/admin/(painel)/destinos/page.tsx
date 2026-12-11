import Link from "next/link";
import type { components } from "@/api/schema";
import { buttonClass } from "@/components/hybrid/button-style";
import { adminFetch } from "@/lib/admin/session";

export default async function DestinosPage() {
  const res = await adminFetch("/destinations");
  if (!res.ok) return <p role="alert" className="py-6">A API não respondeu. Tente de novo.</p>;
  const destinations: components["schemas"]["AdminDestinationSummary"][] = await res.json();
  return (
    <main className="py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-titulo text-3xl">Destinos</h1>
        <Link href="/admin/destinos/novo" className={buttonClass()}>
          Novo destino
        </Link>
      </div>
      <ul className="mt-4 divide-y divide-mata/10">
        {destinations.map((d) => (
          <li key={d.id}>
            <Link href={`/admin/destinos/${d.id}`} className="flex min-h-11 items-center justify-between gap-3 py-2 hover:text-urucum">
              <span className="font-semibold">
                {d.name}, {d.uf}
              </span>
              <span className="text-sm">{d.published ? "Publicado" : "Rascunho"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
