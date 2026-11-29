"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CarFront,
  Check,
  Clock,
  Copy,
  CreditCard,
  Info,
  MapPinned,
  QrCode,
  ShieldCheck,
  TriangleAlert,
  Waves,
} from "lucide-react";

import { Cabecalho } from "@/components/cabecalho";
import { CabecalhoGuia } from "@/components/guia/cabecalho-guia";
import { EstadoVazioViagem } from "@/components/layout/estado-vazio-viagem";
import { FaixaTituloPagina } from "@/components/layout/faixa-titulo-pagina";
import { Rodape } from "@/components/rodape";
import { LinhaDeVantagemDaBio } from "@/components/roteiro/linha-de-vantagem-da-bio";
import { Button } from "@/components/ui/button";
import { perfilOperacionalDoGuia } from "@/lib/contatos-demo";
import { formatarDataCurta } from "@/lib/datas";
import {
  formatarTelefone,
  gerarCodigoDoVoucher,
  montarReserva,
  telefoneBrasileiroValido,
  type DadosDoTurista,
} from "@/lib/fechamento";
import { formatarAlturaDaMare, formatarMinutosComoHorario } from "@/lib/mares";
import type { EntradaDoRoteiro, RoteiroGerado } from "@/lib/motor-roteiro";
import { PainelDuploCorteJp } from "@/components/fechamento/painel-duplo-corte-jp";
import { SeloClimaAguaJp } from "@/components/fechamento/selo-clima-agua-jp";
import { cidadeUsaSeedTarifarioJp } from "@/lib/engenharia-tarifaria-jp";
import { formatarMoeda } from "@/lib/precos";
import { salvarReserva } from "@/lib/reservas-salvas";
import { useRoteiroDoEndereco } from "@/lib/usar-roteiro";
import { cn } from "@/lib/utils";

/*
  TELA DE FECHAMENTO DA RESERVA (SPEC.md, Seções 3.1 e 3.2)
  1) Mostra o cronograma completo da viagem (horários, guia, veículo/transporte, embarque e paradas);
  2) Pede os dados do turista (WhatsApp e hotel, que vão para a agenda do guia);
  3) Gera o Pix. Nesta demonstração o Pix é simulado, porque o gateway Asaas ainda não está conectado.
*/

export function PaginaDeFechamento() {
  const { entrada, roteiro, textoDosParametros } = useRoteiroDoEndereco();

  if (!entrada || !roteiro) {
    return (
      <EstadoVazioViagem
        emoji="🧭"
        titulo="Não encontramos os dados desta viagem"
        descricao="O link pode estar incompleto. Responda o questionário rapidinho e montamos o seu roteiro."
      />
    );
  }

  return (
    <>
      {entrada.anfitriao ? <CabecalhoGuia nomeDoGuia={entrada.anfitriao.nomeFantasia} /> : <Cabecalho />}
      <main className="flex-1 bg-fundo">
        <FaixaTituloPagina
          rotulo="Fechamento da viagem"
          titulo="Garantir nossas datas"
          descricao="Confira o cronograma dos passeios, preencha seus dados e pague por Pix. Em seguida você recebe o voucher e a agenda pronta para o Google Calendar ou o Apple Calendar."
          largura="5xl"
          acima={
            <Link href={`/roteiro?${textoDosParametros}`} className="link-suave">
              <ArrowLeft className="size-4" aria-hidden /> Voltar ao roteiro
            </Link>
          }
        />
        <div className="mx-auto max-w-5xl px-4 pb-12 sm:px-6">
          <Fechamento entrada={entrada} roteiro={roteiro} />
        </div>
      </main>
      <Rodape />
    </>
  );
}

const estiloDoCampo =
  "h-11 w-full rounded-xl border border-borda bg-white px-3 text-sm text-marinho placeholder:text-marinho-suave/60 focus:border-menta focus:outline-none focus:ring-2 focus:ring-menta/30";

function Fechamento({ entrada, roteiro }: { entrada: EntradaDoRoteiro; roteiro: RoteiroGerado }) {
  const roteador = useRouter();
  const [dados, setDados] = useState<DadosDoTurista>({
    nome: entrada.nomeContratante,
    conjuge: entrada.nomeAcompanhante,
    whatsapp: "",
    hotel: entrada.hotel,
    voo: entrada.voo,
  });
  const [erros, setErros] = useState<Partial<Record<keyof DadosDoTurista, string>>>({});
  const [codigoDoVoucher, setCodigoDoVoucher] = useState<string | null>(null);
  const [copiou, setCopiou] = useState(false);
  const [erroDoPagamento, setErroDoPagamento] = useState<string | null>(null);

  const precisaDeHotel = roteiro.dias.some((dia) => dia.passeio.tipoEmbarque === "hotel");
  const diasPausados = roteiro.dias.filter((dia) => dia.agendaPausadaPorCertificado);
  const total = roteiro.totais.totalPagoTurista;
  const exibirDuploCorteJp = cidadeUsaSeedTarifarioJp(null, entrada.polo.id) && roteiro.dias.length >= 1;
  const viaLinkDaBio = Boolean(entrada.anfitriao);
  const mesPrimeiroPasseio = (roteiro.dias[0]?.data ?? new Date()).getMonth() + 1;
  const exibirClimaJp = exibirDuploCorteJp && roteiro.dias.some((dia) => dia.passeio.dependeMareBaixa);

  function alterar(campo: keyof DadosDoTurista, valor: string) {
    setDados((anteriores) => ({ ...anteriores, [campo]: valor }));
    setErros((anteriores) => ({ ...anteriores, [campo]: undefined }));
    // Se mudou algum dado depois de gerar o Pix, o Pix precisa ser gerado de novo.
    setCodigoDoVoucher(null);
  }

  function gerarPix() {
    const novosErros: Partial<Record<keyof DadosDoTurista, string>> = {};
    if (dados.nome.trim().length < 2) novosErros.nome = "Digite o seu nome.";
    if (!telefoneBrasileiroValido(dados.whatsapp)) {
      novosErros.whatsapp = "Digite o WhatsApp com DDD, por exemplo (83) 99999-0000.";
    }
    if (precisaDeHotel && dados.hotel.trim().length < 3) {
      novosErros.hotel = "Informe o hotel ou o endereço onde vocês vão se hospedar.";
    }
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    // Deixa o telefone no formato (83) 99999-0000 mesmo que o campo não tenha sido "deixado" antes do clique.
    setDados((anteriores) => ({ ...anteriores, whatsapp: formatarTelefone(anteriores.whatsapp) }));

    // O sorteio do código só acontece aqui, no clique.
    setCodigoDoVoucher(gerarCodigoDoVoucher(entrada.polo.id, entrada.entrada, Math.random()));
    setErroDoPagamento(null);
  }

  async function copiarCodigoPix(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiou(true);
      setTimeout(() => setCopiou(false), 2500);
    } catch {
      setErroDoPagamento("Não consegui copiar automaticamente. Selecione o código e copie com Ctrl+C.");
    }
  }

  function simularPagamentoAprovado() {
    if (!codigoDoVoucher) return;
    const reserva = montarReserva(entrada, roteiro, dados, codigoDoVoucher, new Date().toISOString());
    const resultado = salvarReserva(reserva);
    if (!resultado.ok) {
      setErroDoPagamento(resultado.erro);
      return;
    }
    roteador.push(`/reserva?codigo=${encodeURIComponent(reserva.codigoVoucher)}`);
  }

  const codigoPixDeDemonstracao = codigoDoVoucher
    ? `BORAVIAJAR-PIX-DEMONSTRACAO-${codigoDoVoucher}-${Math.round(total * 100)}`
    : "";

  return (
    <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-8">
        {/* Cronograma detalhado (horários, veículo/transporte, embarque e paradas) */}
        <section aria-labelledby="titulo-dias-fechamento" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-borda sm:p-6">
          <h2 id="titulo-dias-fechamento" className="flex items-center gap-2 text-xl font-extrabold text-marinho">
            <CalendarDays className="size-5 text-menta-escuro" aria-hidden />
            Cronograma dos seus {roteiro.dias.length} {roteiro.dias.length === 1 ? "dia" : "dias"} de passeio
          </h2>
          <p className="mt-1 text-sm text-marinho-suave">
            Horários, veículo ou embarcação, local de embarque e paradas confirmadas de cada dia.
          </p>

          <ul className="mt-4 divide-y divide-borda">
            {roteiro.dias.map((dia) => {
              const perfilOperacional = perfilOperacionalDoGuia(dia.guia);
              const textoEmbarque =
                dia.passeio.tipoEmbarque === "hotel"
                  ? dados.hotel.trim()
                    ? `Busca gratuita em: ${dados.hotel.trim()}`
                    : "Busca gratuita no seu hotel (informe abaixo)"
                  : "Ponto de encontro fixo (enviamos o mapa na véspera)";

              return (
                <li key={dia.numero} className="py-4 first:pt-2 last:pb-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-block rounded-full bg-menta-claro px-2.5 py-0.5 text-xs font-extrabold text-menta-escuro">
                        Dia {dia.numero} · {formatarDataCurta(dia.data)}
                      </span>
                      <h3 className="mt-1.5 text-base font-extrabold text-marinho">
                        {dia.passeio.titulo.split(" - ")[0]}
                      </h3>
                    </div>
                    <span className="shrink-0 text-base font-extrabold text-marinho">
                      {formatarMoeda(dia.divisao.totalPagoTurista)}
                    </span>
                  </div>

                  <ul className="mt-2.5 space-y-1.5 text-xs text-marinho sm:text-sm">
                    <li className="flex flex-wrap items-center gap-1.5">
                      <ShieldCheck className="size-4 shrink-0 text-menta-escuro" aria-hidden />
                      <span>
                        Guia <strong>{dia.guia.nomeFantasia}</strong>
                      </span>
                      <span className="rounded-full bg-fundo px-2 py-0.5 text-[11px] font-semibold text-marinho-suave ring-1 ring-borda">
                        Cadastur Verificado
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CarFront className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                      <span>
                        <strong>Transporte / modalidade:</strong> {perfilOperacional.veiculoModelo} · {dia.descricaoDoPreco}
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Clock className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                      <span>
                        <strong>Horário:</strong> saída às {dia.horarioDeSaida}
                        {!dia.passeio.dependeMareBaixa && ` · retorno previsto às ${dia.passeio.horarioRetorno}`}
                        {dia.passeio.dependeMareBaixa && ` · ${dia.passeio.horarioRetorno.toLowerCase()}`}
                      </span>
                    </li>
                    {dia.mare && (
                      <li className="flex items-start gap-1.5">
                        <Waves className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                        <span>
                          <strong>Maré baixa:</strong> {formatarAlturaDaMare(dia.mare.alturaEmMetros)} às{" "}
                          {formatarMinutosComoHorario(dia.mare.minutoDoDia)}
                        </span>
                      </li>
                    )}
                    <li className="flex items-start gap-1.5">
                      <MapPinned className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                      <span>
                        <strong>Embarque:</strong> {textoEmbarque}
                      </span>
                    </li>
                  </ul>

                  {dia.passeio.paradas.length > 0 && (
                    <p className="mt-2 text-xs leading-relaxed text-marinho-suave">
                      <strong className="text-marinho">Roteiro do dia:</strong> {dia.passeio.paradas.join(" · ")}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          {exibirDuploCorteJp && (
            <PainelDuploCorteJp
              quantidadeDias={roteiro.dias.length}
              viaLinkDaBio={viaLinkDaBio}
              totalMotor={total}
              passeioIds={roteiro.dias.map((dia) => dia.passeio.id)}
              className="mt-4"
            />
          )}

          <p className="mt-4 flex items-center justify-between rounded-xl bg-menta-claro px-4 py-3 text-marinho">
            <span className="font-extrabold">Total</span>
            <span className="text-2xl font-extrabold">{formatarMoeda(total)}</span>
          </p>
          {diasPausados.length > 0 && (
            <p role="alert" className="mt-3 flex gap-2 rounded-xl bg-coral-claro p-3 text-sm text-marinho">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
              A agenda de {diasPausados.map((dia) => dia.guia.nomeFantasia).join(", ")} está pausada em alguma data
              (certificado Cadastur vencendo). Volte ao roteiro e escolha outras datas para poder pagar.
            </p>
          )}
        </section>

        {/* Dados */}
        <section aria-labelledby="titulo-dados" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-borda sm:p-6">
          <h2 id="titulo-dados" className="text-xl font-extrabold text-marinho">
            Seus dados para o embarque
          </h2>
          <p className="mt-1 text-sm text-marinho-suave">
            O hotel e o WhatsApp vão para a agenda do guia, com o link do Google Maps e o envio do Card de Embarque às 20h da véspera.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Seu nome" erro={erros.nome}>
              <input
                className={estiloDoCampo}
                value={dados.nome}
                onChange={(evento) => alterar("nome", evento.target.value)}
                autoComplete="name"
                maxLength={40}
              />
            </Campo>
            <Campo rotulo="Nome do(a) acompanhante (opcional)">
              <input
                className={estiloDoCampo}
                value={dados.conjuge}
                onChange={(evento) => alterar("conjuge", evento.target.value)}
                maxLength={40}
              />
            </Campo>
            <Campo rotulo="Seu WhatsApp (com DDD)" erro={erros.whatsapp}>
              <input
                className={estiloDoCampo}
                value={dados.whatsapp}
                onChange={(evento) => alterar("whatsapp", evento.target.value)}
                onBlur={() => {
                  if (telefoneBrasileiroValido(dados.whatsapp)) {
                    setDados((anteriores) => ({ ...anteriores, whatsapp: formatarTelefone(anteriores.whatsapp) }));
                  }
                }}
                inputMode="tel"
                autoComplete="tel"
                placeholder="(83) 99999-0000"
                maxLength={20}
              />
            </Campo>
            <Campo rotulo={precisaDeHotel ? "Hotel de hospedagem" : "Hotel de hospedagem (opcional)"} erro={erros.hotel}>
              <input
                className={estiloDoCampo}
                value={dados.hotel}
                onChange={(evento) => alterar("hotel", evento.target.value)}
                placeholder="Ex.: Hotel Solmar, Av. Cabo Branco"
                maxLength={80}
              />
            </Campo>
          </div>
        </section>
      </div>

      {/* Pagamento */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <section aria-labelledby="titulo-pagamento" className="rounded-3xl bg-white p-5 shadow-lg ring-2 ring-menta">
          <h2 id="titulo-pagamento" className="flex items-center gap-2 text-xl font-extrabold text-marinho">
            <CreditCard className="size-5 text-coral" aria-hidden />
            Pagamento
          </h2>
          {exibirDuploCorteJp && (
            <PainelDuploCorteJp
              quantidadeDias={roteiro.dias.length}
              viaLinkDaBio={viaLinkDaBio}
              totalMotor={total}
              passeioIds={roteiro.dias.map((dia) => dia.passeio.id)}
              className="mt-3"
            />
          )}
          {exibirClimaJp && <SeloClimaAguaJp mesCalendario={mesPrimeiroPasseio} className="mt-3" />}
          {roteiro.engenhariaTarifariaJp && (
            <p className="mt-2 text-xs font-semibold text-marinho-suave">
              {roteiro.engenhariaTarifariaJp.rotuloDegrau} · preços do seed João Pessoa
            </p>
          )}

          <p className="mt-3 text-sm text-marinho-suave">Total a pagar</p>
          <p className="text-4xl font-extrabold text-marinho">{formatarMoeda(total)}</p>
          <p className="mt-1 text-xs text-marinho-suave">
            Preço final, sem surpresas: inclui a proteção anti-furo com substituição às 06:30 e a agenda sincronizada.
          </p>
          <LinhaDeVantagemDaBio
            dias={roteiro.dias}
            nomeDoAnfitriao={entrada.anfitriao?.nomeFantasia ?? null}
            viaLinkDaBio={Boolean(entrada.anfitriao)}
            className="mt-2"
          />

          {!codigoDoVoucher ? (
            <>
              <Button
                type="button"
                variant="conversao"
                size="grande"
                className="mt-5 w-full"
                onClick={gerarPix}
                disabled={diasPausados.length > 0}
              >
                <QrCode /> Gerar Pix de {formatarMoeda(total)}
              </Button>
              <Button type="button" variant="contorno" size="padrao" className="mt-2 w-full" disabled>
                <CreditCard /> Cartão de crédito (em breve)
              </Button>
              {Object.values(erros).some(Boolean) && (
                <p role="alert" className="mt-3 text-sm font-semibold text-coral">
                  Corrija os campos destacados para gerar o Pix.
                </p>
              )}
            </>
          ) : (
            <div className="mt-5 space-y-3" aria-live="polite">
              <div className="rounded-2xl bg-fundo p-4 text-center ring-1 ring-borda">
                <QrCode className="mx-auto size-24 text-marinho" aria-hidden />
                <p className="mt-2 text-xs font-bold uppercase tracking-wide text-coral">QR Code de demonstração</p>
                <p className="mt-1 text-xs text-marinho-suave">Não é um Pix de verdade e não cobra nada.</p>
              </div>
              <div>
                <label htmlFor="pix-copia-e-cola" className="text-xs font-bold text-marinho">
                  Pix copia e cola (demonstração)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id="pix-copia-e-cola"
                    readOnly
                    value={codigoPixDeDemonstracao}
                    className={cn(estiloDoCampo, "font-mono text-xs")}
                    onFocus={(evento) => evento.currentTarget.select()}
                  />
                  <Button type="button" variant="contorno" size="padrao" onClick={() => void copiarCodigoPix(codigoPixDeDemonstracao)}>
                    {copiou ? <Check /> : <Copy />}
                    {copiou ? "Copiado" : "Copiar"}
                  </Button>
                </div>
              </div>
              <Button type="button" variant="acao" size="grande" className="w-full" onClick={simularPagamentoAprovado}>
                <ShieldCheck /> Simular pagamento aprovado
              </Button>
              <p className="text-center text-xs text-marinho-suave">Voucher da sua viagem: {codigoDoVoucher}</p>
            </div>
          )}

          {erroDoPagamento && (
            <p role="alert" className="mt-3 text-sm font-semibold text-coral">
              {erroDoPagamento}
            </p>
          )}

          <p className="mt-4 flex gap-2 rounded-xl bg-dourado/20 p-3 text-xs leading-relaxed text-marinho">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <strong>Demonstração:</strong> o gateway de pagamento (Asaas) ainda não está conectado. Este botão
              simula um Pix aprovado e gera o voucher, a agenda e a linha do tempo anti-furo.
            </span>
          </p>
        </section>
      </aside>
    </div>
  );
}

function Campo({ rotulo, erro, children }: { rotulo: string; erro?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-marinho">
      {rotulo}
      <span className="mt-1 block">{children}</span>
      {erro && (
        <span role="alert" className="mt-1 block text-xs font-semibold text-coral">
          {erro}
        </span>
      )}
    </label>
  );
}
