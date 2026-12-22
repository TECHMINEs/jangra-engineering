"""Makes the finished site in Website/ from src/. Usage: python3 build.py
Pages: src/pages/*.html. Products: src/products.json. Contact details: src/contact.json. Hindi: src/hi/*.json."""
import base64, hashlib, html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).parent
SRC, OUT = ROOT / 'src', ROOT / 'Website'
URL = 'https://techmines.github.io/jangra-engineering/'
load = lambda n: json.loads((SRC / n).read_text())
PRODUCTS, CONTACT, HI = load('products.json'), load('contact.json'), {k: v for f in sorted((SRC / 'hi').glob('*.json')) for k, v in json.loads(f.read_text()).items()}
BY = {p['id']: p for p in PRODUCTS}
E = html.escape
HINDI = '--missing' in sys.argv or len(HI) > 600  # The Hindi half is only built once it is properly translated.
# Runs before the page is drawn, so the lights never flicker on a page opened in the dark.
BOOT = "try{var d=document.documentElement,t=localStorage.getItem('jangra-lights');if(t==='off')d.dataset.lights='off';d.classList.add('js');if(window.WebGL2RenderingContext&&!matchMedia('(prefers-reduced-motion:reduce)').matches)d.classList.add('film-ok');var v=sessionStorage.getItem('jangra-vt');if(v){v=v.split(',');d.dataset.vt=v[0];d.style.setProperty('--vx',v[1]+'px');d.style.setProperty('--vy',v[2]+'px');sessionStorage.removeItem('jangra-vt')}addEventListener('pagereveal',function(e){window.jangraVT=e.viewTransition})}catch(e){}"
BOOTSUM = base64.b64encode(hashlib.sha256(BOOT.encode()).digest()).decode()
MARK = {'A': 'Wood, paper, cloth', 'B': 'Oil, petrol, paint', 'C': 'Gas', 'E': 'Electrical equipment'}

STAMP = {}  # One stamp for all scripts together, so a browser can never mix an old one with a new one.
version = lambda f: hashlib.md5((OUT / 'assets' / f).read_bytes()).hexdigest()[:8]
mark = lambda k: f'<svg class="mark" role="img" aria-label="{MARK[k]}"><use href="#m-{k.lower()}"/></svg>'
marks = lambda ks: '<span class="marks">' + ''.join(map(mark, ks)) + '</span>'
still = lambda p, s=None: f'{p["id"]}-{s or p["show"]}'
sizes = lambda p: ', '.join(map(str, p['sizes'][:-1])) + (' and ' if len(p['sizes']) > 1 else '') + f'{p["sizes"][-1]} ' + {'L': 'litres', 'kg': 'kg', 'g': 'g'}[p['unit']]


def ratio(name):
    b = (OUT / f'assets/images/products/{name}.webp').read_bytes()
    if b[12:16] == b'VP8X':
        return int.from_bytes(b[24:27], 'little') + 1, int.from_bytes(b[27:30], 'little') + 1
    raise SystemExit(f'{name}: unexpected image type')


def picture(p, s=None, small=True, lazy=True, cls=''):
    n = still(p, s); w, h = ratio(n + ('-s' if small else ''))
    return (f'<img class="{cls}" src="{{{{root}}}}assets/images/products/{n}{"-s" if small else ""}.webp" '
            f'srcset="{{{{root}}}}assets/images/products/{n}-s.webp 1x, {{{{root}}}}assets/images/products/{n}.webp 2x" width="{w}" height="{h}" '
            f'alt="{E(p["name"])} extinguisher"{" loading=lazy" if lazy else ""} decoding="async">').replace('extinguisher extinguisher', 'extinguisher')


def card(p):
    return (f'<article class="pcard" data-classes="{p["classes"]}" data-agent="{p["agent"]}" data-gas="{"gauge" if "Stored" in p["type"] else "cartridge" if p["classes"] else "spare"}">'
            f'<a href="{{{{root}}}}products/{p["id"]}.html"><span class="pcard-pic">{picture(p, cls="vt-" + p["id"])}</span>'
            f'<span class="pcard-name">{E(p["name"])}</span><span class="pcard-type">{E(p["type"])}</span><span class="pcard-size">{sizes(p)}</span></a>'
            f'<div class="pcard-foot">{marks(p["classes"])}'
            + (f'<label class="cmp"><input type="checkbox" value="{p["id"]}"><span>Compare</span></label>' if p['classes'] else '') + '</div></article>')


# How tall each one stands, in millimetres, for the line-up drawn to scale.
TALL = {'abc-stored-pressure': {1: 285, 2: 367, 4: 470, 5: 520, 10: 620}, 'dry-powder-cartridge': {2: 400, 5: 520, 10: 610},
        'water-cartridge': {9: 645}, 'water-stored-pressure': {9: 675}, 'mechanical-foam': {9: 660}, 'dry-powder-trolley': {75: 1245}}


def lineup():
    order = [('abc-stored-pressure', 1), ('abc-stored-pressure', 2), ('dry-powder-cartridge', 2), ('abc-stored-pressure', 4), ('abc-stored-pressure', 5), ('dry-powder-cartridge', 5),
             ('abc-stored-pressure', 10), ('dry-powder-cartridge', 10), ('water-cartridge', 9), ('water-stored-pressure', 9), ('mechanical-foam', 9), ('dry-powder-trolley', 75)]
    out = ''
    for i, s in order:
        p = BY[i]; w, h = ratio(still(p, s))
        out += (f'<a class="stand" href="{{{{root}}}}products/{i}.html?size={s}" style="--mm:{TALL[i][s]};--r:{w / h:.3f}" draggable="false">'
                f'<img src="{{{{root}}}}assets/images/products/{still(p, s)}.webp" width="{w}" height="{h}" alt="" loading="lazy" decoding="async" draggable="false">'
                f'<span class="stand-tag"><b>{s} {p["unit"]}</b><span>{E(p["name"])}</span><small>{E(p["type"])}</small></span></a>')
    return out


# Years between refills, pressure tests and retirement, as on the servicing page (IS 2190).
UPKEEP = {'water': (3, 3, 10), 'foam': (3, 3, 10), 'powder-cartridge': (3, 5, 10), 'powder-stored': (5, 5, 10)}


def upkeep(kind):
    if kind not in UPKEEP: return ''
    a, b, c = UPKEEP[kind]
    return '<dl class="sh-u">' + ''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in (('Look it over', '90 days'), ('Service', '1 year'), ('Refill', f'{a} years'), ('Pressure test', f'{b} years'), ('Retire', f'{c} years'))) + '</dl>\n'


def product_page(p):
    n = len(p['sizes'])
    pick = ''.join(f'<label><input type="radio" name="size" value="{s}"{" checked" if s == (p["show"] if p["show"] in p["sizes"] else p["sizes"][0]) else ""}><span>{s} {p["unit"]}</span></label>' for s in p['sizes'])
    rel = [q for q in PRODUCTS if q['id'] != p['id'] and (set(q['classes']) & set(p['classes']) or not p['classes'])][:3]
    spare = p['id'] == 'co2-cartridges'
    body = (SRC / 'product.html').read_text()
    fill = {
        'id': p['id'], 'name': E(p['name']), 'type': E(p['type']), 'line': E(p['line']), 'about': E(p['about']), 'show': str(1 if spare else p['show']), 'unit': p['unit'],
        'pick': pick, 'marks': marks(p['classes']) if p['classes'] else '', 'pic': picture(p, small=False, lazy=False, cls='vt-' + p['id']),
        'specs': ''.join(f'<tr><th scope="row">{E(a)}</th><td>{E(b)}</td></tr>' for a, b in p['specs']),
        'where': ''.join(f'<li>{E(x)}</li>' for x in p['where']), 'not': ''.join(f'<li>{E(x)}</li>' for x in p['not']),
        'steps': ''.join(f'<li><span>{E(x)}</span></li>' for x in p['steps']), 'related': ''.join(map(card, rel)),
        'full': E(p['name']) + ('' if spare else ', ' + E(p['type'].lower())), 'stephead': 'How to change one' if spare else 'How to use it', 'kind': 'spare' if spare else 'ext',
        'service': p['service'], 'upkeep': upkeep(p['service']),
    }
    for k, v in fill.items(): body = body.replace('{{' + k + '}}', v)
    if spare: body = re.sub(r'<section class="blue on-dark p-reach".*?</section>\n', '', body, flags=re.S)
    ld = {'@context': 'https://schema.org', '@type': 'Product', 'name': f'{p["name"]} ({p["type"].lower()})', 'description': p['line'], 'image': f'{URL}assets/images/products/{still(p)}.webp',
          'brand': {'@type': 'Brand', 'name': 'Jangra Fire'}, 'manufacturer': {'@type': 'Organization', 'name': 'Jangra Engineering Works'}}
    return dict(title=f'{p["name"]} extinguisher, {p["type"].lower()}' if not spare else p['name'], desc=p['line'] + ' ' + p['about'].split('. ')[0] + '.', field='white', js='product.js', css='product.css,picto.css', ld=ld), body


NAV = [('products.html', 'Products'), ('find.html', 'Find yours'), ('practise.html', 'Practise'), ('plan.html', 'Plan a building'), ('service.html', 'Servicing'), ('guide.html', 'Fire guide'), ('about.html', 'About')]

used, missing = set(), {}


def hindi(doc, page):
    """Swaps every piece of visible text for its Hindi, looked up in src/hi.json."""
    def swap(t):
        core = html.unescape(re.sub(r'\s+', ' ', t).strip())
        if not core or not re.search('[A-Za-z]', core): return t
        if core in HI:
            used.add(core)
            return re.match(r'\s*', t)[0] + E(HI[core], quote=False) + re.search(r'\s*$', t)[0]
        missing.setdefault(core, page)
        return t
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<!--.*?-->|<[^>]+>)', doc, flags=re.S)
    out, skip = [], 0
    for x in parts:
        if x.startswith('<') and len(x) > 1:
            if re.match(r'<[a-z]+[^>]*\btranslate="no"', x): skip = 1
            elif skip and x.startswith('</'): skip = 0
            x = re.sub(r'(\s(?:alt|aria-label|title|placeholder|data-say)=")([^"]*)(")', lambda m: m[1] + E(swap(m[2])) + m[3] if m[2] else m[0], x)
            if x.startswith(('<meta name="description"', '<meta property="og:title"', '<meta property="og:description"')):
                x = re.sub(r'(content=")([^"]*)(")', lambda m: m[1] + E(swap(m[2])) + m[3], x)
            out.append(x)
        else:
            out.append(x if skip else swap(x))
    return ''.join(out)


def render(meta, body, path, lang='en'):
    depth = path.count('/') + (lang == 'hi'); root = '../' * depth; site = '../' * path.count('/')
    # A bad address can be any number of folders deep, so this one page names everything from the top of the site.
    lost = path == '404.html'; top = re.sub(r'^https?://[^/]+', '', URL)
    if lost: root = top; site = top + ('hi/' if lang == 'hi' else '')
    base = (SRC / 'base.html').read_text()
    here = path.split('/')[0].replace('products', 'products.html') if '/' in path else path
    nav = ''.join(f'<a href="{{{{root}}}}{h}"{" aria-current=page" if h == here else ""}>{t}</a>' for h, t in NAV)
    scripts = ''.join(f'<script type="module" src="{{{{assets}}}}assets/js/{j}?v={STAMP["all"]}"></script>' for j in ['site.js'] + [x for x in meta.get('js', '').split(',') if x])
    ld = meta.get('ld')
    t = meta['title']; full = t if 'Jangra' in t else f'{t} | Jangra Engineering Works'
    other = ('hi/' if lang == 'en' else '') + path
    doc = (base.replace('{{body}}', body).replace('{{nav}}', nav).replace('{{scripts}}', scripts).replace('{{title}}', E(full)).replace('{{desc}}', E(meta['desc']))
           .replace('{{field}}', meta.get('field', 'white')).replace('{{page}}', path.removesuffix('.html').replace('/', '-')).replace('{{lang}}', lang)
           .replace('{{url}}', URL + ('hi/' if lang == 'hi' else '') + ('' if path == 'index.html' else path)).replace('{{path}}', '' if path == 'index.html' else path)
           .replace('{{ld}}', f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>' if ld else '')
           .replace('{{css}}', ''.join(f'<link rel="stylesheet" href="{{{{assets}}}}assets/css/{c}?v={version("css/" + c)}">' for c in ['fonts.css', 'site.css'] + [c for c in meta.get('css', '').split(',') if c] + ['phone.css']))
           .replace('{{cards}}', ''.join(map(card, PRODUCTS))).replace('{{lineup}}', lineup()).replace('{{logo}}', LOGO).replace('{{address}}', '<br>'.join(CONTACT['address']))
           .replace('{{gstin}}', CONTACT['gstin']).replace('{{bootjs}}', BOOT).replace('{{boot}}', BOOTSUM)
           .replace('{{lang2}}', 'hi' if lang == 'en' else 'en').replace('{{lang2name}}', 'हिन्दी' if lang == 'en' else 'English'))
    for k in ('map', 'tradeindia', 'justdial'): doc = doc.replace('{{' + k + '}}', E(CONTACT[k]))
    doc = re.sub(r'\{\{mark:(\w)\}\}', lambda m: mark(m[1].upper()), doc)
    doc = re.sub(r'\{\{marks:(\w+)\}\}', lambda m: marks(m[1].upper()), doc)
    doc = re.sub(r'\{\{pic:([\w-]+?)(?::(\d+))?(:big)?\}\}', lambda m: picture(BY[m[1]], m[2] and int(m[2]), small=not m[3]), doc)
    if lang == 'hi': doc = hindi(doc, path)
    if not HINDI: doc = re.sub(r'<a class="lang".*?</a>|<link rel="alternate" hreflang="en".*?hreflang="hi"[^>]*>', '', doc)
    doc = doc.replace('{{switch}}', (site + 'hi/' if lang == 'en' else top if lost else '../' * depth) + ('' if path == 'index.html' else path))
    # Pictures, scripts and styles live once, at the top; links to pages stay in the same language.
    doc = re.sub(r'\{\{root\}\}(?=assets/)|\{\{assets\}\}', root, doc).replace('{{root}}', site)
    # Neither typeface has the small 2 in CO₂, so visible text gets a real subscript.
    head, rest = doc.split('</head>', 1)
    if lost: head = re.sub(r'<link rel="(?:canonical|alternate)"[^>]*>', '', head) + '<meta name="robots" content="noindex">'
    rest = ''.join(x if re.match(r'<(script|option|svg)', x) else re.sub(r'>[^<]*₂[^<]*<', lambda m: m[0].replace('₂', '<sub class="two">2</sub>'), x) for x in re.split(r'(<script.*?</script>|<option.*?</option>|<svg.*?</svg>)', rest, flags=re.S))
    doc = head + '</head>' + rest
    maps = json.dumps({'imports': {(root or './') + f: (root or './') + f + '?v=' + STAMP['all'] for f in STAMP['files']}}, separators=(',', ':'))
    doc = doc.replace('{{imports}}', maps).replace('{{mapsum}}', base64.b64encode(hashlib.sha256(maps.encode()).digest()).decode())
    if left := re.search(r'\{\{[^}]+\}\}', doc): raise SystemExit(f'{path}: {left[0]} was not filled in')
    dest = OUT / ('hi' if lang == 'hi' else '') / path; dest.parent.mkdir(parents=True, exist_ok=True); dest.write_text(doc)
    return dest


LOGO = re.sub(r'role="img" aria-label="Jangra Fire"', 'aria-hidden="true"', (OUT / 'assets/images/brand/jangra-fire.svg').read_text())


def main():
    pages = {}
    for f in sorted((SRC / 'pages').glob('*.html')):
        head, body = f.read_text().split('-->', 1)
        meta = dict(re.findall(r'^(\w+):\s*(.+)$', head, re.M)); pages[f.name] = (meta, body)
    org = {'@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': URL + '#firm', 'name': 'Jangra Engineering Works', 'brand': 'Jangra Fire', 'foundingDate': '1965', 'url': URL, 'logo': URL + 'assets/images/brand/icon-512.png', 'image': URL + 'assets/images/brand/share.jpg',
           'description': pages['index.html'][0]['desc'], 'address': {'@type': 'PostalAddress', 'streetAddress': '4/1, New Rohtak Road, Anand Parbat Industrial Area', 'addressLocality': 'New Delhi', 'postalCode': '110005', 'addressCountry': 'IN'}, 'sameAs': [CONTACT['tradeindia'], CONTACT['justdial']]}
    if CONTACT['phone']: org['telephone'] = CONTACT['phone']
    if CONTACT['email']: org['email'] = CONTACT['email']
    pages['index.html'][0]['ld'] = org
    if 'guide.html' in pages:
        qa = re.findall(r'<details class="q"[^>]*><summary>(.*?)</summary>\s*<p>(.*?)</p>', pages['guide.html'][1], re.S)
        pages['guide.html'][0]['ld'] = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': re.sub('<[^>]+>', '', q), 'acceptedAnswer': {'@type': 'Answer', 'text': re.sub('<[^>]+>', '', a)}} for q, a in qa]}
    for p in PRODUCTS: pages[f'products/{p["id"]}.html'] = product_page(p)
    # What search and the tools need to know, in both languages.
    index = [dict(t=m['title'].split(' | ')[0], d=m['desc'], u=n) for n, (m, _) in pages.items() if n != '404.html'] + [dict(t='Which one do I have?', d='Tell yours from its top and its label', u='find.html#which'), dict(t='Five minutes', d='How a small fire takes a whole room', u='guide.html#five'), dict(t='Fight or leave?', d='When to fight a fire and when to go', u='practise.html#decide')]
    data = dict(contact={k: CONTACT[k] for k in ('phone', 'whatsapp', 'email', 'map', 'tradeindia', 'justdial')}, products=[{k: p[k] for k in ('id', 'name', 'type', 'unit', 'sizes', 'show', 'classes', 'agent', 'gas', 'line', 'specs', 'service', 'not')} for p in PRODUCTS], index=index)
    (OUT / 'assets/js/data.js').write_text('// Made by build.py: do not edit.\nexport const DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    says = sorted(set(re.findall(r"\bT\('((?:[^'\\]|\\.)+)'", ''.join(f.read_text() for f in (OUT / 'assets/js').glob('**/*.js') if 'vendor' not in str(f)))))
    # Words kept in lists and looked up later: whole phrases in quotes that start with a capital.
    code = ''.join(f.read_text() for f in (OUT / 'assets/js').glob('*.js') if f.name not in ('data.js', 'hi.js', 'labels.js', 'mark.js', 'edges.js', 'notice.js'))
    says += [x for x in re.findall(r"'((?:[A-Z][A-Za-z]+[,.]?|A|I)(?: [^'\\\n]*)?[a-z.?:])'", code) if x not in ('Enter', 'Escape', 'Khand', 'Hind', 'Home', 'End', 'RRULE:') and not re.search(r'[<>{}=;]|Arrow', x)]
    says = [s.replace("\\'", "'") for s in says]
    words = says + [x for p in PRODUCTS for x in (p['name'], p['type'], p['line'], p['gas'], *p['not'], *sum(p['specs'], []))] + [x for i in index for x in (i['t'], i['d'])]
    (OUT / 'assets/js/hi.js').write_text('// Made by build.py: do not edit.\nexport const HI = ' + json.dumps({w: HI[w] for w in dict.fromkeys(words) if w in HI}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    for w in words:
        used.add(w)
        if w not in HI and re.search('[A-Za-z]{2}', w): missing.setdefault(w, 'script')
    scripts = sorted((OUT / 'assets/js').glob('**/*.js')); STAMP['all'] = hashlib.md5(b''.join(f.read_bytes() for f in scripts)).hexdigest()[:8]; STAMP['files'] = [str(f.relative_to(OUT)) for f in scripts]
    made = []
    for name, (meta, body) in pages.items():
        made.append(render(meta, body, name)); HINDI and made.append(render(meta, body, name, 'hi'))
    urls = [n for n in pages if n != '404.html']; link = lambda l, n: URL + l + ('' if n == 'index.html' else n)
    (OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + ''.join(
        f'<url><loc>{link(l, n)}</loc>' + (f'<xhtml:link rel="alternate" hreflang="en" href="{link("", n)}"/><xhtml:link rel="alternate" hreflang="hi" href="{link("hi/", n)}"/>' if HINDI else '') + '</url>\n' for n in urls for l in (('', 'hi/') if HINDI else ('',))) + '</urlset>\n')
    (OUT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n')
    # Checks: every local link and picture must exist, every #anchor too.
    bad, ids = [], {}
    for f in made:
        doc = f.read_text(); ids[f.resolve()] = set(re.findall(r'\bid="([^"]+)"', doc))
    for f in made:
        for ref in re.findall(r'(?:href|src)="([^"]+)"', f.read_text()):
            if re.match(r'(https?:|mailto:|tel:|data:|#m-)', ref): continue
            path, _, frag = html.unescape(ref).partition('#'); path = path.split('?')[0]
            t = f if not path else f.parent / path
            t = t / 'index.html' if t.is_dir() else t
            if f.name == '404.html': continue
            if not t.exists(): bad.append(f'{f.relative_to(OUT)}: {ref}')
            elif frag and t.suffix == '.html' and frag not in ids.get(t.resolve(), ()): bad.append(f'{f.relative_to(OUT)}: no #{frag}')
    # The worker that keeps the site readable without a connection. A new build gets a new name.
    keep = sorted([n for n in pages if n not in ('404.html', 'index.html')] + [str(f.relative_to(OUT)) for f in [f for g in ('css/*.css', 'js/*.js', 'images/brand/*.svg', 'images/products/*-s.webp', 'fonts/*-latin.woff2') for f in OUT.glob('assets/' + g)]])
    sums = hashlib.md5(b''.join(f.read_bytes() for f in sorted(OUT.rglob('*')) if f.is_file() and f.suffix in ('.html', '.js', '.css') and f.name != 'sw.js')).hexdigest()[:10]
    (OUT / 'sw.js').write_text((SRC / 'sw.js').read_text().replace('BUILD', sums).replace("'FILES'", json.dumps(keep)))
    print(f'{len(made)} pages made'); [print('  broken:', b) for b in sorted(set(bad))[:20]]
    if missing:
        print(f'{len(missing)} phrases have no Hindi yet')
        if '--missing' in sys.argv: print(json.dumps(list(missing), ensure_ascii=False, indent=0))
    if '--missing' in sys.argv and (extra := set(HI) - used): print('unused Hindi:', len(extra), list(extra)[:10])
    return bool(bad)


if __name__ == '__main__': sys.exit(main())
