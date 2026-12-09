"use client";

import Image from "next/image";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { buttonClass, focusRing, type ButtonVariant } from "./button-style";


export { focusRing };

export function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  pressed,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  className?: string;
  pressed?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} aria-pressed={pressed} className={`${buttonClass(variant)} ${className}`}>
      {children}
    </button>
  );
}

export function Photo({
  src,
  alt,
  className = "",
  sizes = "100vw",
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-mata/10 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} preload={priority} className="object-cover" />
    </div>
  );
}

/** One compact filter: the box is the label, and a `bare` select inside it has no box of its own. */
export function Field({ name, icon: Icon, children }: { name: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <label className="block min-w-0 rounded-xl border border-transparent bg-louca px-3 py-1.5 text-left text-mata transition-colors hover:border-anil/40 focus-within:border-anil max-[359px]:px-2 max-[359px]:[&_select]:text-[13px]">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-anil">
        <Icon aria-hidden className="size-3.5 shrink-0 text-urucum" />
        {name}
      </span>
      {children}
    </label>
  );
}

/** TUC speaking: mascot plus one short line. Deliberately not a chat bubble thread. */
export function TucSays({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <div className={`border-l-4 pl-4 ${tone === "dark" ? "border-sol" : "border-urucum"}`}>
      <p className={`text-sm font-bold ${tone === "dark" ? "text-sol" : "text-urucum"}`}>Tuc</p>
      <p
        className={`font-titulo max-w-2xl text-lg leading-snug sm:text-xl ${tone === "dark" ? "text-white" : "text-mata"}`}
        aria-live="polite"
      >
        {children}
      </p>
    </div>
  );
}

/** The Viajômetro score as the screens show it: 0 to 10, one decimal. */
export const grade = (score: number) => (score / 10).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const boxed = `block cursor-pointer appearance-none border border-mata/20 bg-white font-semibold text-mata shadow-sm transition-colors hover:border-anil focus:border-anil disabled:cursor-not-allowed disabled:opacity-45 ${focusRing}`;

/**
 * The one select of the site: the browser's arrow is replaced by ours, an optional icon names the field,
 * and hover, focus and disabled look the same on every screen. `compact` is the inline version (sort, day);
 * `bare` has no box of its own, for a `Field` that already draws one. The open list is styled in globals.css.
 */
export function Select({ icon: Icon, compact, bare, className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { icon?: LucideIcon; compact?: boolean; bare?: boolean }) {
  const look = bare
    ? `block w-full cursor-pointer appearance-none truncate rounded-md bg-transparent py-0.5 pr-5 text-[15px] font-semibold text-mata disabled:cursor-not-allowed disabled:opacity-45 ${focusRing}`
    : compact
      ? `${boxed} min-h-9 rounded-full py-1.5 pr-9 pl-4 text-sm`
      : `${boxed} mt-1 min-h-11 w-full rounded-xl py-2 pr-10 text-[15px] ${Icon ? "pl-10" : "pl-3"}`;
  return (
    <span className={`relative ${compact ? "inline-block" : "block"}`}>
      {Icon && <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3 mt-0.5 size-4 -translate-y-1/2 text-urucum" />}
      <select {...props} className={`${look} ${className}`}>
        {children}
      </select>
      <ChevronDown aria-hidden className={`pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-urucum ${bare ? "right-0" : compact ? "right-3" : "right-3 mt-0.5"}`} />
    </span>
  );
}
