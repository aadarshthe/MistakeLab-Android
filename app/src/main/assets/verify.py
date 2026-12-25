#!/usr/bin/env python3
"""Check static project links, checksums, and optional JavaScript syntax."""
from pathlib import Path
import json, subprocess, shutil, re, sys, hashlib
root=Path(__file__).resolve().parent
html=(root/'index.html').read_text(encoding='utf8')
manifest=json.loads((root/'build-manifest.json').read_text(encoding='utf8'))
files=re.findall(r'(?:src|href)=["\']((?:assets|css|js|vendor)/[^"\']+)',html)
missing=[p for p in files if not (root/p.split('?')[0]).is_file()]
cssurls=[]
for css in (root/'css').glob('*.css'):
 for match in re.findall(r'url\(\s*["\']?((?:\.\./assets/)[^\)"\']+)',css.read_text()):
  cssurls.append((css,match))
  if not (css.parent/match).resolve().is_file():missing.append(str(css)+':'+match)
if missing:
 print('MISSING REFERENCES:');print('\n'.join(missing));sys.exit(1)
if shutil.which('node'):
 for f in sorted((root/'js').glob('*.js')):
  subprocess.run(['node','--check',str(f)],check=True,stdout=subprocess.DEVNULL)
 print('PASS: All',len(list((root/'js').glob('*.js'))),'JavaScript files parsed by Node')
else:print('SKIP: Node.js not installed (JS syntax validation)')
assert 'V53.0 · Mobile' in html
assert len([p for p in (root/'assets').iterdir() if p.is_file()])==len(manifest['assets'])
for name, info in manifest['assets'].items():
 data=(root/'assets'/name).read_bytes()
 assert len(data)==info['bytes'], (name, 'size mismatch')
 assert hashlib.sha256(data).hexdigest()==info['sha256'], (name,'hash mismatch')
print('PASS:',len(files),'HTML paths,',len(cssurls),'CSS asset references, 7 media assets, build identifier')
for folder,field in [('css','styles'),('js','scripts'),('vendor','vendor')]:
 entries=manifest[field]
 if isinstance(entries,list):entries={e['name']:e for e in entries}
 for name,info in entries.items():
  content=(root/folder/name).read_bytes()
  assert len(content)==info['bytes'] and hashlib.sha256(content).hexdigest()==info['sha256'], name
print('PASS: Script, stylesheet and vendor checksums')
