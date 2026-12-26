from pathlib import Path
import requests,json
from concurrent.futures import ThreadPoolExecutor
# Country totals, displayed as proportional symbols at representative locations.
countries=[('CHN','中国|China',103,35),('IND','印度|India',79,23),('USA','美国|United States',-99,38),('BRA','巴西|Brazil',-52,-14),('NGA','尼日利亚|Nigeria',8,9),('IDN','印度尼西亚|Indonesia',115,-5),('EGY','埃及|Egypt',30,27),('FRA','法国|France',2,46)]
def fetch(row):
    iso,name,lon,lat=row
    url=f'https://api.worldbank.org/v2/country/{iso}/indicator/SP.POP.TOTL?format=json&per_page=100'
    r=requests.get(url,timeout=45); r.raise_for_status()
    return [dict(name=name,point=[lon,lat],year=int(v['date']),value=v['value'],url=url) for v in r.json()[1] if v['value'] and int(v['date']) in (1960,1980,2000,2020,2023)]
with ThreadPoolExecutor(max_workers=4) as ex: rows=sum(list(ex.map(fetch,countries)),[])
(Path(__file__).resolve().parents[1]/'public/data/population.json').write_text(json.dumps(rows,ensure_ascii=False),encoding='utf8')
print(len(rows))
