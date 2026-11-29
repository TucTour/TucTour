"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarX2,
  Check,
  Copy,
  Eye,
  Minus,
  Pencil,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { useEdicaoFacil } from "@/components/guia/edicao-facil";
import { TextoRico } from "@/components/texto-rico";
import { Button } from "@/components/ui/button";
import { listarFilaDeSubstitutos } from "@/lib/contatos-demo";
import { buscarGuiaPorId, type Guia, type Passeio } from "@/lib/guias-demo";
import {
  ajustarVagasVendidas,
  alternarBloqueioDoDia,
  amanhaIso,
  descreverDataIsoCurta,
  diaEstaBloqueado,
  montarCobrancaExpress,
  useDataDeHojeIso,
  useExtratoDosOito,
  vagasRestantes,
  vagasVendidasNaAreia,
} from "@/lib/modo-dono";
import { formatarMoeda, montarExemploDoPacoteCompacto } from "@/lib/precos";
import { cn } from "@/lib/utils";

/*
  BARRA DO MODO DONO (SPEC.md, Seção 3.5, item 2)

  Visão exclusiva do próprio guia, no topo da página dele. Só aparece quando a página está em
  ?editar=1 (a simulação de o guia entrar pelo link seguro do WhatsApp). O turista nunca vê.
  São 5 funções de um toque, sem formulário longo:
  1) Venda na areia  2) Cobrança express  3) Edição fácil  4) Esquadrão e extrato dos 8%  5) Collab.
  Tudo é simulação guardada no navegador: nada é enviado, cobrado ou gravado de verdade.
*/

const estiloDoCampo =
  "h-10 w-full rounded-xl border border-borda bg-white px-3 text-sm text-marinho focus:border-menta focus:outline-none focus:ring-2 focus:ring-menta/30";

export function BarraDoModoDono({ guia, passeios }: { guia: Guia; passeios: Passeio[] }) {
  const { ativo } = useEdicaoFacil();
  const hoje = useDataDeHojeIso();
  if (!ativo) return null;

  return (
    <section
      aria-label="Barra do Modo Dono"
      data-testid="barra-do-modo-dono"
      className="border-b-4 border-dourado bg-marinho text-white"
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-dourado">
          <ShieldCheck className="size-5" aria-hidden />
          Modo Dono · Barra de controle de bolso
        </p>
        <p className="mt-1 max-w-2xl text-sm text-white/85">
          Só você, {guia.nomeFantasia}, vê esta barra. Cada função funciona com um toque, para você resolver na areia,
          sem digitar. Nesta demonstração, nada é enviado nem cobrado de verdade.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <TileVendaNaAreia passeios={passeios} hoje={hoje} />
          <TileCobrancaExpress guia={guia} passeios={passeios} hoje={hoje} />
          <TileEdicaoFacil handle={guia.handle} />
          <TileEsquadrao guia={guia} />
          <TileCollab />
        </div>
      </div>
    </section>
  );
}

/* ---------------- Peças comuns ---------------- */

function Tile({ titulo, icone, children }: { titulo: string; icone: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-2xl bg-white p-4 text-marinho shadow-sm">
      <h3 className="flex items-center gap-2 text-base font-extrabold">
        <span className="text-menta-escuro" aria-hidden>
          {icone}
        </span>
        {titulo}
      </h3>
      <div className="mt-3 flex flex-1 flex-col gap-3">{children}</div>
    </div>
  );
}

function SeletorDePasseio({
  id,
  passeios,
  valor,
  aoMudar,
}: {
  id: string;
  passeios: Passeio[];
  valor: string;
  aoMudar: (novoId: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-bold text-marinho-suave">
        Passeio
      </label>
      <select id={id} className={estiloDoCampo} value={valor} onChange={(evento) => aoMudar(evento.target.value)}>
        {passeios.map((passeio) => (
          <option key={passeio.id} value={passeio.id}>
            {passeio.titulo.split(" - ")[0]} ({passeio.modalidade === "privativo" ? "privativo" : "compartilhado"})
          </option>
        ))}
      </select>
    </div>
  );
}

/* ---------------- 1) Venda na areia ---------------- */

function TileVendaNaAreia({ passeios, hoje }: { passeios: Passeio[]; hoje: string | null }) {
  const { edicoes, atualizar, anunciar } = useEdicaoFacil();
  const primeiroCompartilhado = passeios.find((passeio) => passeio.modalidade === "compartilhado");
  const [passeioId, setPasseioId] = useState(primeiroCompartilhado?.id ?? passeios[0]?.id ?? "");
  const [explicacao, setExplicacao] = useState<string | null>(null);

  const passeio = passeios.find((item) => item.id === passeioId) ?? null;
  const amanha = hoje ? amanhaIso(hoje) : null;
  const dataCurta = amanha ? descreverDataIsoCurta(amanha) : "amanhã";
  const bloqueado = amanha ? diaEstaBloqueado(edicoes, amanha) : false;
  const vendidas = passeio && amanha ? vagasVendidasNaAreia(edicoes, passeio.id, amanha) : 0;

  function alternarBloqueio() {
    if (!amanha) return;
    const vaiBloquear = !bloqueado;
    atualizar((anterior) => ({ ...anterior, diasBloqueados: alternarBloqueioDoDia(anterior.diasBloqueados, amanha) }));
    anunciar(
      vaiBloquear
        ? `🔴 Amanhã (${dataCurta}) bloqueado. Ele já aparece como indisponível na sua agenda.`
        : `🟢 Amanhã (${dataCurta}) liberado de novo.`,
    );
  }

  function mudarVaga(variacao: 1 | -1) {
    if (!passeio || !amanha) return;
    if (passeio.modalidade === "privativo") {
      setExplicacao(
        "Este passeio é privativo: o veículo é todo do cliente e não tem vagas por assento. Para fechar o dia, toque em “Bloquear amanhã”.",
      );
      return;
    }
    setExplicacao(null);
    atualizar((anterior) => ({
      ...anterior,
      vagasVendidasNaAreia: ajustarVagasVendidas(anterior.vagasVendidasNaAreia, passeio, amanha, variacao),
    }));
  }

  return (
    <Tile titulo="Venda na areia" icone={<CalendarX2 className="size-5" />}>
      <Button
        type="button"
        variant={bloqueado ? "acao" : "conversao"}
        onClick={alternarBloqueio}
        disabled={!amanha}
        aria-pressed={bloqueado}
        data-testid="botao-bloquear-amanha"
      >
        {bloqueado ? <CalendarCheck /> : <CalendarX2 />}
        {bloqueado ? `Liberar amanhã (${dataCurta})` : `Bloquear amanhã (${dataCurta})`}
      </Button>

      {passeios.length > 0 && (
        <>
          <SeletorDePasseio
            id="vagas-passeio"
            passeios={passeios}
            valor={passeioId}
            aoMudar={(novoId) => {
              setPasseioId(novoId);
              setExplicacao(null);
            }}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="contorno"
              size="pequeno"
              className="flex-1"
              onClick={() => mudarVaga(1)}
              data-testid="botao-menos-uma-vaga"
            >
              <Minus /> 1 vaga
            </Button>
            <Button
              type="button"
              variant="contorno"
              size="pequeno"
              className="flex-1"
              onClick={() => mudarVaga(-1)}
              data-testid="botao-mais-uma-vaga"
            >
              <Plus /> 1 vaga
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-marinho-suave" aria-live="polite" data-testid="situacao-das-vagas">
            {explicacao ??
              (passeio?.modalidade === "compartilhado"
                ? `Amanhã restam ${vagasRestantes(passeio, vendidas)} de ${passeio.capacidade} vagas. Toque em “− 1 vaga” quando vender uma na praia e em “+ 1 vaga” para devolver.`
                : "Passeio privativo: não tem vagas por assento.")}
          </p>
        </>
      )}
    </Tile>
  );
}

/* ---------------- 2) Cobrança express ---------------- */

function TileCobrancaExpress({ guia, passeios, hoje }: { guia: Guia; passeios: Passeio[]; hoje: string | null }) {
  const { anunciar } = useEdicaoFacil();
  const [passeioId, setPasseioId] = useState(passeios[0]?.id ?? "");
  const [dataEscolhida, setDataEscolhida] = useState("");
  const [cliente, setCliente] = useState("");
  const [mostrarCard, setMostrarCard] = useState(false);
  const [copiou, setCopiou] = useState(false);

  const passeio = passeios.find((item) => item.id === passeioId) ?? null;
  const dataEfetiva = dataEscolhida || (hoje ? amanhaIso(hoje) : "");

  const cobranca = useMemo(
    () => (passeio && dataEfetiva ? montarCobrancaExpress(guia, passeio, dataEfetiva, cliente) : null),
    [guia, passeio, dataEfetiva, cliente],
  );

  async function copiar() {
    if (!cobranca) return;
    try {
      await navigator.clipboard.writeText(cobranca.texto);
      setCopiou(true);
      setTimeout(() => setCopiou(false), 2500);
    } catch {
      anunciar("Não consegui copiar sozinho. Selecione a mensagem e copie com Ctrl+C.", "erro");
    }
  }

  return (
    <Tile titulo="Cobrança express" icone={<Receipt className="size-5" />}>
      <p className="text-xs leading-relaxed text-marinho-suave">
        Um cliente te chamou no seu WhatsApp? Escolha o passeio e gere o card com pagamento seguro.
      </p>
      {passeios.length === 0 ? (
        <p className="text-xs text-marinho-suave">Cadastre um passeio para gerar cobranças.</p>
      ) : (
        <>
          <SeletorDePasseio
            id="cobranca-passeio"
            passeios={passeios}
            valor={passeioId}
            aoMudar={(novoId) => {
              setPasseioId(novoId);
              setMostrarCard(false);
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="cobranca-data" className="text-xs font-bold text-marinho-suave">
                Data
              </label>
              <input
                id="cobranca-data"
                type="date"
                className={estiloDoCampo}
                value={dataEfetiva}
                min={hoje ?? undefined}
                onChange={(evento) => {
                  setDataEscolhida(evento.target.value);
                  setMostrarCard(false);
                }}
              />
            </div>
            <div>
              <label htmlFor="cobranca-cliente" className="text-xs font-bold text-marinho-suave">
                Cliente (opcional)
              </label>
              <input
                id="cobranca-cliente"
                type="text"
                className={estiloDoCampo}
                value={cliente}
                maxLength={40}
                placeholder="Nome"
                onChange={(evento) => {
                  setCliente(evento.target.value);
                  setMostrarCard(false);
                }}
              />
            </div>
          </div>

          {cobranca && (
            <p className="rounded-xl bg-fundo p-3 text-xs leading-relaxed text-marinho" data-testid="valores-da-cobranca">
              {cobranca.nomeDaTemporada}: você recebe <strong>{formatarMoeda(cobranca.valorLiquidoDoGuia)}</strong> (100%
              seu). O cliente paga <strong>{formatarMoeda(cobranca.totalDoCliente)}</strong>, com a taxa de conveniência
              por cima.
            </p>
          )}

          <Button type="button" variant="acao" onClick={() => setMostrarCard(true)} disabled={!cobranca}>
            <Receipt /> Gerar cobrança express
          </Button>

          {mostrarCard && cobranca && (
            <div data-testid="card-da-cobranca">
              <div className="rounded-2xl rounded-bl-md bg-[#D9FDD3] px-3.5 py-2.5 text-sm leading-relaxed text-marinho shadow-sm">
                <TextoRico texto={cobranca.texto} />
              </div>
              <Button type="button" variant="contorno" size="pequeno" className="mt-2" onClick={copiar}>
                {copiou ? <Check /> : <Copy />}
                {copiou ? "Mensagem copiada" : "Copiar mensagem"}
              </Button>
              <p className="mt-1 text-[11px] text-marinho-suave">
                Demonstração: nada foi enviado. Cole a mensagem no chat do cliente.
              </p>
            </div>
          )}
        </>
      )}
    </Tile>
  );
}

/* ---------------- 3) Edição fácil ---------------- */

function TileEdicaoFacil({ handle }: { handle: string }) {
  function abrirEdicao() {
    const campo = document.querySelector<HTMLElement>('[aria-label^="Editar a sua apresentação"]');
    if (!campo) return;
    campo.scrollIntoView({ block: "center" });
    campo.click();
  }

  return (
    <Tile titulo="Edição fácil na tela" icone={<Pencil className="size-5" />}>
      <p className="text-xs leading-relaxed text-marinho-suave">
        A edição já está ligada. Toque em qualquer texto com contorno pontilhado ou em “Trocar foto” e mude na hora.
        Para mudar valores, fale com a secretária no WhatsApp.
      </p>
      <Button type="button" variant="acao" onClick={abrirEdicao} data-testid="botao-abrir-edicao">
        <Pencil /> Editar minha apresentação
      </Button>
      <Button asChild variant="contorno" size="pequeno">
        <a href={`/@${handle}`}>
          <Eye /> Ver como o turista vê
        </a>
      </Button>
    </Tile>
  );
}

/* ---------------- 4) Esquadrão e extrato dos 8% ---------------- */

function TileEsquadrao({ guia }: { guia: Guia }) {
  const extrato = useExtratoDosOito(guia.id);
  const backups = useMemo(
    () => listarFilaDeSubstitutos(guia).filter((candidato) => candidato.origem === "backup-do-titular"),
    [guia],
  );
  const complementares = guia.parceirosDeConfiancaIds
    .map((id) => buscarGuiaPorId(id))
    .filter((parceiro): parceiro is Guia => parceiro !== null);
  const comissaoDoExemplo = montarExemploDoPacoteCompacto().linkDaBio.comissaoAnfitriao;

  return (
    <Tile titulo="Esquadrão e extrato dos 8%" icone={<Users className="size-5" />}>
      <div className="rounded-xl bg-menta-claro p-3 text-sm" data-testid="extrato-dos-8">
        <p className="text-xs font-bold text-marinho-suave">Saldo dos 8% de indicação</p>
        <p className="text-2xl font-extrabold">{formatarMoeda(extrato.comissaoTotal)}</p>
        <p className="mt-1 text-xs leading-relaxed text-marinho-suave">
          {extrato.quantidadeDeReservas > 0
            ? `De ${extrato.quantidadeDeReservas} ${extrato.quantidadeDeReservas === 1 ? "reserva feita" : "reservas feitas"} pelo seu link neste aparelho.`
            : `Ainda sem reservas pelo seu link neste aparelho. Como exemplo, no pacote compacto de R$ 990,00 os 8% dos três dias de parceiros somam ${formatarMoeda(comissaoDoExemplo)}.`}
        </p>
      </div>

      <details className="rounded-xl bg-fundo p-3 text-sm">
        <summary className="cursor-pointer font-bold">Backups das 06h30 ({backups.length})</summary>
        <ul className="mt-2 space-y-1 text-xs text-marinho-suave">
          {backups.map((candidato) => (
            <li key={candidato.id}>
              {candidato.ordem}º {candidato.nomeFantasia} · {candidato.veiculoModelo}
            </li>
          ))}
        </ul>
      </details>
      <details className="rounded-xl bg-fundo p-3 text-sm">
        <summary className="cursor-pointer font-bold">Parceiros do seu pacote ({complementares.length})</summary>
        <ul className="mt-2 space-y-1 text-xs text-marinho-suave">
          {complementares.length > 0 ? (
            complementares.map((parceiro) => (
              <li key={parceiro.id}>
                {parceiro.nomeFantasia} · {parceiro.macroTipoTurismo}
              </li>
            ))
          ) : (
            <li>Você ainda não indicou parceiros de pacote.</li>
          )}
        </ul>
      </details>
      <p className="text-[11px] text-marinho-suave">Perfis de demonstração, com nomes e placas inventados.</p>
    </Tile>
  );
}

/* ---------------- 5) Collab com nano-viajantes ---------------- */

function TileCollab() {
  const { edicoes, atualizar, anunciar } = useEdicaoFacil();
  const ligado = edicoes.aceitaNanoViajantes ?? true;

  function alternar() {
    atualizar((anterior) => ({ ...anterior, aceitaNanoViajantes: !ligado }));
    anunciar(
      ligado
        ? "Collab desligada: você não recebe nano-viajantes com a tarifa de 30%."
        : "🌟 Collab ligada: nano-viajantes verificados podem reservar com 30% de desconto em troca de 3 Stories.",
    );
  }

  return (
    <Tile titulo="Nano-viajantes (collab)" icone={<Sparkles className="size-5" />}>
      <p className="text-xs leading-relaxed text-marinho-suave">
        Aceitar nano-viajantes verificados: tarifa collab de 30% de desconto em troca de 3 Stories durante o passeio.
      </p>
      <button
        type="button"
        role="switch"
        aria-checked={ligado}
        onClick={alternar}
        data-testid="chave-collab"
        className={cn(
          "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold ring-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta",
          ligado ? "bg-menta-claro ring-menta" : "bg-fundo ring-borda",
        )}
      >
        <span>{ligado ? "Collab ligada" : "Collab desligada"}</span>
        <span
          aria-hidden
          className={cn("relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors", ligado ? "bg-menta-escuro" : "bg-marinho-suave/40")}
        >
          <span
            className={cn(
              "absolute top-0.5 size-5 rounded-full bg-white shadow transition-all",
              ligado ? "left-[1.375rem]" : "left-0.5",
            )}
          />
        </span>
      </button>
    </Tile>
  );
}
