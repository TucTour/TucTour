/** The one look of the site's buttons, also for links that act as one. Not a client module: server pages use it. */
export const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brasa";

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 border font-semibold select-none transition-[color,background-color,border-color,box-shadow,translate] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45 disabled:active:translate-y-0";

// Actions are soft squares; choices and controls over a photo are pills.
const action = "min-h-11 rounded-xl px-5 py-2 text-[15px]";
const pill = "min-h-9 rounded-full px-4 py-1.5 text-sm";

// Dark orange is the colour of action: it fills the main buttons and tints the icons of the light ones.
const orangeIcon = "[&_svg]:text-urucum";
const overPhoto = `border-white bg-white/90 text-mata hover:bg-white aria-pressed:border-sol aria-pressed:bg-sol ${orangeIcon}`;

const variants = {
  primary: `${action} border-urucum bg-urucum text-white shadow-sm hover:border-urucum-escuro hover:bg-urucum-escuro`,
  // The darker edge under it reads as a glazed tile.
  hot: `${action} border-urucum bg-urucum text-white shadow-[0_3px_0_var(--color-urucum-escuro)] hover:border-urucum-escuro hover:bg-urucum-escuro active:shadow-[0_1px_0_var(--color-urucum-escuro)]`,
  ghost: `${action} border-mata/20 bg-white text-mata shadow-sm hover:border-urucum hover:text-urucum ${orangeIcon}`,
  "ghost-dark": `${action} ${overPhoto}`,
  chip: `${pill} border-mata/20 bg-white text-mata hover:border-urucum hover:text-urucum aria-pressed:border-sol aria-pressed:bg-sol aria-pressed:text-mata ${orangeIcon}`,
  "chip-dark": `${pill} ${overPhoto}`,
  overlay: `${pill} ${overPhoto}`,
  icon: `size-9 shrink-0 rounded-full border-mata/20 bg-white text-mata hover:border-urucum hover:text-urucum ${orangeIcon}`,
};

export type ButtonVariant = keyof typeof variants;

export const buttonClass = (variant: ButtonVariant = "primary") => `${base} ${variants[variant]} ${focusRing}`;
