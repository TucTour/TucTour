/** The site's springs, named for what moves. */
export const encaixe = { type: "spring", stiffness: 380, damping: 34 } as const; // a tile snapping into place
export const deslize = { type: "spring", stiffness: 260, damping: 32 } as const; // a panel sliding in
