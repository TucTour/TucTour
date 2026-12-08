import { focusRing } from "./ui";

/** Shown in place of the estimates while they are not here. */
export function BudgetStatus({ error, retry }: { error: boolean; retry: () => void }) {
  if (!error) return <p role="status">Calculando as estimativas…</p>;
  return (
    <p role="alert">
      Não consegui calcular as estimativas.{" "}
      <button type="button" onClick={retry} className={`cursor-pointer font-semibold underline ${focusRing}`}>Tentar de novo</button>
    </p>
  );
}
