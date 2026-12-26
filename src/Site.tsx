import { useEffect, useRef } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { txt, type Lang } from "./data/catalog";
export default function Site({ lang }: { lang: Lang }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = container.current!;
    let r: T.WebGLRenderer;
    try {
      r = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      host.textContent = txt(
        "此设备未提供 WebGL，外形示意见上方遗址照片。|WebGL unavailable. The site photograph above remains available.",
        lang,
      );
      return;
    }
    host.append(r.domElement);
    const sc = new T.Scene(),
      camera = new T.PerspectiveCamera(40, 1, 0.1, 1000);
    camera.position.set(315, 192, 293);
    const orbit = new OrbitControls(camera, r.domElement);
    orbit.target.set(0, 43, 0);
    orbit.enablePan = false;
    orbit.minDistance = 190;
    orbit.maxDistance = 700;
    orbit.maxPolarAngle = Math.PI * 0.48;
    orbit.update();
    const pyramid = new T.Mesh(
      new T.ConeGeometry(230.3 / Math.sqrt(2), 146.6, 4),
      new T.MeshStandardMaterial({ color: "#c7aa7c", flatShading: true }),
    );
    pyramid.rotation.y = Math.PI / 4;
    pyramid.position.y = 73.3;
    sc.add(pyramid);
    const grid = new T.GridHelper(460, 23, 0x655947, 0x343439);
    sc.add(grid);
    sc.add(new T.AmbientLight(0xffffff, 1.35));
    const light = new T.DirectionalLight("#fff0d2", 2.6);
    light.position.set(-200, 220, 100);
    sc.add(light);
    function render() {
      r.render(sc, camera);
    }
    const resize = new ResizeObserver(() => {
      const w = host.clientWidth,
        h = host.clientHeight;
      r.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    });
    resize.observe(host);
    orbit.addEventListener("change", render);
    return () => {
      resize.disconnect();
      orbit.dispose();
      pyramid.geometry.dispose();
      pyramid.material.dispose();
      grid.geometry.dispose();
      grid.material.dispose();
      r.dispose();
      r.domElement.remove();
    };
  }, []);
  return (
    <>
      <img
        className="detail-photo"
        src="./assets/giza.jpg"
        alt={txt("吉萨金字塔群实景|Giza plateau today", lang)}
      />
      <h3>{txt("胡夫金字塔|Great Pyramid of Khufu", lang)}</h3>
      <p>
        {txt(
          "依据遗存测量，原始底边约230米、原高约147米。下方模型只展示这一外部几何比例。拖动可环绕观察，滚轮可缩放。|Surveyed remains indicate an original base of about 230 m and a height of about 147 m. The model illustrates those external proportions. Drag to orbit and scroll to zoom.",
          lang,
        )}
      </p>
      <div className="site-model" ref={container} />
      <p className="note">
        {txt(
          "证据与推测 · 尺寸依据考古测量。完整光滑外表、材质与光照是示意复原。内部结构未展示。|Evidence and inference · Dimensions follow archaeological surveys. The intact exterior, material and lighting are illustrative. Interior structures are omitted.",
          lang,
        )}
      </p>
      <a
        href="https://whc.unesco.org/en/list/86/"
        target="_blank"
        rel="noreferrer"
      >
        UNESCO · Memphis and its Necropolis ↗
      </a>
    </>
  );
}
