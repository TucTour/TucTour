import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { setCatalog } from "@/lib/tuc/catalog";

// The API serves this same file (api/app/data/destinations.json), so the engines are tested on the real catalogue.
const file = fileURLToPath(new URL("../../api/app/data/destinations.json", import.meta.url));
setCatalog(JSON.parse(readFileSync(file, "utf-8")));
