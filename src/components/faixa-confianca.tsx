import { TOTAL_DE_GUIAS_CADASTUR, formatarNumero } from "@/lib/polos";

/*
  FAIXA DE CONFIANÇA (logo abaixo da capa)
  Quatro fatos do SPEC.md contados em números grandes, fáceis de ler no celular.
*/
export function FaixaConfianca() {
  const itens = [
    {
      numero: formatarNumero(TOTAL_DE_GUIAS_CADASTUR),
      texto: "guias na base oficial do Cadastur",
    },
    {
      numero: "100%",
      texto: "do valor combinado do passeio fica com o guia",
    },
    {
      numero: "06h30",
      texto: "é o limite para trocar o guia, sem mudar o seu roteiro",
    },
    {
      numero: "Na agenda",
      texto: "do seu celular, no Google ou no Apple Calendar",
    },
  ];

  return (
    <section aria-label="Por que confiar" className="border-b border-borda bg-white">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-5 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:py-12">
        {itens.map((item) => (
          <div key={item.numero} className="border-l-2 border-menta pl-4">
            <dt className="font-titulo text-3xl font-semibold tracking-tight text-marinho sm:text-4xl">
              {item.numero}
            </dt>
            <dd className="mt-1 text-sm leading-snug text-marinho-suave">{item.texto}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
