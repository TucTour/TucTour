// Stands in for Supabase Auth and the API's /admin routes, so the admin sign-in runs without either.
// Everything else answers 404, which the site treats as "API unreachable".
import { createServer } from "node:http";

const TOKENS = { "admin@teste.local": "admin-token", "guia@teste.local": "guia-token" };

createServer(async (req, res) => {
  const send = (status, body) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
  const url = new URL(req.url, "http://stub");
  if (url.pathname === "/auth/v1/token") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const { email, password } = JSON.parse(raw);
    const token = password === "senha-certa" && TOKENS[email];
    return token ? send(200, { access_token: token, expires_in: 3600 }) : send(400, { error: "invalid_grant" });
  }
  if (url.pathname === "/admin/me") {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (token === "admin-token") return send(200, { id: "00000000-0000-0000-0000-000000000001" });
    return send(token === "guia-token" ? 403 : 401, {});
  }
  return send(404, {});
}).listen(Number(process.argv[2]));
