"""Rebuild the curated EPSG:4326 geometry chunks. See docs/SOURCES.md."""
import hashlib, json, zipfile
from pathlib import Path
import requests, ijson
from shapely import set_precision
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"public/data"
CACHE=ROOT/".cache"
CLIO="https://raw.githubusercontent.com/Seshat-Global-History-Databank/cliopatria/04b4e06bb4cce4f4834a057efbd23d4453619256/cliopatria.geojson.zip"
AWMC="https://raw.githubusercontent.com/AWMC/geodata/7ecf8bccea2efe1e1e9df2daf6001942de73fb87/Cultural-Data/political_shading/roman_empire_ce_117_extent/roman_empire_ce_117_extent.geojson"
# Polity name, editorial archive, geographic division, localized label and color.
groups={
"rome":("med","罗马帝国","#dba05f",["Roman Empire","Western Roman Empire"]),
"republic":("med","罗马共和国","#ba9462",["Roman Republic"]),
"eastrome":("med","东罗马帝国","#a28fba",["Eastern Roman Empire"]),
"egypt":("africa","古埃及","#c1ac67",["Early Dynastic Period of Egypt","Old Kingdom of Egypt","Middle Kingdom of Egypt","New Kingdom of Egypt"]),
"ptolemy":("africa","托勒密王国","#b79d6f",["Ptolemaic Kingdom"]),
"sumer":("asia","苏美尔城邦（大致分布）","#b99b68",["Sumerian City-States"]),
"persia":("asia","阿契美尼德帝国","#ab9f74",["Achaemenid Empire"]),
"parthia":("asia","安息帝国","#94ab86",["Parthian Empire"]),
"kushan":("asia","贵霜帝国","#b5958b",["Kushan Empire"]),
"china":("east","秦汉","#80a998",["Qin Dynasty","Han Dynasty"]),
"tang":("east","唐朝","#bb9b68",["Tang Dynasty"]),
"shang":("east","商朝","#a49d72",["Shang Dynasty"]),
"ming":("east","明朝","#ab806b",["Ming Dynasty"]),
"mongol":("asia","蒙古帝国","#a3a17f",["Mongol Empire"]),
"maurya":("asia","孔雀王朝","#9eae83",["Maurya Empire"]),
"inca":("america","印加帝国","#b2a272",["Inca Empire"]),
"aztec":("america","阿兹特克三城联盟","#bc8f65",["Aztec Triple Alliance"])
}
names={name:key for key,(_,_,_,ns) in groups.items() for name in ns}
def fetch(url,file):
    if not file.exists():
        r=requests.get(url,timeout=240)
        r.raise_for_status()
        file.write_bytes(r.content)
def save(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data,separators=(",",":"),ensure_ascii=False),encoding="utf8")
def main():
    CACHE.mkdir(exist_ok=True)
    zpath=CACHE/"cliopatria-complete.zip"
    fetch(CLIO,zpath)
    fetch(AWMC,CACHE/"rome117.json")
    rows=[]
    def record(key,name,start,end,geom,src):
        region,zh,color,_=groups[key]
        simp=set_precision(geom.buffer(0).simplify(.055,preserve_topology=True),.005)
        if simp.is_empty: return
        slug=f"{src}/{region}/{start}_{len(rows)}.json"
        props=dict(id=key,name=name,zh=zh,start=start,end=end,region=region,color=color,source=src,uncertainty="approximate",file=slug)
        save(OUT/slug,{"type":"Feature","properties":props,"geometry":mapping(simp)})
        rows.append(props)
    with zipfile.ZipFile(zpath) as z:
        stream=z.open(next(n for n in z.namelist() if n.endswith(".geojson")))
        for f in ijson.items(stream,"features.item",use_float=True):
            p=f["properties"]
            if p["Type"]=="POLITY" and p["Name"] in names:
                record(names[p["Name"]],p["Name"],p["FromYear"],p["ToYear"],shape(f["geometry"]),"cliopatria")
    snapshot=json.loads((CACHE/"rome117.json").read_text())
    record("rome","Roman Empire",117,117,unary_union([shape(f["geometry"]) for f in snapshot["features"]]),"awmc")
    save(OUT/"index.json",rows)
    print(len(rows),"geometry chunks;",len(set(r['name'] for r in rows)),"polities")
    print("Cliopatria SHA256",hashlib.sha256(zpath.read_bytes()).hexdigest())
if __name__=="__main__": main()
