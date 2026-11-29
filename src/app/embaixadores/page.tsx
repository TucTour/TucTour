import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Gift, MapPinned, ShoppingBag } from "lucide-react";

import { Cabecalho } from "@/components/cabecalho";
import { PainelDoCofre } from "@/components/cofre/painel-do-cofre";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { Rodape } from "@/components/rodape";
import {
  BONUS_DE_ENTRADA,
  DIAS_DO_PACOTE_PROPRIO,
  TAXA_DO_CASHBACK,
  TEXTO_DA_FAIXA,
  VALIDADE_EM_MESES,
  VENDAS_PARA_DESBLOQUEAR,
} from "@/lib/cofre-nano";
import { formatarMoeda } from "@/lib/precos";
import { CAMINHO_DO_ESPECIALISTA } from "@/lib/site";

export const metadata: Metadata = {
  title: "Embaixadores: Cofre de Férias para Nano-Viajantes | Bora Viajar!",
  description: `Criadores de conteúdo de ${TEXTO_DA_FAIXA} ganham ${formatarMoeda(BONUS_DE_ENTRADA)} de bônus e cashback de ${TAXA_DO_CASHBACK * 100}% nas viagens que indicam.`,
  alternates: { canonical: "/embaixadores" },
};

/** Página do programa Embaixadores (Nano-Viajantes) com o Cofre de Férias. */
export default function PaginaDeEmbaixadores() {
  const regras = [
    {
      icone: Gift,
      titulo: `${formatarMoeda(BONUS_DE_ENTRADA)} de bônus`,
      texto: `Entra no seu cofre assim que você se cadastra. Fica bloqueado até você gerar ${VENDAS_PARA_DESBLOQUEAR} vendas indicadas ou reservar um pacote próprio de ${DIAS_DO_PACOTE_PROPRIO}+ dias.`,
    },
    {
      icone: ShoppingBag,
      titulo: `${TAXA_DO_CASHBACK * 100}% de cashback`,
      texto: "Todo pacote comprado por um seguidor com o seu cupom devolve 8% do valor pago para o seu cofre.",
    },
    {
      icone: CalendarClock,
      titulo: `Vale por ${VALIDADE_EM_MESES} meses`,
      texto: "Cada valor que entra no cofre tem 18 meses de validade, contados a partir do dia do crédito.",
    },
    {
      icone: MapPinned,
      titulo: "Seu DDD é lido sozinho",
      texto: "Pelo seu WhatsApp identificamos de onde você viaja, inclusive os polos emissores de alta renda, como São Paulo, Rio e Brasília.",
    },
  ];

  return (
    <>
      <Cabecalho />
      <main className="flex-1 bg-fundo">
        <FaixaTituloPagina
          rotulo="Programa Embaixadores · Nano-Viajantes"
          titulo="Seu Cofre de Férias: viaje, indique e ganhe de volta"
          descricao={
            <>
              Para criadores de conteúdo de {TEXTO_DA_FAIXA}. Mostre as viagens que você ama, indique para os seus
              seguidores e transforme isso em dinheiro para a sua próxima viagem. Guias que aceitam collab ainda podem dar
              30% de desconto em troca de 3 Stories.
            </>
          }
          largura="5xl"
        />

        <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6">
          <section aria-label="Regras do programa" className="grid gap-4 sm:grid-cols-2">
            {regras.map(({ icone: Icone, titulo, texto }) => (
              <div key={titulo} className="cartao-solar-interativo p-6">
                <Icone className="size-7 text-menta-escuro" aria-hidden />
                <h2 className="mt-3 font-titulo text-xl font-semibold text-marinho">{titulo}</h2>
                <p className="mt-1 leading-relaxed text-marinho-suave">{texto}</p>
              </div>
            ))}
          </section>

          <section id="cofre" aria-label="Seu cofre" className="scroll-mt-24">
            <PainelDoCofre />
          </section>

          <section aria-labelledby="duvidas-embaixadores" className="cartao-solar p-6 sm:p-8">
            <h2 id="duvidas-embaixadores" className="font-titulo text-2xl font-semibold text-marinho">
              Perguntas frequentes
            </h2>
            <dl className="mt-4 space-y-5">
              <div>
                <dt className="font-extrabold text-marinho">Quem pode entrar?</dt>
                <dd className="mt-1 text-marinho-suave">
                  Criadores de {TEXTO_DA_FAIXA} entram direto. De 10 mil a 50 mil seguidores a entrada é seletiva, com
                  análise do perfil.
                </dd>
              </div>
              <div>
                <dt className="font-extrabold text-marinho">O que acontece se eu não desbloquear o bônus?</dt>
                <dd className="mt-1 text-marinho-suave">
                  O bônus vale por {VALIDADE_EM_MESES} meses a partir do cadastro. Se nesse prazo você não cumprir uma das
                  duas condições, ele expira. O cashback de cada venda tem o seu próprio prazo de {VALIDADE_EM_MESES} meses.
                </dd>
              </div>
              <div>
                <dt className="font-extrabold text-marinho">Como o Bora Viajar! cuida dos seus seguidores?</dt>
                <dd className="mt-1 text-marinho-suave">
                  Quem compra com o seu cupom recebe os mesmos cuidados de qualquer cliente: guias verificados no
                  Cadastur, agenda confirmada e plano B às 06:30. Veja as nossas{" "}
                  <Link href={CAMINHO_DO_ESPECIALISTA} className="font-semibold text-menta-escuro hover:underline">
                    respostas por destino
                  </Link>
                  .
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </main>
      <Rodape />
    </>
  );
}
