import Link from "next/link";
import type { components } from "@/api/schema";
import { buttonClass } from "@/components/hybrid/button-style";
import { adminFetch } from "@/lib/admin/session";
import { statusOf } from "./status";

const input = "mt-1 block min-h-11 w-full rounded-xl border border-mata/20 bg-white px-3 text-[15px] font-normal";
const PAGE = 50;

export default async function LugaresPage({ searchParams }: PageProps<"/admin/lugares">) {
  const asked = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["search", "municipality", "category", "status", "pending", "page"]) {
    const value = asked[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  const res = await adminFetch(`/places?${query}`);
  if (!res.ok) return <p role="alert" className="py-6">Não deu para listar. Confira os filtros ou tente de novo.</p>;
  const body: components["schemas"]["AdminPlacePage"] = await res.json();
  const page = Number(query.get("page") ?? 1);
  const to = (n: number) => `/admin/lugares?${new URLSearchParams({ ...Object.fromEntries(query), page: String(n) })}`;

  const choose = (name: string, label: string, options: [string, string][]) => (
    <label className="block font-semibold">
      {label}
      <select name={name} defaultValue={query.get(name) ?? ""} className={input}>
        <option value="">Todos</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <main className="py-6">
      <h1 className="font-titulo text-3xl">Lugares</h1>
      {/* A plain GET form: the filters live in the address, so they can be shared and gone back to. */}
      <form key={query.toString()} className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="block font-semibold">
          Nome
          <input name="search" defaultValue={query.get("search") ?? ""} className={input} />
        </label>
        {choose("municipality", "Município", body.municipalities.map(([code, name]) => [String(code), name]))}
        {choose("category", "Categoria", body.categories.map((c) => [c, c]))}
        {choose("status", "Situação", [["published", "Publicados"], ["unpublished", "Não publicados"], ["held", "Retidos"]])}
        <label className="flex min-h-11 items-center gap-2 self-end font-semibold">
          <input type="checkbox" name="pending" value="true" defaultChecked={query.get("pending") === "true"} />
          Com pendência
        </label>
        <button type="submit" className={`${buttonClass()} self-end`}>
          Filtrar
        </button>
      </form>
      <p className="mt-4 text-sm">
        {body.total} {body.total === 1 ? "lugar" : "lugares"}
      </p>
      <ul className="divide-y divide-mata/10">
        {body.items.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/lugares/${p.id}`} className="block py-2 hover:text-urucum">
              <span className="font-semibold">{p.name}</span>
              <span className="block text-sm">
                {[p.category, p.municipality, statusOf(p)].filter(Boolean).join(" · ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <nav aria-label="Páginas" className="mt-4 flex gap-4 font-semibold">
        {page > 1 && <Link href={to(page - 1)}>Anterior</Link>}
        {page * PAGE < body.total && <Link href={to(page + 1)}>Próxima</Link>}
      </nav>
    </main>
  );
}
