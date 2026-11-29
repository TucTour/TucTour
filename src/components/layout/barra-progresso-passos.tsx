import { cn } from "@/lib/utils";

type Propriedades = {
  passoAtual: number;
  total: number;
  titulos: string[];
  idTitulo: string;
  etiquetaProgresso?: string;
};

/** Barra segmentada reutilizável (questionário da home e do planejador inteligente). */
export function BarraProgressoPassos({
  passoAtual,
  total,
  titulos,
  idTitulo,
  etiquetaProgresso = "Progresso do questionário",
}: Propriedades) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between text-xs font-semibold">
        <span className="text-menta-escuro">
          Passo {passoAtual + 1} de {total}
        </span>
        <span className="text-marinho-suave">Leva menos de 2 minutos</span>
      </div>
      <div
        className="flex gap-1.5"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={passoAtual + 1}
        aria-label={etiquetaProgresso}
      >
        {Array.from({ length: total }).map((_, posicao) => (
          <span
            key={posicao}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              posicao <= passoAtual ? "bg-menta" : "bg-borda",
            )}
          />
        ))}
      </div>
      <h2 id={idTitulo} className="mt-4 font-titulo text-xl font-semibold text-marinho sm:text-2xl">
        {titulos[passoAtual]}
      </h2>
    </div>
  );
}