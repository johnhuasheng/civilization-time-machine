import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { geoInterpolate } from "d3-geo";
import { useAtlas } from "./store";
import { txt, civs, type Point, type Lang } from "./data/catalog";
import { cities, events, routes, type Layer } from "./data/exhibits";
import type { Shape } from "./data.worker";
export interface Marker {
  point: Point;
  name: string;
  id: string;
  type: "city" | "culture" | "event" | "population" | "industry";
  value?: number;
}
export interface Population {
  name: string;
  year: number;
  point: Point;
  value: number;
  url: string;
}
type Props = {
  shapes: Shape[];
  population: Population[];
  onMarker: (m: Marker) => void;
  onShape: (s: Shape) => void;
};
const rad = Math.PI / 180;
const unit = ([lon, lat]: Point) =>
  new T.Vector3(
    Math.cos(lat * rad) * Math.cos(lon * rad),
    Math.sin(lat * rad),
    -Math.cos(lat * rad) * Math.sin(lon * rad),
  );
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const asset = (file: string) =>
  new URL("assets/" + file, document.baseURI).href;
function markers(
  year: number,
  layers: Layer[],
  l: Lang,
  pop: Population[],
): Marker[] {
  const result: Marker[] = [];
  if (layers.includes("cities"))
    for (const c of cities.filter((c) => c.from <= year && year <= c.to))
      result.push({
        point: c.point,
        name: txt(c.name, l),
        id: c.civ,
        type: "city",
      });
  if (layers.includes("cultures"))
    for (const c of civs.filter((c) => c.start <= year && year <= c.end))
      result.push({
        point: c.point,
        name: txt(c.name, l),
        id: c.id,
        type: "culture",
      });
  for (const e of events.filter(
    (e) =>
      e.year === year &&
      (layers.includes("events") ||
        (layers.includes("industry") && ["steam", "rail"].includes(e.id))),
  ))
    result.unshift({
      point: e.point,
      name: txt(e.name, l),
      id: e.id,
      type: "event",
    });
  if (layers.includes("population"))
    for (const p of pop.filter((p) => p.year === year))
      result.unshift({
        point: p.point,
        name:
          txt(p.name, l) +
          " · " +
          Intl.NumberFormat(l, { notation: "compact" }).format(p.value),
        id: p.name,
        type: "population",
        value: p.value,
      });
  return result;
}
function pathOf(f: Shape, w: number, h: number) {
  const path = new Path2D();
  const polygons =
    f.geometry.type === "Polygon"
      ? [f.geometry.coordinates]
      : f.geometry.coordinates;
  for (const polygon of polygons)
    for (const ring of polygon) {
      ring.forEach(([x, y]: Point, i: number) => {
        const px = ((180 + x) / 360) * w,
          py = ((90 - y) / 180) * h;
        if (!i) path.moveTo(px, py);
        else path.lineTo(px, py);
      });
      path.closePath();
    }
  return path;
}
const surfaceVertex = `varying vec2 tex; varying vec3 n; varying vec3 eye; void main(){tex=uv;n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);eye=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const surfaceFragment = `uniform sampler2D baseMap, overlay, clouds; uniform float style,shade; varying vec2 tex; varying vec3 n; varying vec3 eye;
 void main(){vec3 normal=normalize(n);vec3 rgb=texture2D(baseMap,tex).rgb; float sea=smoothstep(.008,.11,rgb.b-rgb.r);
 float lumin=dot(rgb,vec3(.28,.59,.13));vec3 land=mix(vec3(lumin),rgb,.72)*vec3(1.13,1.08,.95);vec3 water=mix(rgb,vec3(.07,.19,.23)+lumin*.4,.60);
 vec3 c=mix(land,water,sea);if(style==1.)c=mix(rgb,water,sea*.28);if(style==2.)c=mix(vec3(.33,.27,.18)+lumin*vec3(.75,.66,.46),vec3(.12,.22,.22)+lumin*.25,sea);
 float cloud=texture2D(clouds,tex).r;c=mix(c,vec3(.84,.87,.85),cloud*cloud*(style==1.?.52:.18));
 vec4 hist=texture2D(overlay,tex);c=mix(c,hist.rgb,hist.a);
 float d=dot(normal,normalize(vec3(-.50,.50,.70))); float light=mix(.94,.24+.84*smoothstep(-.36,.85,d),shade);
 float rim=pow(1.-max(0.,dot(normal,normalize(eye))),3.9);
 gl_FragColor=vec4(c*light+vec3(.29,.58,.68)*rim*(.31+.58*smoothstep(-.3,.7,d)),1.);}`;
export default function Globe({
  shapes,
  population,
  onMarker,
  onShape,
}: Props) {
  const host = useRef<HTMLDivElement>(null),
    labels = useRef<HTMLDivElement>(null),
    coord = useRef<HTMLElement>(null),
    live = useRef({ onMarker, onShape, shapes, population });
  live.current = { onMarker, onShape, shapes, population };
  const atlas = useAtlas(),
    [status, setStatus] = useState("loading");
  const state = useRef(atlas);
  state.current = atlas;
  const refresh = useRef<() => void>(() => {}),
    updateLabels = useRef<() => void>(() => {});
  useEffect(() => {
    const el = host.current!,
      container = labels.current!,
      scene = new T.Scene(),
      cam = new T.PerspectiveCamera(35, 1, 0.01, 30);
    let renderer: T.WebGLRenderer | null = null;
    try {
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      /* Canvas projection also works without a GPU. */
    }
    const screen = renderer?.domElement || document.createElement("canvas");
    el.prepend(screen);
    const fallback = renderer ? null : screen.getContext("2d");
    const atlasCanvas = document.createElement("canvas");
    const ctx = atlasCanvas.getContext("2d")!;
    let paths: { f: Shape; p: Path2D }[] = [];
    let disposed = false,
      ready = false,
      dirty = true,
      frame = 0,
      movement = 0,
      dist = 3.63,
      targetDist = 3.63,
      lon = 22,
      lat = 29,
      goalLon = lon,
      goalLat = lat,
      focusId = state.current.focus.nonce,
      zoomId = state.current.zoom.nonce,
      lastTime = 0,
      lastFallback = 0;
    let w = 1,
      h = 1,
      fallbackPixels: ImageData | null = null;
    const texture = new T.CanvasTexture(atlasCanvas);
    texture.generateMipmaps = false;
    texture.minFilter = T.LinearFilter;
    const earth = new T.Texture(),
      clouds = new T.Texture();
    earth.colorSpace = T.NoColorSpace;
    const uniforms = {
      baseMap: { value: earth },
      overlay: { value: texture },
      clouds: { value: clouds },
      style: { value: 0 },
      shade: { value: 1 },
    };
    const mat = new T.ShaderMaterial({
      vertexShader: surfaceVertex,
      fragmentShader: surfaceFragment,
      uniforms,
    });
    const globe = new T.Mesh(new T.SphereGeometry(1, 160, 96), mat);
    scene.add(globe);
    const halo = new T.Mesh(
      new T.SphereGeometry(1.011, 112, 68),
      new T.ShaderMaterial({
        side: T.BackSide,
        transparent: true,
        depthWrite: false,
        vertexShader: surfaceVertex,
        fragmentShader: `varying vec3 n;varying vec3 eye;void main(){float d=abs(dot(normalize(n),normalize(eye)));gl_FragColor=vec4(.24,.50,.61,.34*exp(-14.*d));}`,
      }),
    );
    scene.add(halo);
    const baseImg = new Image(),
      cloudImg = new Image();
    const rebuild = () => {
      const a = state.current,
        width = a.quality === "high" ? 4096 : 2048;
      atlasCanvas.width = width;
      atlasCanvas.height = width / 2;
      const height = width / 2;
      ctx.clearRect(0, 0, width, height);
      paths = a.layers.includes("borders")
        ? live.current.shapes.map((f) => ({ f, p: pathOf(f, width, height) }))
        : [];
      for (const { f, p } of paths) {
        ctx.fillStyle =
          f.properties.color + (f.properties.id === "rome" ? "78" : "47");
        ctx.fill(p, "evenodd");
        ctx.strokeStyle = f.properties.color;
        ctx.lineWidth = width / 2600;
        ctx.setLineDash(
          f.properties.id === "sumer" || f.properties.id === "mongol"
            ? [5, 4]
            : [],
        );
        ctx.stroke(p);
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(195,206,190,.14)";
      ctx.lineWidth = width / 5500;
      ctx.beginPath();
      for (let x = 0; x < width; x += width / 24) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += height / 12) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
      // Physical names are cartographic annotations. Political names follow the active records.
      const label = (
        name: string,
        point: Point,
        color: string,
        size: number,
      ) => {
        ctx.textAlign = "center";
        ctx.font =
          "italic " + (size * width) / 4096 + "px Georgia, SimSun, serif";
        ctx.fillStyle = color;
        ctx.fillText(
          name,
          ((180 + point[0]) / 360) * width,
          ((90 - point[1]) / 180) * height,
        );
      };
      label(
        a.lang === "zh" ? "大  西  洋" : "Atlantic Ocean",
        [-27, 21],
        "rgba(203,222,222,.70)",
        28,
      );
      label(
        a.lang === "zh" ? "撒 哈 拉 沙 漠" : "Sahara Desert",
        [12, 20],
        "rgba(57,51,39,.80)",
        26,
      );
      label(
        a.lang === "zh" ? "印 度 洋" : "Indian Ocean",
        [68, -13],
        "rgba(211,226,223,.74)",
        28,
      );
      if (paths.some((x) => x.f.properties.id === "rome") && a.year === 117)
        label(
          a.lang === "zh" ? "罗 马 帝 国" : "ROMAN EMPIRE",
          [2, 45],
          "#f4ddb4",
          23,
        );
      if (paths.some((x) => x.f.properties.id === "parthia") && a.year === 117)
        label(
          a.lang === "zh" ? "安 息 帝 国" : "PARTHIA",
          [54, 33],
          "#e6e3c5",
          23,
        );
      texture.needsUpdate = true;
      uniforms.style.value = { terrain: 0, satellite: 1, antique: 2 }[a.mode];
      uniforms.shade.value = Number(a.day);
      if (fallback && ready) {
        const flat = document.createElement("canvas");
        flat.width = 1536;
        flat.height = 768;
        const fc = flat.getContext("2d")!;
        fc.filter =
          a.mode === "antique"
            ? "sepia(.9) saturate(.7)"
            : a.mode === "terrain"
              ? "saturate(.76)"
              : "none";
        fc.drawImage(baseImg, 0, 0, 1536, 768);
        fc.filter = "none";
        fc.drawImage(atlasCanvas, 0, 0, 1536, 768);
        fallbackPixels = fc.getImageData(0, 0, 1536, 768);
      }
      dirty = true;
    };
    let routeGroup = new T.Group();
    scene.add(routeGroup);
    let moving: { dot: T.Mesh; pts: T.Vector3[] }[] = [];
    const clearRoutes = () => {
      routeGroup.traverse((o) => {
        const obj = o as T.Mesh;
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) (obj.material as T.Material).dispose();
      });
      routeGroup.clear();
      moving = [];
    };
    const rebuildRoutes = () => {
      clearRoutes();
      const a = state.current;
      for (const r of routes.filter(
        (r) =>
          a.layers.includes(r.layer) && a.year >= r.start && a.year <= r.end,
      )) {
        const pts: T.Vector3[] = [];
        r.points.slice(1).forEach((p, i) => {
          const interp = geoInterpolate(r.points[i], p);
          for (let j = 0; j < 20; j++)
            pts.push(unit(interp(j / 20)).multiplyScalar(1.005));
        });
        pts.push(unit(r.points.at(-1)!).multiplyScalar(1.005));
        const color = r.layer === "sea" ? "#81c6cb" : "#d9b57a";
        const line = new T.Line(
          new T.BufferGeometry().setFromPoints(pts),
          new T.LineDashedMaterial({
            color,
            dashSize: 0.014,
            gapSize: 0.009,
            transparent: true,
            opacity: 0.88,
          }),
        );
        line.computeLineDistances();
        routeGroup.add(line);
        const dot = new T.Mesh(
          new T.SphereGeometry(0.0038, 6, 6),
          new T.MeshBasicMaterial({ color }),
        );
        routeGroup.add(dot);
        moving.push({ dot, pts });
      }
    };
    refresh.current = () => {
      rebuild();
      rebuildRoutes();
    };
    let list: { el: HTMLButtonElement; pos: T.Vector3; m: Marker }[] = [];
    updateLabels.current = () => {
      container.replaceChildren();
      list = markers(
        state.current.year,
        state.current.layers,
        state.current.lang,
        live.current.population,
      ).map((m) => {
        const tag = document.createElement("button");
        tag.className =
          "pin " +
          m.type +
          (m.name === "罗马" || m.name === "Rome" ? " capital" : "");
        tag.textContent = m.name;
        tag.title = m.name;
        tag.onclick = () => live.current.onMarker(m);
        container.append(tag);
        if (m.type === "population")
          tag.style.setProperty(
            "--symbol",
            String(4 + Math.sqrt(m.value! / 1e9) * 15) + "px",
          );
        return { el: tag, pos: unit(m.point).multiplyScalar(1.008), m };
      });
      dirty = true;
    };
    function size() {
      w = el.clientWidth;
      h = el.clientHeight;
      if (!w || !h) return;
      cam.aspect = w / h;
      cam.fov =
        (2 * Math.atan(Math.tan(17.5 * rad) / Math.min(1, cam.aspect))) / rad;
      cam.updateProjectionMatrix();
      const ratio =
        state.current.quality === "high" ? Math.min(2, devicePixelRatio) : 1;
      if (renderer) {
        renderer.setPixelRatio(ratio);
        renderer.setSize(w, h, false);
      } else {
        screen.width = Math.min(w, 960);
        screen.height = Math.round((h * screen.width) / w);
      }
      dirty = true;
    }
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    const load = (im: HTMLImageElement, url: string) =>
      new Promise<void>((resolve, reject) => {
        im.onload = () => resolve();
        im.onerror = reject;
        im.src = url;
      });
    Promise.all([
      load(baseImg, asset("earth.jpg")),
      load(cloudImg, asset("clouds.jpg")),
    ])
      .then(() => {
        if (disposed) return;
        earth.image = baseImg;
        earth.needsUpdate = true;
        clouds.image = cloudImg;
        clouds.needsUpdate = true;
        ready = true;
        refresh.current();
        setStatus(renderer ? "webgl" : "canvas");
      })
      .catch(() => {
        if (!disposed) setStatus("error");
      });
    const ray = new T.Raycaster(),
      sphere = new T.Sphere(new T.Vector3(), 1),
      hit = new T.Vector3();
    function pick(x: number, y: number) {
      const b = el.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(((x - b.left) / w) * 2 - 1, 1 - ((y - b.top) / h) * 2),
        cam,
      );
      if (!ray.ray.intersectSphere(sphere, hit)) return;
      const u = 0.5 - Math.atan2(hit.z, hit.x) / (Math.PI * 2),
        v = 0.5 - Math.asin(hit.y) / Math.PI;
      const found = [...paths]
        .reverse()
        .find(({ p }) =>
          ctx.isPointInPath(
            p,
            u * atlasCanvas.width,
            v * atlasCanvas.height,
            "evenodd",
          ),
        );
      if (found) live.current.onShape(found.f);
    }
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    function gap() {
      const [a, b] = [...pointers.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    }
    function down(e: PointerEvent) {
      screen.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      movement = pointers.size > 1 ? 15 : 0;
      pinch = gap();
      el.classList.add("dragging");
    }
    function move(e: PointerEvent) {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      movement += Math.abs(dx) + Math.abs(dy);
      if (pointers.size > 1) {
        const g = gap();
        if (pinch && g)
          targetDist = clamp(1 + ((targetDist - 1) * pinch) / g, 1.75, 5.5);
        pinch = g;
      } else {
        goalLon -= (((dx * 100) / h) * (dist - 1)) / 2;
        goalLat = clamp(goalLat + (((dy * 100) / h) * (dist - 1)) / 2, -85, 85);
      }
      dirty = true;
    }
    function up(e: PointerEvent) {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (!pointers.size) {
        el.classList.remove("dragging");
        if (movement < 5 && e.type === "pointerup") pick(e.clientX, e.clientY);
      }
    }
    function wheel(e: WheelEvent) {
      e.preventDefault();
      targetDist = clamp(
        1 + (targetDist - 1) * Math.exp(e.deltaY * 0.0011),
        1.75,
        5.5,
      );
      dirty = true;
    }
    function key(e: KeyboardEvent) {
      if (
        !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "-"].includes(
          e.key,
        )
      )
        return;
      e.preventDefault();
      if (e.key === "ArrowLeft") goalLon -= 10;
      if (e.key === "ArrowRight") goalLon += 10;
      if (e.key === "ArrowUp") goalLat = clamp(goalLat + 10, -85, 85);
      if (e.key === "ArrowDown") goalLat = clamp(goalLat - 10, -85, 85);
      if (e.key === "+") targetDist = clamp(targetDist - 0.25, 1.75, 5.5);
      if (e.key === "-") targetDist = clamp(targetDist + 0.25, 1.75, 5.5);
      dirty = true;
    }
    screen.tabIndex = 0;
    screen.setAttribute("aria-label", "3D globe / 三维地球");
    screen.addEventListener("keydown", key);
    screen.addEventListener("pointerdown", down);
    screen.addEventListener("pointermove", move);
    screen.addEventListener("pointerup", up);
    screen.addEventListener("pointercancel", up);
    screen.addEventListener("wheel", wheel, { passive: false });
    const pos = new T.Vector3();
    function paintFallback() {
      if (!fallback || !fallbackPixels) return;
      const fw = screen.width,
        fh = screen.height,
        k = Math.tan((cam.fov * rad) / 2),
        px = fallback.createImageData(fw, fh),
        pixels = fallbackPixels.data;
      const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0),
        upV = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1),
        front = cam.position.clone().normalize();
      for (let j = 0; j < fh; j++)
        for (let i = 0; i < fw; i++) {
          const x = ((2 * i) / fw - 1) * cam.aspect * k,
            y = (1 - (2 * j) / fh) * k,
            aa = x * x + y * y + 1,
            det = dist * dist - aa * (dist * dist - 1);
          if (det <= 0) continue;
          const t = (dist - Math.sqrt(det)) / aa,
            nx = t * x,
            ny = t * y,
            nz = dist - t;
          pos
            .copy(right)
            .multiplyScalar(nx)
            .addScaledVector(upV, ny)
            .addScaledVector(front, nz);
          const ix = clamp(
              Math.floor(
                (0.5 - Math.atan2(pos.z, pos.x) / (Math.PI * 2)) * 1536,
              ),
              0,
              1535,
            ),
            iy = clamp(
              Math.floor(
                (0.5 - Math.asin(clamp(pos.y, -1, 1)) / Math.PI) * 768,
              ),
              0,
              767,
            );
          const a = (j * fw + i) * 4,
            b = (iy * 1536 + ix) * 4,
            light = state.current.day
              ? clamp(
                  0.5 + 0.58 * (-0.5 * nx + 0.5 * ny + 0.75 * nz),
                  0.26,
                  1.1,
                )
              : 1;
          for (let c = 0; c < 3; c++) px.data[a + c] = pixels[b + c] * light;
          px.data[a + 3] = 255;
        }
      fallback.putImageData(px, 0, 0);
      for (const { pts } of moving) {
        fallback.beginPath();
        let pen = false;
        for (const p of pts) {
          if (p.dot(cam.position) < 1.01) {
            pen = false;
            continue;
          }
          const q = p.clone().project(cam);
          const x = ((q.x + 1) * fw) / 2,
            y = ((1 - q.y) * fh) / 2;
          if (pen) fallback.lineTo(x, y);
          else fallback.moveTo(x, y);
          pen = true;
        }
        fallback.strokeStyle = "#c7b48a";
        fallback.setLineDash([3, 3]);
        fallback.stroke();
      }
    }
    function tick(t: number) {
      frame = requestAnimationFrame(tick);
      if (document.hidden || !w || !h) return;
      const a = state.current;
      if (a.focus.nonce !== focusId) {
        focusId = a.focus.nonce;
        goalLon =
          lon + ((((a.focus.point[0] - lon + 540) % 360) + 360) % 360) - 180;
        goalLat = a.focus.point[1];
        targetDist = 3.63;
      }
      if (a.zoom.nonce !== zoomId) {
        zoomId = a.zoom.nonce;
        targetDist = clamp(1 + (targetDist - 1) * a.zoom.factor, 1.75, 5.5);
      }
      const delta = Math.min(80, t - lastTime);
      lastTime = t;
      const alpha = 1 - Math.exp(-delta / (pointers.size ? 32 : 155));
      const changed =
        Math.abs(goalLon - lon) +
          Math.abs(goalLat - lat) +
          Math.abs(targetDist - dist) >
        0.002;
      lon += (goalLon - lon) * alpha;
      lat += (goalLat - lat) * alpha;
      dist += (targetDist - dist) * alpha;
      if (changed || dirty) {
        cam.position.copy(unit([lon, lat])).multiplyScalar(dist);
        cam.lookAt(0, 0, 0);
        cam.updateMatrixWorld();
        const occupied: { x: number; y: number; w: number }[] = [];
        for (const { el: tag, pos: p, m } of list) {
          const proj = p.clone().project(cam),
            x = ((proj.x + 1) * w) / 2,
            y = ((-proj.y + 1) * h) / 2;
          const width = tag.offsetWidth || 60;
          const overlaps = occupied.some(
            (o) => Math.abs(o.y - y) < 18 && x < o.x + o.w && x + width > o.x,
          );
          const show =
            p.dot(cam.position) > 1.14 &&
            x >= 0 &&
            x < w - 10 &&
            y > 8 &&
            y < h - 15 &&
            !overlaps;
          tag.style.visibility = show ? "visible" : "hidden";
          if (show) {
            occupied.push({ x, y, w: width });
            tag.style.transform = "translate(" + x + "px," + y + "px)";
            tag.dataset.kind = m.type;
          }
        }
        if (coord.current) {
          const lng = ((((lon + 180) % 360) + 360) % 360) - 180;
          coord.current.textContent =
            Math.abs(lat).toFixed(2) +
            "° " +
            (lat < 0 ? "S" : "N") +
            "   " +
            Math.abs(lng).toFixed(2) +
            "° " +
            (lng < 0 ? "W" : "E");
        }
        el.dataset.longitude = lon.toFixed(2);
        el.dataset.latitude = lat.toFixed(2);
        el.dataset.distance = dist.toFixed(3);
      }
      if (
        renderer &&
        ready &&
        (changed || dirty || (moving.length && t % 50 < delta))
      ) {
        for (const { dot, pts } of moving)
          dot.position.copy(pts[Math.floor((t / 120) % pts.length)]);
        renderer.render(scene, cam);
      }
      if (fallback && ready && (dirty || changed) && t - lastFallback > 50) {
        paintFallback();
        lastFallback = t;
        dirty = false;
      } else if (renderer) dirty = false;
    }
    refresh.current();
    updateLabels.current();
    frame = requestAnimationFrame(tick);
    const unsub = useAtlas.subscribe((a, b) => {
      if (a.quality !== b.quality) size();
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      unsub();
      ro.disconnect();
      clearRoutes();
      globe.geometry.dispose();
      halo.geometry.dispose();
      halo.material.dispose();
      mat.dispose();
      texture.dispose();
      earth.dispose();
      clouds.dispose();
      renderer?.dispose();
      screen.remove();
      container.replaceChildren();
    };
  }, []);
  useEffect(() => {
    refresh.current();
  }, [
    atlas.lang,
    atlas.layers,
    atlas.year,
    atlas.mode,
    atlas.day,
    atlas.quality,
    shapes,
  ]);
  useEffect(() => {
    updateLabels.current();
  }, [atlas.lang, atlas.layers, atlas.year, population]);
  return (
    <div className="globe-zone" ref={host} data-renderer={status}>
      <div className="pins" ref={labels} />
      <i className="coordinates" ref={coord} />
      {status === "error" && (
        <div className="map-error">
          {txt(
            "地球纹理加载失败，请刷新页面。|Earth texture unavailable. Reload the page.",
            atlas.lang,
          )}
        </div>
      )}
    </div>
  );
}
