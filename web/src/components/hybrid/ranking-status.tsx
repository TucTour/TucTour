import { Button } from "./ui";

/** What a screen shows while the ranking is on its way, or when it could not be had. */
export function RankingStatus({ error, retry }: { error: boolean; retry: () => void }) {
  return error ? (
    <div role="alert" className="mt-8 rounded-xl border border-mata/10 bg-white p-10 text-center">
      <p className="font-titulo text-2xl font-semibold">Não consegui calcular as notas agora.</p>
      <Button variant="ghost" className="mt-5" onClick={retry}>Tentar de novo</Button>
    </div>
  ) : (
    <p role="status" className="mt-8 text-center text-sm">Calculando as notas…</p>
  );
}
