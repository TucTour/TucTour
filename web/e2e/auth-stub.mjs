// Stands in for Supabase Auth and the API's /admin routes, so the admin screens run without either.
// Everything else answers 404, which the site treats as "API unreachable".
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

// One draft in memory: the first destination of the catalogue, without its review.
const draft = JSON.parse(readFileSync("../api/app/data/destinations.json", "utf-8")).destinations[0];
for (const key of ["reviewPending", "reviewedBy", "reviewedAt"]) delete draft[key];
let stored = { destination: draft, published: false, everPublished: false, updatedAt: "2026-12-11T00:00:00Z" };

const body = async (req) => {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw);
};

const TOKENS = { "admin@teste.local": "admin-token", "guia@teste.local": "guia-token" };

createServer(async (req, res) => {
  const send = (status, body) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
  const url = new URL(req.url, "http://stub");
  if (url.pathname === "/auth/v1/token") {
    const { email, password } = await body(req);
    const token = password === "senha-certa" && TOKENS[email];
    return token ? send(200, { access_token: token, expires_in: 3600 }) : send(400, { error: "invalid_grant" });
  }
  if (url.pathname === "/admin/me") {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (token === "admin-token") return send(200, { id: "00000000-0000-0000-0000-000000000001" });
    return send(token === "guia-token" ? 403 : 401, {});
  }
  if (url.pathname.startsWith("/admin/destinations")) {
    if (req.headers.authorization !== "Bearer admin-token") return send(401, {});
    const { destination, published, updatedAt } = stored;
    if (url.pathname === "/admin/destinations") return send(200, [{ id: destination.id, name: destination.name, uf: destination.uf, published, updatedAt }]);
    if (url.pathname.endsWith("/publish")) stored = { ...stored, published: true, everPublished: true };
    if (url.pathname.endsWith("/unpublish")) stored = { ...stored, published: false };
    if (req.method === "PUT") {
      const sent = (await body(req)).destination;
      if (!sent.minDays) return send(422, { message: "x", errors: [{ field: "body.destination.minDays", message: "precisa ser maior que 0" }] });
      stored = { ...stored, destination: sent, updatedAt: new Date().toISOString() };
    }
    return send(200, stored);
  }
  return send(404, {});
}).listen(Number(process.argv[2]));
