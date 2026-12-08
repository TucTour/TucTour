/** YYYY-MM-DD on the traveller's clock; toISOString() would give the UTC day, already tomorrow in a Brazilian evening. */
export const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
