"""Rigenera con python scripts/cartografia.py confine.geojson (limiti ISTAT provincia 001).
Richiede pdfimages, numpy, opencv-python-headless, shapely. Nessuna chiamata di rete.
"""
import json, tempfile, subprocess, hashlib, sys
from pathlib import Path
import cv2 as cv
import numpy as np
from shapely import Polygon, MultiPolygon, orient_polygons
from shapely.geometry import mapping

# Punti letti sul ritaglio da (4600,250) scala 45%. Tracciati stradali OSM
# via PiedeMove, feed 20260922, vertici ricorrenti e centri delle rotatorie.
controls = [
    ('Boselli / Cavalieri',245,316,7.333925,44.892967),
    ('Boselli / Lanza',74,316,7.331114,44.892898),
    ('Lanza / Dante',55,354,7.330788,44.892440),
    ('Dante / rotonda',181,428,7.332926,44.891677),
    ('Incrocio a sud di Dante',180,466,7.332941,44.891307),
    ('Piazza Guglielmone',228,504,7.333595,44.890774),
    ('Cavalieri / Caprilli',299,478,7.334896,44.891137),
    ('Giolitti / Torino',481,944,7.336100,44.885960),
    ('Corso Torino / stazione',587,930,7.337767,44.885991),
    ('Rotonda circonvallazione',1740,726,7.358200,44.888750)
]
src=next(Path('FONTI').glob('01*/All00*'))
boundary=next(o for o in json.load(open(sys.argv[1]))['features'] if o['properties']['com_catasto_code']=='G674')
boundary['properties']={'zona':3,'fonte':'ISTAT 2026 via geojson-italy • CC BY','url':'https://github.com/openpolis/geojson-italy/blob/master/geojson/limits_P_1_municipalities.geojson'}
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(['pdfimages','-j',src,tmp+'/m'],check=True)
    im=cv.imread(tmp+'/m-000.jpg')
cv.imwrite('public/accordo.webp',cv.resize(im,(7146,2540),interpolation=cv.INTER_AREA),[cv.IMWRITE_WEBP_QUALITY,83])
origin=np.array([7.33,44.88])
scale=np.array([79000,-111130])
pixels=np.array([c[1:3] for c in controls])/.45+[4600,250]
meters=(np.array([c[3:] for c in controls])-origin)*scale
# Trasformazione affine con correzione locale dei residui a distanza inversa
def fit(p,m):
    mat=np.linalg.lstsq(np.c_[p,np.ones(len(p))],m,rcond=None)[0]
    return mat, m-np.c_[p,np.ones(len(p))]@mat

def convert(points,p=pixels,m=meters):
    mat,res=fit(p,m)
    w=1/(1+np.sum((points[:,None,:]-p)**2,axis=2))
    return np.c_[points,np.ones(len(points))]@mat+w@res/w.sum(1,keepdims=True)
def rms(errors):
    return round(np.mean(np.sum(np.array(errors)**2,axis=1))**.5,2)
mat,res=fit(pixels,meters)
loo=rms([convert(pixels[[i]],np.delete(pixels,i,0),np.delete(meters,i,0))[0]-meters[i] for i in range(len(pixels))])
meta={'fonte':str(src),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),
      'valido_dal':'2025-01-01','valido_al':None,'controlli':controls,'pixel':pixels.tolist(),
      'matrice':mat.tolist(),'residui':res.tolist(),'origine':origin.tolist(),'scala':scale.tolist(),
      'fonte_controlli':'© OpenStreetMap contributors ODbL via https://github.com/LucaCraft89/piedemove/blob/5349cd17a5ac3a53fa74b4a7b59ae085ebc2f197/assets/lines.bin.gz',
      'rmse_affine_m':rms(res),'rmse_adattamento_m':rms(convert(pixels)-meters),'rmse_esclusione_m':loo,
      'stato':'V-01 del 16/12/2026. Confini e posizione indicativi. La zona si sceglie solo a mano. Controlli concentrati in centro e a est.'}
print(rms(res),loo)
features=[]
b,g,r=cv.split(im)
for zone,(channel,other) in enumerate([(r,b),(b,r)],1):
    mask=(cv.subtract(channel,other)>65).astype('uint8')
    mask[3200:,7950:]=0 # esclude foto e legenda
    mask=cv.morphologyEx(mask,cv.MORPH_CLOSE,np.ones((14,14),np.uint8))
    polys=[]
    for c in cv.findContours(mask,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)[0]:
        if cv.contourArea(c)<10000: continue
        coords=cv.approxPolyDP(c,4,True).reshape(-1,2)
        poly=Polygon((convert(coords)/scale+origin).round(7)).buffer(0)
        polys.append(poly)
    assert len(polys)==(3 if zone==1 else 5)
    geo=MultiPolygon(polys)
    if zone==2: geo=geo.difference(red)
    else: red=geo
    assert geo.is_valid
    features.append({'type':'Feature','properties':{'zona':zone},'geometry':mapping(orient_polygons(geo))})
Path('public/zone.geojson').write_text(json.dumps({'type':'FeatureCollection','metadata':meta,'features':features+[boundary]},ensure_ascii=False))
