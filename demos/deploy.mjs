// CLOUDFLARE_API_TOKEN=… node deploy.mjs [--check] : publica los demos (noindex) en https://demos.villeda.com.mx/<slug>/
import { execFileSync } from "node:child_process"; import { mkdtempSync, writeFileSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const name = "villeda-demos", host = "demos.villeda.com.mx", zone = "villeda.com.mx", token = process.env.CLOUDFLARE_API_TOKEN || "placeholder";
const api = (path, ...a) => { const j = JSON.parse(execFileSync("curl", ["-sS", "-m", "90", "-H", `Authorization: Bearer ${token}`, ...a, "https://api.cloudflare.com/client/v4" + path], { encoding: "utf8" })); if (!j.success) throw new Error(path + " " + JSON.stringify(j.errors)); return j.result; };
const accs = api("/accounts"), acc = process.env.CLOUDFLARE_ACCOUNT_ID ? { id: process.env.CLOUDFLARE_ACCOUNT_ID } : accs[0];
if (!acc || (accs.length > 1 && !process.env.CLOUDFLARE_ACCOUNT_ID)) throw new Error("Define CLOUDFLARE_ACCOUNT_ID: " + accs.map((x) => `${x.name}=${x.id}`).join(", "));
const base = `/accounts/${acc.id}/workers`, exists = api(base + "/scripts").some((s) => s.id === name), url = `https://${host}`, zid = api("/zones?name=" + zone)[0]?.id, dom = api(base + "/domains").find((d) => d.hostname === host);
if (!zid) throw new Error("El token no ve la zona " + zone); if (dom && dom.service !== name) throw new Error(host + " ya lo usa " + dom.service);
console.log({ cuenta: acc.name, yaExiste: exists, url });
if (process.argv.includes("--check")) process.exit();
execFileSync("node", ["build.mjs"], { cwd: import.meta.dirname, env: { ...process.env, DEMO_BASE: url } });
const { main, files } = (await import("./worker.mjs")).bundle(host), t = mkdtempSync(join(tmpdir(), "w-"));
writeFileSync(t + "/main.js", main); writeFileSync(t + "/meta.json", JSON.stringify({ main_module: "main.js", compatibility_date: "2026-01-01" }));
api(`${base}/scripts/${name}`, "-X", "PUT", "-F", `metadata=@${t}/meta.json;type=application/json`, "-F", `main.js=@${t}/main.js;type=application/javascript+module;filename=main.js`, ...files.flatMap((f) => ["-F", `${f.name}=@${f.path};type=application/octet-stream;filename=${f.name}`]));
api(`${base}/scripts/${name}/subdomain`, "-X", "POST", "-H", "Content-Type: application/json", "-d", '{"enabled":true,"previews_enabled":false}');
if (!dom) api(`${base}/domains`, "-X", "PUT", "-H", "Content-Type: application/json", "-d", JSON.stringify({ hostname: host, service: name, zone_id: zid, environment: "production" })); // falla si ya hay un DNS distinto: no lo sobrescribe
console.log("✓ publicado", url);
