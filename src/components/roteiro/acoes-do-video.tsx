"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

/*
  BOTÕES ABAIXO DO VÍDEO (SPEC.md, Seção 3.3 - item 3)
  [💝 Enviar Vídeo do Nosso Roteiro para Minha Esposa / Amor no WhatsApp]
  [😍 Amei! Avisar meu amor que podemos fechar]
  [💳 Garantir Nossas Datas Agora no Cartão ou Pix]  -> leva à tela de Fechamento (/fechamento)
*/

type Propriedades = {
  destino: string;
  nomeDoConjuge: string;
  totalPagoTurista: number;
  quantidadeDeDias: number;
  /** Endereço da tela de fechamento, já com as respostas da viagem. */
  enderecoDoFechamento: string;
};

/** Abre o WhatsApp para o turista escolher o contato (a esposa/cônjuge) e enviar a mensagem. */
function abrirWhatsApp(mensagem: string) {
  const endereco = `https://wa.me/?text=${encodeURIComponent(mensagem)}`;
  window.open(endereco, "_blank", "noopener,noreferrer");
}

export function AcoesDoVideo({ destino, nomeDoConjuge, quantidadeDeDias, enderecoDoFechamento }: Propriedades) {
  const saudacao = nomeDoConjuge.trim() ? `${nomeDoConjuge.trim()}, ` : "Amor, ";

  function enviarVideo() {
    abrirWhatsApp(
      `${saudacao}olha o roteiro que montei para a nossa viagem a ${destino}! 🌴💛\n` +
        `São ${quantidadeDeDias} dias de passeios pensados para a gente descansar e curtir.\n` +
        `Assiste ao vídeo aqui: ${window.location.href}`,
    );
  }

  function avisarQueAmei() {
    abrirWhatsApp(
      `${saudacao}eu amei o nosso roteiro para ${destino}! 😍\n` +
        `Se você também gostou, é só me avisar que a gente fecha agora. 💛\n` +
        `Veja de novo: ${window.location.href}`,
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <Button variant="acao" size="grande" className="h-auto w-full whitespace-normal py-3 text-center" onClick={enviarVideo}>
        💝 Enviar Vídeo do Nosso Roteiro para Minha Esposa / Amor no WhatsApp
      </Button>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button variant="contorno" size="grande" className="h-auto whitespace-normal py-3 text-center" onClick={avisarQueAmei}>
          😍 Amei! Avisar meu amor que podemos fechar
        </Button>
        <Button asChild variant="conversao" size="grande" className="h-auto whitespace-normal py-3 text-center">
          <Link href={enderecoDoFechamento}>💳 Garantir Nossas Datas Agora no Cartão ou Pix</Link>
        </Button>
      </div>
    </div>
  );
}
