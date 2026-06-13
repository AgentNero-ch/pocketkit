import { readFile, stat } from "node:fs/promises";

const required = [
  "index.html",
  "styles.css",
  "app.js",
  "sw.js",
  "manifest.webmanifest",
  "assets/icon.svg",
  "README.md",
  "CONTRIBUTING.md",
  "LICENSE"
];

const missing = [];
for (const file of required) {
  try {
    await stat(file);
  } catch {
    missing.push(file);
  }
}

if (missing.length) {
  console.error(`Missing required files: ${missing.join(", ")}`);
  process.exit(1);
}

const sw = await readFile("sw.js", "utf8");
const cacheList = [...sw.matchAll(/"\.\/([^"]*)"/g)].map((match) => match[1] || "index.html");
const missingCacheAssets = [];

for (const asset of cacheList) {
  try {
    await stat(asset);
  } catch {
    missingCacheAssets.push(asset);
  }
}

if (missingCacheAssets.length) {
  console.error(`Service worker references missing files: ${missingCacheAssets.join(", ")}`);
  process.exit(1);
}

console.log("PocketKit project files look good.");
