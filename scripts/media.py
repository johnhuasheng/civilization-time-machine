"""Fetch NASA and Commons imagery, recording the original author and license."""
from pathlib import Path
import json, requests, time, io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from bs4 import BeautifulSoup
BASE = Path(__file__).resolve().parents[1] / "public" / "assets"
BASE.mkdir(exist_ok=True, parents=True)
def get(url):
    for attempt in range(3):
        try:
            r = requests.get(url, timeout=35, headers={"User-Agent":"CivilizationAtlas/1.0 (educational offline atlas)"})
            r.raise_for_status()
            return r
        except requests.RequestException:
            if attempt == 2: raise
            time.sleep(1)
def earth():
    url="https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/august/world.topo.bathy.200408.3x5400x2700.jpg"
    im=Image.open(io.BytesIO(get(url).content)).convert("RGB")
    im.save(BASE/"earth.jpg",quality=93)
    (BASE/"clouds.jpg").write_bytes(get("https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/cloud_combined_2048.jpg").content)
    print("earth",im.size,flush=True)
def photo(item):
    key, name = item
    url="https://commons.wikimedia.org/wiki/File:"+requests.utils.quote(name)
    soup=BeautifulSoup(get(url).content,"html.parser")
    license=soup.select_one(".licensetpl")
    def field(css):
        el=license.select_one(css) if license else None
        return el.get_text(" ",strip=True) if el else ""
    lic=field(".licensetpl_short")
    if not any(term in lic for term in ["CC BY","Public domain","CC0"]): raise ValueError((name,lic))
    author=soup.select_one("#fileinfotpl_aut")
    author=author.find_next_sibling("td").get_text(" ",strip=True) if author else "See file page"
    img=soup.select_one(".fullImageLink img")
    src=img.get("src")
    if src.startswith("//"): src="https:"+src
    try: content=get(src).content
    except requests.RequestException: content=get(soup.select_one(".fullImageLink a")["href"]).content
    im=Image.open(io.BytesIO(content)).convert("RGB")
    im.thumbnail((1280,900))
    im.save(BASE/(key+".jpg"),quality=89)
    print(key,im.size,lic,flush=True)
    return dict(file=key+".jpg",title=name,author=author,license=lic,licenseURL=field(".licensetpl_link"),source=url,change="Resized JPEG; display crop and tint")
if __name__=="__main__":
    photos=[("rome","Colosseo_2020.jpg"),("giza","All_Gizah_Pyramids.jpg"),("andes","Machu_Picchu,_Peru.jpg"),("china","GreatWall_2004_Summer_4.jpg")]
    with ThreadPoolExecutor(max_workers=5) as pool:
        earth_job=pool.submit(earth)
        jobs=[pool.submit(photo,p) for p in photos]
        records=[]
        for job in jobs:
            try: records.append(job.result())
            except Exception as e: print(type(e),str(e)[:320],flush=True)
        (BASE/"credits.json").write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding="utf-8")
        earth_job.result()
