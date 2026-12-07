import { appendFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Scene } from "@/components/hybrid/tuc-scene";
import type { SceneKind } from "../scene-kind";

const KINDS: SceneKind[] = ["mata", "praia", "serra", "agua", "cerrado", "colonial", "dunas", "pantanal"];

describe("Scene", () => {
  it.each(KINDS)("draws %s with its own marker and no external image", (kind) => {
    const html = renderToStaticMarkup(createElement(Scene, { kind, width: 440, height: 150 }));
    expect(html).toContain(`data-tuc-scene="${kind}"`);
    expect(html).not.toContain("<image");
    // Set SCENE_DUMP to a file path to write every scene into one page for a visual check.
    if (process.env.SCENE_DUMP) appendFileSync(process.env.SCENE_DUMP, `<div style="display:inline-block;margin:8px;background:#fff;border:1px solid #ccc"><p style="margin:0;font:12px sans-serif">${kind}</p>${html}</div>`);
  });
});
