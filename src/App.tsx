import { seats } from "./data/seats";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Compass,
  BookOpen,
  Clapperboard,
  Globe2,
  Languages,
  Maximize,
  Minimize,
  Layers3,
  Plus,
  Minus,
  LocateFixed,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  Play,
  Pause,
  X,
  MapPin,
  Landmark,
  History,
  Search,
  SlidersHorizontal,
  Mountain,
  Orbit,
  MousePointer2,
  Volume2,
  VolumeX,
  Music2,
  SkipBack,
  SkipForward,
  Check,
  Database,
  Sun,
  Info,
  Route as RouteIcon,
  PanelLeftClose,
  Navigation,
  CalendarDays,
  ExternalLink,
} from "lucide-react";
import { useAtlas, type Panel, type Mode } from "./store";
import { txt, civs, fmt, era, source, MIN, type Point } from "./data/catalog";
import {
  events,
  tours,
  layers,
  routes,
  cities,
  type Stop,
  type Layer,
} from "./data/exhibits";
import Globe, { type Marker, type Population } from "./Globe";
import type { Shape } from "./data.worker";
import { Timeline } from "./Timeline";
import Site from "./Site";
type Credit = {
  file: string;
  title: string;
  author: string;
  license: string;
  source: string;
  licenseURL: string;
};
type Tool = "layers" | "style" | null;
const modeNames = {
  terrain: "地形地图|Terrain",
  satellite: "卫星地图|Satellite",
  antique: "古典地图|Antique",
};
const navs = [
  ["explore", "地球探索|Explore", Globe2],
  ["archive", "文明档案|Civilizations", BookOpen],
  ["events", "历史事件|Events", History],
  ["tours", "纪录片巡航|Guided tours", Clapperboard],
] as const;
const photoMap: Record<string, string> = {
  rome: "rome",
  egypt: "giza",
  indus: "indus",
  china: "china",
  sumer: "uruk",
  inca: "andes",
  greece: "athens",
  maya: "tikal",
};
function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      ctx = el.getContext("2d")!;
    const draw = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      el.width = w;
      el.height = h;
      let seed = 752;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < (w * h) / 940; i++) {
        const x = rnd() * w,
          y = rnd() * h,
          r = rnd();
        ctx.fillStyle = "rgba(207,220,221," + (0.09 + rnd() * 0.4) + ")";
        ctx.beginPath();
        ctx.arc(x, y, r > 0.975 ? 1.2 : 0.25 + r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
export default function App() {
  const a = useAtlas(),
    l = a.lang,
    t = (s: string) => txt(s, l),
    [tool, setTool] = useState<Tool>(null),
    [shapeState, setShapeState] = useState<{
      year: number;
      shapes: Shape[];
      error?: boolean;
    }>({ year: 0, shapes: [] }),
    [pop, setPop] = useState<Population[]>([]),
    [credits, setCredits] = useState<Credit[]>([]),
    [dataErrors, setDataErrors] = useState<string[]>([]);
  const shapes = shapeState.year === a.year ? shapeState.shapes : [],
    [event, setEvent] = useState<Stop>(events.find((e) => e.id === "trajan")!),
    [picked, setPicked] = useState<Shape | null>(null),
    [marker, setMarker] = useState<Marker | null>(null);
  const [tour, setTour] = useState<number | null>(null),
    [step, setStep] = useState(0),
    [running, setRunning] = useState(false),
    [voice, setVoice] = useState(false),
    [music, setMusic] = useState(false),
    [immersive, setImmersive] = useState(false);
  const [q, setQ] = useState(""),
    [region, setRegion] = useState(""),
    [cat, setCat] = useState(""),
    [period, setPeriod] = useState(""),
    [mobileInfo, setMobileInfo] = useState(false);
  const worker = useRef<Worker | null>(null),
    seq = useRef(0),
    closeBtn = useRef<HTMLButtonElement>(null),
    drawer = useRef<HTMLElement>(null),
    restore = useRef<HTMLElement | null>(null);
  const selected =
    civs.find(
      (c) => c.id === a.selected && c.start <= a.year && c.end >= a.year,
    ) || civs.find((c) => c.start <= a.year && c.end >= a.year);
  const detail = civs.find((c) => c.id === a.selected) || selected;
  const journey = tour === null ? null : tours[tour],
    station = journey?.stops[step];
  useEffect(() => {
    const w = new Worker(new URL("./data.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.current = w;
    w.onmessage = (e) => {
      if (e.data.seq === seq.current)
        setShapeState({
          year: useAtlas.getState().year,
          shapes: e.data.shapes,
          error: e.data.error,
        });
    };
    w.onerror = () =>
      setShapeState({
        year: useAtlas.getState().year,
        shapes: [],
        error: true,
      });
    for (const [file, setter] of [
      ["data/population.json", setPop],
      ["assets/credits.json", setCredits],
    ] as const) {
      fetch("./" + file)
        .then((r) => {
          if (!r.ok) throw Error(file);
          return r.json();
        })
        .then(setter as (v: any) => void)
        .catch(() => setDataErrors((v) => [...v, file]));
    }
    return () => w.terminate();
  }, []);
  useEffect(() => {
    worker.current?.postMessage({
      year: a.year,
      seq: ++seq.current,
      base: new URL("data/", document.baseURI).href,
    });
  }, [a.year]);
  useEffect(() => {
    document.documentElement.lang = l === "zh" ? "zh-CN" : "en";
  }, [l]);
  const stopTour = useCallback(() => {
    setTour(null);
    setMobileInfo(false);
    setRunning(false);
    setVoice(false);
    setMusic(false);
    const s = useAtlas.getState();
    if (s.year < MIN) s.jump(MIN);
    window.speechSynthesis?.cancel();
  }, []);
  function open(p: Panel) {
    setTool(null);
    setRunning(false);
    a.set({ panel: p, play: false });
    setQ("");
    setRegion("");
    setCat("");
    setPeriod("");
  }
  function moveTo(i: number, j: number) {
    const e = tours[i].stops[j];
    setStep(j);
    a.jump(e.year, true);
    a.fly(e.point);
    a.set({ selected: e.civ || "", play: false, panel: null });
    setEvent(e);
    setMarker(null);
  }
  function startTour(i: number) {
    setTool(null);
    setTour(i);
    setRunning(true);
    setMobileInfo(true);
    moveTo(i, 0);
  }
  useEffect(() => {
    if (!running || tour === null) return;
    const id = setTimeout(() => {
      if (step + 1 < tours[tour].stops.length) moveTo(tour, step + 1);
      else setRunning(false);
    }, 11000);
    return () => clearTimeout(id);
  }, [tour, step, running]);
  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech) return;
    speech.cancel();
    if (voice && running && station) {
      const u = new SpeechSynthesisUtterance(t(station.body));
      u.lang = l === "zh" ? "zh-CN" : "en-US";
      u.rate = 0.94;
      speech.speak(u);
    }
    return () => speech.cancel();
  }, [voice, running, station, l]);
  useEffect(() => {
    if (!music || !running || tour === null) return;
    const audio = new AudioContext(),
      gain = audio.createGain();
    gain.gain.value = 0.028;
    gain.connect(audio.destination);
    let bar = 0;
    const sound = () => {
      const notes = [
        [146.83, 220, 293.66],
        [130.81, 196, 261.63],
        [174.61, 220, 349.23],
        [146.83, 196, 293.66],
      ][bar++ % 4];
      for (const f of notes) {
        const o = audio.createOscillator(),
          g = audio.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0, audio.currentTime);
        g.gain.linearRampToValueAtTime(0.4, audio.currentTime + 1.8);
        g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 5);
        o.connect(g);
        g.connect(gain);
        o.start();
        o.stop(audio.currentTime + 5.1);
      }
    };
    void audio.resume().then(() => {
      if (audio.state === "running") sound();
    });
    const id = setInterval(sound, 5000);
    return () => {
      clearInterval(id);
      void audio.close();
    };
  }, [music, running, tour]);
  useEffect(() => {
    if (!a.panel) return;
    restore.current = document.activeElement as HTMLElement;
    closeBtn.current?.focus();
    return () => restore.current?.focus?.();
  }, [a.panel]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        a.set({ panel: null });
        setTool(null);
        setMobileInfo(false);
        if (!document.fullscreenElement) setImmersive(false);
      }
      if (e.key === "Tab" && drawer.current) {
        const items = [
          ...drawer.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]),a[href],input,select,[tabindex="0"]',
          ),
        ];
        if (!items.length) return;
        if (e.shiftKey && document.activeElement === items[0]) {
          items.at(-1)?.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
          items[0].focus();
          e.preventDefault();
        }
      }
    };
    window.addEventListener("keydown", k);
    const fs = () => setImmersive(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      window.removeEventListener("keydown", k);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  function focusEvent(e: Stop) {
    stopTour();
    setEvent(e);
    a.jump(e.year, true);
    a.fly(e.point);
    a.set({ selected: e.civ, play: false });
    open("event");
  }
  function viewCiv(id: string, jump: boolean) {
    const c = civs.find((c) => c.id === id);
    if (!c) return;
    stopTour();
    if (jump) a.jump(c.year);
    a.fly(c.point);
    a.set({ selected: id });
    open("detail");
  }
  function pickShape(s: Shape) {
    setPicked(s);
    setMarker(null);
    a.set({ selected: s.properties.id });
    open("shape");
  }
  function pickMarker(m: Marker) {
    if (m.type === "event") {
      focusEvent(events.find((e) => e.id === m.id)!);
      return;
    }
    setMarker(m);
    setPicked(null);
    a.fly(m.point);
    open(m.type === "culture" ? "detail" : "shape");
    a.set({ selected: m.id });
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (!immersive) await document.documentElement.requestFullscreen();
      else setImmersive(false);
    } catch {
      setImmersive((v) => !v);
    }
  }
  function reset() {
    stopTour();
    setTool(null);
    a.set({ year: 117, selected: "rome", panel: null, play: false });
    a.fly([22, 29]);
  }
  function count(key: Layer) {
    if (key === "borders") return shapes.length;
    if (key === "cultures")
      return civs.filter((c) => c.start <= a.year && c.end >= a.year).length;
    if (key === "cities")
      return cities.filter((c) => c.from <= a.year && c.to >= a.year).length;
    if (key === "population")
      return pop.filter((p) => p.year === a.year).length;
    if (key === "events" || key === "industry")
      return events.filter(
        (e) =>
          e.year === a.year &&
          (key === "events" || ["steam", "rail"].includes(e.id)),
      ).length;
    return routes.filter(
      (r) => r.layer === key && r.start <= a.year && a.year <= r.end,
    ).length;
  }
  const filtered = events
    .filter(
      (e) =>
        (!q ||
          [e.name, e.body, e.region, e.category, String(e.year)]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase())) &&
        (!region || e.region === region) &&
        (!cat || e.category === cat) &&
        (!period || era(e.year) === period),
    )
    .sort((x, y) => x.year - y.year);
  const activeRouteRefs = [
    ...new Set(
      routes
        .filter(
          (r) =>
            a.layers.includes(r.layer) && r.start <= a.year && a.year <= r.end,
        )
        .map((r) => r.ref),
    ),
  ];
  const borderNote =
    shapeState.year !== a.year
      ? "读取年代切片…|Loading time slice…"
      : shapeState.error
        ? "疆域数据读取失败|Boundary data unavailable"
        : shapes.length
          ? "近似历史疆域|Approximate borders"
          : "该年暂无疆域记录|No boundary records for this year";
  const tourIndex =
    selected?.id === "china"
      ? 2
      : selected?.id === "egypt" ||
          selected?.id === "sumer" ||
          selected?.id === "indus"
        ? 1
        : selected?.id === "rome"
          ? 3
          : 7;
  const imageName = journey?.image || tours[tourIndex].image;
  const compactPanelTitle = {
    archive: "文明档案|Civilization archive",
    events: "历史事件|Historical events",
    tours: "纪录片巡航|Guided tours",
    detail: "文明档案|Civilization archive",
    event: "事件档案|Event record",
    sources: "资料来源|Sources and credits",
    site: "建筑展厅|Architecture gallery",
    shape: "地图档案|Map record",
  };
  const refs = (url: string, label = "查看参考资料|Open reference") => (
    <a className="ref-link" href={url} target="_blank" rel="noreferrer">
      {t(label)} <ExternalLink size={13} />
    </a>
  );
  return (
    <div
      className={
        "app " + (immersive ? "immersive " : "") + (l === "en" ? "english" : "")
      }
    >
      <header>
        <button
          className="brand"
          onClick={reset}
          title={t("回到起始视角|Return to opening view")}
        >
          <img src="./compass.svg" alt="" />
          <span>
            <strong>文明长河</strong>
            <small>CIVILIZATION TIME MACHINE</small>
          </span>
        </button>
        <nav>
          {navs.map(([id, label, Icon]) => (
            <button
              key={id}
              className={
                a.panel === id ||
                (id === "explore" &&
                  !["archive", "events", "tours"].includes(a.panel || ""))
                  ? "active"
                  : ""
              }
              onClick={() =>
                id === "explore"
                  ? (a.set({ panel: null }), setTool(null))
                  : open(id)
              }
            >
              <Icon size={16} />
              {t(label)}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button
            onClick={() => a.set({ lang: l === "zh" ? "en" : "zh" })}
            title={t("切换语言|Switch language")}
          >
            <Languages size={16} />
            <span>{l === "zh" ? "中文" : "EN"}</span>
          </button>
          <i />
          <button title={t("全屏探索|Fullscreen")} onClick={fullscreen}>
            {immersive ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
      </header>
      <main className="stage">
        <Stars />
        <div className="orbital orbit-a" />
        <div className="orbital orbit-b" />
        <div className="map-breadcrumb">
          <span className="live-dot" />
          {t("历史地理图集|Historical atlas")}
          <b>/</b>
          <strong>{t("地球探索|Globe explorer")}</strong>
        </div>
        <div className="map-top">
          <button
            className={tool === "style" ? "active" : ""}
            onClick={() => setTool(tool === "style" ? null : "style")}
          >
            <Mountain size={15} />
            {t(modeNames[a.mode])}
            <ChevronDown size={12} />
          </button>
          <button
            className={tool === "layers" ? "active" : ""}
            onClick={() => setTool(tool === "layers" ? null : "layers")}
          >
            <Layers3 size={15} />
            {t("图层|Layers")}
            <em>{a.layers.length}</em>
          </button>
        </div>
        <Globe
          shapes={shapes}
          population={pop}
          onShape={pickShape}
          onMarker={pickMarker}
        />
        <button
          className="mobile-open"
          onClick={() => setMobileInfo((v) => !v)}
        >
          <BookOpen size={14} />
          {t(
            journey ? "巡航字幕|Tour captions" : "文明聚焦|Civilization focus",
          )}
        </button>
        <aside
          className={"focus-panel " + (mobileInfo ? "mobile-visible" : "")}
        >
          <button
            className="mobile-close"
            onClick={() => setMobileInfo(false)}
            aria-label={t("收起|Collapse")}
          >
            <PanelLeftClose size={17} />
          </button>
          <div className="eyebrow">
            <span />
            {journey ? "GUIDED JOURNEY" : "CIVILIZATION FOCUS"}
          </div>
          {journey && station ? (
            <>
              <div className="focus-sub">{t(journey.name)}</div>
              <h1 className="station-title">{t(station.name)}</h1>
              <p className="latin">
                {station.approx ? "≈ " : ""}
                {fmt(station.year, l)}
              </p>
              <p className="summary">{t(station.body)}</p>
              <div className="station-media">
                {station.image && (
                  <img
                    src={"./assets/" + station.image + ".jpg"}
                    alt={t("相关遗址或文物实景|Related site or artifact")}
                  />
                )}
              </div>
              <div className="tour-progress">
                <span>{t("巡航进度|Tour progress")}</span>
                <em>
                  {step + 1} / {journey.stops.length}
                </em>
              </div>
              <input
                type="range"
                aria-label={t("巡航进度|Tour progress")}
                min={0}
                max={journey.stops.length - 1}
                value={step}
                onChange={(e) => moveTo(tour!, +e.target.value)}
              />
              <div className="tour-commands">
                <button
                  disabled={!step}
                  title={t("上一站|Previous stop")}
                  onClick={() => moveTo(tour!, step - 1)}
                >
                  <SkipBack />
                </button>
                <button
                  title={t(
                    running ? "暂停巡航|Pause tour" : "继续巡航|Resume tour",
                  )}
                  onClick={() => {
                    if (!running && step === journey.stops.length - 1)
                      moveTo(tour!, 0);
                    setRunning(!running);
                  }}
                >
                  {running ? <Pause /> : <Play />}
                </button>
                <button
                  disabled={step === journey.stops.length - 1}
                  title={t("下一站|Next stop")}
                  onClick={() => moveTo(tour!, step + 1)}
                >
                  <SkipForward />
                </button>
                <button
                  title={t("语音讲解|Narration")}
                  disabled={!window.speechSynthesis}
                  aria-pressed={voice}
                  onClick={() => setVoice(!voice)}
                >
                  {voice ? <Volume2 /> : <VolumeX />}
                </button>
                <button
                  title={t("背景音乐|Music")}
                  aria-pressed={music}
                  onClick={() => setMusic(!music)}
                >
                  <Music2 />
                </button>
                <button title={t("退出巡航|Exit tour")} onClick={stopTour}>
                  <X />
                </button>
              </div>
              {station.year < MIN && (
                <small>
                  {t(
                    "时间轴前序 · 近似年代|Timeline prelude · approximate date",
                  )}
                </small>
              )}
            </>
          ) : (
            <>
              <div className="focus-sub">
                <i />
                {t("文明聚焦|Featured civilization")}
              </div>
              <h1>{selected ? t(selected.name) : t(era(a.year))}</h1>
              <p className="latin">
                {selected?.latin || "Atlas of World History"}
              </p>
              <div className="meta-pills">
                <span>
                  <CalendarDays size={12} />
                  {t(era(a.year))}
                </span>
                {selected && (
                  <span>
                    <MapPin size={12} />
                    {t(selected.region)}
                  </span>
                )}
              </div>
              <p className="summary">
                {selected
                  ? t(selected.desc)
                  : t(
                      "选择地球上的标记，或从历史事件中进入这个时代。已收录的疆域与地点随年份更新。|Select a map marker or explore an event from this era. Available borders and places update with the year.",
                    )}
              </p>
              <button
                className="archive-btn"
                onClick={() =>
                  selected ? viewCiv(selected.id, false) : open("events")
                }
              >
                <BookOpen size={15} />
                {t(
                  selected
                    ? "查看文明档案|Explore civilization"
                    : "检索历史事件|Browse events",
                )}
                <ArrowRight size={15} />
              </button>
              <div className="tour-feature">
                <div className="section-label">
                  <Clapperboard size={13} />
                  {t("精选巡航|Featured tour")}
                  <i />
                </div>
                <button
                  className="film-card"
                  onClick={() => startTour(tourIndex)}
                  style={{
                    backgroundImage: 'url("./assets/' + imageName + '.jpg")',
                  }}
                >
                  <span className="film-label">GUIDED TOUR</span>
                  <strong>{t(tours[tourIndex].name)}</strong>
                  <span className="film-play">
                    <Play size={14} fill="currentColor" />
                  </span>
                </button>
              </div>
            </>
          )}
        </aside>
        <div className="map-rail">
          <div className="north">
            N<Navigation size={19} />
          </div>
          <div>
            <button
              title={t("放大地球|Zoom in globe")}
              onClick={() => a.magnify(0.8)}
            >
              <Plus />
            </button>
            <button
              title={t("缩小地球|Zoom out globe")}
              onClick={() => a.magnify(1.25)}
            >
              <Minus />
            </button>
          </div>
          <div>
            <button
              title={t("复位视角|Reset view")}
              onClick={() => a.fly([22, 29])}
            >
              <LocateFixed />
            </button>
            <button title={t("沉浸模式|Immersive mode")} onClick={fullscreen}>
              {immersive ? <Minimize /> : <Maximize />}
            </button>
          </div>
        </div>
        <div className="map-key">
          <span>
            <b className="territory-key" />
            {t("政权疆域|Territory")}
          </span>
          <span>
            <b className="city-key" />
            {t("历史城市|City")}
          </span>
          <span>
            <b className="route-key" />
            {t("交流路线|Route")}
          </span>
        </div>
        <div className="controls-hint">
          <MousePointer2 size={12} />
          {t("拖动旋转 · 滚轮缩放|Drag to rotate · Scroll to zoom")}
        </div>
        {tool && (
          <div className="tool-pop floatbox">
            <div className="pop-title">
              <h3>
                {t(
                  tool === "layers"
                    ? "专题图层|Map layers"
                    : "地图设置|Map settings",
                )}
              </h3>
              <button title={t("关闭|Close")} onClick={() => setTool(null)}>
                <X size={15} />
              </button>
            </div>
            {tool === "layers" ? (
              <>
                <small>
                  {fmt(a.year, l)} · {t("已收录要素数|Available features")}
                </small>
                <div className="layer-rows">
                  {layers.map(([key, name]) => (
                    <button
                      key={key}
                      aria-pressed={a.layers.includes(key)}
                      onClick={() => a.toggle(key)}
                    >
                      <i
                        className={
                          "check " + (a.layers.includes(key) ? "on" : "")
                        }
                      >
                        {a.layers.includes(key) && <Check size={11} />}
                      </i>
                      <span>{t(name)}</span>
                      <small>{count(key) || t("资料缺失|No data")}</small>
                    </button>
                  ))}
                </div>
                <p>
                  {t(
                    "城市为代表性地点。交流线连接已知节点，走向为示意。|City markers are representative. Exchange lines schematically connect documented nodes.",
                  )}
                </p>
                {activeRouteRefs.map((url, i) => (
                  <a
                    className="ref-link"
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("线路参考|Route reference")} {i + 1} ↗
                  </a>
                ))}
              </>
            ) : (
              <>
                <div className="mode-options">
                  {Object.entries(modeNames).map(([k, v]) => (
                    <button
                      key={k}
                      aria-pressed={a.mode === k}
                      onClick={() => a.set({ mode: k as Mode })}
                    >
                      <Globe2 size={16} />
                      {t(v)}
                      {a.mode === k && <Check size={13} />}
                    </button>
                  ))}
                </div>
                <div className="settings-row">
                  <Sun size={15} />
                  {t("昼夜光照|Day/night lighting")}
                  <button
                    aria-pressed={a.day}
                    className="toggle"
                    onClick={() => a.set({ day: !a.day })}
                  />
                </div>
                <div className="settings-row">
                  <SlidersHorizontal size={15} />
                  {t("渲染画质|Quality")}
                  <select
                    value={a.quality}
                    onChange={(e) =>
                      a.set({ quality: e.target.value as "high" | "standard" })
                    }
                  >
                    <option value="high">{t("高清|High")}</option>
                    <option value="standard">{t("标准|Standard")}</option>
                  </select>
                </div>
              </>
            )}
          </div>
        )}
      </main>
      <Timeline onManual={stopTour} />
      <footer>
        <button onClick={() => open("sources")}>
          <Database size={12} />
          {t("数据来源|Data sources")}
          <b>NASA · AWMC · Seshat</b>
          <ExternalLink size={10} />
        </button>
        <span>
          <i className="live-dot" />
          {t(borderNote)}
        </span>
      </footer>
      {a.panel && (
        <div
          className="scrim"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) a.set({ panel: null });
          }}
        >
          <section
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t(compactPanelTitle[a.panel])}
            ref={drawer}
          >
            <div className="drawer-head">
              <div className="kicker">
                <Compass size={15} />
                CIVILIZATION ATLAS
              </div>
              <button
                ref={closeBtn}
                title={t("关闭面板|Close panel")}
                onClick={() => a.set({ panel: null })}
              >
                <X size={19} />
              </button>
            </div>
            <div className="drawer-content">
              <h2>{t(compactPanelTitle[a.panel])}</h2>
              {a.panel === "archive" && (
                <>
                  <div className="search">
                    <Search />
                    <input
                      placeholder={t(
                        "搜索文明、城市或地区|Search civilizations, cities or regions",
                      )}
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                    />
                  </div>
                  <div className="catalog-list">
                    {civs
                      .filter((c) =>
                        (c.name + c.latin + c.region + c.cities)
                          .toLowerCase()
                          .includes(q.toLowerCase()),
                      )
                      .map((c) => (
                        <button key={c.id} onClick={() => viewCiv(c.id, true)}>
                          {photoMap[c.id] ? (
                            <img
                              src={"./assets/" + photoMap[c.id] + ".jpg"}
                              alt=""
                            />
                          ) : (
                            <span className="item-icon">
                              <Landmark />
                            </span>
                          )}
                          <div>
                            <strong>{t(c.name)}</strong>
                            <small>
                              {c.latin} · {t(c.region)}
                            </small>
                          </div>
                          <ChevronRight />
                        </button>
                      ))}
                  </div>
                  {!civs.some((c) =>
                    (c.name + c.latin + c.region + c.cities)
                      .toLowerCase()
                      .includes(q.toLowerCase()),
                  ) && (
                    <p>{t("未找到匹配的文明。|No matching civilization.")}</p>
                  )}
                  <button
                    className="textbtn"
                    onClick={() => {
                      a.jump(-2550);
                      a.fly([31.13, 29.98]);
                      open("site");
                    }}
                  >
                    <Landmark size={15} />
                    {t("进入吉萨建筑展厅|Visit the Giza architecture gallery")}
                    <ArrowRight size={14} />
                  </button>
                </>
              )}
              {a.panel === "detail" && detail && (
                <>
                  {photoMap[detail.id] && (
                    <img
                      className="detail-photo"
                      src={"./assets/" + photoMap[detail.id] + ".jpg"}
                      alt={t(detail.name)}
                    />
                  )}
                  <h3 className="serif-title">{t(detail.name)}</h3>
                  <p className="latin">{detail.latin}</p>
                  <p className="kicker">
                    {fmt(detail.start, l)} — {fmt(detail.end, l)}
                  </p>
                  <p>{t(detail.desc)}</p>
                  <dl>
                    {[
                      ["首都与政治中心|Capitals and political centers", seats[detail.id]],
                      ["主要城市|Major cities", detail.cities],
                      ["政治制度|Government", detail.politics],
                      ["经济与贸易|Economy and trade", detail.economy],
                      ["语言文字|Writing and language", detail.writing],
                      ["宗教文化|Beliefs and culture", detail.culture],
                      ["科技与建筑|Technology and architecture", detail.tech],
                      ["历史转折|Historical change", detail.turning],
                    ].map(([title, value]) => (
                      <div key={title}>
                        <dt>{t(title)}</dt>
                        <dd>{t(value)}</dd>
                      </div>
                    ))}
                  </dl>
                  {refs(detail.ref)}
                  {events.some((e) => e.civ === detail.id) && (
                    <>
                      <h4>{t("相关事件|Related events")}</h4>
                      <div className="event-list">
                        {events
                          .filter((e) => e.civ === detail.id)
                          .map((e) => (
                            <button key={e.id} onClick={() => focusEvent(e)}>
                              <em>{fmt(e.year, l)}</em>
                              <strong>{t(e.name)}</strong>
                              <ChevronRight size={14} />
                            </button>
                          ))}
                      </div>
                    </>
                  )}
                  {detail.id === "egypt" && (
                    <button className="textbtn" onClick={() => open("site")}>
                      <Landmark />
                      {t("进入建筑展厅|Enter gallery")}
                      <ArrowRight />
                    </button>
                  )}
                </>
              )}
              {a.panel === "events" && (
                <>
                  <div className="search">
                    <Search />
                    <input
                      value={q}
                      placeholder={t("搜索事件或年份|Search events or years")}
                      onChange={(e) => setQ(e.target.value)}
                    />
                  </div>
                  <div className="filter-row">
                    {[
                      [
                        region,
                        setRegion,
                        "所有地区|All regions",
                        events.map((e) => e.region),
                      ],
                      [
                        cat,
                        setCat,
                        "所有类别|All categories",
                        events.map((e) => e.category),
                      ],
                      [
                        period,
                        setPeriod,
                        "所有时代|All eras",
                        events.map((e) => era(e.year)),
                      ],
                    ].map(([value, setter, label, options]) => (
                      <select
                        aria-label={t(String(label))}
                        key={String(label)}
                        value={String(value)}
                        onChange={(e) =>
                          (setter as (v: string) => void)(e.target.value)
                        }
                      >
                        <option value="">{t(String(label))}</option>
                        {[...new Set(options as string[])].map((o) => (
                          <option value={o} key={o}>
                            {t(o)}
                          </option>
                        ))}
                      </select>
                    ))}
                  </div>
                  <div className="event-list">
                    {filtered.map((e) => (
                      <button key={e.id} onClick={() => focusEvent(e)}>
                        <em>
                          {e.approx ? "≈ " : ""}
                          {fmt(e.year, l)}
                        </em>
                        <strong>{t(e.name)}</strong>
                        <small>
                          {t(e.region)} · {t(e.category)}
                        </small>
                        <ChevronRight size={15} />
                      </button>
                    ))}
                  </div>
                  {!filtered.length && (
                    <p>
                      {t(
                        "此筛选条件没有已收录事件。|No recorded events match these filters.",
                      )}
                    </p>
                  )}
                </>
              )}
              {a.panel === "event" && (
                <>
                  <div className="kicker">
                    {event.approx ? "≈ " : ""}
                    {fmt(event.year, l)} · {t(event.region)}
                  </div>
                  <h3 className="serif-title">{t(event.name)}</h3>
                  {event.image && (
                    <img
                      className="detail-photo"
                      src={"./assets/" + event.image + ".jpg"}
                      alt={t("相关遗址或文物|Related site or artifact")}
                    />
                  )}
                  <p>{t(event.body)}</p>
                  <h4>{t("后续影响|Consequences")}</h4>
                  <p>{t(event.impact)}</p>
                  <p className="note">
                    <MapPin size={13} /> {event.point[1].toFixed(2)}°,{" "}
                    {event.point[0].toFixed(2)}° ·{" "}
                    {t("代表性位置|Representative location")}
                  </p>
                  {refs(event.ref)}
                  {civs.some((c) => c.id === event.civ) && (
                    <p>
                      {t("相关文明|Related civilization")} ·{" "}
                      {t(civs.find((c) => c.id === event.civ)!.name)}
                    </p>
                  )}
                  <button
                    className="textbtn"
                    onClick={() => {
                      a.fly(event.point);
                      a.set({ panel: null });
                    }}
                  >
                    <LocateFixed size={15} />
                    {t("在地球上查看|View on globe")}
                  </button>
                </>
              )}
              {a.panel === "tours" && (
                <div className="tour-list">
                  {tours.map((j, i) => (
                    <button
                      key={j.name}
                      onClick={() => startTour(i)}
                      style={{
                        backgroundImage:
                          'linear-gradient(90deg,rgba(8,12,13,.92),rgba(8,12,13,.24)),url("./assets/' +
                          j.image +
                          '.jpg")',
                      }}
                    >
                      <small>
                        {j.stops.length} {t("站|stops")}
                      </small>
                      <strong>{t(j.name)}</strong>
                      <span>
                        <Play size={14} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {a.panel === "site" && <Site lang={l} />}
              {a.panel === "shape" &&
                (marker ? (
                  <>
                    <div className="kicker">{fmt(a.year, l)}</div>
                    <h3 className="serif-title">{marker.name}</h3>
                    <p>
                      {t(
                        marker.type === "population"
                          ? "国家人口估算 · 分级圆符号表示选定国家的总量。|National population estimate · proportional symbols show totals for selected countries."
                          : "历史城市 · 标记位于代表性遗址或城市中心。|Historical city · the marker represents the site or city center.",
                      )}
                    </p>
                    <p>
                      {marker.point[1].toFixed(2)}°,{" "}
                      {marker.point[0].toFixed(2)}°
                    </p>
                    {marker.value && (
                      <p>
                        {marker.value.toLocaleString()} · {fmt(a.year, l)}
                      </p>
                    )}
                    {marker.type === "population" ? (
                      refs(source.population)
                    ) : (
                      <>
                        {refs(
                          "https://pleiades.stoa.org/",
                          "古代地名参考 · Pleiades|Ancient place reference · Pleiades",
                        )}
                        {civs.some((c) => c.id === marker.id) && (
                          <button
                            className="textbtn"
                            onClick={() => open("detail")}
                          >
                            {t("相关文明档案|Related civilization")}
                            <ArrowRight size={14} />
                          </button>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  picked && (
                    <>
                      <div className="kicker">{fmt(a.year, l)} · GIS</div>
                      <h3 className="serif-title">
                        {l === "zh"
                          ? picked.properties.zh
                          : picked.properties.name}
                      </h3>
                      <p>{picked.properties.name}</p>
                      <dl>
                        <div>
                          <dt>{t("几何有效年代|Geometry validity")}</dt>
                          <dd>
                            {fmt(picked.properties.start, l)} —{" "}
                            {fmt(picked.properties.end, l)}
                          </dd>
                        </div>
                        <div>
                          <dt>{t("数据来源|Data source")}</dt>
                          <dd>
                            {picked.properties.source === "awmc"
                              ? "Ancient World Mapping Center · ODbL 1.0"
                              : "Cliopatria · Seshat · CC BY 4.0"}
                          </dd>
                        </div>
                        <div>
                          <dt>{t("精度与争议|Uncertainty")}</dt>
                          <dd>
                            {t(
                              "概略研究重建，按全球视图简化。边疆控制程度可能随地区而异，同年图层可能存在重叠。|Generalized research reconstruction for a global view. Frontier control varied by region and layers may overlap.",
                            )}
                          </dd>
                        </div>
                      </dl>
                      {refs(
                        picked.properties.source === "awmc"
                          ? source.awmc
                          : source.gis,
                      )}
                      {civs.some((c) => c.id === picked.properties.id) && (
                        <button
                          className="textbtn"
                          onClick={() => open("detail")}
                        >
                          {t("阅读文明档案|Read civilization archive")}
                          <ArrowRight size={14} />
                        </button>
                      )}
                    </>
                  )
                ))}
              {a.panel === "sources" && (
                <>
                  <p>
                    {t(
                      "本地馆藏包含22个命名政权条目的393条疆域记录。未收录的年份与地区保留空白。底图采用现代自然地理，不能用于还原古代海岸线。|The local collection contains 393 boundary records covering 22 named polities. Uncovered times and regions remain empty. The modern physical basemap does not reconstruct ancient coastlines.",
                    )}
                  </p>
                  {[
                    [
                      source.awmc,
                      "AWMC · ODbL 1.0",
                      "公元117年罗马疆域，源自 Barrington Atlas 与 OpenStreetMap 贡献者。|Rome in 117 CE, derived from the Barrington Atlas and OpenStreetMap contributors.",
                    ],
                    [
                      source.gis,
                      "Seshat · Cliopatria · CC BY 4.0",
                      "几何按有效年区间切换，经过简化与坐标取整。|Simplified and rounded geometries switch at published interval boundaries.",
                    ],
                    [
                      source.nasa,
                      "NASA · Blue Marble",
                      "2004年8月卫星合成底图与2002年云层合成图；照明方向为展示设置。|August 2004 satellite composite and 2002 cloud composite. Lighting is illustrative.",
                    ],
                    [
                      source.population,
                      "World Bank · SP.POP.TOTL",
                      "8国人口估算，收录1960、1980、2000、2020、2023年。|Population estimates for eight countries in 1960, 1980, 2000, 2020 and 2023.",
                    ],
                  ].map(([url, name, desc]) => (
                    <div className="source-row" key={name}>
                      {refs(url, name)}
                      <p>{t(desc)}</p>
                    </div>
                  ))}
                  <h4>{t("摄影与展品图片|Photographs and objects")}</h4>
                  {credits.map((c) => (
                    <div className="credit" key={c.file}>
                      <a href={c.source} target="_blank" rel="noreferrer">
                        {c.title.replaceAll("_", " ")}
                      </a>
                      <small>
                        {c.author} ·{" "}
                        <a href={c.licenseURL} target="_blank" rel="noreferrer">
                          {c.license}
                        </a>
                      </small>
                    </div>
                  ))}
                  <p className="note">
                    {t(
                      "图片已缩放并在展示中裁切、调色。原许可适用于对应图片。巡航音乐由本应用实时合成。|Images are resized, cropped and tinted in the display. Each image retains its license. Tour music is synthesized by the application.",
                    )}
                  </p>
                  {dataErrors.length > 0 && (
                    <p>
                      {t(
                        "部分资料文件读取失败|Some source files could not be loaded",
                      )}
                    </p>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
