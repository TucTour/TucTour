import { useId } from "react";

interface ViajometroBrandMarkProps {
  /** 'light' para fundos claros (azul #011E69 + sol dourado); 'dark' para fundos escuros */
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  /** Exibe o subtítulo 'por Bora Viajar!' abaixo (ideal para selos isolados) */
  showByline?: boolean;
}

/**
 * MARCA PRÓPRIA DO VIAJÔMETRO — SUB-MARCA OFICIAL DO BORA VIAJAR!
 * Desenhada em harmonia direta com a identidade oficial:
 * - Mesmo Azul Royal (#011E69 / #0137A1) e Sol Dourado (#E6D2A4 -> #C4A068);
 * - Símbolo autoral: mostrador solar/medidor de viagem com raios arredondados
 *   do Sol oficial e ponteiro apontando para a janela "Data Ouro";
 * - Wordmark serifado elegante acompanhando a tipografia de Bora Viajar!.
 */
export function ViajometroBrandMark({
  variant = "light",
  size = "md",
  showByline = false,
}: ViajometroBrandMarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `bv-viajometro-gold-${uid}`;
  const isDark = variant === "dark";

  const iconSize =
    size === "sm"
      ? "h-[18px] w-[18px] sm:h-6 sm:w-6"
      : size === "lg"
        ? "h-9 w-9"
        : "h-7 w-7";

  const textSize =
    size === "sm"
      ? "text-[12px] sm:text-base"
      : size === "lg"
        ? "text-xl sm:text-2xl"
        : "text-base sm:text-lg";

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap sm:gap-2">
      {/* Emblema autoral: Mostrador Solar do Viajômetro */}
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="6" y1="6" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6D2A4" />
            <stop offset="55%" stopColor="#DABB8A" />
            <stop offset="100%" stopColor="#C4A068" />
          </linearGradient>
        </defs>

        {/* Raios solares arredondados inspirados no Sol oficial Bora Viajar! */}
        <path
          d="M22 4.5V8.5M9.8 9.8L12.6 12.6M34.2 9.8L31.4 12.6M4.8 22H8.6M35.4 22H39.2"
          stroke={`url(#${gradId})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Arco do medidor (Viajômetro) */}
        <path
          d="M9.5 31.5A14.5 14.5 0 1 1 34.5 31.5"
          stroke={`url(#${gradId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Trecho 'Data Ouro' destacado no quadrante direito */}
        <path
          d="M28.5 12.8A14.5 14.5 0 0 1 34.5 31.5"
          stroke={isDark ? "#6EE7B7" : "#059669"}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Sol/centro e ponteiro apontando para o auge solar */}
        <path
          d="M22 27.5L30.2 18.2"
          stroke={isDark ? "#FFFFFF" : "#011E69"}
          strokeWidth="2.9"
          strokeLinecap="round"
        />
        <circle
          cx="22"
          cy="27.5"
          r="4.2"
          fill={`url(#${gradId})`}
          stroke={isDark ? "#011E69" : "#FFFFFF"}
          strokeWidth="1.5"
        />
        <circle cx="30.2" cy="18.2" r="2" fill={isDark ? "#F59E0B" : "#EA580C"} />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`bv-brand-serif font-bold tracking-tight ${textSize} ${
            isDark ? "text-[#E6D2A4]" : "text-bv-primary"
          }`}
        >
          Viajômetro
        </span>
        {showByline && (
          <span
            className={`mt-0.5 text-[10px] font-semibold tracking-wider uppercase ${
              isDark ? "text-white/80" : "bv-muted-text"
            }`}
          >
            por TucTour
          </span>
        )}
      </span>
    </span>
  );
}
