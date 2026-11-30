import { describe, expect, it } from "vitest";
import { serializarJsonLd } from "./seo-jsonld";

describe("serializarJsonLd", () => {
  it("escapes < so a </script> in a field stays text", () => {
    const out = serializarJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});
