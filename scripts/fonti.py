"""Verifica l'intero inventario della F01 e rigenera i riferimenti per la PWA."""
from pathlib import Path
import hashlib, json, re
docs=Path('DOCUMENTAZIONE')
catalog=[]
for name,size,digest in re.findall(r'\| `(FONTI/.*?)` \| (\d+) \| `(\w+)`', (docs/'FONTI_NORMATIVE.md').read_text()):
    b=Path(name).read_bytes()
    assert len(b)==int(size) and hashlib.sha256(b).hexdigest()==digest,name
    url=b.decode().splitlines()[0].split(' ')[-1] if name.endswith('.txt') else ''
    catalog.append(dict(fonte=name,sha256=digest,url=url))
assert len(catalog)==77
spec=(docs/'SPECIFICA_FUNZIONALE.md').read_text()
elements={}
for line in spec.split('### 4.4')[1].split('**Elemento 6 (')[0].splitlines():
    if re.match(r'^\| \d+[a-z]? \|',line):
        key,title,pts,cond=[s.strip().replace('**','') for s in line.split('|')[1:5]]
        elements[key]=[title,float(pts.split()[0].replace(',','.')),cond]
assert len(elements)==31
Path('src/data/fonti.json').write_text(json.dumps(catalog,indent=2,ensure_ascii=False))
Path('src/data/elementi.json').write_text(json.dumps(elements,indent=2,ensure_ascii=False))
p=Path('src/data/parametri.json')
config=json.loads(p.read_text())
def lookup(prefix):
    return next(f['sha256'] for f in catalog if Path(f['fonte']).name.startswith(prefix))
config['sha256']={k:lookup(k) for k in config['fonte']}
for v in config['imu'].values():v['sha256']=lookup(v['fonte'])
p.write_text(json.dumps(config,indent=2,ensure_ascii=False)+'\n')
