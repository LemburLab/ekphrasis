/**
 * Ekphrasis — automated verification
 * Run: node scratch/verify.js
 *
 * Validates script integrity (syntax, version sync, storage keys) and the
 * presence of every feature promised by implementation_plan.md
 * (Tools & Styles toolkit, V4.5 enrichment, landing page coverage).
 */

const fs = require("fs");
const vm = require("vm");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SCRIPT_PATH = path.join(ROOT, "ekphrasis.user.js");
const INDEX_PATH = path.join(ROOT, "index.html");

let failures = 0;
let checks = 0;

function check(name, fn) {
  checks++;
  try {
    const result = fn();
    if (result === false) throw new Error("returned false");
    console.log(`  PASS  ${name}`);
  } catch (e) {
    failures++;
    console.log(`  FAIL  ${name} — ${e.message}`);
  }
}

const script = fs.readFileSync(SCRIPT_PATH, "utf8");
const landing = fs.readFileSync(INDEX_PATH, "utf8");

console.log("=== Ekphrasis verification ===\n");
console.log("[Syntax & integrity]");

check("ekphrasis.user.js parses as valid JavaScript", () => {
  new vm.Script(script, { filename: "ekphrasis.user.js" });
});

const headerVersion = (script.match(/@version\s+([0-9.]+)/) || [])[1];
const configVersion = (script.match(/VERSION:\s*"([0-9.]+)"/) || [])[1];

check(`@version header present (${headerVersion})`, () =>
  Boolean(headerVersion),
);
check(`CONFIG.VERSION present (${configVersion})`, () =>
  Boolean(configVersion),
);
check(`version in sync: @version === CONFIG.VERSION`, () => {
  if (headerVersion !== configVersion) {
    throw new Error(`header=${headerVersion} config=${configVersion}`);
  }
});

check("v4 storage documents declared", () => {
  for (const key of [
    '"ekphrasis.library.v4"',
    '"ekphrasis.settings.v4"',
    '"ekphrasis.session.v4"',
  ]) {
    if (!script.includes(key)) throw new Error(`missing ${key}`);
  }
});

console.log("\n[Tools & Styles toolkit — plan §1: Art Style & Medium Presets]");

const styleGroup = script.match(/const STYLE_PRESETS = \{[\s\S]*?\n {2}\};/);
check("STYLE_PRESETS data block exists", () => Boolean(styleGroup));
check("all Movements tags present", () => {
  for (const tag of [
    "art nouveau",
    "ukiyo-e",
    "impressionism",
    "realistic",
    "surrealism",
    "cyberpunk",
    "retro 90s artstyle",
  ]) {
    if (!script.includes(`tag: "${tag}"`)) throw new Error(`missing: ${tag}`);
  }
});
check("all Traditional Media tags present", () => {
  for (const tag of [
    "watercolor",
    "oil painting",
    "ink drawing",
    "graphite sketch",
    "pastel",
    "gouache",
    "colored pencil",
  ]) {
    if (!script.includes(`tag: "${tag}"`)) throw new Error(`missing: ${tag}`);
  }
});
check("all Digital Media tags present", () => {
  for (const tag of [
    "painterly",
    "lineart",
    "vector style",
    "flat color",
    "cel shaded",
    "chibi",
  ]) {
    if (!script.includes(`tag: "${tag}"`)) throw new Error(`missing: ${tag}`);
  }
});
check("styles sub-tab rendered with per-group headers", () => {
  if (!script.includes('data-tool-tab="styles"'))
    throw new Error("sub-tab button missing");
  if (!script.includes('activeTab === "styles"'))
    throw new Error("renderer branch missing");
});

console.log("\n[Dataset & Rating quick toggles — plan §2]");

check("dataset toggles present", () => {
  for (const tag of ["background dataset", "fur dataset"]) {
    if (!script.includes(`tag: "${tag}"`)) throw new Error(`missing: ${tag}`);
  }
});
check("all 4 rating tags present", () => {
  for (const tag of [
    "rating:general",
    "rating:sensitive",
    "rating:questionable",
    "rating:explicit",
  ]) {
    if (!script.includes(`tag: "${tag}"`)) throw new Error(`missing: ${tag}`);
  }
});
check("modifiers sub-tab rendered", () => {
  if (!script.includes('data-tool-tab="modifiers"'))
    throw new Error("sub-tab button missing");
  if (!script.includes('activeTab === "modifiers"'))
    throw new Error("renderer branch missing");
});

console.log("\n[Character Reference Sheets — plan §3]");

check("Turnaround Sheet prompt exact", () => {
  const expected =
    "character sheet, turnaround, multiple views, full body, neutral pose, simple background, white background";
  if (!script.includes(expected)) throw new Error("prompt text mismatch");
});
check("Expression Sheet prompt exact", () => {
  const expected =
    "expression sheet, facial expression study, multiple views, headshot, close-up, simple background";
  if (!script.includes(expected)) throw new Error("prompt text mismatch");
});
check("Costume Concept prompt exact", () => {
  const expected =
    "costume design sheet, clothing details, accessories breakdown, full body, simple background";
  if (!script.includes(expected)) throw new Error("prompt text mismatch");
});
check("refSheets sub-tab rendered", () => {
  if (!script.includes('data-tool-tab="refSheets"'))
    throw new Error("sub-tab button missing");
  if (!script.includes('activeTab === "refSheets"'))
    throw new Error("renderer branch missing");
});

console.log("\n[Multi-character Interaction Builder — plan §4]");

check("interaction action tags present", () => {
  for (const tag of [
    "mutual#holding hands",
    "source#hugging, target#hugging",
    "source#kissing, target#kissing",
    "mutual#looking at each other",
    "mutual#standing next to each other",
  ]) {
    if (!script.includes(`tag: "${tag.replace(/"/g, '\\"')}"`))
      throw new Error(`missing: ${tag}`);
  }
});
check("interactions sub-tab rendered with helper hint", () => {
  if (!script.includes('data-tool-tab="interactions"'))
    throw new Error("sub-tab button missing");
  if (!script.includes('activeTab === "interactions"'))
    throw new Error("renderer branch missing");
  if (!script.includes("source#hugging, target#hugging</code>"))
    throw new Error("hint missing");
});

console.log("\n[Negative Weight Suppression — plan §5]");

check("V4.5 suppression modifiers present", () => {
  for (const tag of [
    "-0.8::feet::",
    "-1::extra limbs::",
    "-1::bad anatomy::",
    "-1::monochrome::",
  ]) {
    if (!script.includes(`tag: "${tag}"`)) throw new Error(`missing: ${tag}`);
  }
});
check("V4.5 Curated quality preset uses feet suppression", () => {
  const m = script.match(/v45_curated:\s*\{\s*label:[^}]*\}/);
  if (!m || !m[0].includes("-0.8::feet::"))
    throw new Error("not wired into quality preset");
});

console.log("\n[Insert wiring & landing page]");

check("chip click handler routes data-insert-tag to insertTag()", () => {
  if (!script.includes("btn.dataset.insertTag"))
    throw new Error("handler missing");
  if (!script.includes("insertTag(tag)"))
    throw new Error("insertTag call missing");
});
check("insertTag appends to active prompt", () => {
  const m = script.match(/function insertTag\(tags\) \{[\s\S]*?\n {2}\}/);
  if (!m) throw new Error("insertTag() missing");
  if (!m[0].includes("getCurrentPrompt()") || !m[0].includes("setPrompt("))
    throw new Error("does not append to active prompt");
});
check("initial render of tools section wired", () => {
  if (!script.includes("renderToolsSection();"))
    throw new Error("initial render call missing");
});
check("landing page has Tools & Styles feature card", () => {
  if (!landing.includes("<h3>Tools &amp; Styles</h3>"))
    throw new Error("feature card missing");
});
check("README documents the toolkit", () => {
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  if (!readme.includes("Tools & Styles"))
    throw new Error("README section missing");
});

console.log("\n==============================");
console.log(`${checks - failures}/${checks} checks passed`);
if (failures > 0) {
  console.log("RESULT: FAILED");
  process.exit(1);
}
console.log("RESULT: OK");
