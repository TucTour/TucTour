import Link from "next/link";
import { notFound } from "next/navigation";
import type { components } from "@/api/schema";
import { adminFetch } from "@/lib/admin/session";
import { ActionForm } from "../action-form";
import { statusOf } from "../status";

const input = "mt-1 block min-h-11 w-full rounded-xl border border-mata/20 bg-white px-3 text-[15px] font-normal";

export default async function LugarPage({ params }: PageProps<"/admin/lugares/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const res = await adminFetch(`/places/${id}`);
  if (res.status === 404) notFound();
  if (!res.ok) return <p role="alert" className="py-6">A API não respondeu. Tente de novo.</p>;
  const place: components["schemas"]["AdminPlace"] = await res.json();

  const field = (name: string, label: string, type = "text") => (
    <label className="block font-semibold">
      {label}
      <input name={name} type={type} required className={input} />
    </label>
  );

  return (
    <main className="space-y-6 py-6">
      <div>
        <h1 className="font-titulo text-3xl">{place.name}</h1>
        <p role="status">{statusOf(place)}</p>
      </div>

      <section aria-labelledby="dados">
        <h2 id="dados" className="font-titulo text-xl">Dados da fonte</h2>
        <p className="text-sm text-mata/70">Só leitura. Erro se corrige na fonte.</p>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm break-words">
          {[
            ["Categoria", place.category],
            ["Município", place.municipality ?? "não informado"],
            ["Posição", `${place.lat.toFixed(5)}, ${place.lng.toFixed(5)}`],
            ["Tipo", place.kind],
            ["Confiança", place.confidence ?? "não verificado"],
            ["Coletado em", place.collectedAt.slice(0, 10).split("-").reverse().join("/")],
            ...(place.missing ? [["Aviso", "a fonte não tem mais este lugar"]] : []),
            ...Object.entries(place.attributes),
          ].map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-semibold">{label}</dt>
              <dd className="min-w-0">{value}</dd>
            </div>
          ))}
          <dt className="font-semibold">Fonte</dt>
          <dd>
            <a href={place.source.url} className="underline" target="_blank" rel="noreferrer">
              {place.source.label}
            </a>
          </dd>
        </dl>
      </section>

      <div className="flex flex-wrap items-start gap-4">
        {!place.published && <ActionForm placeId={place.id} op="publish" label="Publicar" primary />}
        {place.heldReason ? (
          <ActionForm placeId={place.id} op="release" label="Liberar" />
        ) : (
          <ActionForm placeId={place.id} op="hold" label="Reter">
            <label className="block font-semibold">
              Motivo para reter
              <input name="reason" required maxLength={500} className={input} />
            </label>
          </ActionForm>
        )}
      </div>

      {place.similar.length > 0 && (
        <section aria-labelledby="parecidos">
          <h2 id="parecidos" className="font-titulo text-xl">É o mesmo lugar?</h2>
          <ul className="mt-2 space-y-3">
            {place.similar.map((other) => (
              <li key={other.id} className="space-y-1">
                <p>
                  <Link href={`/admin/lugares/${other.id}`} className="font-semibold underline">
                    {other.name}
                  </Link>{" "}
                  ({other.source}){other.same === true && " · respondido: é o mesmo"}
                  {other.same === false && " · respondido: são diferentes"}
                </p>
                <div className="flex gap-3">
                  {[["sim", "É o mesmo"], ["nao", "São diferentes"]].map(([same, label]) => (
                    <ActionForm key={same} placeId={place.id} op="pair" label={label}>
                      <input type="hidden" name="otherId" value={other.id} />
                      <input type="hidden" name="same" value={same} />
                    </ActionForm>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="midia">
        <h2 id="midia" className="font-titulo text-xl">Mídia</h2>
        <ul className="mt-2 space-y-3">
          {place.media.map((m) => (
            <li key={m.id} className="space-y-1 break-words">
              <p>
                <a href={m.url} className="underline" target="_blank" rel="noreferrer">
                  {m.url}
                </a>
              </p>
              <p className="text-sm">
                {m.author} · {m.license} ·{" "}
                <a href={m.sourceUrl} className="underline" target="_blank" rel="noreferrer">
                  origem
                </a>
              </p>
              <ActionForm placeId={place.id} op="remove-media" label="Remover">
                <input type="hidden" name="mediaId" value={m.id} />
              </ActionForm>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <ActionForm placeId={place.id} op="media" label="Adicionar mídia">
            {field("url", "Endereço do arquivo", "url")}
            {field("author", "Autor")}
            {field("license", "Licença")}
            {field("sourceUrl", "Página de origem", "url")}
          </ActionForm>
        </div>
      </section>
    </main>
  );
}
