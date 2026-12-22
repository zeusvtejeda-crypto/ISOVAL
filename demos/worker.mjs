// Worker de Cloudflare: sirve sites/<slug>/ incrustado. La raíz responde 404 para no listar a los demás negocios.
import { readdirSync, readFileSync, statSync } from "node:fs";
const dir = new URL("./sites/", import.meta.url), T = { html: "text/html; charset=utf-8", svg: "image/svg+xml", txt: "text/plain; charset=utf-8", xml: "application/xml", jpg: "image/jpeg", woff2: "font/woff2" };
const walk = (p) => readdirSync(new URL(p, dir)).flatMap((f) => statSync(new URL(p + f, dir)).isDirectory() ? walk(`${p}${f}/`) : [p + f]);
export const bundle = (host) => {
  const fonts = new Map(), files = [], map = {};
  for (const p of walk("./").map((x) => x.slice(2)).filter((x) => !x.endsWith("_headers"))) {
    const font = p.endsWith(".woff2") && p.split("/").pop();
    let i = font ? fonts.get(font) : undefined;
    if (i === undefined) { i = files.length; files.push({ name: `f${i}.bin`, path: new URL(p, dir).pathname, data: readFileSync(new URL(p, dir)) }); if (font) fonts.set(font, i); }
    map["/" + p] = [i, T[p.split(".").pop()]];
  }
  const main = `${files.map((f, i) => `import f${i} from "./${f.name}";`).join("\n")}
const F=[${files.map((_, i) => "f" + i)}],M=${JSON.stringify(map)};
const H={"X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"strict-origin-when-cross-origin","Permissions-Policy":"camera=(), microphone=(), geolocation=()","Content-Security-Policy":"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"};
export default{fetch(r){const u=new URL(r.url);let p=u.pathname;
${host ? `if(u.hostname.endsWith(".workers.dev"))return Response.redirect("https://${host}"+p+u.search,301);` : ""}
if(r.method!=="GET"&&r.method!=="HEAD")return new Response("405",{status:405,headers:H});
if(M[p+"/index.html"])return new Response(null,{status:301,headers:{...H,Location:p+"/"+u.search}});
if(p==="/robots.txt")return new Response("User-agent: *\\nAllow: /\\n",{headers:{...H,"Content-Type":"text/plain"}});
if(p.endsWith("/"))p+="index.html";const m=M[p];
if(!m)return new Response("404",{status:404,headers:H});
return new Response(r.method==="HEAD"?null:F[m[0]],{headers:{...H,"Content-Type":m[1],"Cache-Control":p.endsWith(".woff2")?"public, max-age=31536000, immutable":"public, max-age=300, no-transform"}})}}`;
  return { main, files };
};
