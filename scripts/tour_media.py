"""Choose a documented site photograph from each article's lead illustration."""
import sys, json, re
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import unquote
from bs4 import BeautifulSoup
from media import BASE,get,photo
def lead(row):
    key,article=row
    soup=BeautifulSoup(get('https://en.wikipedia.org/wiki/'+article).content,'html.parser')
    for img in soup.select('img'):
        src=unquote(img.get('src',''))
        if 'commons/thumb/' not in src or not re.search(r'\.jpe?g/',src,re.I):continue
        if int(img.get('width','0'))<180:continue
        return photo((key,src.split('/')[-2]))
if __name__=='__main__':
    rows=[('migration','Olduvai_Gorge'),('silk','Dunhuang'),('ocean','Belém_Tower'),('industry','The_Iron_Bridge'),('uruk','Uruk'),('indus','Mohenjo-daro'),('tikal','Tikal'),('athens','Parthenon')]
    records=json.loads((BASE/'credits.json').read_text(encoding='utf8'))
    with ThreadPoolExecutor(max_workers=6) as ex:
        jobs=[ex.submit(lead,r) for r in rows]
        for j in jobs:
            try:
                item=j.result()
                if item:records=[r for r in records if r['file']!=item['file']]+[item]
            except Exception as e:print(str(e)[:140])
    (BASE/'credits.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf8')
