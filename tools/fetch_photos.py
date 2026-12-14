"""Find a freely licensed lead photo for each recipe on Wikipedia, download it from Wikimedia Commons,
shrink it to 640px JPEG in img/, and write data/photos.js with the author and license credit.

Usage: python3 tools/fetch_photos.py [--refresh] [recipe-id ...]
  tools/photo-titles.json  recipe id -> Wikipedia article whose lead photo is used
  tools/photo-files.json   recipe id -> Commons file name, overriding the article photo
"""
import urllib.error, urllib.request, urllib.parse, json, sys, time, io, os, re, html
from PIL import Image

UA = {'User-Agent': 'SpoonfulRecipeApp/1.0 (educational recipe app)'}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools/.photo-meta.json')


def get(url, raw=False):
    err = None
    for a in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                b = r.read()
                return b if raw else json.loads(b)
        except urllib.error.HTTPError as e:
            err = e
            w = min(int(e.headers.get('Retry-After') or 0) or 5 * (a + 1), 60)
            print('HTTP', e.code, 'wait', w, url[:90], flush=True)
            time.sleep(w)
        except Exception as e:
            err = e
            time.sleep(3 * (a + 1))
    raise err


def lookup(titles, over):
    files = {}
    items = list(titles.items())
    for i in range(0, len(items), 40):
        chunk = items[i:i + 40]
        q = get('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode({
            'action': 'query', 'format': 'json', 'prop': 'pageimages', 'piprop': 'name', 'redirects': 1,
            'titles': '|'.join(t for _, t in chunk)}))
        norm = {x['from']: x['to'] for x in q['query'].get('normalized', [])}
        red = {x['from']: x['to'] for x in q['query'].get('redirects', [])}
        byt = {p['title']: p.get('pageimage') for p in q['query']['pages'].values()}
        for rid, t in chunk:
            t2 = norm.get(t, t)
            files[rid] = byt.get(red.get(t2, t2))
    files.update(over)
    meta = {}
    names = [(r, f) for r, f in files.items() if f]
    for i in range(0, len(names), 25):
        chunk = names[i:i + 25]
        q = get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({
            'action': 'query', 'format': 'json', 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size',
            'iiextmetadatafilter': 'Artist|LicenseShortName', 'titles': '|'.join('File:' + f for _, f in chunk)}))
        norm = {x['from']: x['to'] for x in q['query'].get('normalized', [])}
        byt = {p['title']: p for p in q['query']['pages'].values()}
        for rid, f in chunk:
            t = 'File:' + f
            p = byt.get(norm.get(t, t))
            if not p or 'imageinfo' not in p:
                continue
            ii = p['imageinfo'][0]
            m = ii.get('extmetadata', {})
            artist = re.sub(r'<[^>]+>', '', html.unescape(m.get('Artist', {}).get('value', 'Unknown'))).strip()
            meta[rid] = {'file': f, 'url': ii['url'], 'bytes': ii.get('size', 0), 'page': ii['descriptionurl'],
                         'artist': re.sub(r'\s+', ' ', artist)[:80], 'license': m.get('LicenseShortName', {}).get('value', '')}
        time.sleep(1)
    return meta


def main():
    args = sys.argv[1:]
    only = set(a for a in args if not a.startswith('--'))
    titles = json.load(open(os.path.join(ROOT, 'tools/photo-titles.json')))
    op = os.path.join(ROOT, 'tools/photo-files.json')
    over = json.load(open(op)) if os.path.exists(op) else {}
    if os.path.exists(CACHE) and '--refresh' not in args:
        meta = json.load(open(CACHE))
    else:
        meta = lookup(titles, over)
        json.dump(meta, open(CACHE, 'w'), indent=0)
    # apply overrides that are newer than the cache
    if any(meta.get(r, {}).get('file') != f for r, f in over.items()):
        meta.update(lookup({}, {r: f for r, f in over.items() if meta.get(r, {}).get('file') != f}))
        json.dump(meta, open(CACHE, 'w'), indent=0)
    pj = os.path.join(ROOT, 'data/photos.js')
    old = json.loads(open(pj).read().split('=', 1)[1].rstrip().rstrip(';')) if os.path.exists(pj) else {}
    os.makedirs(os.path.join(ROOT, 'img'), exist_ok=True)
    out = {}
    for rid in titles:
        m = meta.get(rid)
        if not m:
            print('NO IMAGE', rid)
            continue
        dest = os.path.join(ROOT, 'img', rid + '.jpg')
        same = os.path.exists(dest) and (rid not in old or old[rid].get('file') == m['file'])
        if (only and rid in only) or (not only and not same):
            u = m['url']
            if m['bytes'] > 12_000_000 or u.lower().endswith(('.svg', '.tif', '.tiff')):
                pth = urllib.parse.urlparse(u).path.split('/commons/', 1)[1]
                u = 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + pth + '/960px-' + pth.rsplit('/', 1)[1] + \
                    ('.png' if pth.lower().endswith(('.svg', '.tif', '.tiff')) else '')
            try:
                im = Image.open(io.BytesIO(get(u, raw=True)))
                im.draft('RGB', (1280, 1280))
                im = im.convert('RGB')
            except Exception as e:
                print('FAIL', rid, e, flush=True)
                continue
            im.thumbnail((640, 640))
            im.save(dest, 'JPEG', quality=74, optimize=True, progressive=True)
            print('got', rid, flush=True)
        if os.path.exists(dest):
            out[rid] = {'src': 'img/' + rid + '.jpg', 'file': m['file'], 'by': m['artist'], 'lic': m['license'], 'page': m['page']}
    open(pj, 'w').write('/* Generated by tools/fetch_photos.py: dish photos from Wikimedia Commons with author and license. */\nwindow.PHOTOS='
                        + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
    print(len(out), 'photos', flush=True)


main()
