import type { Metadata } from "next";
import { Suspense } from "react";

import { CarregandoPagina } from "@/components/layout/carregando-pagina";
import { PaginaDaReserva } from "@/components/reserva/pagina-da-reserva";

export const metadata: Metadata = {
  title: "Sua reserva | Bora Viajar!",
  description: "Voucher, linha do tempo anti-furo, agenda e divisão do pagamento da sua viagem.",
  robots: { index: false, follow: false },
};

/** Tela da reserva confirmada (voucher). */
export default function PaginaDaReservaConfirmada() {
  return (
    <Suspense fallback={<CarregandoPagina texto="Abrindo a sua reserva..." />}>
      <PaginaDaReserva />
    </Suspense>
  );
}
