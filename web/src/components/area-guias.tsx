import Link from "next/link";
import { Gem, Wallet, Users } from "lucide-react";

/*
  Fechamento para guias que já viram o exemplo (ChamadaPaginaDoGuia) mais acima.
*/
export function AreaGuias() {
  const beneficios = [
    {
      icone: Wallet,
      titulo: "Você recebe 100%",
      texto: "O valor do seu passeio chega integral. Quem paga a taxa é o turista.",
    },
    {
      icone: Users,
      titulo: "Cliente com data marcada",
      texto:
        "Quem compra pelo seu link chega sabendo o dia, o passeio e o valor — menos conversa solta no WhatsApp.",
    },
    {
      icone: Gem,
      titulo: "Seu perfil já existe",
      texto: "Com Cadastur ativo, sua página pode estar pronta para você reivindicar.",
    },
  ];

  return (
    <section id="guias" aria-labelledby="titulo-guias" className="scroll-mt-16 bg-marinho">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-3xl text-center text-white">
          <h2
            id="titulo-guias"
            className="font-titulo text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
          >
            Pronto para colocar sua página no ar?
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-white/85">
            Você já viu o exemplo do Zeno logo depois do planejador. O próximo passo é
            cadastrar seus passeios e apontar a bio para o seu @.
          </p>
          <Link
            href="/guia-onboarding"
            className="aperta-no-clique mt-8 inline-flex h-14 items-center justify-center rounded-2xl bg-menta px-8 text-base font-bold text-marinho transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-marinho"
          >
            Cadastrar meu passeio pelo WhatsApp
          </Link>
          <p className="mt-4 text-sm text-white/70">
            <Link href="/@zeno" className="font-semibold text-menta underline-offset-4 hover:underline">
              Voltar ao exemplo do Zeno
            </Link>
          </p>
        </div>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {beneficios.map(({ icone: Icone, titulo, texto }) => (
            <li key={titulo} className="rounded-2xl bg-white/10 p-5">
              <span className="flex size-11 items-center justify-center rounded-xl bg-dourado text-marinho">
                <Icone className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-extrabold text-white">{titulo}</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/80">{texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}