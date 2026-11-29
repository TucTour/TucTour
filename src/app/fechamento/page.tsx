import type { Metadata } from "next";
import { Suspense } from "react";

import { PaginaDeFechamento } from "@/components/fechamento/pagina-de-fechamento";
import { CarregandoPagina } from "@/components/layout/carregando-pagina";

export const metadata: Metadata = {
  title: "Garantir nossas datas | Bora Viajar!",
  description: "Confira os dias, veja a divisão do pagamento e garanta a sua viagem por Pix.",
  robots: { index: false, follow: false },
};

/** Tela de Fechamento da Reserva (checkout). */
export default function PaginaDoFechamento() {
  return (
    <Suspense fallback={<CarregandoPagina texto="Preparando o fechamento..." />}>
      <PaginaDeFechamento />
    </Suspense>
  );
}
