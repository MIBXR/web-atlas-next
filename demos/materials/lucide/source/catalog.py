from pathlib import Path
import json
import zipfile

root = Path(__file__).resolve().parent
with zipfile.ZipFile(root / 'icons.zip') as archive:
    icons = {Path(f).stem: json.loads(archive.read(f)) for f in archive.namelist()}


def expand(name, field):
    for term in icons[name][field]:
        if term.startswith('$extends:'):
            yield from expand(term.split(':')[1], field)
        else:
            yield term.removeprefix('$group:')


catalog = {}
for name, icon in sorted(icons.items()):
    categories = list(dict.fromkeys(expand(name, 'categories')))
    aliases = [alias['name'] for alias in icon.get('aliases', [])]
    keywords = ' '.join(dict.fromkeys([*expand(name, 'tags'), *aliases]))
    catalog[name] = [categories, keywords]
(root.parent / 'demo/catalog.json').write_bytes(json.dumps(catalog, ensure_ascii=False, separators=(',', ':')).encode())
