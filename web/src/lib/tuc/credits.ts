import credits from "@/data/tuc/credits.json";

/** Author and licence of a photo under /tuc, as listed on the credits page. */
export const creditFor = (src: string) => {
  const file = src.replace(/-poster\.jpg$/, ".mp4"); // a poster is a frame of its video
  return credits.find((c) => `/tuc/${c.file}` === file);
};
