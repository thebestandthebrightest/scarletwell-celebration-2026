#!/usr/bin/env tsx
// Renders the web slideshow to full-slide PNGs, then builds a high-fidelity
// image-based PowerPoint deck. Output is intentionally not editable.

import { spawn, type ChildProcessWithoutNullStreams } from "child_process";
import fs from "fs";
import net from "net";
import path from "path";
import { chromium, type Browser, type Page } from "playwright";
import PptxGenJS from "pptxgenjs";

const ROOT = path.resolve(process.cwd());
const EXPORT_DIR = path.join(ROOT, "exports");
const PNG_DIR = path.join(EXPORT_DIR, "scarletwell-celebration-2026-image-slides");
const OUT_PATH = path.join(EXPORT_DIR, "scarletwell-celebration-2026-image-export.pptx");

const VIEWPORT = { width: 1920, height: 1080 };
const PPT_W = 13.333333;
const PPT_H = 7.5;

async function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close(() => reject(new Error("Could not allocate a local port.")));
        return;
      }
      const port = address.port;
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(url: string, server: ChildProcessWithoutNullStreams): Promise<void> {
  const started = Date.now();
  let lastError = "";

  while (Date.now() - started < 60_000) {
    if (server.exitCode != null) {
      throw new Error(`Next.js dev server exited before export could start. Last error: ${lastError}`);
    }

    try {
      const res = await fetch(url);
      if (res.ok) return;
      lastError = `${res.status} ${res.statusText}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Timed out waiting for ${url}. Last error: ${lastError}`);
}

function startNext(port: number): ChildProcessWithoutNullStreams {
  const nextBin = path.join(ROOT, "node_modules", ".bin", "next");
  const server = spawn(nextBin, ["dev", "-p", String(port)], {
    cwd: ROOT,
    env: { ...process.env, BROWSER: "none" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  server.stdout.on("data", (chunk) => process.stdout.write(`[next] ${chunk}`));
  server.stderr.on("data", (chunk) => process.stderr.write(`[next] ${chunk}`));
  return server;
}

async function waitForSlide(page: Page, index: number): Promise<void> {
  await page.waitForSelector(
    `main[data-export-mode="true"][data-slide-index="${index}"]`,
    { timeout: 30_000 },
  );
  await page.waitForFunction(() => document.fonts.status === "loaded");
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
  );
}

async function getSlideCount(page: Page, baseUrl: string): Promise<number> {
  await page.goto(`${baseUrl}/?export=1&slide=0`, { waitUntil: "networkidle" });
  await waitForSlide(page, 0);
  const count = await page.locator("main").getAttribute("data-slide-count");
  const parsed = Number.parseInt(count ?? "", 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Could not read slide count from rendered slideshow: ${count}`);
  }
  return parsed;
}

async function captureSlides(page: Page, baseUrl: string, slideCount: number): Promise<string[]> {
  fs.rmSync(PNG_DIR, { recursive: true, force: true });
  fs.mkdirSync(PNG_DIR, { recursive: true });

  const pngPaths: string[] = [];
  for (let i = 0; i < slideCount; i += 1) {
    const url = `${baseUrl}/?export=1&slide=${i}`;
    const pngPath = path.join(PNG_DIR, `slide-${String(i + 1).padStart(2, "0")}.png`);

    await page.goto(url, { waitUntil: "networkidle" });
    await waitForSlide(page, i);
    await page.screenshot({ path: pngPath, fullPage: false });
    pngPaths.push(pngPath);
    console.log(`Captured slide ${i + 1}/${slideCount}: ${path.relative(ROOT, pngPath)}`);
  }
  return pngPaths;
}

async function buildPptx(pngPaths: string[]): Promise<void> {
  const prs = new PptxGenJS();
  prs.layout = "LAYOUT_WIDE";
  prs.author = "ScarletWell";
  prs.company = "Rutgers-New Brunswick";
  prs.subject = "ScarletWell Celebration 2025-2026 image export";
  prs.title = "ScarletWell Celebration 2025-2026";

  for (const pngPath of pngPaths) {
    const slide = prs.addSlide();
    slide.background = { fill: "FAF7F2" };
    slide.addImage({
      path: pngPath,
      x: 0,
      y: 0,
      w: PPT_W,
      h: PPT_H,
    });
  }

  await prs.writeFile({ fileName: OUT_PATH });
}

async function main(): Promise<void> {
  fs.mkdirSync(EXPORT_DIR, { recursive: true });

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = startNext(port);
  let browser: Browser | null = null;

  try {
    await waitForServer(baseUrl, server);

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const style = document.createElement("style");
      style.textContent = `
        *, *::before, *::after {
          animation-delay: 0s !important;
          animation-duration: 0s !important;
          transition-delay: 0s !important;
          transition-duration: 0s !important;
        }
      `;
      document.documentElement.appendChild(style);
    });

    const slideCount = await getSlideCount(page, baseUrl);
    const pngPaths = await captureSlides(page, baseUrl, slideCount);
    await buildPptx(pngPaths);

    const sizeMb = (fs.statSync(OUT_PATH).size / 1024 / 1024).toFixed(1);
    console.log(`Image PPTX: ${OUT_PATH} (${sizeMb} MB, ${pngPaths.length} slides)`);
  } finally {
    await browser?.close();
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
