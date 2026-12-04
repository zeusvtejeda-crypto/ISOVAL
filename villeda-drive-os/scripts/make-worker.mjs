// Empaqueta el sitio estático en UN solo Worker (módulo). Sin dependencias externas.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, extname } from "node:path";
const [dir, outFile] = process.argv.slice(2);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".ico": "image/x-icon", ".png": "image/png", ".map": "application/json" };
const files = {};
(function walk(d, base = "") { for (const f of readdirSync(d)) { const p = join(d, f), u = base + "/" + f; if (statSync(p).isDirectory()) walk(p, u); else if (extname(f) !== ".map") files[u] = [types[extname(f)] ?? "application/octet-stream", readFileSync(p).toString("base64")]; } })(dir);
const csp = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
const src = `const FILES=${JSON.stringify(files)};
const SEC={"Content-Security-Policy":${JSON.stringify(csp)},"X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin","Permissions-Policy":"camera=(), microphone=(), geolocation=(self)","Strict-Transport-Security":"max-age=63072000; includeSubDomains"};
const dec=(b)=>Uint8Array.from(atob(b),(c)=>c.charCodeAt(0));
function find(p){ if(p==="/favicon.ico")p="/icon.svg"; if(p.length>1&&p.endsWith("/"))p=p.slice(0,-1); if(p.startsWith("/verificar/"))p="/verificar";
  return FILES[p]?p:FILES[p+".html"]?p+".html":FILES[p+"/index.html"]?p+"/index.html":p==="/"?"/index.html":null; }
export default { async fetch(req){
  const u=new URL(req.url); if(req.method!=="GET"&&req.method!=="HEAD")return new Response("Método no permitido",{status:405});
  let k=find(decodeURIComponent(u.pathname)),status=200; if(!k){k="/404.html";status=404;} const f=FILES[k]; if(!f)return new Response("No encontrado",{status:404});
  const h=new Headers(SEC); h.set("Content-Type",f[0]); h.set("Cache-Control",k.startsWith("/_next/static/")?"public, max-age=31536000, immutable":"public, max-age=0, must-revalidate");
  if(u.pathname.startsWith("/app")||u.pathname.startsWith("/alumno")||u.pathname.startsWith("/instructor")||u.pathname.startsWith("/demo")||u.pathname.startsWith("/acceso"))h.set("X-Robots-Tag","noindex, nofollow");
  return new Response(req.method==="HEAD"?null:dec(f[1]),{status,headers:h}); } };`;
writeFileSync(outFile, src); console.log(Object.keys(files).length + " archivos, " + (src.length / 1e6).toFixed(2) + " MB sin comprimir");
