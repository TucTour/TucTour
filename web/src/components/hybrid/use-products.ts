"use client";

import { getProducts } from "@/api/client";
import { useAnswer } from "./use-answer";

const load = (key: string) => {
  const [, destination, month] = key.split(":");
  return getProducts(destination, Number(month));
};

/** What to bring, from the server. Null until it arrives, or if it does not. */
export const useProducts = (destination: string, month: number) => useAnswer(`products:${destination}:${month}`, load).value;
