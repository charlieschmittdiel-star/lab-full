#!/usr/bin/env python3
"""Rebuilds the FILES list in sw.js from the pages, so no script is ever left out of the offline cache.
Run from the repo root:  python3 owner-tools/gen-sw.py   (it also bumps the labfull-vN cache name)."""
import re, os
pages = ['index.html','hoops/index.html','hoops/street.html','soccer/index.html','soccer/street.html','town/index.html']
old = open('sw.js').read()
m = re.search(r"const CACHE='labfull-v(\d+)',FILES=(\[.*?\]);", old, re.S)
keep = re.findall(r'"([^"]+)"', m.group(2))
files = list(keep)
for p in pages:
    d = os.path.dirname(p)
    for ref in re.findall(r'(?:src|href)="([^"#?:]+)"', open(p).read()):
        if ref.startswith(('http','//','data')): continue
        f = os.path.normpath(os.path.join(d, ref))
        if os.path.isfile(f) and f not in files and f != 'sw.js': files.append(f)
files = [f for f in files if f == './' or os.path.isfile(f)]
js = '[' + ', '.join('"%s"' % f for f in files) + ']'
new = old[:m.start()] + "const CACHE='labfull-v%d',FILES=%s;" % (int(m.group(1)) + 1, js) + old[m.end():]
open('sw.js', 'w').write(new)
print(len(files) - len(keep), 'files added, cache is now v%d' % (int(m.group(1)) + 1))
