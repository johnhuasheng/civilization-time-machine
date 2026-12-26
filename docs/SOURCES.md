# 数据来源、派生方式与覆盖说明

## 历史疆域

| 提供者 | 固定版本 | 使用范围与许可 |
| --- | --- | --- |
| [Seshat Global History Databank · Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) | 04b4e06bb4cce4f4834a057efbd23d4453619256 | 选取 22 个命名条目、392 条 POLITY 记录。按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。参阅[研究论文](https://pmc.ncbi.nlm.nih.gov/articles/PMC11822181/)及[项目发行记录](https://zenodo.org/records/13363121)。 |
| [Ancient World Mapping Center](https://github.com/AWMC/geodata) | 7ecf8bccea2efe1e1e9df2daf6001942de73fb87 | 单独收录公元 117 年罗马外缘，路径 Cultural-Data/political_shading/roman_empire_ce_117_extent。原始资料来自 Barrington Atlas 与 AWMC 对 © OpenStreetMap contributors 数据的修改。该部分派生数据按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 分发，独立保存在 public/data/awmc。 |

Cliopatria 研究署名为 James S. Bennett 等人与 Seshat Global History Databank，完整作者名单见上表研究论文。

Cliopatria 原始压缩包 SHA-256 为 `20d8e38baf8ea958d149883bc9b8e10f72c703bfdc79cb655b4fe16534c2f003`。导入器使用经纬度 EPSG:4326，在副本上修复几何、保拓扑简化（容差约 0.055°）、按 0.005° 网格取整。AWMC 多要素合并成帝国外缘。源数据与派生数据的上游许可分别保留于 public/licenses。改动、来源路径、数据集标识、起止年份、地区与颜色均可追溯到导入脚本和分块索引。几何采用 GeoJSON Feature，磁盘扩展名为 .json。

每个条目在索引中都有 id、上游名称、中译、start、end、region、source、uncertainty、color 与分块路径。档案、城市和事件以馆藏 ID 关联。一个文化传统可以关联多个政治分期，城市可同时处于多重文化网络中。

### 地图阅读

- **时间**。上下游年份均用负数表示公元前、正数表示公元；界面跳过零。Cliopatria 原始区间含两端。显示时对已整理的政权再与其历史存续区间取交集，如汉朝在公元 9–24 年的中断。原始分块保留出版区间。史料已记载政权存在但数据库尚无分块时，地图保留空白。
- **空间**。疆域边缘是历史地理重建。游牧政权、苏美尔城邦群使用虚线与透明填充；缺乏边界的文明以遗址或中心点表达。区域控制程度、属国关系及边界重叠可能存在多种解释。
- **公元 117 年**。默认罗马轮廓来自 AWMC，其他已收录政权仍采用各自的 Cliopatria 区间。图拉真晚年东部征服十分短暂，两套数据的边缘可能交叠。可比对[大都会艺术博物馆的罗马帝国综述](https://www.metmuseum.org/essays/the-roman-empire-27-b-c-393-a-d)。单年快照不会向前后年份延伸。
- **底图**。现代卫星底图显示现今海岸线、现代植被及地形阴影。史前海平面、古河道与古代土地利用需要单独的古地理资料。当前光照为展示光照，未模拟指定历史日期的太阳位置。
- **演变**。政权出现、消失及形状改变依赖已收录的时段记录。变化通过离散时间切片呈现。几何重心、面积或线性过渡均未用来补齐缺年。
- **候选资料**。本版使用已固定版本和授权的两套几何。[OpenHistoricalMap](https://www.openhistoricalmap.org/) 是后续补充来源，当前构建无需访问其瓦片服务。

## 文明、事件、城市与专题

双语正文为本项目撰写的科普摘要。每个档案与事件在 src/data 下保留 ref，面板中可直接打开。年代范围以馆藏主题为单位，例如玛雅条目聚焦古典期，印度河条目聚焦成熟哈拉帕期。一个城市标记的可见年代是本馆所整理的活跃窗口，坐标为代表性中心，具体城址常有迁移。城市名录参考 [Pleiades 古代地名志](https://pleiades.stoa.org/)，及下列遗址档案；图上的窗口不宜用作建城或废弃的精确断代。

| 主题 | 主要阅读来源 |
| --- | --- |
| 罗马与欧亚交流 | [罗马帝国](https://www.metmuseum.org/essays/the-roman-empire-27-b-c-393-a-d)、[东西方贸易网络](https://www.metmuseum.org/essays/trade-between-the-romans-and-the-empires-of-asia)、[罗马斗兽场考古公园](https://colosseo.it/en/area/the-colosseum/) |
| 古埃及、苏美尔、印度河 | UNESCO [孟斐斯及墓地](https://whc.unesco.org/en/list/86/)、[南伊拉克湿地与古城](https://whc.unesco.org/en/list/1481/)、[摩亨佐达罗](https://whc.unesco.org/en/list/138/) |
| 中国与丝路 | [汉代](https://www.metmuseum.org/essays/han-dynasty-206-b-c-220-a-d)、[秦始皇陵](https://whc.unesco.org/en/list/441/)、[殷墟](https://whc.unesco.org/en/list/1114/)、[莫高窟](https://whc.unesco.org/en/list/440/) |
| 希腊、波斯与安息 | [雅典卫城](https://whc.unesco.org/en/list/404/)、[波斯波利斯](https://whc.unesco.org/en/list/114/)、[尼萨](https://whc.unesco.org/en/list/1242/) |
| 美洲文明 | [蒂卡尔](https://whc.unesco.org/en/list/64/)、[库斯科](https://whc.unesco.org/en/list/273/)、[马丘比丘](https://whc.unesco.org/en/list/274/)、[墨西哥城历史中心](https://whc.unesco.org/en/list/412/) |
| 史前迁徙 | [Smithsonian Human Origins](https://humanorigins.si.edu/education/introduction-human-evolution)、[遗传研究背景](https://humanorigins.si.edu/evidence/genetics/human-skin-color-variation) |
| 海上航行、工业与信息时代 | [美国国会图书馆 1492 展览](https://www.loc.gov/exhibits/1492/)、[铁桥峡谷](https://whc.unesco.org/en/list/371/)、[英国国家铁路博物馆](https://blog.railwaymuseum.org.uk/2025-celebrating-200-years-of-the-stockton-darlington-railway/)、[CERN 万维网历史](https://home.cern/science/computing/the-birth-of-the-web/where-web-was-born/) |

贸易、海上航行、宗教及技术传播路线由文献支持的地理节点构成。中间路径为讲解用的连线。人口迁徙只表达可能的扩散方向与宽时间窗。动态图点用于识别线路，没有对应旅行速度、货运量或人口规模。史前巡航年代均为近似，地点是区域取景位置。相机旋转和年份跳转不承担考古证据含义。

## 人口估算

[世界银行指标 SP.POP.TOTL](https://data.worldbank.org/indicator/SP.POP.TOTL)，[World Bank 数据使用条款](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets)。通过 v2 API 读取中国、印度、美国、巴西、尼日利亚、印度尼西亚、埃及、法国的 1960、1980、2000、2020、2023 年记录。每条保留国家、观测年份、人数、代表性坐标和具体 API URL。数据可在后续统计修订中变化。存档位于 public/data/population.json。

符号大小编码选定国家的人口总量，点位只用于标注国家。图层只在这五个年份显示数据。没有从国家总量推算古代人口密度、城市人口或年度插值。经济、贸易和工业化的文字说明为定性描述。

## 地球、照片、建筑与声音

- 地球影像来自 [NASA Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/)，2004 年 8 月，5400 × 2700。制作团队包括 Reto Stöckli 与 NASA Earth Observatory；地形和水深阴影来自该产品。云层使用 NASA [Blue Marble 2002](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/) 的全球云量合成。项目调整色彩、明暗、采样及透明度。参见 [NASA 影像使用说明](https://www.nasa.gov/nasa-brand-center/images-and-media/)。
- 12 张照片/器物图来自 Wikimedia Commons。**逐图标题、原作者、文件页、许可证、许可证链接及修改说明**保存在 [credits.json](../public/assets/credits.json) 和应用「数据来源」面板。照片在本地缩放，显示时可能裁切和调色；BY-SA 派生照片保持原许可。中国长城照、马丘比丘照等为主题封面，拍摄对象与镜头叙述的年代可以不同。
- 胡夫金字塔模型为本项目构建的外部几何示意。底边约 230.3 米，复原高度约 146.6 米。比例依据测量，完整外观、表面材质与场景光照为示意。模型未包含内部墓室及考古测绘网格。
- 巡航音乐为本项目的 Web Audio 合成声部。语音由操作系统/浏览器的语音服务朗读同一份双语文本，未捆绑外部录音。
