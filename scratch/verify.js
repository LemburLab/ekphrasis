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

console.log("\n[Design tokens — userscript vs colors_and_type.css]");

// The userscript inlines its tokens (no build step), and the landing page
// loads colors_and_type.css. Both must carry the same literal values, or the
// panel and the landing page drift apart (as they did between v4.0.2 and 4.3.1).
const TOKENS_CSS_PATH = path.join(ROOT, "colors_and_type.css");
const tokensCss = fs.readFileSync(TOKENS_CSS_PATH, "utf8");

function readTokens(src) {
  const out = {};
  for (const m of src.matchAll(/(--ekp-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    out[m[1]] = m[2].trim().replace(/\s+/g, " ").toLowerCase();
  }
  return out;
}

const tokenBlock = (script.match(/DESIGN TOKENS[\s\S]*?\n\s*\}/) || [])[0];
check("userscript DESIGN TOKENS block found", () => Boolean(tokenBlock));

if (tokenBlock) {
  const scriptTokens = readTokens(tokenBlock);
  const cssTokens = readTokens(tokensCss);
  // Literal values only: var()/color-mix() expressions are written per file.
  const literal = Object.entries(scriptTokens).filter(
    ([, v]) => !/var\(|color-mix\(/.test(v),
  );
  check(`token values in sync (${literal.length} literal tokens)`, () => {
    const drift = literal
      .filter(([k, v]) => cssTokens[k] !== v)
      .map(([k, v]) => `${k}: script=${v} css=${cssTokens[k] ?? "missing"}`);
    if (drift.length) throw new Error(drift.join("; "));
  });
}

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

console.log("\n[Expectation vs reality — landed claims are real]");

check("landing makes no claims about unimplemented features", () => {
  for (const stale of [
    "⌘K",
    "⌘↵",
    "Command Palette",
    "Framing Presets",
    "palette",
  ]) {
    if (landing.toLowerCase().includes(stale.toLowerCase()))
      throw new Error(`stale claim still on landing page: ${stale}`);
  }
});
check("keyboard shortcuts documented on landing exist in script", () => {
  if (!script.includes('e.key === "Enter"'))
    throw new Error("Ctrl+Enter handler missing");
  if (!script.includes('e.key === "."'))
    throw new Error("Ctrl+. handler missing");
  if (!landing.includes("Ctrl↵"))
    throw new Error("landing shortcut hint missing");
});
check("Apply+ / Pos+Neg / Add-to-Queue actions wired", () => {
  for (const id of [
    "nai-ext-apply-prompt",
    "nai-ext-apply-both",
    "nai-ext-add-to-queue",
  ]) {
    if (!script.includes(`id="${id}"`))
      throw new Error(`button missing: ${id}`);
    if (!landing.includes(`Apply+`))
      throw new Error("mock action label outdated");
  }
});
check("model selector exposes all 7 presets", () => {
  const count = (script.match(/data-model="/g) || []).length;
  if (count !== 7) throw new Error(`expected 7 model buttons, found ${count}`);
});
check("token limits are model-aware (1471 / 703 / 505 / 512)", () => {
  for (const limit of ["max: 1471", "max: 703", "max: 505", "max: 512"]) {
    if (!script.includes(limit))
      throw new Error(`missing token limit: ${limit}`);
  }
});
check("queue is resumable across reloads", () => {
  if (!script.includes("showQueueResumeNotification"))
    throw new Error("resume notification missing");
  if (!script.includes("nai-ext-resume-queue"))
    throw new Error("resume button missing");
});
check("queue delay is configurable and persisted", () => {
  if (!script.includes("delayMs")) throw new Error("delayMs setting missing");
});
check("randomizer expansion into queue is wired", () => {
  if (!script.includes("Randomizer.generateVariations"))
    throw new Error("variation generator missing");
});
check("randomizer RAND toggle exists and is wired", () => {
  if (!script.includes('id="nai-ext-randomizer-toggle"'))
    throw new Error("RAND toggle missing");
  if (
    !script.includes(
      "state.settings.randomizerEnabled = !state.settings.randomizerEnabled",
    )
  )
    throw new Error("toggle handler not wired");
});
check("placeholder multi-select expands into cartesian permutations", () => {
  const m = script.match(
    /function generatePromptCombinations\([\s\S]*?\n {2}\}/,
  );
  if (!m) throw new Error("generatePromptCombinations() missing");
  if (!m[0].includes("cartesian")) throw new Error("no cartesian expansion");
});
check("no telemetry — script performs zero network calls", () => {
  const banned = /GM_xmlhttpRequest|fetch\(|XMLHttpRequest|new WebSocket/;
  if (banned.test(script)) throw new Error("network call found in userscript");
});
check("panel mounts on the right side of the page", () => {
  if (!script.includes("position: fixed")) throw new Error("panel not fixed");
  if (!script.includes("right: 20px"))
    throw new Error("panel not on the right");
});
check("no dead randomizer-preview code remains", () => {
  for (const dead of [
    "nai-ext-pick-random",
    "nai-ext-queue-all-variations",
    "nai-ext-preview-randomizer",
    "nai-ext-randomizer-info",
    "updateRandomizerPreview",
    "randomizerVariations",
    "countVariations",
    "nai-ext-randomizer-preview",
  ]) {
    if (script.includes(dead))
      throw new Error(`dead code still present: ${dead}`);
  }
});
check("user-created tab names are escaped (category/placeholder)", () => {
  if (!script.includes('data-category="${escapeHtml(cat)}"'))
    throw new Error("category tab unescaped");
  if (!script.includes('data-placeholder="${escapeHtml(type)}"'))
    throw new Error("placeholder tab unescaped");
});
check("landing page shows the current script version", () => {
  const matches = [...landing.matchAll(/v(\d+\.\d+\.\d+)/g)].map((m) => m[1]);
  if (!headerVersion || matches.length === 0)
    throw new Error("no version chip on landing page");
  const stale = matches.filter((v) => v !== configVersion);
  if (stale.length > 0)
    throw new Error(
      `stale version on landing: ${stale.join(", ")} (script is ${configVersion})`,
    );
});
check("mock preview mirrors real panel structure", () => {
  for (const label of [
    "Templates",
    "Placeholders",
    "Tools &amp; Styles",
    "Search templates",
    "Apply+",
    "Pos+Neg",
    "Anlas / image",
    "V5 Full",
  ]) {
    if (!landing.includes(label))
      throw new Error(`mock element missing: ${label}`);
  }
  if (!landing.includes("Queue · 0/0"))
    throw new Error("queue strip missing in mock");
});

console.log("\n==============================");
console.log(`${checks - failures}/${checks} checks passed`);
if (failures > 0) {
  console.log("RESULT: FAILED");
  process.exit(1);
}
console.log("RESULT: OK");
