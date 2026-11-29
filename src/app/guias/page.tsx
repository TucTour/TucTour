import { AreaGuias } from "@/components/area-guias";
import { ChamadaPaginaDoGuia } from "@/components/chamada-pagina-do-guia";
import { Cabecalho } from "@/components/cabecalho";
import { ComoFunciona } from "@/components/como-funciona";
import { CuidadoTangivel } from "@/components/cuidado-tangivel";
import { FaixaConfianca } from "@/components/faixa-confianca";
import { Hero } from "@/components/hero";
import { PlanejadorProvider } from "@/components/planejador-contexto";
import { Rodape } from "@/components/rodape";
import { SecaoPlanejar } from "@/components/secao-planejar";
import { VitrineTiposTurismo } from "@/components/vitrine-tipos-turismo";

/*
  Vitrine institucional de Guias de Turismo do Bora Viajar! (Onda 2027)
*/
export default function PaginaDeGuias() {
  return (
    <PlanejadorProvider>
      <Cabecalho />
      <main className="flex-1 overflow-x-clip">
        <Hero />
        <FaixaConfianca />
        <SecaoPlanejar />
        <ChamadaPaginaDoGuia />
        <VitrineTiposTurismo />
        <ComoFunciona />
        <CuidadoTangivel />
        <AreaGuias />
      </main>
      <Rodape />
    </PlanejadorProvider>
  );
}
