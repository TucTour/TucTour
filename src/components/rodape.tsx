import Link from "next/link";

import { Logo } from "@/components/logo";

/** Rodapé simples com os destinos e o selo de fonte oficial dos dados. */
export function Rodape() {
  return (
    <footer className="border-t border-borda bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo tamanho="grande" />
            <p className="mt-3 text-sm leading-relaxed text-marinho-suave">
              Passeios turísticos com guias verificados, agenda confirmada e roteiro
              pensado para o seu descanso.
            </p>
          </div>

          <nav aria-label="Destinos" className="text-sm">
            <p className="font-extrabold text-marinho">Destinos</p>
            <ul className="mt-3 space-y-2 text-marinho-suave">
              <li>João Pessoa, Conde, Cabedelo e Lucena (PB)</li>
              <li>Serra Gaúcha e Cânions (RS)</li>
              <li>Minas Gerais Turística (MG)</li>
            </ul>
          </nav>

          <nav aria-label="Mais da TucTour" className="text-sm">
            <p className="font-extrabold text-marinho">Mais da TucTour</p>
            <ul className="mt-3 space-y-2 text-marinho-suave">
              <li>
                <Link href="/" className="hover:text-menta-escuro hover:underline">
                  Viajômetro — Melhor época para viajar
                </Link>
              </li>
              <li>
                <Link href="/planejador-inteligente" className="hover:text-menta-escuro hover:underline">
                  Planejador Inteligente de Viagem
                </Link>
              </li>
              <li>
                <Link href="/privacidade" className="hover:text-menta-escuro hover:underline">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className="hover:text-menta-escuro hover:underline">
                  Termos de Uso
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 border-t border-borda pt-6 text-xs text-marinho-suave">
          <p>
            Dados dos guias baseados no cadastro oficial do Ministério do Turismo (Cadastur),
            tratados conforme a Lei Geral de Proteção de Dados (LGPD).
          </p>
          <p className="mt-1">© 2026 TucTour. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
