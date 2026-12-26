import { dynasties } from "./dynasties";
export type Lang = "zh" | "en";
export type Point = [number, number];
export const txt = (value: string, l: Lang) =>
  value.split("|")[l === "zh" ? 0 : 1] || value.split("|")[0];
export const MAX = 2026,
  MIN = -10000;
export const ord = (year: number) => (year > 0 ? year - 1 : year);
export const fromOrd = (v: number) => (v >= 0 ? v + 1 : v);
export const fmt = (y: number, l: Lang) =>
  l === "zh"
    ? (y < 0 ? "公元前 " : "公元 ") + Math.abs(y) + " 年"
    : Math.abs(y) + (y < 0 ? " BCE" : " CE");
export const source = {
  roman: "https://www.metmuseum.org/essays/the-roman-empire-27-b-c-393-a-d",
  silk: "https://www.metmuseum.org/essays/trade-between-the-romans-and-the-empires-of-asia",
  giza: "https://whc.unesco.org/en/list/86/",
  uruk: "https://whc.unesco.org/en/list/1481/",
  indus: "https://whc.unesco.org/en/list/138/",
  china: "https://whc.unesco.org/en/list/441/",
  greece: "https://whc.unesco.org/en/list/404/",
  persia: "https://whc.unesco.org/en/list/114/",
  maya: "https://whc.unesco.org/en/list/64/",
  inca: "https://whc.unesco.org/en/list/274/",
  aztec: "https://whc.unesco.org/en/list/412/",
  han: "https://www.metmuseum.org/essays/han-dynasty-206-b-c-220-a-d",
  humans: "https://humanorigins.si.edu/education/introduction-human-evolution",
  mongol: "https://whc.unesco.org/en/list/1081/",
  industry: "https://whc.unesco.org/en/list/371/",
  ocean: "https://whc.unesco.org/en/list/206/",
  gis: "https://github.com/Seshat-Global-History-Databank/cliopatria",
  awmc: "https://github.com/AWMC/geodata",
  population: "https://data.worldbank.org/indicator/SP.POP.TOTL",
  nasa: "https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/",
};
export interface Civilization {
  id: string;
  name: string;
  latin: string;
  start: number;
  end: number;
  year: number;
  point: Point;
  region: string;
  desc: string;
  cities: string;
  politics: string;
  economy: string;
  writing: string;
  culture: string;
  tech: string;
  turning: string;
  ref: string;
  color: string;
}
const C = (
  id: string,
  name: string,
  latin: string,
  start: number,
  end: number,
  year: number,
  point: Point,
  region: string,
  desc: string,
  cities: string,
  politics: string,
  economy: string,
  writing: string,
  culture: string,
  tech: string,
  turning: string,
  ref: string,
  color: string,
): Civilization => ({
  id,
  name,
  latin,
  start,
  end,
  year,
  point,
  region,
  desc,
  cities,
  politics,
  economy,
  writing,
  culture,
  tech,
  turning,
  ref,
  color,
});
export const civs = [
  C(
    "rome",
    "罗马帝国|Roman Empire",
    "Imperium Romanum",
    -27,
    476,
    117,
    [12.49, 41.89],
    "地中海世界|Mediterranean world",
    "从台伯河畔的罗马城出发，道路、港口与行省将地中海沿岸连成一体。图拉真在位末年，帝国的势力抵达两河流域。|From its seat on the Tiber, Rome linked Mediterranean shores through roads, ports and provinces. Under Trajan its reach extended into Mesopotamia.",
    "罗马、亚历山大里亚、安条克|Rome, Alexandria, Antioch",
    "元首制保留元老院，军队与行省总督支撑皇权。|Under the principate, emperors governed with the Senate, army and provincial governors.",
    "谷物、橄榄油与葡萄酒沿地中海航线流通。|Grain, olive oil and wine circulated on Mediterranean shipping routes.",
    "拉丁语与希腊语广泛用于行政和交流。|Latin and Greek served administration and exchange.",
    "城市祭祀、皇帝崇拜与地方信仰并存，基督教后来获得承认。|Civic cults, imperial worship and local religions coexisted. Christianity later gained recognition.",
    "混凝土拱券、引水渠与道路构成城市工程的基础。|Concrete vaults, aqueducts and roads sustained urban life.",
    "公元前27年屋大维获称奥古斯都。公元476年为西部皇权终点，东部帝国延续至1453年。|Octavian took the title Augustus in 27 BCE. Western imperial rule ended in 476 CE, while the eastern empire continued until 1453.",
    source.roman,
    "#cf9152",
  ),
  C(
    "egypt",
    "古埃及|Ancient Egypt",
    "Kemet",
    -3100,
    -30,
    -2550,
    [31.13, 29.98],
    "尼罗河谷|Nile Valley",
    "尼罗河的涨落塑造了耕作节律。河谷与三角洲的聚落在早王朝时期形成统一王权。|The Nile flood shaped farming. Valley and delta communities came under a unified kingship in the Early Dynastic period.",
    "孟斐斯、底比斯|Memphis, Thebes",
    "法老、官僚与神庙管理土地与赋役。|Pharaohs, officials and temples administered land and labor.",
    "河运连接谷物产区、采石场与红海贸易。|River transport linked grain fields, quarries and Red Sea trade.",
    "象形文字与僧侣体用于铭文和文书。|Hieroglyphs and hieratic served inscriptions and records.",
    "来世观念体现在墓葬、祭殿与供品中。|Tombs, mortuary temples and offerings expressed beliefs about the afterlife.",
    "金字塔与石砌神庙反映测量和石作技术。|Pyramids and stone temples attest surveying and masonry.",
    "统一与分裂反复出现。公元前30年埃及成为罗马行省。|Unification alternated with fragmentation. Egypt became a Roman province in 30 BCE.",
    source.giza,
    "#b59c52",
  ),
  C(
    "sumer",
    "苏美尔文明|Sumer",
    "Sumer",
    -4000,
    -2000,
    -3200,
    [45.64, 31.32],
    "两河流域|Mesopotamia",
    "幼发拉底河下游的灌溉农业支持了乌鲁克等早期城市。|Irrigated agriculture on the lower Euphrates sustained early cities such as Uruk.",
    "乌鲁克、乌尔|Uruk, Ur",
    "独立城邦以宫殿和神庙为中心。|Independent city-states centered on palaces and temples.",
    "纺织品与谷物交换木材、石料和金属。|Textiles and grain were exchanged for timber, stone and metals.",
    "楔形文字在泥板上记录物资与叙事。|Cuneiform tablets recorded commodities and narratives.",
    "各城供奉守护神，神庙统筹祭祀。|Cities maintained patron deities and temple cults.",
    "灌渠、泥砖台基与神庙塑造城市景观。|Canals, mudbrick platforms and temples shaped urban landscapes.",
    "城邦竞争与帝国整合改变了政治格局，苏美尔语此后继续用于学术。|Rival cities and imperial consolidation changed politics. Sumerian survived as a learned language.",
    source.uruk,
    "#b0876b",
  ),
  C(
    "greece",
    "古希腊|Ancient Greece",
    "Hellas",
    -800,
    -146,
    -450,
    [23.73, 37.97],
    "爱琴海|Aegean Sea",
    "爱琴海沿岸的城邦共享语言与祭典，也保有各自的政体。|Aegean city-states shared language and festivals while retaining distinct governments.",
    "雅典、斯巴达、科林斯|Athens, Sparta, Corinth",
    "城邦实行民主、寡头或王政。|Poleis used democratic, oligarchic or royal forms of rule.",
    "海上贸易运送陶器、谷物与橄榄油。|Maritime trade carried pottery, grain and olive oil.",
    "希腊字母书写多种地方方言。|The Greek alphabet recorded regional dialects.",
    "神殿、戏剧与泛希腊运动会联系着各城。|Sanctuaries, theatre and Panhellenic games linked communities.",
    "柱式神庙、几何学和天文研究留下深远影响。|Temple orders, geometry and astronomy had lasting influence.",
    "雅典卫城在公元前5世纪重建。马其顿扩张和罗马征服改变城邦的自主地位。|The Acropolis was rebuilt in the fifth century BCE. Macedonian expansion and Roman conquest reshaped civic autonomy.",
    source.greece,
    "#809dae",
  ),
  C(
    "persia",
    "阿契美尼德波斯|Achaemenid Persia",
    "Achaemenid Empire",
    -550,
    -330,
    -500,
    [52.89, 29.94],
    "伊朗高原|Iranian plateau",
    "居鲁士二世从伊朗高原扩张，建立横跨西亚的多民族帝国。|Cyrus II expanded from the Iranian plateau to establish a multiethnic empire.",
    "波斯波利斯、苏萨、帕萨尔加德|Persepolis, Susa, Pasargadae",
    "行省总督向王廷负责。|Satraps answered to the royal court.",
    "贡赋、驿道与区域市场连接各行省。|Tribute, royal roads and regional markets linked the satrapies.",
    "王室铭文常用古波斯语、埃兰语及巴比伦语。|Royal inscriptions often used Old Persian, Elamite and Babylonian.",
    "浮雕表现各地使团，王权与阿胡拉·马兹达相关联。|Reliefs depict regional delegations, and kingship invokes Ahura Mazda.",
    "波斯波利斯石柱大厅汇集各地工匠的技艺。|The columned halls at Persepolis brought together crafts from many regions.",
    "亚历山大的征服结束了该王朝。|Alexander’s conquests ended the dynasty.",
    source.persia,
    "#9c9a66",
  ),
  C(
    "indus",
    "印度河文明|Indus civilization",
    "Harappan Civilization",
    -2600,
    -1900,
    -2400,
    [68.14, 27.33],
    "印度河流域|Indus basin",
    "成熟哈拉帕时期的城市分布在印度河及周边流域。|Mature Harappan cities extended across the Indus and neighboring river systems.",
    "摩亨佐达罗、哈拉帕|Mohenjo-daro, Harappa",
    "权力组织仍有争论，尚难从遗址确定统治者身份。|Political organization remains debated, and rulers are difficult to identify archaeologically.",
    "标准砝码、印章与珠饰反映跨区域交换。|Standard weights, seals and beads reveal interregional exchange.",
    "印章文字至今尚未被可靠释读。|Seal inscriptions remain undeciphered.",
    "浴池与遗物提供仪式线索，神祇解释仍有争议。|Baths and artifacts suggest ritual activity, though deity identifications remain debated.",
    "烧砖、街道与排水设施体现城市规划。|Baked brick, streets and drainage demonstrate urban planning.",
    "约公元前1900年后，大城市衰落，人口向较小聚落分散。|After about 1900 BCE, major cities declined and settlement dispersed.",
    source.indus,
    "#968387",
  ),
  C(
    "china",
    "中国古代王朝|Early imperial China",
    "Qin & Han",
    -221,
    220,
    -221,
    [108.94, 34.34],
    "东亚|East Asia",
    "秦统一六国后，以郡县制度治理广阔地域。汉朝继承并调整了这一制度。|After unification the Qin ruled through commanderies and counties. The Han inherited and adapted this system.",
    "咸阳、长安、洛阳|Xianyang, Chang’an, Luoyang",
    "皇帝与中央官僚统领地方行政。|Emperors and a central bureaucracy oversaw local government.",
    "农业赋税支撑政权，丝绸和其他物产进入远程贸易。|Agricultural taxes sustained the state, and silk entered long-distance trade.",
    "小篆与隶书用于诏令、文书和碑刻。|Seal and clerical scripts served edicts, records and inscriptions.",
    "祖先祭祀、礼制与多种思想传统并存。|Ancestor ritual, court rites and diverse schools of thought coexisted.",
    "铸铁、漆器和大型陵墓反映手工业组织。|Iron casting, lacquerwork and large tombs reveal organized craft production.",
    "秦末起义后汉朝兴起。西汉与东汉间有新朝，东汉于220年结束。|Rebellions ended Qin rule. The Xin interrupted the Western and Eastern Han, and the Eastern Han ended in 220 CE.",
    source.han,
    "#668f83",
  ),
  C(
    "maya",
    "玛雅文明|Maya civilization",
    "Classic Maya",
    250,
    900,
    600,
    [-89.62, 17.22],
    "中美洲|Mesoamerica",
    "古典期玛雅城市在热带低地形成相互竞争的王朝网络。|Classic Maya cities formed networks of competing dynasties in the tropical lowlands.",
    "蒂卡尔、卡拉克穆尔、帕伦克|Tikal, Calakmul, Palenque",
    "王朝以联盟、婚姻与战争维系地位。|Dynasties maintained power through alliances, marriage and warfare.",
    "玉石、黑曜石与可可参与区域交换。|Jade, obsidian and cacao circulated through regional exchange.",
    "象形文字记录王朝历史与仪式日期。|Glyphic writing recorded dynastic histories and ritual dates.",
    "祖先仪式与历法嵌入王权叙事。|Ancestor rites and calendars informed royal narratives.",
    "阶梯金字塔、石碑与精密历法构成重要遗产。|Stepped pyramids, stelae and sophisticated calendars are enduring legacies.",
    "约9世纪部分低地城市衰落，玛雅社群延续至今。|Some lowland cities declined around the ninth century. Maya communities persist today.",
    source.maya,
    "#81985e",
  ),
  C(
    "inca",
    "印加帝国|Inca Empire",
    "Tawantinsuyu",
    1438,
    1533,
    1500,
    [-71.97, -13.52],
    "安第斯山地|Andes",
    "以库斯科为中心的统治集团在15世纪迅速扩张。|A ruling group based in Cusco expanded rapidly in the fifteenth century.",
    "库斯科、马丘比丘|Cusco, Machu Picchu",
    "王室借助地方首领、劳役与仓储统治。|Royal rule relied on local lords, labor service and storage.",
    "道路与驿站联系高地和沿海不同生态区。|Roads and way stations linked highland and coastal ecological zones.",
    "奇普结绳记录数量与行政信息。|Khipu recorded quantities and administrative information.",
    "太阳祭祀与祖先崇拜支撑王权。|Solar rites and ancestor veneration supported kingship.",
    "梯田、精细石砌建筑与山地道路适应地形。|Terraces, fitted masonry and mountain roads adapted to the terrain.",
    "继承内战、疫病与西班牙征服瓦解了帝国中心，抵抗持续数十年。|Civil war, disease and Spanish conquest broke the imperial center. Resistance continued for decades.",
    source.inca,
    "#9b835b",
  ),
  C(
    "aztec",
    "阿兹特克帝国|Aztec Empire",
    "Triple Alliance",
    1428,
    1521,
    1500,
    [-99.13, 19.43],
    "墨西哥谷地|Valley of Mexico",
    "特诺奇蒂特兰、特斯科科和特拉科潘结盟，扩大贡赋网络。|Tenochtitlan, Texcoco and Tlacopan formed an alliance that expanded a tributary network.",
    "特诺奇蒂特兰、特斯科科|Tenochtitlan, Texcoco",
    "三城联盟要求附属政权缴纳贡物。|The Triple Alliance imposed tribute on subject polities.",
    "湖区农业与大型市场支持首都人口。|Lake agriculture and major markets supplied the capital.",
    "纳瓦特尔语与图画文书记录贡赋和谱系。|Nahuatl and pictorial records documented tribute and lineages.",
    "大神庙是国家祭祀中心。|The Templo Mayor was a center of state ritual.",
    "堤道、渡槽与湖田构成湖上城市基础设施。|Causeways, aqueducts and chinampas supported lake settlements.",
    "1521年西班牙军与原住民盟军攻陷首都。|Spanish forces and Indigenous allies captured the capital in 1521.",
    source.aztec,
    "#b08b6e",
  ),
];
civs.push(...dynasties);
export const era = (y: number) =>
  y < -8000
    ? "史前时代|Prehistory"
    : y < -3500
      ? "农业革命|Early agriculture"
      : y < -1200
        ? "青铜时代|Bronze Age"
        : y < 500
          ? "古典时代|Classical Antiquity"
          : y < 1206
            ? "中世纪|Middle Ages"
            : y < 1400
              ? "蒙古帝国时期|Mongol era"
              : y < 1760
                ? "大航海时代|Age of Exploration"
                : y < 1914
                  ? "工业时代|Industrial Age"
                  : "近现代世界|Modern world";
