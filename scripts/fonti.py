"""Verifica l'intero inventario della F01 e rigenera i riferimenti per la PWA."""
from pathlib import Path
from urllib.parse import urlparse
from xml.etree import ElementTree
import hashlib, json, re

docs = Path("DOCUMENTAZIONE")
inventory = (docs / "FONTI_NORMATIVE.md").read_text()


def page(path):
    header = path.read_text().splitlines()[0]
    return re.match(r"^FONTE:\s+(https://[^\s()]+)", header).group(1)


pages = {p.stem: page(p) for p in Path("FONTI").glob("*/pagine_web/*.txt")}
agreement = re.search(r"Pagina di origine: <(https://[^>]+)>", inventory).group(1)
assert agreement == pages["scheda_contratti_agevolati_accordo_2024"]
gazette = "https://www.gazzettaufficiale.it/eli/gu/"
mef = pages["ricerca_IMU_Pinerolo_anno_2025"].rsplit("/", 1)[0] + "/sceltaregione.htm"


def official(path):
    """Privilegia gli identificatori degli atti e le pagine di provenienza F01."""
    name = path.name
    if path.suffix == ".txt":
        url = pages[path.stem]
        if name.startswith("ricerca_IMU"):
            # Il risultato acquisito con POST non è riproducibile con un link GET.
            return dict(url=mef, origine=url,
                        note=f"Ricerca MEF · Pinerolo (G674), anno {path.stem[-4:]}.")
        if name.startswith("trova_ufficio"):
            return dict(url=url, note="Seleziona Torino e Pinerolo (G674).")
        return dict(url=url)
    if path.suffix == ".xml":
        aliases = ElementTree.parse(path).iterfind(".//{*}FRBRalias")
        urn = next(a.get("value") for a in aliases if a.get("value").startswith("urn:nir:"))
        return dict(url="https://www.normattiva.it/uri-res/N2Ls?" + urn,
                    note="Testo su Normattiva. Per la versione F01 consulta la copia locale.")
    if name.startswith(("GU_SG_040", "CIPE_")):
        return dict(url=gazette + "2004/02/18/40/sg/pdf", note="Delibera CIPE · fascicolo di origine.")
    if name.startswith("GU_SG_062"):
        return dict(url=gazette + "2017/03/15/62/sg/pdf")
    if name.startswith("IMU_"):
        return dict(url=pages["servizio_IMU"], note="Comune di Pinerolo · servizio IMU e allegati.")
    if name.startswith("Carta_servizio"):
        return dict(url=pages["ufficio-tributi"])
    if name.startswith("AE_RLI_"):
        return dict(url=pages["scheda_cedolare-secca-come-registrare"],
                    note="Agenzia delle Entrate · registrazione con il modello RLI.")
    if name.startswith("AE_"):
        return dict(url=pages["scheda_cedolare-secca-normativa-e-prassi"],
                    note="Agenzia delle Entrate · indice di normativa e prassi.")
    if name.startswith("MEF_Prospetto"):
        return dict(url=mef, note="Seleziona Pinerolo (G674), anno 2025, prospetto 741.")
    if name.startswith("MEF_Indicazioni"):
        # Indirizzo istituzionale riportato nel PDF. La scheda IMU precedente restituisce 404.
        return dict(url="https://www.finanze.gov.it/",
                    note="Portale del Dipartimento delle Finanze. Cerca «Indicazioni per il versamento della seconda rata dell’IMU per l’anno 2026» o apri il PDF locale.")
    assert name.startswith(("00_Accordo", "All", "Lista_", "Mappa_zone")), name
    return dict(url=agreement, note="Comune di Pinerolo · Accordo 2024 e allegati.")


catalog = []
for name, size, digest in re.findall(r'\| `(FONTI/.*?)` \| (\d+) \| `(\w+)`', inventory):
    path = Path(name)
    b = path.read_bytes()
    assert len(b) == int(size) and hashlib.sha256(b).hexdigest() == digest, name
    entry = dict(fonte=name, sha256=digest, **official(path))
    parsed = urlparse(entry["url"])
    assert parsed.scheme == "https" and parsed.hostname and not re.search(r"[\s()]", entry["url"])
    catalog.append(entry)
assert len(catalog) == 77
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
