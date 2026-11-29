"use client";

import { BadgeCheck, CarFront, Languages, MapPin, ShieldCheck, Users } from "lucide-react";

import { CapaPerfilGuia } from "@/components/guia/capa-perfil-guia";
import {
  AvisoDadosOficiais,
  CampoEditavel,
  useEdicaoFacil,
} from "@/components/guia/edicao-facil";
import { buscarGuiaPorId, type Guia } from "@/lib/guias-demo";

/**
 * Perfil do guia: capa fotográfica no topo e detalhes em cartão abaixo.
 * No Modo Edição Fácil o guia muda textos e as fotos da capa.
 */
export function PerfilGuia({ guia }: { guia: Guia }) {
  const { atualizar } = useEdicaoFacil();
  const parceiros = guia.parceirosDeConfiancaIds
    .map((id) => buscarGuiaPorId(id))
    .filter((parceiro): parceiro is Guia => parceiro !== null);

  return (
    <>
      <CapaPerfilGuia guia={guia} />

      <section aria-labelledby="detalhes-perfil" className="relative z-10 bg-fundo px-4 pb-10 pt-1 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="cartao-solar px-5 py-8 sm:px-8 sm:py-10">
            <h2 id="detalhes-perfil" className="sr-only">
              Sobre {guia.nomeFantasia}
            </h2>

            <div className="max-w-2xl leading-relaxed text-marinho">
              <CampoEditavel
                como="p"
                multilinha
                valor={guia.apresentacao}
                rotulo="a sua apresentação"
                aoSalvar={(texto) => atualizar((anterior) => ({ ...anterior, apresentacao: texto }))}
              />
            </div>

            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <Languages className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                <div>
                  <dt className="font-semibold text-marinho">Idiomas</dt>
                  <dd className="text-marinho-suave">{guia.idiomas.join(", ")}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                <div>
                  <dt className="font-semibold text-marinho">Atende em</dt>
                  <dd className="text-marinho-suave">{guia.municipiosAtuacao.join(", ")}</dd>
                </div>
              </div>
              {guia.veiculo && (
                <div className="flex items-start gap-2">
                  <CarFront className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                  <div>
                    <dt className="font-semibold text-marinho">Veículo</dt>
                    <dd className="text-marinho-suave">
                      <CampoEditavel
                        valor={guia.veiculo}
                        rotulo="a descrição do seu veículo"
                        aoSalvar={(texto) => atualizar((anterior) => ({ ...anterior, veiculo: texto }))}
                      />
                    </dd>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                <div>
                  <dt className="font-semibold text-marinho">Cadastur</dt>
                  <dd className="text-marinho-suave">
                    Nº {guia.numeroCadastur} · válido até {guia.validadeCertificado}
                  </dd>
                </div>
              </div>
              {guia.perfilReivindicado && (
                <div className="flex items-start gap-2 sm:col-span-2">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-menta-escuro" aria-hidden />
                  <div>
                    <dt className="font-semibold text-marinho">Perfil</dt>
                    <dd className="text-marinho-suave">Assumido pelo próprio guia na plataforma</dd>
                  </div>
                </div>
              )}
            </dl>
            <AvisoDadosOficiais />
          </div>

          {parceiros.length > 0 && (
            <div className="cartao-solar mt-6 bg-menta-claro/30 p-5">
              <p className="flex items-center gap-2 font-extrabold text-marinho">
                <Users className="size-5 text-menta-escuro" aria-hidden />
                Parceiros de confiança de {guia.nomeFantasia}
              </p>
              <p className="mt-1 text-sm text-marinho-suave">
                Para passeios que {guia.nomeFantasia} não faz sozinho, ele escolheu pessoalmente
                estes guias verificados:
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {parceiros.map((parceiro) => (
                  <li
                    key={parceiro.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-marinho ring-1 ring-borda"
                  >
                    <ShieldCheck className="size-4 text-menta-escuro" aria-hidden />
                    {parceiro.nomeFantasia}
                    <span className="text-xs font-medium text-marinho-suave">
                      · {parceiro.macroTipoTurismo}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}