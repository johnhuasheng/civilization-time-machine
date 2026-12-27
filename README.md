# 人类文明时间机器 · 文明长河

转动双语历史地球，从公元 117 年出发，沿时间轴查看文明分布、历史事件与遗址照片，对比同一时期的不同地区。

[打开在线演示](https://johnhuasheng.github.io/project-gallery/play/civilization-time-machine/) · [手机与电脑浏览](https://johnhuasheng.github.io/project-gallery/civilization-time-machine/) · [作品目录](https://johnhuasheng.github.io/project-gallery/)

## 从这里开始

- [历史资料](https://github.com/johnhuasheng/civilization-time-machine/tree/main/public/data)
- [项目说明](https://github.com/johnhuasheng/civilization-time-machine/tree/main/docs)
- [地球源码](https://github.com/johnhuasheng/civilization-time-machine/tree/main/src)

[MIT 许可](./LICENSE) · MIT 仅适用于 johnhuasheng 有权许可的原创程序代码。第三方代码、教程与示例、课程文档、数据、模型、硬件设计、字体和影音图片均保留各自权利及原许可。

---

## 原项目文档

# 文明长河 · Civilization Time Machine

![生产版地球探索首屏](docs/preview.jpg)

一个可以离线运行的双语历史地球。打开即进入公元 117 年，从地中海沿岸探索罗马、安息、贵霜与汉朝。地形、云图、遗址照片、历史数据和前端依赖均已打进生产版。

## Windows 启动

1. 双击项目目录中的 **启动文明长河.cmd**。本机需要 Node.js，推荐 22.12 或更新版本。
2. 浏览器会打开本地服务，默认地址为 **http://127.0.0.1:4173/**。保留启动窗口，在窗口中按 Ctrl+C 可停止服务。重复启动会打开同一实例；其他应用占用端口时，服务会寻找相邻端口。
3. 直接体验生产版无需 npm 安装、API 密钥或联网。外部参考文献链接需要网络。浏览器安全策略要求通过本地 HTTP 访问 Worker 和纹理，双击 dist/index.html 无法运行完整应用。

## 从首屏开始

- **转动地球**：拖动旋转，滚轮或双指缩放。点击陆地上的着色区域会读取该位置的多边形档案。键盘聚焦地球后用方向键旋转，用加减键缩放。
- **沿时间探索**：拖动底部时间轴，点击年份数字输入有符号的年份。−1 表示公元前 1 年，下一年是公元 1 年。全局刻度为分段尺度，放大后使用均匀年距。播放每次推进一年，可调速。
- **辨认地图要素**：图层菜单显示当前年份已收录的要素数。开启人口图层后，将年份设为 2020，点击国家圆点可读到该年估算值。地形、卫星、古典地图在右上角切换，可调画质和明暗。
- **阅读与定位**：文明档案支持搜索，事件可组合筛选地区、类别和时代。选择事件会同时更新时间与相机，点击「在地球上查看」可收起面板。
- **观看巡航**：选择八个主题之一，约每 11 秒换站。可以暂停、拖动进度、切换上/下一站、启用原创合成音乐或系统语音。语音可用语言取决于操作系统/浏览器安装的语音包。「走出非洲」使用比时间轴更早的史前序章。
- **建筑展厅**：从古埃及档案进入胡夫金字塔模型，可单独旋转、缩放。照片展示遗址现状，几何模型展示外形比例，界面说明了推测性复原部分。
- **手机**：底部导航切换档案、事件与巡航。点击「文明聚焦」展开阅读面板。

## 收藏范围

| 内容 | 本版范围 |
| --- | --- |
| 主时间轴 | 公元前 10000 年至公元 2026 年 |
| 地图数据 | 393 个简化几何分块，来自 22 个源数据命名条目，包括城邦群、王朝分期与帝国 |
| 文明档案 | 20 份双语档案。古代中国包含秦汉及商、唐、明专题，南亚包含印度河文明与孔雀王朝 |
| 历史事件 | 24 条双语记录，包含日期、代表性位置、背景、影响与参考资料 |
| 主题与巡航 | 12 类图层、8 个多站主题 |
| 人口统计 | 世界银行 8 个国家、5 个截面，共 40 个估算值 |
| 建筑展厅 | 胡夫金字塔外形比例模型；可扩展其他模型 |

不同图层各有年代范围，空白表示馆藏缺失。古代政治边界表示研究重建，资料日期按上游区间或单年快照切换。公元 117 年的罗马用 AWMC 单年图替代 Cliopatria 同年罗马记录。年代冲突、古代海岸线、城市活跃期及路线的解释见 [数据来源与覆盖说明](docs/SOURCES.md)。

## 技术与项目入口

使用 React、TypeScript、Vite、Three.js、D3-Geo、Zustand、Tailwind CSS、IndexedDB 和 Web Worker。单个 Three.js 球体承载地理纹理与叠加几何，城市采用可选取、带遮挡判断的标注。D3 生成大圆路线的中间点。Worker 读取年代索引并按需加载地区/年份分块，以请求序号防止旧查询回写；IndexedDB 和内存缓存降低重复读取。标准画质使用 2048 像素叠加图，高清使用 4096 像素。无 WebGL 时主地球回退至 Canvas 球面投影，建筑展厅需要 WebGL。

| 位置 | 作用 |
| --- | --- |
| src/App.tsx、src/store.ts | 界面、双语状态、巡航、相机定位 |
| src/Globe.tsx、src/Site.tsx | 地球与建筑渲染 |
| src/Timeline.tsx | 分段时间轴及公元纪年转换 |
| src/data/ | 文明、事件、城市、路线、巡航及年代约束 |
| public/data/ | 年代索引、地域 GeoJSON 分块、人口估算 |
| public/assets/、public/licenses/ | 本地纹理、照片、逐图作者许可与上游授权文本 |
| scripts/ | 原始资料转换、媒体下载、离线服务器与浏览器回归测试 |
| dist/ | 可部署生产构建。可复制到普通静态 HTTP 服务器 |
| docs/ | 数据谱系、授权、核验情况与验收范围 |

### 开发与生产构建

```powershell
npm ci
npm run dev
npm run build
node scripts/serve.mjs
```

### 浏览器验收

启动生产服务后，在另一终端执行：

```powershell
npx playwright install chromium
npm test
```

测试优先使用 Playwright 的 Chromium，缺失时尝试已安装的 Chrome。可通过环境变量 ATLAS_URL 指定其他服务地址，须以斜杠结尾。自动测试不使用外部历史服务，截图与测试详情输出至 .cache。验收覆盖与边界见 [验收记录](docs/VERIFICATION.md)。

### 数据再生产与扩充

生产版已附带数据。需要重新采集时，安装 Python 3.11+，执行以下命令：

```powershell
python -m pip install -r scripts/requirements.txt
python scripts/import_history.py
python scripts/population.py
python scripts/media.py
python scripts/tour_media.py
npm run build
```

扩充政权时，在 import_history.py 中加入上游名称、馆藏 ID、地区、中译及色彩，并添加双语档案。数据来自其他来源时应添加独立目录、许可和证据说明。精确边界缺失的文明可仅收录地点、示意迁徙或文明中心。增加巡航时引用已有事件 ID，各站的日期、文字与位置采用同一份记录。升级几何版本时同时更新 Worker 的缓存版本。

## 实施记录

1. 建立真实三维地球、无公元 0 年的时间轴、授权核查和历史疆域分块。
2. 接入文明档案、城市标记、政权拾取和事件检索定位。
3. 实现专题图层、双语界面、八个巡航主题、音乐与可选语音。
4. 扩充研究数据，加入建筑展厅、Worker 缓存、画质切换，生成并测试生产构建。
