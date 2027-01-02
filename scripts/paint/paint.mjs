// Paints the pictures of the tower: `npm run paint`. Needs Node 24, Chrome and the internet (for the typefaces).
//
// Everything that stands still is drawn by the code in this folder, in a browser that nobody sees, and saved to
// public/tower/. The name of every picture carries a hash of its content, so that visitors' browsers may keep it for a
// year, and content/tower-pictures.ts tells the page what there is. Same code, same pictures: a second run changes nothing.
//
//   --only floor-1,prize   paints these and keeps all others
//   --out FOLDER           writes there and leaves the site alone, for trying things out
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import { stripTypeScriptTypes } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { PHOTOS } from "./photos.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const LIST = path.join(ROOT, "content/tower-pictures.ts");
const option = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const only = option("--only")?.split(",");
const out = path.resolve(option("--out") ?? path.join(ROOT, "public/tower"));
const trying = Boolean(option("--out"));

const PAGE = `<!doctype html><meta charset="utf-8"><title>painter</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=GFS+Neohellenic:wght@400;700&display=block">
<script type="module">
  import { names, paint } from "/scripts/paint/page";
  const faces = ["900 expanded 40px Archivo", "750 semi-expanded 40px Archivo", "700 extra-condensed 40px Archivo", "600 40px Archivo"];
  await Promise.all([...faces.map((f) => document.fonts.load(f)), ...[400, 700].map((w) => document.fonts.load(w + " 40px 'GFS Neohellenic'", "ΑΣΤΕΡΙΟΣ Σ"))]);
  for (const f of [...faces, "400 40px 'GFS Neohellenic'"]) if (!document.fonts.check(f, f.includes("GFS") ? "Σ" : "A")) throw new Error("typeface missing: " + f);
  // a typeface that arrives while something is painted would make the first picture different from the second
  document.fonts.onloading = (e) => setTimeout(() => { throw new Error("a typeface was loaded too late: " + e.fontfaces.map((f) => f.family + " " + f.weight + " " + f.unicodeRange.slice(0, 20))); });
  Object.assign(window, { names, paint, ready: true });
</script>`;

/** Serves the repository to the painter. TypeScript loses its types on the way, and imports need no extension. */
export function serve(page = PAGE) {
  const types = { ".js": "text/javascript", ".mjs": "text/javascript", ".ts": "text/javascript" };
  const server = http.createServer((request, answer) => {
    const url = decodeURIComponent(new URL(request.url, "http://x").pathname);
    if (url === "/") return answer.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page);
    const base = path.join(ROOT, url);
    const file = ["", ".ts", ".js", "/index.ts"].map((end) => base + end).find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file || !file.startsWith(ROOT) || path.basename(file).startsWith(".")) return answer.writeHead(404).end();
    let body = fs.readFileSync(file);
    if (file.endsWith(".ts")) body = stripTypeScriptTypes(body.toString());
    answer.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(body);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done({ url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() })));
}

/** A browser without a window, and one way to talk to it: `ask` runs code in its page. */
export async function browser(url) {
  const chrome = process.env.CHROME_PATH ?? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((f) => fs.existsSync(f));
  if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH.");
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "paint-"));
  const flags = ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${home}`, "--no-first-run", "--disable-extensions", "--disable-accelerated-2d-canvas", "--renderer-process-limit=1"];
  const child = spawn(chrome, [...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const address = await new Promise((done, fail) => {
    let text = "";
    child.stderr.on("data", (d) => {
      const found = /ws:\/\/\S+/.exec((text += d));
      if (found) done(found[0]);
    });
    child.on("exit", () => fail(new Error("Chrome didn't start")));
  });
  const ws = new WebSocket(address);
  await new Promise((done) => (ws.onopen = done));
  const waiting = new Map();
  const problems = [];
  let id = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.method === "Runtime.exceptionThrown") problems.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (!m.id) return;
    const { done, fail } = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.error) fail(new Error(m.error.message));
    else done(m.result);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
      waiting.set(++id, { done, fail });
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Runtime.enable", {}, sessionId);
  await send("Page.navigate", { url }, sessionId);
  const ask = async (code) => {
    const r = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true }, sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const ready = async (seconds = 30) => {
    for (let i = 0; i < seconds * 10; i++) {
      if (problems.length) throw new Error(problems.join("\n"));
      if (await ask("window.ready === true")) return;
      await new Promise((done) => setTimeout(done, 100));
    }
    throw new Error("the page never got ready");
  };
  const close = async () => {
    await send("Browser.close").catch(() => {});
    await new Promise((done) => (child.exitCode === null ? child.once("exit", done) : done()));
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  return { ask, ready, close, send: (method, params) => send(method, params, sessionId), problems };
}

const wanted = (name) => !only || only.some((o) => name === o || name.startsWith(o + "-"));
/** Saves a picture under a name that its content gives it. */
const save = (name, bytes, { width, height }, end) => {
  const file = trying ? `${name}.${end}` : `${name}.${createHash("sha256").update(bytes).digest("hex").slice(0, 8)}.${end}`;
  fs.writeFileSync(path.join(out, file), bytes);
  console.log(`${name.padEnd(16)} ${width} × ${height}  ${Math.round(bytes.length / 1024)} KB`);
  return { src: `/tower/${file}`, width, height };
};
async function shrink({ from, cut, width, quality }) {
  const picture = sharp(path.join(ROOT, from)).flatten({ background: "#fff" });
  if (cut) picture.extract(cut);
  const { data, info } = await picture.resize({ width, withoutEnlargement: true }).avif({ quality, effort: 6, chromaSubsampling: "4:4:4" }).toBuffer({ resolveWithObject: true });
  return [data, info];
}

async function main() {
  const server = await serve();
  // a canvas is painted on one thread, so four browsers share the pictures
  const painters = await Promise.all(Array.from({ length: 4 }, () => browser(server.url)));
  const done = new Map();
  let every = [];
  let names = [];
  try {
    await Promise.all(painters.map((p) => p.ready()));
    fs.mkdirSync(out, { recursive: true });
    const painted = await painters[0].ask("names");
    every = [...painted, ...Object.keys(PHOTOS)];
    names = every.filter(wanted);
    const queue = painted.filter(wanted);
    await Promise.all(
      painters.map(async (painter) => {
        for (let name; (name = queue.shift()); ) {
          const { width, height, quality, data } = await painter.ask(`paint(${JSON.stringify(name)})`);
          if (painter.problems.length) throw new Error(`${name}: ${painter.problems.join("\n")}`);
          const bytes = await sharp(Buffer.from(data, "base64")).avif({ quality, effort: 6, chromaSubsampling: "4:4:4" }).toBuffer();
          done.set(name, save(name, bytes, { width, height }, "avif"));
        }
      }),
    );
    for (const name of Object.keys(PHOTOS).filter(wanted)) done.set(name, save(name, ...(await shrink(PHOTOS[name])), "avif"));
  } finally {
    await Promise.all(painters.map((p) => p.close()));
    server.close();
  }
  const made = Object.fromEntries(names.map((name) => [name, done.get(name)]));
  if (trying) return;
  const before = fs.existsSync(LIST) ? JSON.parse(/= (\{[\s\S]*\}) as const/.exec(fs.readFileSync(LIST, "utf8"))[1].replace(/,(\s*})/g, "$1").replace(/(\w+):/g, (m, k) => (["src", "width", "height"].includes(k) ? `"${k}":` : m))) : {};
  const all = only ? { ...before, ...made } : made;
  // always in the painter's own order, so that a run with --only leaves no trace in the list
  const lines = every.filter((name) => all[name]).map((name) => [name, all[name]]).map(([name, p]) => `  "${name}": { src: "${p.src}", width: ${p.width}, height: ${p.height} },`);
  fs.writeFileSync(LIST, `// Written by \`npm run paint\`. Don't change it by hand.\nexport const PICTURES = {\n${lines.join("\n")}\n} as const;\n\nexport type PictureName = keyof typeof PICTURES;\n`);
  const keep = new Set(every.filter((name) => all[name]).map((name) => path.basename(all[name].src)));
  for (const f of fs.readdirSync(out)) if (/^[\w-]+\.[0-9a-f]{8}\.(avif|webp)$/.test(f) && !keep.has(f)) fs.rmSync(path.join(out, f));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
