import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import * as T from "three";
const url = process.env.ATLAS_URL || "http://127.0.0.1:4173/";
const failures = [],
  checks = [],
  external = [],
  record = (s) => {
    checks.push(s);
    console.log("PASS", s);
  };
let browser;
try {
  const opts = {
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  };
  try {
    browser = await chromium.launch(opts);
  } catch {
    browser = await chromium.launch({ ...opts, channel: "chrome" });
  }
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => failures.push(e.message));
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(url))
      external.push(r.url());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) failures.push(r.status() + " " + r.url());
  });
  page.on("console", (m) => {
    if (m.type() === "error") failures.push(m.text());
  });
  const zone = page.locator(".globe-zone"),
    dialog = page.getByRole("dialog");
  const click = async (title) =>
    page.getByTitle(title, { exact: true }).click();
  const waitYear = async (y) =>
    page.waitForFunction(
      (y) =>
        document.querySelector(".year-flag")?.textContent ===
        Math.abs(y) + " " + (y < 0 ? "BCE" : "CE"),
      y,
    );
  const go = async (y) => {
    await click("输入年份");
    await page.getByLabel("年份", { exact: true }).fill(String(y));
    await page.getByRole("button", { name: "跳转", exact: true }).click();
    await waitYear(y);
  };
  const close = async () => click("关闭面板");
  const b = async (text) =>
    page.getByRole("button", { name: text, exact: true }).click();
  await page.goto(url);
  await zone.locator("canvas").waitFor();
  await page.waitForSelector('[data-renderer="webgl"]');
  await waitYear(117);
  await page.waitForSelector(".pin.capital:visible");
  await page.waitForFunction(() =>
    document.querySelector("footer")?.innerText.includes("近似历史疆域"),
  );
  await mkdir(".cache", { recursive: true });
  await page.screenshot({ path: ".cache/desktop.png" });
  record(
    "Production entry point, WebGL sphere, texture, historical labels and 117 CE data",
  );
  const box = await zone.boundingBox();
  const vec = (lon, lat) =>
    new T.Vector3(
      Math.cos((lat * Math.PI) / 180) * Math.cos((lon * Math.PI) / 180),
      Math.sin((lat * Math.PI) / 180),
      -Math.cos((lat * Math.PI) / 180) * Math.sin((lon * Math.PI) / 180),
    );
  const camera = new T.PerspectiveCamera(35, box.width / box.height, 0.01, 30);
  camera.position.copy(vec(22, 29)).multiplyScalar(3.63);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const proj = vec(2, 46).project(camera);
  await page.mouse.click(
    box.x + ((proj.x + 1) * box.width) / 2,
    box.y + ((1 - proj.y) * box.height) / 2,
  );
  await dialog.waitFor();
  assert.match(await dialog.innerText(), /Ancient World Mapping Center/);
  await close();
  record("Spherical polygon hit test in Gaul returns the AWMC 117 CE record");
  const x = box.x + box.width * 0.53,
    y = box.y + box.height * 0.69;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 85, y + 25, { steps: 12 });
  await page.mouse.up();
  await page.waitForFunction(
    () =>
      Math.abs(+document.querySelector(".globe-zone").dataset.longitude - 22) >
      8,
  );
  await click("放大地球");
  await page.waitForFunction(
    () => +document.querySelector(".globe-zone").dataset.distance < 3.3,
  );
  await click("复位视角");
  await page.waitForFunction(
    () =>
      Math.abs(+document.querySelector(".globe-zone").dataset.longitude - 22) <
      0.3,
  );
  record("Drag orbit, zoom and camera reset");
  await page.locator(".map-top button").last().click();
  assert.equal(await page.locator(".layer-rows button").count(), 12);
  await page
    .getByRole("button", { name: /历史城市/ })
    .last()
    .click();
  assert.equal(await page.locator(".pins .city").count(), 0);
  await page
    .locator(".layer-rows button")
    .filter({ hasText: "历史城市" })
    .click();
  await click("关闭");
  await page.locator(".map-top button").first().click();
  await b("古典地图");
  await page.locator(".settings-row select").selectOption("standard");
  await click("关闭");
  await page.locator(".map-top button").first().click();
  await b("卫星地图");
  await b("地形地图");
  await click("关闭");
  record(
    "Twelve selectable layers, city visibility, three map styles and render quality",
  );
  await go(-1);
  await click("下一年");
  await waitYear(1);
  await click("上一年");
  await waitYear(-1);
  await click("输入年份");
  await page.getByLabel("年份", { exact: true }).fill("0");
  await b("跳转");
  assert.ok(await page.locator(".year-edit small").isVisible());
  await b("取消");
  await click("放大时间轴");
  await click("缩小时间轴");
  const track = page.getByRole("slider", { name: "历史时间轴" });
  await track.fill("5000");
  await waitYear(1);
  await click("播放时间");
  await page.waitForFunction(
    () => document.querySelector(".year-flag").textContent !== "1 CE",
  );
  await click("暂停时间");
  record(
    "Year input, invalid zero, BCE/CE transitions, scrubbing, timeline zoom and playback",
  );
  await go(-9500);
  await page.waitForFunction(() =>
    document.querySelector("footer").textContent.includes("该年暂无疆域记录"),
  );
  await go(2020);
  await page.locator(".map-top button").last().click();
  await page
    .locator(".layer-rows button")
    .filter({ hasText: "世界人口分布" })
    .click();
  await click("关闭");
  assert.equal(await page.locator(".pins .population").count(), 8);
  record("Missing boundaries and eight sourced country population estimates");
  await b("历史事件");
  await page.getByPlaceholder("搜索事件或年份").fill("秦统一");
  await page.getByLabel("所有地区").selectOption({ label: "亚洲" });
  await page.locator(".event-list button").click();
  await waitYear(-221);
  assert.match(await dialog.innerText(), /秦统一六国/);
  await b("在地球上查看");
  await page.waitForFunction(
    () =>
      Math.abs(
        +document.querySelector(".globe-zone").dataset.longitude - 108.7,
      ) < 0.4,
  );
  record(
    "Event search, filtering, year synchronization, camera flight and record",
  );
  await b("文明档案");
  assert.ok((await page.locator(".catalog-list button").count()) >= 20);
  await page.getByPlaceholder("搜索文明、城市或地区").fill("古埃及");
  await page.locator(".catalog-list button").click();
  assert.match(await dialog.innerText(), /法老/);
  await b("进入建筑展厅");
  await page.locator(".site-model canvas").waitFor();
  await close();
  record("Bilingual archive records and interactive Giza model");
  await click("切换语言");
  await b("Events");
  assert.match(await dialog.innerText(), /Historical events/);
  await click("Close panel");
  await click("Switch language");
  for (let i = 0; i < 8; i++) {
    await b("纪录片巡航");
    await page.locator(".tour-list button").nth(i).click();
    await page.locator(".tour-progress").waitFor();
    assert.ok(await page.getByTitle("下一站").isEnabled());
    await click("暂停巡航");
    await click("下一站");
    assert.match(await page.locator(".tour-progress em").innerText(), /^2/);
    await click("上一站");
    await click("退出巡航");
  }
  record(
    "Eight tour themes with stops, captions, pause, next, previous and exit",
  );
  await b("纪录片巡航");
  await page.locator(".tour-list button").nth(3).click();
  await page.waitForFunction(
    () =>
      document.querySelector(".tour-progress em")?.textContent.startsWith("2"),
    {},
    { timeout: 20000 },
  );
  await waitYear(80);
  await click("暂停巡航");
  await page.getByLabel("巡航进度", { exact: true }).fill("2");
  await waitYear(117);
  await click("继续巡航");
  await click("背景音乐");
  await click("背景音乐");
  await click("退出巡航");
  record("Timed automatic advance, progress seeking, resume and music toggle");
  await page.locator(".brand").click();
  await page.setViewportSize({ width: 3840, height: 2160 });
  await page.waitForTimeout(350);
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    3840,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(450);
  await page.screenshot({ path: ".cache/mobile.png" });
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await page.locator(".mobile-open").click();
  assert.ok(await page.locator(".focus-panel").isVisible());
  await page.locator(".mobile-close").click();
  record("4K and phone viewport layout, mobile focus panel");
  await click("全屏探索");
  await page.locator(".app.immersive").waitFor();
  await click("沉浸模式");
  await page.locator(".app:not(.immersive)").waitFor();
  record("Immersive view entry and exit");
  assert.deepEqual(external, []);
  assert.deepEqual(failures, []);
  record(
    "No external requests, browser script errors or failed asset requests",
  );
  await writeFile(
    ".cache/test-report.json",
    JSON.stringify({ url, checks, failures, external }, null, 2),
  );
} finally {
  await browser?.close();
}
