import { useState, useEffect } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ChevronDown,
  Minus,
  Plus,
  History,
  Pencil,
} from "lucide-react";
import { fmt, ord, fromOrd, MAX, MIN, txt, era } from "./data/catalog";
import { useAtlas } from "./store";
const globalTicks = [MIN, -5000, -3000, -1000, 1, 500, 1000, 1500, MAX];
export function Timeline({ onManual }: { onManual: () => void }) {
  const a = useAtlas(),
    l = a.lang,
    t = (s: string) => txt(s, l),
    [scale, setScale] = useState(0),
    [center, setCenter] = useState(a.year),
    [edit, setEdit] = useState(false),
    [input, setInput] = useState(""),
    [error, setError] = useState(false);
  const span = [0, 800, 80][scale];
  const left = Math.max(
    ord(MIN),
    Math.min(ord(MAX) - span, ord(center) - Math.floor(span / 2)),
  );
  const ticks = scale
    ? Array.from({ length: 9 }, (_, i) =>
        fromOrd(Math.round(left + (i * span) / 8)),
      )
    : globalTicks;
  const asPos = (year: number) => {
    if (year < ticks[0]) return 0;
    for (let i = 1; i < ticks.length; i++)
      if (year <= ticks[i])
        return (
          (i -
            1 +
            (ord(year) - ord(ticks[i - 1])) /
              (ord(ticks[i]) - ord(ticks[i - 1]))) /
          8
        );
    return 1;
  };
  const inverse = (v: number) => {
    const pos = Math.max(0, Math.min(8, v * 8)),
      i = Math.min(7, Math.floor(pos));
    return fromOrd(
      Math.round(
        ord(ticks[i]) + (pos - i) * (ord(ticks[i + 1]) - ord(ticks[i])),
      ),
    );
  };
  const jump = (y: number) => {
    onManual();
    a.set({ play: false });
    a.jump(y);
  };
  useEffect(() => {
    if (scale && (a.year < ticks[0] || a.year > ticks[8])) setCenter(a.year);
  }, [a.year, scale, ticks[0], ticks[8]]);
  const n = asPos(a.year);
  useEffect(() => {
    if (!a.play) return;
    const id = window.setInterval(
      () => {
        const s = useAtlas.getState();
        if (s.year >= MAX) {
          s.set({ play: false });
          return;
        }
        s.jump(fromOrd(ord(s.year) + 1));
      },
      Math.max(70, 650 / a.speed),
    );
    return () => clearInterval(id);
  }, [a.play, a.speed]);
  function changeScale(d: number) {
    setCenter(Math.max(MIN, a.year));
    setScale(Math.max(0, Math.min(2, scale + d)));
  }
  return (
    <section className="timeline">
      <div className="year-block">
        <div className="kicker">
          <History size={13} />
          {t("当前年份|Current year")}
          <span className="micro">{l === "zh" ? "CURRENT YEAR" : ""}</span>
        </div>
        <button
          className="year-number"
          title={t("输入年份|Enter a year")}
          onClick={() => {
            setInput(String(a.year));
            setEdit(true);
            setError(false);
          }}
        >
          {Math.abs(a.year).toLocaleString("en-US")}{" "}
          <span>{a.year < 0 ? "BCE" : "CE"}</span>
          <Pencil size={12} />
        </button>
        <span className="era-tag">
          <i />
          {t(era(a.year))}
        </span>
        {edit && (
          <form
            className="year-edit floatbox"
            onSubmit={(e) => {
              e.preventDefault();
              const y = Number(input);
              if (!Number.isInteger(y) || y === 0 || y < MIN || y > MAX) {
                setError(true);
                return;
              }
              jump(y);
              setEdit(false);
            }}
          >
            <label>
              {t("跳转年份（负数表示公元前）|Year (negative for BCE)")}
              <input
                autoFocus
                type="number"
                aria-label={t("年份|Year")}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </label>
            {error && (
              <small>
                {t(
                  "请输入 −10000 至 2026 的非零整数|Enter a nonzero integer from −10000 to 2026",
                )}
              </small>
            )}
            <div>
              <button type="button" onClick={() => setEdit(false)}>
                {t("取消|Cancel")}
              </button>
              <button className="goldbtn">{t("跳转|Go")}</button>
            </div>
          </form>
        )}
      </div>
      <div className="time-right">
        <div className="time-heading">
          <div>
            <h3>{t("历史时间轴|Historical timeline")}</h3>
            <span className="micro">{t("TIMELINE|TIMELINE")}</span>
          </div>
          <div className="time-controls">
            <button
              title={t("上一年|Previous year")}
              onClick={() => jump(fromOrd(ord(a.year) - 1))}
            >
              <SkipBack size={14} />
            </button>
            <button
              className="play-year"
              title={t(a.play ? "暂停时间|Pause time" : "播放时间|Play time")}
              onClick={() => {
                onManual();
                if (a.year >= MAX) a.jump(MIN);
                a.set({ play: !a.play });
              }}
            >
              {a.play ? (
                <Pause size={14} />
              ) : (
                <Play size={14} fill="currentColor" />
              )}
            </button>
            <button
              title={t("下一年|Next year")}
              onClick={() => jump(fromOrd(ord(a.year) + 1))}
            >
              <SkipForward size={14} />
            </button>
            <label className="speed">
              <select
                aria-label={t("播放速度|Playback speed")}
                value={a.speed}
                onChange={(e) => a.set({ speed: Number(e.target.value) })}
              >
                {[1, 2, 5, 10].map((v) => (
                  <option key={v} value={v}>
                    {v}×
                  </option>
                ))}
              </select>
              <ChevronDown size={11} />
            </label>
            <span className="divider" />
            <button
              title={t("缩小时间轴|Zoom out timeline")}
              disabled={!scale}
              onClick={() => changeScale(-1)}
            >
              <Minus size={14} />
            </button>
            <button
              title={t("放大时间轴|Zoom in timeline")}
              disabled={scale === 2}
              onClick={() => changeScale(1)}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
        <div className="ruler">
          <div className="ruler-line" />
          <div className="progress" style={{ width: n * 100 + "%" }} />
          <div className="ticks" />
          <span className="year-flag" style={{ left: n * 100 + "%" }}>
            {Math.abs(a.year)} {a.year < 0 ? "BCE" : "CE"}
          </span>
          <input
            type="range"
            aria-label={t("历史时间轴|Historical timeline")}
            min="0"
            max="10000"
            value={Math.round(n * 10000)}
            aria-valuetext={fmt(a.year, l)}
            onChange={(e) => jump(inverse(+e.target.value / 10000))}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                jump(fromOrd(ord(a.year) + (e.key === "ArrowLeft" ? -1 : 1)));
              }
            }}
          />
          <div className="tick-labels">
            {ticks.map((v, i) => (
              <button key={i} title={fmt(v, l)} onClick={() => jump(v)}>
                {Math.abs(v)}
                {v < 0 ? " BCE" : i === 4 || i === 8 ? " CE" : ""}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
