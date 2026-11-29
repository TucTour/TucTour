import Link from "next/link";
import { TucTourEmblem } from "./TucTourEmblem";
import { ViajometroBrandMark } from "./ViajometroBrandMark";

interface BrandLogoSlotProps {
  /** Link de destino ao clicar na marca (padrão: /) */
  href?: string;
  /** 'full' exibe Logo Horizontal Oficial + divisor dourado + marca Viajômetro */
  showSubBrand?: boolean;
}

/**
 * CABEÇALHO OFICIAL TUCTOUR + SUB-MARCA VIAJÔMETRO
 * Tucano Tuc em voo livre (sem círculo) + wordmark geométrico limpo "TucTour"
 * acompanhado da marca própria Viajômetro.
 */
export function BrandLogoSlot({
  href = "/",
  showSubBrand = true,
}: BrandLogoSlotProps) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl py-1 transition-opacity hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bv-accent sm:gap-3"
      aria-label="Ir para a página inicial da TucTour | Viajômetro"
    >
      {/* Marca Oficial TucTour (Opção 1 aprovada) */}
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap sm:gap-2">
        <TucTourEmblem className="h-7 w-[31px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-10 sm:w-[44px]" />
        <span className="font-sans text-[17px] font-extrabold tracking-tight leading-none sm:text-2xl">
          <span className="text-bv-primary">Tuc</span>
          <span className="text-bv-toucan-deep">Tour</span>
        </span>
      </span>

      {showSubBrand && (
        <>
          <span
            className="h-4 w-[1.5px] shrink-0 rounded-full bg-bv-gold/65 sm:h-6"
            aria-hidden="true"
          />
          <ViajometroBrandMark size="sm" variant="light" />
        </>
      )}
    </Link>
  );
}
