#!/usr/bin/env tsx
// High-fidelity PDF export of the live slideshow.
//
// Runs a production build (`next build`) and then boots `next start`,
// navigates to each slide via export mode (which hides progress chrome
// and renders one slide at a time), captures a high-DPR PNG per slide,
// then assembles a single 16:9 PDF where each page is exactly one slide.
//
// Production mode is required so the Next.js dev/build indicator (the
// black "N" circle in the bottom-left) never appears in the capture.
//
// Output: exports/scarletwell-celebration-2026-final.pdf
//
// Run: npm run export:pdf

import { spawn, spawnSync, type ChildProcessWithoutNullStreams } from "child_process";
import fs from "fs";
import net from "net";
import path from "path";
import { chromium, type Browser, type Page } from "playwright";
import { PDFDocument } from "pdf-lib";

const ROOT = path.resolve(process.cwd());
const EXPORT_DIR = path.join(ROOT, "exports");
const PNG_DIR = path.join(EXPORT_DIR, "scarletwell-celebration-2026-final-slides");
const PDF_OUT = path.join(EXPORT_DIR, "scarletwell-celebration-2026-final.pdf");

// The Slideshow component sets a 1600×900 logical canvas. We render the
// browser viewport at that exact size so the canvas fills the viewport
// without internal scaling, then bump deviceScaleFactor to 2 for crisp
// text and high-resolution photos in the final PDF.
const VIEWPORT = { width: 1600, height: 900 };
const DEVICE_SCALE_FACTOR = 2;

// PDF page dimensions in points — 16:9, sized so the captured PNG maps 1:1
// with the page at 144 DPI (1600/144 ≈ 11.111 inches × 72 pts/in = 800 pts).
const PAGE_W = 1600;
const PAGE_H = 900;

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
  while (Date.now() - started < 180_000) {
    if (server.exitCode != null) {
      throw new Error(`Next.js server exited before export could start. Last error: ${lastError}`);
    }
    try {
      const res = await fetch(url);
      if (res.ok) return;
      lastError = `${res.status} ${res.statusText}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for ${url}. Last error: ${lastError}`);
}

function buildNext(): void {
  console.log("[next] building production bundle (next build)…");
  const nextBin = path.join(ROOT, "node_modules", ".bin", "next");
  const result = spawnSync(nextBin, ["build"], {
    cwd: ROOT,
    env: { ...process.env, BROWSER: "none" },
    stdio: "inherit",
  });
  if (result.status !== 0) {
    throw new Error(`next build failed with exit code ${result.status}`);
  }
}

function startNext(port: number): ChildProcessWithoutNullStreams {
  const nextBin = path.join(ROOT, "node_modules", ".bin", "next");
  // Use `next start` (production) so the dev/build "N" indicator is
  // never injected into the page that Playwright screenshots.
  const server = spawn(nextBin, ["start", "-p", String(port)], {
    cwd: ROOT,
    env: { ...process.env, BROWSER: "none", NODE_ENV: "production" },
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
  // Every <img> on the page must be fully decoded — guards against
  // the screenshot timing issues we saw during manual previews.
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0),
  );
  // One extra frame for layout settle after fonts/images resolve.
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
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
    // Snap only the slide-stage element so we cut out the dark page
    // background and any non-slide chrome. The stage is exactly 1600×900
    // logical pixels at DPR=2 → 3200×1800 in the PNG.
    const stage = page.locator(".slide-stage");
    await stage.screenshot({ path: pngPath, omitBackground: false });
    pngPaths.push(pngPath);
    console.log(`Captured slide ${i + 1}/${slideCount}: ${path.relative(ROOT, pngPath)}`);
  }
  return pngPaths;
}

async function buildPdf(pngPaths: string[]): Promise<void> {
  const doc = await PDFDocument.create();
  doc.setTitle("ScarletWell Celebration 2025–2026");
  doc.setAuthor("ScarletWell");
  doc.setSubject("ScarletWell Celebration final deck — June 9, 2026");
  doc.setCreator("scarletwell-celebration-2026 export-pdf.ts");
  doc.setProducer("pdf-lib + Playwright");

  for (const pngPath of pngPaths) {
    const bytes = fs.readFileSync(pngPath);
    const png = await doc.embedPng(bytes);
    const page = doc.addPage([PAGE_W, PAGE_H]);
    page.drawImage(png, { x: 0, y: 0, width: PAGE_W, height: PAGE_H });
  }

  const pdfBytes = await doc.save();
  fs.writeFileSync(PDF_OUT, pdfBytes);
}

async function main(): Promise<void> {
  fs.mkdirSync(EXPORT_DIR, { recursive: true });

  buildNext();

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = startNext(port);
  let browser: Browser | null = null;

  try {
    await waitForServer(baseUrl, server);

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({
      viewport: VIEWPORT,
      deviceScaleFactor: DEVICE_SCALE_FACTOR,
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
    await buildPdf(pngPaths);

    const sizeMb = (fs.statSync(PDF_OUT).size / 1024 / 1024).toFixed(1);
    console.log(`\n✓ ${pngPaths.length} slides → ${path.relative(ROOT, PDF_OUT)} (${sizeMb} MB)`);
  } finally {
    await browser?.close();
    server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
