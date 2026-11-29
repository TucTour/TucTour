import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/*
  Botão padrão do Bora Viajar! (estilo Shadcn/UI com as cores oficiais)
  - acao:      Verde Menta (ação principal)
  - conversao: Coral Solar (conversão emocional)
  - contorno:  borda marinho, fundo branco
  - fantasma:  sem fundo, para links discretos
*/
const estilosDoBotao = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-menta focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        acao: "bg-menta text-marinho shadow-sm hover:bg-menta-escuro hover:text-white",
        conversao: "bg-coral text-white shadow-sm hover:bg-coral-escuro",
        contorno:
          "border border-borda bg-white text-marinho hover:border-menta hover:text-menta-escuro",
        fantasma: "text-marinho hover:bg-menta-claro",
      },
      size: {
        padrao: "h-11 px-5",
        pequeno: "h-9 px-4",
        grande: "h-12 px-7 text-base",
      },
    },
    defaultVariants: {
      variant: "acao",
      size: "padrao",
    },
  },
);

export interface BotaoProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof estilosDoBotao> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, BotaoProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Componente = asChild ? Slot : "button";
    return (
      <Componente
        className={cn(estilosDoBotao({ variant, size }), className)}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, estilosDoBotao };
