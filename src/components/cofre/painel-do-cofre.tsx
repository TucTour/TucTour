"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  Check,
  FastForward,
  Gift,
  Lock,
  LockOpen,
  MapPinned,
  PiggyBank,
  RotateCcw,
  ShoppingBag,
  Ticket,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  BONUS_DE_ENTRADA,
  DIAS_DO_PACOTE_PROPRIO,
  TAXA_DO_CASHBACK,
  VALIDADE_EM_MESES,
  VENDAS_PARA_DESBLOQUEAR,
  avancarTempo,
  calcularCashback,
  classificarSeguidores,
  criarCofre,
  instagramValido,
  registrarPacoteProprio,
  registrarVendaIndicada,
  situacaoDoCofre,
  statusDoLancamento,
  type Cofre,
  type StatusDoLancamento,
} from "@/lib/cofre-nano";
import { apagarCofre, salvarCofre, useCofreSalvo } from "@/lib/cofre-salvo";
import { converterTextoEmData, formatarDataLonga } from "@/lib/datas";
import { lerDddDoTelefone, type LeituraDoDdd } from "@/lib/ddds";
import { formatarTelefone, telefoneBrasileiroValido } from "@/lib/fechamento";
import { formatarDataIso } from "@/lib/parametros-roteiro";
import { formatarMoeda } from "@/lib/precos";
import { cn } from "@/lib/utils";

/*
  PAINEL DO COFRE DE FÉRIAS (Nano-Viajantes de 2 mil a 10 mil seguidores)
  1) Cadastro com leitura automática do DDD (polo emissor de alta renda).
  2) Cofre com o bônus de R$ 150 (bloqueado até 2 vendas ou pacote próprio de 4+ dias) e cashback de 8%.
  3) Validade de 18 meses, com simulador para ver a regra funcionando.
*/

function dataBonita(iso: string): string {
  return formatarDataLonga(converterTextoEmData(iso));
}

/* ---------------- Aviso do DDD (aparece enquanto a pessoa digita) ---------------- */

function AvisoDoDdd({ leitura }: { leitura: LeituraDoDdd }) {
  if (leitura.estado === "vazio" || leitura.estado === "incompleto") return null;
  if (leitura.estado === "invalido") {
    return (
      <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-coral-escuro">
        <AlertTriangle className="size-4" aria-hidden /> O DDD {leitura.ddd} não existe no Brasil. Confira o número.
      </p>
    );
  }
  const { info } = leitura;
  return (
    <p
      className={cn(
        "mt-1.5 flex flex-wrap items-center gap-1.5 text-sm font-semibold",
        info.altaRenda ? "text-menta-escuro" : "text-marinho-suave",
      )}
    >
      <MapPinned className="size-4" aria-hidden />
      DDD {info.ddd}: {info.regiao} ({info.uf})
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-xs font-bold",
          info.altaRenda ? "bg-menta-claro text-menta-escuro" : "bg-borda text-marinho-suave",
        )}
      >
        {info.altaRenda ? "Polo emissor de alta renda" : "Emissor regional"}
      </span>
    </p>
  );
}

/* ---------------- Cadastro ---------------- */

type ErrosDoCadastro = Partial<Record<"nome" | "instagram" | "whatsapp" | "seguidores", string>>;

function Cadastro() {
  const [nome, setNome] = useState("");
  const [instagram, setInstagram] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [seguidores, setSeguidores] = useState("");
  const [erros, setErros] = useState<ErrosDoCadastro>({});
  const [erroGeral, setErroGeral] = useState("");

  const leituraDoDdd = lerDddDoTelefone(whatsapp);
  const numeroDeSeguidores = Number(seguidores.replace(/\D/g, ""));
  const classificacao = seguidores ? classificarSeguidores(numeroDeSeguidores) : null;

  function abrirCofre(evento: React.FormEvent) {
    evento.preventDefault();
    const novosErros: ErrosDoCadastro = {};
    if (nome.trim().length < 2) novosErros.nome = "Escreva o seu nome.";
    if (!instagramValido(instagram)) novosErros.instagram = "Informe o seu @ do Instagram (ex.: @apenasmis).";
    if (!telefoneBrasileiroValido(whatsapp)) novosErros.whatsapp = "Informe um WhatsApp válido com DDD.";
    else if (leituraDoDdd.estado !== "ok") novosErros.whatsapp = "O DDD informado não existe no Brasil.";
    if (!seguidores || !classificacao) novosErros.seguidores = "Informe o seu número de seguidores.";
    else if (!classificacao.podeEntrar) novosErros.seguidores = classificacao.explicacao;
    setErros(novosErros);
    setErroGeral("");
    if (Object.keys(novosErros).length > 0 || leituraDoDdd.estado !== "ok") return;

    // A data de hoje só é lida aqui, dentro do clique (nunca ao desenhar a tela).
    const hoje = formatarDataIso(new Date());
    const cofre = criarCofre(
      { nomeCriador: nome, instagram, whatsapp: formatarTelefone(whatsapp), dddOrigem: leituraDoDdd.info.ddd, seguidores: numeroDeSeguidores },
      hoje,
    );
    if (!salvarCofre(cofre)) setErroGeral("Não consegui guardar o cofre neste navegador. Verifique se o armazenamento do navegador está liberado.");
  }

  const campo = "w-full rounded-xl border bg-white px-4 py-3 text-base text-marinho outline-none focus:border-menta focus:ring-2 focus:ring-menta/30";

  return (
    <form onSubmit={abrirCofre} noValidate className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-borda sm:p-8">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold text-marinho">
        <PiggyBank className="size-6 text-menta-escuro" aria-hidden /> Abra o seu Cofre de Férias
      </h2>
      <p className="mt-1 text-marinho-suave">
        Leva 1 minuto. O bônus de {formatarMoeda(BONUS_DE_ENTRADA)} já é guardado no cofre assim que você entra.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cofre-nome" className="mb-1.5 block text-sm font-bold text-marinho">
            Seu nome
          </label>
          <input
            id="cofre-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            autoComplete="name"
            className={cn(campo, erros.nome ? "border-coral" : "border-borda")}
            aria-invalid={Boolean(erros.nome)}
          />
          {erros.nome && <p className="mt-1 text-sm font-semibold text-coral-escuro">{erros.nome}</p>}
        </div>

        <div>
          <label htmlFor="cofre-instagram" className="mb-1.5 block text-sm font-bold text-marinho">
            Seu Instagram
          </label>
          <input
            id="cofre-instagram"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="@apenasmis"
            autoCapitalize="none"
            className={cn(campo, erros.instagram ? "border-coral" : "border-borda")}
            aria-invalid={Boolean(erros.instagram)}
          />
          {erros.instagram && <p className="mt-1 text-sm font-semibold text-coral-escuro">{erros.instagram}</p>}
        </div>

        <div>
          <label htmlFor="cofre-whatsapp" className="mb-1.5 block text-sm font-bold text-marinho">
            Seu WhatsApp (com DDD)
          </label>
          <input
            id="cofre-whatsapp"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            onBlur={() => telefoneBrasileiroValido(whatsapp) && setWhatsapp(formatarTelefone(whatsapp))}
            inputMode="tel"
            placeholder="(11) 99999-0000"
            autoComplete="tel"
            className={cn(campo, erros.whatsapp ? "border-coral" : "border-borda")}
            aria-invalid={Boolean(erros.whatsapp)}
          />
          <AvisoDoDdd leitura={leituraDoDdd} />
          {erros.whatsapp && <p className="mt-1 text-sm font-semibold text-coral-escuro">{erros.whatsapp}</p>}
        </div>

        <div>
          <label htmlFor="cofre-seguidores" className="mb-1.5 block text-sm font-bold text-marinho">
            Quantos seguidores você tem?
          </label>
          <input
            id="cofre-seguidores"
            value={seguidores}
            onChange={(e) => setSeguidores(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            placeholder="5400"
            className={cn(campo, erros.seguidores ? "border-coral" : "border-borda")}
            aria-invalid={Boolean(erros.seguidores)}
          />
          {classificacao && (
            <p
              className={cn(
                "mt-1.5 text-sm font-semibold",
                classificacao.podeEntrar ? "text-menta-escuro" : "text-coral-escuro",
              )}
            >
              {classificacao.titulo}
            </p>
          )}
          {erros.seguidores && <p className="mt-1 text-sm font-semibold text-coral-escuro">{erros.seguidores}</p>}
        </div>
      </div>

      {erroGeral && <p className="mt-4 text-sm font-semibold text-coral-escuro">{erroGeral}</p>}

      <Button type="submit" variant="conversao" size="grande" className="mt-6 w-full sm:w-auto">
        <Gift className="size-5" aria-hidden /> Abrir meu cofre e guardar {formatarMoeda(BONUS_DE_ENTRADA)}
      </Button>
      <p className="mt-3 text-xs text-marinho-suave">
        Demonstração: o cofre fica guardado só neste navegador, até conectarmos o banco de dados e o login.
      </p>
    </form>
  );
}

/* ---------------- Cofre aberto ---------------- */

const ROTULO_DO_STATUS: Record<StatusDoLancamento, { texto: string; classe: string }> = {
  bloqueado: { texto: "Bloqueado", classe: "bg-dourado/25 text-marinho" },
  disponivel: { texto: "Disponível", classe: "bg-menta-claro text-menta-escuro" },
  expirado: { texto: "Expirado", classe: "bg-borda text-marinho-suave" },
};

const VALORES_DE_VENDA = [1200, 2169.2, 3500];

function CofreAberto({ cofre }: { cofre: Cofre }) {
  const [valorDaVenda, setValorDaVenda] = useState(2169.2);
  const [diasDoPacote, setDiasDoPacote] = useState(4);

  const situacao = situacaoDoCofre(cofre);
  const classificacao = classificarSeguidores(cofre.seguidores);
  const leituraDoDdd = lerDddDoTelefone(cofre.whatsapp);
  const bonusLiberado = cofre.bonusDesbloqueadoEmIso !== null;
  const bonus = cofre.lancamentos.find((lancamento) => lancamento.tipo === "bonus-entrada");
  const bonusExpirado = bonus ? statusDoLancamento(bonus, cofre.hojeIso) === "expirado" : false;
  const venceLogo = situacao.diasParaProximaExpiracao !== null && situacao.diasParaProximaExpiracao <= 90;

  const progressoDasVendas = Math.min(cofre.vendasIndicadas, VENDAS_PARA_DESBLOQUEAR);

  return (
    <div className="space-y-8">
      {/* Cartão do criador */}
      <section className="rounded-3xl bg-marinho p-6 text-white sm:p-8" aria-label="Seu perfil de embaixador">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-menta">
              <BadgeCheck className="size-4" aria-hidden /> Embaixador Bora Viajar!
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">{cofre.nomeCriador}</h2>
            <p className="text-white/80">
              @{cofre.instagram} · {cofre.seguidores.toLocaleString("pt-BR")} seguidores
            </p>
            <p className="mt-1 text-sm font-semibold text-menta">{classificacao.titulo}</p>
            {leituraDoDdd.estado === "ok" && (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/85">
                <MapPinned className="size-4" aria-hidden /> DDD {leituraDoDdd.info.ddd}: {leituraDoDdd.info.regiao} ({leituraDoDdd.info.uf})
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-bold",
                    leituraDoDdd.info.altaRenda ? "bg-menta text-marinho" : "bg-white/15 text-white",
                  )}
                >
                  {leituraDoDdd.info.altaRenda ? "Polo emissor de alta renda" : "Emissor regional"}
                </span>
              </p>
            )}
          </div>
          <div className="rounded-2xl bg-white/10 p-4 text-sm">
            <p className="flex items-center gap-2 font-bold text-menta">
              <Ticket className="size-4" aria-hidden /> Seu cupom exclusivo
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold">{cofre.cupom}</p>
            <p className="mt-2 text-white/75">
              Sua vitrine: boraviajar.com.br/roteiro/{cofre.slugDaVitrine}
              <span className="block text-xs text-white/60">(a página da vitrine chega na próxima etapa)</span>
            </p>
          </div>
        </div>
      </section>

      {/* Saldos */}
      <section aria-label="Saldos do cofre" className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 ring-1 ring-borda">
          <p className="flex items-center gap-2 text-sm font-bold text-marinho-suave">
            {bonusLiberado ? <LockOpen className="size-4 text-menta-escuro" aria-hidden /> : <Lock className="size-4" aria-hidden />}
            Bônus de entrada
          </p>
          <p className="mt-1 text-3xl font-extrabold text-marinho">
            {formatarMoeda(situacao.saldoBonusBloqueado + situacao.saldoBonusLiberado)}
          </p>
          <p className="mt-1 text-sm font-semibold text-marinho-suave">
            {bonusExpirado
              ? "Expirou sem ser desbloqueado"
              : bonusLiberado
                ? `Desbloqueado em ${dataBonita(cofre.bonusDesbloqueadoEmIso as string)}`
                : "Bloqueado: faltam condições abaixo"}
          </p>
        </div>
        <div className="rounded-3xl bg-white p-5 ring-1 ring-borda">
          <p className="flex items-center gap-2 text-sm font-bold text-marinho-suave">
            <ShoppingBag className="size-4" aria-hidden /> Cashback de {TAXA_DO_CASHBACK * 100}%
          </p>
          <p className="mt-1 text-3xl font-extrabold text-marinho">{formatarMoeda(situacao.saldoCashbackDisponivel)}</p>
          <p className="mt-1 text-sm font-semibold text-marinho-suave">
            de {cofre.vendasIndicadas} {cofre.vendasIndicadas === 1 ? "venda indicada" : "vendas indicadas"}
          </p>
        </div>
        <div className="rounded-3xl bg-menta-claro p-5 ring-1 ring-menta/40">
          <p className="flex items-center gap-2 text-sm font-bold text-menta-escuro">
            <PiggyBank className="size-4" aria-hidden /> Disponível para usar
          </p>
          <p className="mt-1 text-3xl font-extrabold text-marinho">{formatarMoeda(situacao.saldoDisponivel)}</p>
          <p className="mt-1 text-sm font-semibold text-marinho-suave">
            {situacao.saldoBonusBloqueado > 0
              ? `+ ${formatarMoeda(situacao.saldoBonusBloqueado)} bloqueados`
              : situacao.saldoDisponivel > 0
                ? "Tudo liberado"
                : "Nenhum saldo ativo agora"}
          </p>
        </div>
      </section>

      {/* Validade */}
      <section
        aria-label="Validade do cofre"
        className={cn(
          "flex items-start gap-3 rounded-2xl p-4 ring-1",
          venceLogo ? "bg-coral-claro ring-coral/40" : "bg-white ring-borda",
        )}
      >
        <CalendarClock className={cn("mt-0.5 size-5 shrink-0", venceLogo ? "text-coral-escuro" : "text-menta-escuro")} aria-hidden />
        <div className="text-sm">
          <p className="font-extrabold text-marinho">
            Hoje (simulado): {dataBonita(cofre.hojeIso)}
          </p>
          {situacao.proximaExpiracaoIso && situacao.diasParaProximaExpiracao !== null ? (
            <p className="mt-0.5 text-marinho">
              Próximo valor a vencer: <strong>{dataBonita(situacao.proximaExpiracaoIso)}</strong> (em{" "}
              {situacao.diasParaProximaExpiracao} {situacao.diasParaProximaExpiracao === 1 ? "dia" : "dias"}).{" "}
              {venceLogo && "Use antes que expire!"}
            </p>
          ) : (
            <p className="mt-0.5 text-marinho">Nenhum valor ativo no cofre agora.</p>
          )}
          {situacao.saldoExpirado > 0 && (
            <p className="mt-0.5 font-semibold text-coral-escuro">
              {formatarMoeda(situacao.saldoExpirado)} expiraram por passar de {VALIDADE_EM_MESES} meses.
            </p>
          )}
        </div>
      </section>

      {/* Como desbloquear */}
      <section aria-labelledby="como-desbloquear" className="rounded-3xl bg-white p-6 ring-1 ring-borda">
        <h3 id="como-desbloquear" className="text-xl font-extrabold text-marinho">
          Como desbloquear os {formatarMoeda(BONUS_DE_ENTRADA)}
        </h3>
        <p className="mt-1 text-marinho-suave">Basta cumprir UMA das duas condições:</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className={cn("rounded-2xl p-4 ring-1", cofre.vendasIndicadas >= VENDAS_PARA_DESBLOQUEAR ? "bg-menta-claro ring-menta/40" : "ring-borda")}>
            <p className="flex items-center gap-2 font-extrabold text-marinho">
              {cofre.vendasIndicadas >= VENDAS_PARA_DESBLOQUEAR && <Check className="size-5 text-menta-escuro" aria-hidden />}
              Gerar {VENDAS_PARA_DESBLOQUEAR} vendas indicadas
            </p>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={VENDAS_PARA_DESBLOQUEAR}
              aria-valuenow={progressoDasVendas}
              aria-label="Vendas indicadas"
              className="mt-3 h-2.5 overflow-hidden rounded-full bg-borda"
            >
              <div className="h-full bg-menta transition-all" style={{ width: `${(progressoDasVendas / VENDAS_PARA_DESBLOQUEAR) * 100}%` }} />
            </div>
            <p className="mt-1 text-sm font-semibold text-marinho-suave">
              {progressoDasVendas} de {VENDAS_PARA_DESBLOQUEAR} vendas
            </p>
          </div>
          <div className={cn("rounded-2xl p-4 ring-1", cofre.maiorPacoteProprioEmDias >= DIAS_DO_PACOTE_PROPRIO ? "bg-menta-claro ring-menta/40" : "ring-borda")}>
            <p className="flex items-center gap-2 font-extrabold text-marinho">
              {cofre.maiorPacoteProprioEmDias >= DIAS_DO_PACOTE_PROPRIO && <Check className="size-5 text-menta-escuro" aria-hidden />}
              Reservar um pacote próprio de {DIAS_DO_PACOTE_PROPRIO}+ dias
            </p>
            <p className="mt-3 text-sm font-semibold text-marinho-suave">
              {cofre.maiorPacoteProprioEmDias > 0
                ? `Maior pacote próprio: ${cofre.maiorPacoteProprioEmDias} ${cofre.maiorPacoteProprioEmDias === 1 ? "dia" : "dias"}`
                : "Nenhum pacote próprio reservado ainda"}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm text-marinho-suave">
          Atenção: os {VALIDADE_EM_MESES} meses de validade contam a partir do dia em que o valor entrou no cofre. Desbloquear
          não renova o prazo.
        </p>
      </section>

      {/* Extrato */}
      <section aria-labelledby="extrato-do-cofre">
        <h3 id="extrato-do-cofre" className="text-xl font-extrabold text-marinho">
          Extrato do cofre
        </h3>
        <div className="mt-3 overflow-x-auto rounded-2xl bg-white ring-1 ring-borda">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-fundo text-xs uppercase tracking-wide text-marinho-suave">
              <tr>
                <th className="px-4 py-3">Entrada</th>
                <th className="px-4 py-3">Valor</th>
                <th className="px-4 py-3">Creditado em</th>
                <th className="px-4 py-3">Vale até</th>
                <th className="px-4 py-3">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borda">
              {cofre.lancamentos.map((lancamento) => {
                const status = statusDoLancamento(lancamento, cofre.hojeIso);
                const rotulo = ROTULO_DO_STATUS[status];
                return (
                  <tr key={lancamento.id}>
                    <td className="px-4 py-3 font-semibold text-marinho">{lancamento.descricao}</td>
                    <td className="px-4 py-3 font-bold text-marinho">{formatarMoeda(lancamento.valor)}</td>
                    <td className="px-4 py-3 text-marinho-suave">{dataBonita(lancamento.creditadoEmIso)}</td>
                    <td className="px-4 py-3 text-marinho-suave">{dataBonita(lancamento.expiraEmIso)}</td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", rotulo.classe)}>{rotulo.texto}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Simulador */}
      <section aria-labelledby="simulador-do-cofre" className="rounded-3xl border-2 border-dashed border-menta/50 bg-menta-claro/50 p-6">
        <h3 id="simulador-do-cofre" className="text-xl font-extrabold text-marinho">
          Simulador (para você ver as regras funcionando)
        </h3>
        <p className="mt-1 text-sm text-marinho-suave">
          Nada aqui é dinheiro de verdade. Teste uma venda, um pacote próprio e a passagem do tempo.
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-3">
          <div>
            <p className="font-bold text-marinho">1) Um seguidor comprou com o seu cupom</p>
            <label htmlFor="valor-da-venda" className="mt-2 block text-sm text-marinho-suave">
              Valor total pago pelo seguidor
            </label>
            <select
              id="valor-da-venda"
              value={valorDaVenda}
              onChange={(e) => setValorDaVenda(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-borda bg-white px-3 py-2.5 text-marinho"
            >
              {VALORES_DE_VENDA.map((valor) => (
                <option key={valor} value={valor}>
                  {formatarMoeda(valor)}
                </option>
              ))}
            </select>
            <p className="mt-2 text-sm font-semibold text-menta-escuro">
              Cashback de 8%: {formatarMoeda(calcularCashback(valorDaVenda))}
            </p>
            <Button type="button" variant="acao" size="pequeno" className="mt-3" onClick={() => salvarCofre(registrarVendaIndicada(cofre, valorDaVenda))}>
              Simular venda indicada
            </Button>
          </div>

          <div>
            <p className="font-bold text-marinho">2) Você reservou um pacote próprio</p>
            <label htmlFor="dias-do-pacote" className="mt-2 block text-sm text-marinho-suave">
              Quantos dias de passeio?
            </label>
            <select
              id="dias-do-pacote"
              value={diasDoPacote}
              onChange={(e) => setDiasDoPacote(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-borda bg-white px-3 py-2.5 text-marinho"
            >
              {[1, 2, 3, 4, 5].map((dias) => (
                <option key={dias} value={dias}>
                  {dias} {dias === 1 ? "dia" : "dias"}
                </option>
              ))}
            </select>
            <p className="mt-2 text-sm text-marinho-suave">Só pacotes de {DIAS_DO_PACOTE_PROPRIO}+ dias desbloqueiam o bônus.</p>
            <Button type="button" variant="acao" size="pequeno" className="mt-3" onClick={() => salvarCofre(registrarPacoteProprio(cofre, diasDoPacote))}>
              Simular reserva própria
            </Button>
          </div>

          <div>
            <p className="font-bold text-marinho">3) O tempo passa</p>
            <p className="mt-2 text-sm text-marinho-suave">
              Avance o relógio para ver os valores vencendo depois de {VALIDADE_EM_MESES} meses.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="contorno" size="pequeno" onClick={() => salvarCofre(avancarTempo(cofre, 6))}>
                <FastForward className="size-4" aria-hidden /> +6 meses
              </Button>
              <Button type="button" variant="contorno" size="pequeno" onClick={() => salvarCofre(avancarTempo(cofre, 18))}>
                <FastForward className="size-4" aria-hidden /> +18 meses
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-menta/30 pt-4">
          <Button type="button" variant="fantasma" size="pequeno" onClick={apagarCofre}>
            <RotateCcw className="size-4" aria-hidden /> Apagar este cofre e recomeçar
          </Button>
        </div>
      </section>
    </div>
  );
}

/* ---------------- Painel (escolhe entre cadastro e cofre) ---------------- */

export function PainelDoCofre() {
  const { cofre, pronto } = useCofreSalvo();

  if (!pronto) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-borda" aria-live="polite">
        <p className="text-lg font-semibold text-marinho">Abrindo o seu cofre... 🏝️</p>
      </div>
    );
  }
  return cofre ? <CofreAberto cofre={cofre} /> : <Cadastro />;
}