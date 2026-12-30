import json
T="Tu negocio en Google y WhatsApp en 7 días"
U="https://guia.villeda.com.mx/"
HOTMART=""  # pega aquí el enlace de pago y ejecuta: python3 gen.py
D="Guía en PDF de 7 días para que tu negocio local aparezca en Google y atienda mejor por WhatsApp. Paso a paso, con mensajes listos para copiar."
faq=[("¿Qué incluye?","Un PDF con un plan de 7 días, listas de verificación y mensajes de WhatsApp listos para copiar."),
("¿Cuánto cuesta?","12 USD, en un solo pago."),
("¿Cómo lo recibo?","Es digital: se paga y se entrega por Hotmart, sin envíos."),
("¿Necesito saber de tecnología?","No. Basta un celular, una cuenta de Google y WhatsApp."),
("¿Garantiza más ventas?","No. Ordena tu presencia y tu atención; los resultados dependen de tu negocio y tu constancia.")]
g={"@context":"https://schema.org","@graph":[
{"@type":"Organization","name":"VILLEDA","url":"https://villeda.com.mx/"},
{"@type":"WebSite","name":T,"url":U},
{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]}]}
btn=f'<a class="b" href="{HOTMART}">Comprar por 12 USD</a>' if HOTMART else '<span class="b off">Disponible pronto</span>'
robots="" if HOTMART else '<meta name="robots" content="noindex">'
days=["Ordena tus datos: nombre, teléfono, horario y servicios","Crea o reclama tu Perfil de Negocio en Google","Sube fotos reales y describe tus servicios","Configura WhatsApp Business: perfil y catálogo","Respuestas rápidas y mensajes automáticos","Pide reseñas honestas a clientes reales","Mide qué funciona y arma tu rutina semanal"]
open("index.html","w").write(f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">{robots}
<title>{T} | Guía PDF</title><meta name="description" content="{D}"><link rel="canonical" href="{U}">
<meta property="og:title" content="{T}"><meta property="og:description" content="{D}"><meta property="og:url" content="{U}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary">
<script type="application/ld+json">{json.dumps(g,ensure_ascii=False)}</script>
<style>:root{{color-scheme:light}}body{{margin:0;font:17px/1.6 system-ui,sans-serif;background:#faf7f1;color:#16211c}}main{{max-width:640px;margin:auto;padding:32px 20px}}h1{{font-size:clamp(30px,8vw,48px);line-height:1.1}}h2{{margin-top:40px}}.b{{display:inline-block;background:#0b6b45;color:#fff;padding:16px 28px;border-radius:8px;text-decoration:none;font-weight:700}}.off{{background:#666}}details{{border-bottom:1px solid #ccc;padding:12px 0}}summary{{font-weight:600}}footer{{font-size:13px;text-align:center;padding:24px}}</style></head>
<body><main><h1>{T}</h1><p>Para negocios locales que quieren que los encuentren y contestar mejor a quien les escribe. Sin anuncios obligatorios y sin saber programar.</p>{btn}
<h2>Tu plan de 7 días</h2><ol>{"".join(f"<li>{d}</li>" for d in days)}</ol>
<h2>Preguntas frecuentes</h2>{"".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in faq)}
<h2>Precio: 12 USD</h2>{btn}</main>
<footer>Guía creada por VILLEDA · <a href="https://villeda.com.mx/aviso-sitios">Aviso legal y privacidad</a><br>No está afiliada a Google ni a WhatsApp.</footer></body></html>
''')
bots=lambda n:"".join(f"User-agent: {x}\n" for x in n)
open("robots.txt","w").write("User-agent: *\nAllow: /\n\n"+bots("Googlebot Bingbot OAI-SearchBot ChatGPT-User Claude-SearchBot Claude-User PerplexityBot Perplexity-User".split())+"Allow: /\n\n"+bots("GPTBot ClaudeBot Google-Extended CCBot anthropic-ai Applebot-Extended".split())+f"Disallow: /\n\nSitemap: {U}sitemap.xml\n")
open("sitemap.xml","w").write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{U}</loc></url></urlset>\n')
open("llms.txt","w").write(f"# {T}\n\n{D}\nPrecio: 12 USD. {U}\n")
