import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";

import { Cabecalho } from "@/components/cabecalho";
import { CarregandoPagina } from "@/components/layout/carregando-pagina";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { SimuladorWhatsApp } from "@/components/onboarding/simulador-whatsapp";
import { Rodape } from "@/components/rodape";
import { GUIAS, buscarGuiaPorHandle } from "@/lib/guias-demo";

/*
  ONBOARDING PING-PONG (simulação do WhatsApp)
  O guia conversa com a secretária do Bora Viajar!, que faz UMA pergunta por vez e monta a página dele.
  Endereço de teste: /guia-onboarding  (ou /guia-onboarding?guia=carla para testar com outro guia de demonstração).
*/

export const metadata: Metadata = {
  title: "Cadastro do seu passeio pelo WhatsApp | Bora Viajar!",
  description:
    "Simulação: converse com a secretária do Bora Viajar! e cadastre o seu passeio respondendo uma pergunta por vez.",
  robots: { index: false, follow: false },
};

type Propriedades = { searchParams: Promise<{ guia?: string | string[] }> };

export default function PaginaDeOnboarding({ searchParams }: Propriedades) {
  return (
    <>
      <Cabecalho />
      <main className="flex-1 bg-fundo">
        <FaixaTituloPagina
          rotulo="Para guias de turismo"
          titulo="Cadastre o seu passeio conversando no WhatsApp"
          descricao={
            <>
              A secretária faz <strong>uma pergunta por vez</strong>. Você pode escrever, colar o texto que já manda
              para os clientes, mandar um áudio ou uma foto. Ela sugere o preço médio da sua região e, no final, sua
              página já está atualizada.
            </>
          }
          largura="6xl"
          acima={
            <Link
              href="/guias#guias"
              className="link-suave inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
            >
              <ArrowLeft className="size-4" aria-hidden /> Voltar para a área dos guias
            </Link>
          }
        />
        <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <Suspense fallback={<CarregandoPagina texto="Abrindo o WhatsApp..." />}>
            <ConteudoDoOnboarding searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <Rodape />
    </>
  );
}

async function ConteudoDoOnboarding({ searchParams }: Propriedades) {
  const { guia: pedido } = await searchParams;
  const handle = (Array.isArray(pedido) ? pedido[0] : pedido) ?? "zeno";
  // Se o endereço trouxer um guia que não existe, usa o guia de demonstração principal.
  const guia = buscarGuiaPorHandle(handle) ?? buscarGuiaPorHandle("zeno") ?? GUIAS[0];
  return <SimuladorWhatsApp key={guia.handle} guia={guia} />;
}