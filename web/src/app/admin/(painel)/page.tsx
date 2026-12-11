import { adminFetch } from "@/lib/admin/session";

export default async function PainelPage() {
  const res = await adminFetch("/me");
  return (
    <main className="py-6">
      <h1 className="font-titulo text-3xl">Painel</h1>
      {!res.ok && <p role="alert">A API não respondeu. Tente de novo.</p>}
    </main>
  );
}
