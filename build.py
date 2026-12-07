#!/usr/bin/env python3
"""Genera index.html (es), en/index.html y 404.html. Ejecutar tras editar los textos: python3 build.py"""
import pathlib
SITE = "https://ivanamat.github.io/"
ROOT = pathlib.Path(__file__).parent
# Search Console: propiedad de prefijo de URL https://ivanamat.github.io/ (cubre /macos/ y cualquier ruta)
# y la anterior de https://ivanamat.github.io/macos/. Se pueden tener varias etiquetas a la vez.
VERIFY = ["XfhyrERRKWmkM99EHekiFgHanpkBZk6OlSqrRh0PZVk", "SQhih8L5sY3FvMBVHW6-svnjlMQzN71O0R48t2C7kVw"]

CSS = """
:root{--brand-red:#C63F55;--brand-1:#B23149;--brand-soft:rgba(198,63,85,.12);--bg:#fff;--bg-soft:#f6f6f7;
--text-1:rgba(60,60,67);--text-2:rgba(60,60,67,.78);--divider:#e2e2e3;--default-soft:rgba(142,150,170,.14);--radius:14px;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--brand-1:#F07B8E;--brand-soft:rgba(226,96,122,.16);--bg:#1b1b1f;--bg-soft:#202127;
--text-1:rgba(255,255,245,.86);--text-2:rgba(235,235,245,.6);--divider:#2e2e32;--default-soft:rgba(101,117,133,.16)}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text-1);font:15px/1.55 -apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',system-ui,sans-serif;
min-height:100vh;display:flex;flex-direction:column}
a{color:var(--brand-1);text-decoration:none}a:hover{text-decoration:underline}
:focus-visible{outline:2px solid var(--brand-1);outline-offset:3px;border-radius:6px}
header{display:flex;justify-content:space-between;align-items:center;max-width:960px;width:100%;margin:0 auto;padding:18px 24px}
.brand{display:flex;align-items:center;gap:10px;color:var(--text-1);font-weight:600}.brand img{width:28px;height:28px}
.lang{font-size:14px;color:var(--text-2)}
main{flex:1;max-width:960px;width:100%;margin:0 auto;padding:48px 24px 64px}
.hero{display:flex;gap:48px;align-items:center;flex-wrap:wrap-reverse;justify-content:space-between}
.hero-text{flex:1 1 380px}
h1{margin:0;font-size:56px;line-height:1.1;letter-spacing:-.02em;color:var(--brand-red)}
.tagline{margin:12px 0 0;font-size:24px;line-height:1.35;font-weight:600;letter-spacing:-.02em}
.lead{margin:16px 0 28px;color:var(--text-2);font-size:17px;max-width:560px}
.hero img{width:192px;height:192px}@media (min-width:960px){.hero img{width:256px;height:256px}}
.actions{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;border-radius:999px;padding:10px 20px;font-weight:600;border:1px solid transparent}
.btn:hover{text-decoration:none}
.btn-primary{background:var(--brand-red);color:#fff}.btn-primary:hover{background:#B23149}.btn-primary:active{background:#9E2B40}
.btn-secondary{border-color:var(--divider);color:var(--text-1)}.btn-secondary:hover{background:var(--default-soft)}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:64px}
.card{background:var(--bg-soft);border:1px solid var(--divider);border-radius:var(--radius);padding:22px;color:var(--text-1)}
.card:hover{text-decoration:none;border-color:var(--brand-1)}
.card h2{margin:0 0 6px;font-size:20px;font-weight:600}.card p{margin:0;color:var(--text-2)}
footer{border-top:1px solid var(--divider);padding:24px;text-align:center;font-size:13px;color:var(--text-2)}
@media (max-width:640px){h1{font-size:40px}.tagline{font-size:20px}}
"""

PAGES = {
  "es": dict(path="", lang="es-ES", other="en/", other_label="English",
    title="Iván Amat · Software para macOS", 
    description="Iván Amat desarrolla apps para macOS y las comparte: descargas, instalación y guías de uso en un solo sitio.",
    tagline="Desarrollo software y lo comparto.",
    lead="Apps nativas para macOS, sobrias y pensadas para el día a día, con descarga directa, instrucciones de instalación y guía de uso en español e inglés.",
    primary=("Ver apps para macOS","macos/es/"), secondary=("GitHub","https://github.com/ivanamat"),
    cards=[("Apps para macOS","Catálogo, descargas, instalación y guías de uso.","macos/es/apps/"),
           ("Código en GitHub","Proyectos públicos y publicaciones de las apps.","https://github.com/ivanamat")],
    footer="© 2026 Iván Amat. Todos los derechos reservados.", lang_label="Cambiar idioma"),
  "en": dict(path="en/", lang="en-US", other="", other_label="Español",
    title="Iván Amat · Software for macOS",
    description="Iván Amat builds macOS apps and shares them: downloads, installation steps and user guides in one place.",
    tagline="I build software and share it.",
    lead="Native macOS apps, clean and made for everyday work, with direct downloads, installation steps and user guides in English and Spanish.",
    primary=("Browse macOS apps","macos/en/"), secondary=("GitHub","https://github.com/ivanamat"),
    cards=[("macOS apps","Catalog, downloads, installation and user guides.","macos/en/apps/"),
           ("Code on GitHub","Public projects and app releases.","https://github.com/ivanamat")],
    footer="© 2026 Iván Amat. All rights reserved.", lang_label="Change language"),
}

def url(p): return p if p.startswith("http") else SITE + p

def page(key, noindex=False, body=None):
    d = PAGES[key]; canon = SITE + d["path"]
    alts = "".join(f'<link rel="alternate" hreflang="{h}" href="{SITE}{PAGES[k]["path"]}">' for k, h in (("es","es"),("en","en"))) \
         + f'<link rel="alternate" hreflang="x-default" href="{SITE}">'
    head_seo = ('<meta name="robots" content="noindex">' if noindex else f'<link rel="canonical" href="{canon}">{alts}')
    cards = "".join(f'<a class="card" href="{url(h)}"><h2>{t}</h2><p>{s}</p></a>' for t, s, h in d["cards"])
    body = body or f'''<section class="hero"><div class="hero-text"><h1>Iván Amat</h1><p class="tagline">{d["tagline"]}</p>
<p class="lead">{d["lead"]}</p><div class="actions"><a class="btn btn-primary" href="{url(d["primary"][1])}">{d["primary"][0]}</a>
<a class="btn btn-secondary" href="{d["secondary"][1]}">{d["secondary"][0]}</a></div></div>
<img src="/assets/logo-256.png" width="256" height="256" alt="Logotipo AMAT"></section><nav class="cards" aria-label="{d["title"]}">{cards}</nav>'''
    ld = f'{{"@context":"https://schema.org","@type":"WebSite","name":"Iván Amat","url":"{SITE}","inLanguage":"{d["lang"]}","author":{{"@type":"Person","name":"Iván Amat","url":"{SITE}","sameAs":["https://github.com/ivanamat"]}}}}'
    return f'''<!DOCTYPE html>
<html lang="{d["lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{d["title"]}</title>
<meta name="description" content="{d["description"]}">
<meta name="author" content="Iván Amat">
{"".join(f'<meta name="google-site-verification" content="{v}">' for v in VERIFY)}
<meta name="theme-color" content="#C63F55">
{head_seo}
<meta property="og:type" content="website"><meta property="og:site_name" content="Iván Amat">
<meta property="og:title" content="{d["title"]}"><meta property="og:description" content="{d["description"]}">
<meta property="og:url" content="{canon}"><meta property="og:locale" content="{d["lang"].replace("-","_")}">
<meta property="og:image" content="{SITE}assets/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" sizes="48x48" href="/assets/favicon.ico"><link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<script type="application/ld+json">{ld}</script>
<style>{CSS}</style>
</head>
<body>
<header><a class="brand" href="/{d["path"]}"><img src="/assets/favicon-32.png" width="28" height="28" alt="">Iván Amat</a>
<a class="lang" href="/{d["other"]}" hreflang="{"en" if key=="es" else "es"}" aria-label="{d["lang_label"]}">{d["other_label"]}</a></header>
<main>{body}</main>
<footer>{d["footer"]}</footer>
</body>
</html>
'''

(ROOT/"index.html").write_text(page("es"))
(ROOT/"en"/"index.html").write_text(page("en"))
nf = '''<section class="hero"><div class="hero-text"><h1>404</h1><p class="tagline">Página no encontrada · Page not found</p>
<p class="lead">La página que buscas no existe o se ha movido. · The page you are looking for does not exist or has moved.</p>
<div class="actions"><a class="btn btn-primary" href="/">Ir al inicio</a><a class="btn btn-secondary" href="/en/">Go home</a></div></div></section>'''
(ROOT/"404.html").write_text(page("es", noindex=True, body=nf).replace("<title>Iván Amat · Software para macOS</title>","<title>404 · Iván Amat</title>"))
(ROOT/"robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\nSitemap: {SITE}macos/sitemap.xml\n")
alts = "".join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{SITE}{p}"/>' for h, p in (("es",""),("en","en/"),("x-default","")))
urls = "".join(f"<url><loc>{SITE}{p}</loc>{alts}</url>" for p in ("", "en/"))
(ROOT/"sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">{urls}</urlset>\n')
print("ok")
