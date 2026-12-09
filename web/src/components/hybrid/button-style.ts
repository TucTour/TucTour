/** The one look of the site's buttons, also for links that act as one. Not a client module: server pages use it. */
export const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brasa";

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 border font-semibold select-none transition-[color,background-color,border-color,box-shadow,translate] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45 disabled:active:translate-y-0";

// Actions are soft squares; choices and controls over a photo are pills.
const action = "min-h-11 rounded-xl px-5 py-2 text-[15px]";
const pill = "min-h-9 rounded-full px-4 py-1.5 text-sm";

// Buttons are always light: no dark fills, on any background.
const overPhoto = "border-white bg-white/90 text-mata hover:bg-white aria-pressed:border-sol aria-pressed:bg-sol";

const variants = {
  primary: `${action} border-2 border-anil bg-white text-anil shadow-sm hover:bg-louca`,
  // The warmer edge under it reads as a glazed tile.
  hot: `${action} border-sol bg-sol text-mata shadow-[0_3px_0_var(--color-brasa)] hover:brightness-105 active:shadow-[0_1px_0_var(--color-brasa)]`,
  ghost: `${action} border-mata/20 bg-white text-mata shadow-sm hover:border-anil hover:text-anil`,
  "ghost-dark": `${action} ${overPhoto}`,
  chip: `${pill} border-mata/20 bg-white text-mata hover:border-anil hover:text-anil aria-pressed:border-sol aria-pressed:bg-sol aria-pressed:text-mata`,
  "chip-dark": `${pill} ${overPhoto}`,
  overlay: `${pill} ${overPhoto}`,
  icon: "size-9 shrink-0 rounded-full border-mata/20 bg-white text-mata hover:border-anil hover:text-anil",
};

export type ButtonVariant = keyof typeof variants;

export const buttonClass = (variant: ButtonVariant = "primary") => `${base} ${variants[variant]} ${focusRing}`;
