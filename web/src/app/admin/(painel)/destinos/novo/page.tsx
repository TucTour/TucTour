import { emptyValues } from "@/lib/admin/destination-form";
import { adminFetch } from "@/lib/admin/session";
import { DestinationForm } from "../form";

export default async function NovoDestinoPage() {
  await adminFetch("/me");
  return (
    <main className="space-y-4 py-6">
      <h1 className="font-titulo text-3xl">Novo destino</h1>
      <DestinationForm initial={emptyValues()} updatedAt="" />
    </main>
  );
}
