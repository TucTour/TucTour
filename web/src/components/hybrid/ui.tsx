"use client";

import Image from "next/image";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";


export const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brasa";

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
  variant?: "primary" | "hot" | "ghost" | "ghost-dark" | "chip";
  className?: string;
  pressed?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const styles = {
    primary: "rounded-lg bg-mata px-5 py-3 text-white hover:bg-folha",
    hot: "rounded-lg bg-urucum px-6 py-3 text-white shadow-[0_1px_0_rgb(0_0_0/0.15)] hover:bg-mata active:translate-y-px",
    ghost: "rounded-lg border border-mata/25 px-5 py-3 text-mata hover:border-mata hover:bg-mata/5",
    "ghost-dark": "rounded-lg border border-white/40 px-5 py-3 text-white hover:border-white hover:bg-white/10",
    chip: pressed
      ? "rounded-full border border-anil bg-anil px-4 py-2 text-sm text-white"
      : "rounded-full border border-mata/20 bg-white px-4 py-2 text-sm text-mata hover:border-mata hover:bg-mata/5",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${focusRing} ${className}`}
    >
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
    <label className="block min-w-0 rounded-xl bg-louca px-3 py-1.5 text-left text-mata transition-colors hover:bg-anil/12 max-[359px]:px-2 max-[359px]:[&_select]:text-[13px]">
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

const field = `mt-1 block w-full rounded-lg border border-mata/20 bg-white px-3 py-2 text-mata transition-colors hover:border-mata/50 focus:border-urucum ${focusRing}`;

/**
 * The one select of the site: the browser's arrow is replaced by ours, an optional icon names the field,
 * and hover, focus and disabled look the same on every screen. `compact` is the inline version (sort, day);
 * `bare` has no box of its own, for a field whose container already draws one (the home filter bar).
 */
export function Select({ icon: Icon, compact, bare, wrapperClassName = "", className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { icon?: LucideIcon; compact?: boolean; bare?: boolean; wrapperClassName?: string }) {
  return (
    <span className={`relative ${compact ? "inline-block" : "block"} ${wrapperClassName}`}>
      {Icon && <Icon aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-urucum" />}
      <select
        {...props}
        className={
          bare
            ? `block w-full cursor-pointer appearance-none truncate bg-transparent py-0.5 pr-4 text-[15px] font-semibold text-mata ${focusRing} ${className}`
            : compact
            ? `block cursor-pointer appearance-none rounded-full border border-mata/20 bg-white py-2 pr-9 pl-4 text-sm font-semibold text-mata transition-colors hover:border-mata/50 focus:border-urucum disabled:cursor-not-allowed disabled:opacity-50 ${focusRing} ${className}`
            : `${field} cursor-pointer appearance-none pr-10 font-medium hover:bg-mata/3 disabled:cursor-not-allowed disabled:opacity-50 ${Icon ? "pl-10" : ""} ${className}`
        }
      >
        {children}
      </select>
      <ChevronDown aria-hidden className={`pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-mata/60 ${bare ? "right-0" : compact ? "right-3" : "right-3 mt-0.5"}`} />
    </span>
  );
}
