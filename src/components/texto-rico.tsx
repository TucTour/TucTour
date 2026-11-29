import { cn } from "@/lib/utils";

/**
 * Mostra um texto de conversa com o *negrito* no estilo do WhatsApp
 * (palavras entre asteriscos) e preserva as quebras de linha.
 */
export function TextoRico({ texto, className }: { texto: string; className?: string }) {
  const partes = texto.split(/(\*[^*\n]+\*)/g);
  return (
    <span className={cn("whitespace-pre-line", className)}>
      {partes.map((parte, posicao) =>
        parte.length > 2 && parte.startsWith("*") && parte.endsWith("*") ? (
          <strong key={posicao}>{parte.slice(1, -1)}</strong>
        ) : (
          <span key={posicao}>{parte}</span>
        ),
      )}
    </span>
  );
}
