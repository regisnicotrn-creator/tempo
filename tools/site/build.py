#!/usr/bin/env python3
"""Génère le site vitrine de Tempo (pages statiques FR et EN) dans public/.

    python3 tools/site/build.py            # site réel : liens propres (/faq, /en/faq)
    python3 tools/site/build.py --preview D # copie d'aperçu dans le dossier D (liens relatifs .html)

SITE_URL : l'adresse définitive du site (ex. https://tempo-planning.fr).
Tant qu'elle est vide, les balises qui exigent une adresse complète (canonical,
hreflang, og:url, og:image) sont omises ; le sitemap et robots.txt sont servis par
le Worker avec l'adresse réelle de la requête (src/worker.js).
"""
import html, json, os, re, sys, shutil, importlib.util

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(ROOT, 'public')
SITE_URL = os.environ.get('SITE_URL', '').rstrip('/')
YEAR = 2026


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(os.path.dirname(__file__), name + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


FR, EN = load('content_fr'), load('content_en')
LANGS = {'fr': FR, 'en': EN}

ICONS = {
    'check': 'M20 6 9 17l-5-5',
    'list': 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    'clock': 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    'bolt': 'M13 2 3 14h9l-1 8 10-12h-9z',
    'redo': 'M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5',
    'mic': 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
    'lock': 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    'wifi': 'M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01M2 9a15 15 0 0 1 20 0',
    'gift': 'M20 12v9H4v-9M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
    'download': 'M12 3v12M7 10l5 5 5-5M5 21h14',
    'target': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    'car': 'M5 17h14M6 17v2M18 17v2M3 13l2-6h14l2 6v4H3zM7 14h.01M17 14h.01',
    'chart': 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    'import': 'M4 4h16v16H4zM12 8v8M8 12l4 4 4-4',
    'sun': 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    'cal': 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
    'globe': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18',
    'menu': 'M4 7h16M4 12h16M4 17h16',
}


def icon(k):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{ICONS[k]}"/></svg>'


def esc(s):
    return html.escape(s, quote=True)


class Linker:
    """Transforme les chemins propres (/faq, /en/) en liens réels ou relatifs (aperçu)."""
    def __init__(self, preview=False):
        self.preview = preview

    def file(self, path):
        if path in ('/', ''): return 'index.html'
        if path == '/en/': return 'en/index.html'
        return path.strip('/') + '.html'

    def href(self, path, here):
        if not self.preview or not path.startswith('/'):
            return path
        if path.startswith('/app/'):
            return rel('app/index.html', here) + path[5:]
        anchor = ''
        if '#' in path: path, anchor = path.split('#', 1); anchor = '#' + anchor
        return rel(self.file(path), here) + anchor


def rel(target, here_file):
    depth = here_file.count('/')
    return '../' * depth + target


def page(lang, p, link, here):
    C = LANGS[lang]; other = 'en' if lang == 'fr' else 'fr'
    alt = p.get('alt')  # chemin de la même page dans l'autre langue
    L = lambda x: link.href(x, here)
    A = lambda x: rel('assets/' + x, here) if link.preview else '/assets/' + x
    head = [f'<title>{esc(p["title"])}</title>', f'<meta name="description" content="{esc(p["desc"])}">']
    head.append(f'<meta property="og:title" content="{esc(p.get("og", p["title"]))}"><meta property="og:description" content="{esc(p["desc"])}"><meta property="og:type" content="{"website" if p.get("home") else "article"}"><meta property="og:site_name" content="Tempo"><meta property="og:locale" content="{"fr_FR" if lang == "fr" else "en_GB"}"><meta name="twitter:card" content="summary_large_image">')
    if SITE_URL:
        head.append(f'<link rel="canonical" href="{SITE_URL}{p["path"]}"><meta property="og:url" content="{SITE_URL}{p["path"]}"><meta property="og:image" content="{SITE_URL}/assets/og-{lang}.jpg">')
        if alt:
            head.append(f'<link rel="alternate" hreflang="{lang}" href="{SITE_URL}{p["path"]}"><link rel="alternate" hreflang="{other}" href="{SITE_URL}{alt}"><link rel="alternate" hreflang="x-default" href="{SITE_URL}{p["path"] if lang == "fr" else alt}">')
    if p.get('noindex'): head.append('<meta name="robots" content="noindex">')
    for ld in p.get('ld', []):
        head.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False).replace('</', '<\\/') + '</script>')
    manifest = '' if link.preview else '<link rel="manifest" href="/manifest.webmanifest">'
    nav = ''.join(f'<a href="{L(h)}"{" aria-current=\"page\"" if h == p["path"] else ""}>{esc(t)}</a>' for h, t in C.NAV)
    lang_link = f'<a class="lang" href="{L(alt or ("/en/" if lang == "fr" else "/"))}" hreflang="{other}" lang="{other}" aria-label="{esc(C.OTHER_LANG_LABEL)}">{other.upper()}</a>'
    foot_cols = ''.join(f'<div><b>{esc(t)}</b>' + ''.join(f'<a href="{L(h)}">{esc(x)}</a>' for h, x in items) + '</div>' for t, items in C.FOOTER)
    body = p['body'](C, L, A, icon) if callable(p['body']) else p['body']
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{chr(10).join(head)}
<meta name="theme-color" content="#0D1015">
{manifest}
<link rel="icon" href="{A('icons/icon-v3.svg')}?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" href="{A('icons/icon-180-v3.png')}?v=2">
<link rel="preload" href="{A('fonts/inter-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{A('fonts/spacegrotesk-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{A('site.css')}">
<script defer src="{A('site.js')}"></script>
</head>
<body>
<a class="skip" href="#main">{esc(C.SKIP)}</a>
<header class="hd"><div class="wrap"><a class="logo" href="{L(C.HOME)}" aria-label="{esc(C.HOME_LABEL)}"><img class="lm" src="{A('icons/mark.svg')}?v=2" alt="">tempo<b>.</b></a>
<button class="burger" aria-expanded="false" aria-controls="nv" aria-label="{esc(C.MENU)}">{icon('menu')}</button>
<nav class="nv" id="nv" aria-label="{esc(C.MENU)}">{nav}{lang_link}<a class="btn pri sm" href="{L('/app/')}" data-cta>{esc(C.OPEN)}</a></nav></div></header>
<main id="main">
{body}
</main>
<footer class="ft"><div class="wrap"><div class="cols"><div><a class="logo" href="{L(C.HOME)}"><img class="lm" src="{A('icons/mark.svg')}?v=2" alt="">tempo<b>.</b></a><p style="margin-top:12px;max-width:34ch">{esc(C.TAGLINE)}</p></div>{foot_cols}</div>
<div class="bot"><span>© {YEAR} Tempo · {esc(C.MADE)}</span><span>{lang_link.replace('class="lang"', 'class=""')}</span></div></div></footer>
</body>
</html>
'''


def build(out, preview=False):
    link = Linker(preview)
    pages = []
    for lang, C in LANGS.items():
        for p in C.pages():
            pages.append((lang, p))
    written = []
    for lang, p in pages:
        f = p.get('file') or link.file(p['path'])
        dst = os.path.join(out, f)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'w', encoding='utf-8') as fh:
            fh.write(page(lang, p, link, f))
        written.append(f)
    # Liste des pages pour le sitemap servi par le Worker.
    if not preview:
        sm = [{'path': p['path'], 'lang': lang, 'alt': p.get('alt'), 'prio': p.get('prio', 0.6)} for lang, p in pages if not p.get('noindex')]
        with open(os.path.join(ROOT, 'src', 'pages.js'), 'w', encoding='utf-8') as fh:
            fh.write('// Généré par tools/site/build.py : pages du site vitrine pour le sitemap.\nexport default ' + json.dumps(sm, ensure_ascii=False, indent=1) + ';\n')
    return written


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--preview':
        print('\n'.join(build(sys.argv[2], preview=True)))
    else:
        print('\n'.join(build(PUB)))
