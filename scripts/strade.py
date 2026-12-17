"""Ricrea il solo indice locale G674 con python scripts/strade.py INDIR_ITA_20250128.parquet.
Fonte ANNCSU, Agenzia delle Entrate e Istat, estrazione del 28/01/2025 via onData
https://github.com/ondata/archivio_anncsu/tree/main/output . Nessuna coordinata inferita.
Richiede duckdb. Non è un elenco di appartenenza alle aree dell'Accordo.
"""
from pathlib import Path
import hashlib, json, sys
import duckdb

path = Path(sys.argv[1])
if hashlib.sha256(path.read_bytes()).hexdigest() != '2e75bef2fb67465ce6732c6634a31ffb4cd038d492b010e8ff2bfea6269497bb':
    raise ValueError('Verificare la versione della fonte')
data = {}
for street, number, suffix in duckdb.execute("""
    SELECT DISTINCT odonimo, civico, esponente FROM read_parquet(?)
    WHERE codice_comune='G674' ORDER BY 1,2,3
""",[str(path)]).fetchall():
    numbers = data.setdefault(street.title(), [])
    if number is not None:
        numbers.append(str(number) + (suffix or ''))
Path('src/data/strade.json').write_text(json.dumps({s: ' '.join(n) for s,n in data.items()}, ensure_ascii=False,indent=2)+'\n')
print(len(data),sum(map(len,data.values())))
