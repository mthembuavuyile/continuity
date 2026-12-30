#!/usr/bin/env node
/* ==========================================================================
   Continuity Learning — Pre-Publish Static Site Integrity Checker
   Run before pushing to GitHub Pages:
     node site/scripts/check-site.js
   Checks:
     1. Single-source-of-truth data files (data/resources.js & data/videos.js)
     2. Every listed PDF & MP4 exists, is non-empty, has no spaces, and < 95 MB
     3. Cross-references (memo <-> paperOf, video -> relatedResource & nextVideo)
     4. Orphan MP4 detection in assets/videos/
     5. All internal HTML links, scripts, stylesheets & data-watch="..." IDs
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE_DIR = path.resolve(__dirname, '..');
const MAX_GITHUB_BYTES = 95 * 1024 * 1024; // Safety margin below GitHub's 100 MB hard limit
const MIN_REAL_BYTES = 500;

const errors = [];
const warnings = [];

function fail(msg) { errors.push(msg); }
function warn(msg) { warnings.push(msg); }

/* ---------- 1. Load data/resources.js & data/videos.js ---------- */
const sandbox = { window: {} };
vm.createContext(sandbox);

for (const rel of ['data/resources.js', 'data/videos.js']) {
  const full = path.join(SITE_DIR, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing data file: ${rel}`);
    continue;
  }
  try {
    vm.runInContext(fs.readFileSync(full, 'utf8'), sandbox, { filename: rel });
  } catch (err) {
    fail(`Syntax/runtime error in ${rel}: ${err.message}`);
  }
}

const resources = sandbox.window.CL_RESOURCES || [];
const videos = sandbox.window.CL_VIDEOS || [];
const vidCfg = sandbox.window.CL_VIDEOS_CONFIG || { mediaBaseUrl: 'assets/videos/' };

/* ---------- 2. Validate Resources ---------- */
const resById = new Map();
for (const r of resources) {
  if (!r.id) { fail(`Resource missing id: ${JSON.stringify(r)}`); continue; }
  if (resById.has(r.id)) fail(`Duplicate resource id: "${r.id}"`);
  resById.set(r.id, r);

  const checkPdf = (relFile, fieldName) => {
    if (!relFile) return;
    if (/\s/.test(relFile)) fail(`Resource "${r.id}" ${fieldName} contains spaces: "${relFile}"`);
    const diskPath = path.join(SITE_DIR, 'files', relFile);
    if (!fs.existsSync(diskPath)) {
      fail(`Resource "${r.id}" missing ${fieldName} on disk: files/${relFile}`);
      return;
    }
    const st = fs.statSync(diskPath);
    if (st.size < MIN_REAL_BYTES) fail(`Resource "${r.id}" ${fieldName} looks empty (${st.size} B): files/${relFile}`);
    if (st.size > MAX_GITHUB_BYTES) fail(`Resource "${r.id}" ${fieldName} exceeds 95 MB GitHub limit: files/${relFile}`);
  };

  if (!r.pendingUpload && !r.url && !r.file) {
    fail(`Resource "${r.id}" has neither file, url, nor pendingUpload:true`);
  }
  checkPdf(r.file, 'file');
  checkPdf(r.previewFile, 'previewFile');
}

for (const r of resources) {
  if (r.memo && !resById.has(r.memo)) fail(`Resource "${r.id}" references missing memo id "${r.memo}"`);
  if (r.paperOf && !resById.has(r.paperOf)) fail(`Resource "${r.id}" references missing paperOf id "${r.paperOf}"`);
}

/* ---------- 3. Validate Videos ---------- */
const vidById = new Map();
const cataloguedFiles = new Set();
let totalVideoBytes = 0;

for (const v of videos) {
  if (!v.id) { fail(`Video missing id: ${JSON.stringify(v)}`); continue; }
  if (vidById.has(v.id)) fail(`Duplicate video id: "${v.id}"`);
  vidById.set(v.id, v);

  if (!v.file && !v.url) {
    warn(`Video "${v.id}" has no file or url configured`);
    continue;
  }
  if (v.file) {
    if (/\s/.test(v.file)) fail(`Video "${v.id}" filename contains spaces: "${v.file}"`);
    cataloguedFiles.add(v.file);
    const relPath = path.posix.join(vidCfg.mediaBaseUrl || 'assets/videos/', v.file);
    const diskPath = path.join(SITE_DIR, relPath);
    if (!fs.existsSync(diskPath)) {
      fail(`Video "${v.id}" missing MP4 on disk: ${relPath}`);
    } else {
      const st = fs.statSync(diskPath);
      totalVideoBytes += st.size;
      if (st.size < MIN_REAL_BYTES) fail(`Video "${v.id}" file looks empty (${st.size} B): ${relPath}`);
      if (st.size > MAX_GITHUB_BYTES) fail(`Video "${v.id}" exceeds 95 MB GitHub limit (${(st.size / 1048576).toFixed(1)} MB): ${relPath}`);
    }
  }
  if (v.relatedResource && !resById.has(v.relatedResource)) {
    fail(`Video "${v.id}" references unknown relatedResource "${v.relatedResource}"`);
  }
}

for (const v of videos) {
  if (v.nextVideo && !vidById.has(v.nextVideo)) {
    fail(`Video "${v.id}" references unknown nextVideo "${v.nextVideo}"`);
  }
}

/* Check for orphan MP4 files in assets/videos/ */
const vidDir = path.join(SITE_DIR, vidCfg.mediaBaseUrl || 'assets/videos');
if (fs.existsSync(vidDir)) {
  for (const name of fs.readdirSync(vidDir)) {
    if (!name.toLowerCase().endsWith('.mp4')) continue;
    if (/\s/.test(name)) fail(`Video file on disk has spaces in filename: "${name}"`);
    if (!cataloguedFiles.has(name)) warn(`Uncatalogued MP4 file in ${vidCfg.mediaBaseUrl}: "${name}"`);
  }
}

/* ---------- 4. Validate HTML Pages (links, assets & data-watch IDs) ---------- */
const htmlFiles = fs.readdirSync(SITE_DIR).filter((f) => f.endsWith('.html'));

for (const htmlName of htmlFiles) {
  const html = fs.readFileSync(path.join(SITE_DIR, htmlName), 'utf8');

  // Check local href / src attributes
  const attrRe = /\b(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = attrRe.exec(html)) !== null) {
    const raw = m[1].trim();
    if (!raw || raw.startsWith('#') || /^(?:https?:|mailto:|tel:|data:|javascript:|about:)/i.test(raw)) continue;
    const clean = raw.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.join(SITE_DIR, clean);
    if (!fs.existsSync(target)) {
      fail(`${htmlName}: broken local link/asset "${raw}"`);
    }
  }

  // Check data-watch="<id>" triggers
  const watchRe = /\bdata-watch="([^"]+)"/g;
  while ((m = watchRe.exec(html)) !== null) {
    const id = m[1].trim();
    if (!vidById.has(id)) {
      fail(`${htmlName}: data-watch="${id}" does not exist in data/videos.js`);
    }
  }
}

/* ---------- 5. Summary Report ---------- */
const mb = (totalVideoBytes / (1024 * 1024)).toFixed(1);
console.log(`Checked ${htmlFiles.length} HTML pages, ${resources.length} PDF resources, and ${videos.length} videos (${mb} MB total video assets).`);

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach((w) => console.log(`  [WARN] ${w}`));
}

if (errors.length) {
  console.error(`\nPre-publish check FAILED with ${errors.length} error(s):`);
  errors.forEach((e) => console.error(`  [FAIL] ${e}`));
  process.exit(1);
}

console.log('Pre-publish check PASSED — ready for GitHub Pages!');
