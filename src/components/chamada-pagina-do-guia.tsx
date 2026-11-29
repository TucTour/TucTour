import Image from "next/image";
import Link from "next/link";
import { CalendarCheck, Link2, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";

/*
  Chamada para o guia logo após o questionário.
  Mostra o produto central (página @handle) antes do bloco de recrutamento no fim.
*/
export function ChamadaPaginaDoGuia() {
  const pontos = [
    {
      icone: Link2,
      titulo: "Link com o seu nome",
      texto:
        "No Instagram, a bio aponta para boraviajar.com.br/@seu-nome. O turista vê só você — sem lista de concorrente na mesma tela.",
    },
    {
      icone: CalendarCheck,
      titulo: "Agenda e preços na página",
      texto:
        "Passeios, datas e regras do Cadastur ficam na vitrine. O casal entende antes de chamar no WhatsApp.",
    },
    {
      icone: Smartphone,
      titulo: "Modo Dono na areia",
      texto:
        "Na praia, a barra de controles no celular: bloquear o dia seguinte, vagas, cobrança e edição — com toque, sem ficar digitando no meio do grupo.",
    },
  ];

  return (
    <section
      id="pagina-do-guia"
      aria-labelledby="titulo-pagina-do-guia"
      className="scroll-mt-16 border-y border-borda bg-menta-claro/40"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:py-20">
        <div>
          <h2
            id="titulo-pagina-do-guia"
            className="font-titulo text-4xl font-semibold leading-tight tracking-tight text-marinho sm:text-5xl"
          >
            Sua página na internet, com o seu nome.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-marinho-suave">
            O Bora Viajar! nasce na página do guia — não só no portal da cidade. Veja
            como fica o exemplo do <strong className="font-semibold text-marinho">Zeno</strong>{" "}
            em João Pessoa: buggy na foto, roteiros e agenda prontos para quem vem da bio.
          </p>

          <ul className="mt-8 grid gap-4">
            {pontos.map(({ icone: Icone, titulo, texto }) => (
              <li key={titulo} className="flex gap-4 rounded-2xl bg-white/80 p-4 ring-1 ring-borda">
                <span
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-marinho text-white"
                  aria-hidden
                >
                  <Icone className="size-5" />
                </span>
                <div>
                  <h3 className="font-extrabold text-marinho">{titulo}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-marinho-suave">{texto}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button variant="acao" size="grande" className="h-14 px-7 text-base" asChild>
              <Link href="/@zeno">Abrir a página de exemplo do Zeno</Link>
            </Button>
            <Button variant="contorno" size="grande" className="h-14 px-7 text-base" asChild>
              <Link href="/guia-onboarding">Quero a minha página</Link>
            </Button>
          </div>
          <p className="mt-3 text-sm text-marinho-suave">
            O endereço de demonstração é{" "}
            <span className="font-mono text-xs text-marinho sm:text-sm">boraviajar.com.br/@zeno</span>
            . No ar, cada guia usa o próprio @.
          </p>
        </div>

        <div className="foto-zoom relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-marinho/10 shadow-sm ring-1 ring-borda sm:aspect-[3/4] lg:aspect-[4/5]">
          <Image
            src="/imagens/veiculo-buggy-zeno.jpg"
            alt="Buggy amarelo do guia Zeno na areia, com coqueiros e mar ao fundo"
            fill
            sizes="(min-width: 1024px) 480px, 100vw"
            quality={75}
            className="object-cover"
            priority={false}
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-marinho/95 via-marinho/70 to-transparent p-6 pt-20 text-white">
            <p className="text-sm font-semibold text-menta">Demonstração · João Pessoa</p>
            <p className="mt-1 font-titulo text-2xl font-semibold">Zeno · buggy & litoral sul</p>
            <p className="mt-2 text-sm leading-relaxed text-white/90">
              É assim que o turista chega quando clica no link da sua bio.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}