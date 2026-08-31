---
name: novelai-v5-prompting
description: Generate SFW and NSFW prompts for NovelAI Diffusion V5 (Full/Curated, released 21 Aug 2026). Covers V5-only capabilities — English AND Japanese prompting, alpha transparency (transparent background / has alpha / alpha transparency), full multi-panel comic/manga page generation, up to ~22 character prompts with free-canvas Character Positioning, multi-language text rendering with auto "Text:" from quoted strings, the complexity tag scale, and visual novel style tags. Use for NovelAI V5, NAI V5, NAIv5, "prompt NovelAI versi baru", "model NAI terbaru", comic page prompts on NovelAI, transparent-background/sticker/sprite generation on NovelAI, prompt NAI pakai bahasa Jepang, crowd scenes with many characters, or visual novel sprite/CG/bg prompts. For V4.5 (and whenever Precise Reference or Vibe Transfer is required — not yet on V5), use novelai-prompting instead.
---

# NovelAI Diffusion V5 Prompt Generator

**Feature state last verified: 2026-08-21 — V5 launch day.** Sources: official
launch post (journal.novelai.net), release video, and the video's slide
captures (prompt-size chart, official example prompts). docs.novelai.net was
NOT yet updated for V5 at verification time, so several facts below are marked
UNVERIFIED. Re-check docs.novelai.net and the NovelAI journal before relying on
anything in the "Not yet documented" section, and re-verify the whole skill
after ~1 month — launch-week information rots fast.

## Model state (as of launch)

- **Live:** V5 Full and V5 Curated, all subscription tiers. Inpainting works on
  V5 Full; V5 Curated temporarily falls back to V4.5 Curated's inpainting.
- **Not on V5 yet:** Precise Reference (Character/Style Reference), Vibe
  Transfer, Curated inpainting. Rolling out "in the months ahead." If the user
  needs character consistency from a reference image, V5 cannot do it —
  recommend V4.5 + Precise Reference (the `novelai-prompting` skill) and say
  why.
- **Opus usage limits apply to V5 only.** Every V5 generation at normal
  resolution and ≤28 steps draws from a rechargeable allowance (~1 week for a
  full recharge from empty); overflow falls back to Anlas. Cost scales with
  pixel count more than steps, so lowering resolution saves more allowance than
  lowering steps. All older models stay unlimited. Mention this when a user
  plans a large batch run on V5.
- V5 is 2x+ the size of V4.5, 32-channel VAE (V4.5: 16), trained in-house on
  268k B200 GPU-hours. Practical upshot: fine detail (eyes, jewelry, rendered
  text) and backgrounds are markedly better; "melting goop" detail failure is
  largely gone. A new "Max" Enhance level and standalone upscaler shipped
  alongside.
- **Prompt budget (official release-video chart):** effective prompt tokens —
  V4.5: 505 → **V5 Curated: 703** → **V5 Full: 1471**. In-image text length
  (chars incl. spaces/newlines) — V4.5: 118 → **Curated: 374** → **Full:
  750**. Note Curated and Full now have *different* budgets; if a prompt
  needs the deep end (long NL scene writing, many characters, long text),
  that's an argument for Full over Curated beyond dataset breadth. The
  budget exists for natural-language writing — official examples spend it on
  multi-paragraph scene and character descriptions, not longer tag lists.

## Workflow

Build the prompt from what the user already described. Ask only for what is
genuinely missing and would change the output — SFW/NSFW if ambiguous, subject
if there is none, or (V5-specific) whether they want a single illustration or a
comic page when the request could be either. Do not run a questionnaire.

Prompt structure is unchanged from V4.5:

```
base prompt | character prompt 1 | character prompt 2 | ...
```

Base prompt carries scene, style, quality, count tags, camera framing.
Character prompts carry one character each. Misplacing a pose or count tag is
still the single most common cause of drift — see "Where each tag belongs."

## Language

- **Officially supported: English and Japanese.** Japanese is trained-in, not
  translated — a Japanese prompt is first-class. Match the user's intent: if
  they hand you Japanese source material or want Japanese in-image text, a
  Japanese prompt is reasonable; otherwise default to English (larger prompt
  vocabulary overlap with booru tags).
- Chinese, German, Spanish, Portuguese worked in internal testing but were not
  a training focus — usable, results vary. Say so if the user asks.
- Natural language understanding is a full tier above V4.5. Lean on it: a
  well-written sentence now does work that needed five tags on V4.5. Tags
  remain fully supported and are still the right tool for precise, repeatable
  elements (character appearance, framing, count).

## Quality, aesthetic and artist tags

Official V5 example prompts (release-video slides) freely mix the familiar
stack with the new complexity tags: `very aesthetic`, `best quality`,
`amazing quality`, `absurdres`, `masterpiece` all appear, and one official
example uses a weakened artist tag (`[[ainiwaffles]]`). So the old tags are
alive on V5. Two caveats:

- The official **Add Quality Tags injection string for V5 is unpublished** —
  leave the toggle ON and don't guess its contents.
- Day-one community testing reports quality/artist tag *behavior and
  weighting* shifted noticeably from V4.5 ("nothing like it was"). Treat the
  complexity scale (below) as the primary V5-native lever, the old aesthetic
  stack as supplementary, and tell users to A/B artist tags rather than
  assume their V4.5 strength carries over.

## New V5 tags (confirmed, from the official launch post)

- `low complexity` / `medium complexity` / `high complexity` /
  `ultra complexity` — how visually complex the image is; significantly alters
  style. `high complexity` is the sweet spot for normal polished output;
  `ultra` and `low` suit stylized looks. This scale is the main V5-native
  quality/style lever — reach for it before old aesthetic tags.
- `depthness` — deeper shading.
- `attractive male` — exactly what it says.
- `meta:novel era` / `meta:golden era` — subtle bias toward a slightly less /
  more modern look. These join `year XXXX` tags as era controls.
- `visual novel art`, `visual novel bg`, `visual novel cg`,
  `visual novel chibi`, `visual novel sprite` — VN production styles. For VN
  asset work, `visual novel sprite` + transparency (below) replaces the old
  white-background-then-cut workflow.
- `res_mult:2.5x` — appears in an official example prompt but is undocumented;
  looks like a resolution/detail multiplier. Semantics and valid values
  unverified — flag it as experimental if a user asks.

## Alpha transparency (V5-only)

The VAE is alpha-native. Three tags, distinct meanings:

- `transparent background` — subject on a transparent background (stickers,
  sprites, asset cutouts).
- `alpha transparency` — things IN the scene rendered see-through (magic
  effects, fire, glass, umbrellas).
- `has alpha` — abstract "use the alpha channel somehow"; least specific, use
  when the other two over-constrain.

Official tip: if transparency doesn't take, strengthen it —
`2.1::transparent background::`. Note the weight is well above the 1.2–1.4
band used for ordinary tags; transparency legitimately needs it.

## Where each tag belongs

Carried over from V4.5 — structure unchanged:

| Goes in BASE | Goes in EACH CHARACTER |
| --- | --- |
| Count tags — `2girls`, `1boy, 1girl` | `girl` / `boy` / `other`, no number |
| Scene, location, time, weather | That character's appearance and outfit |
| Style, quality, complexity, rating | That character's pose, limbs, expression, gaze |
| Lighting and mood for the whole image | Per-character lighting only if it differs |
| Camera angle and framing | The natural-language clause for that character |
| Comic/page layout description | Action tags, if used (see below) |

A pose tag in the base prompt still applies to everyone in the image. Pose
belongs in the character prompt, always.

## Multi-character: positioning first

V5 raises the ceiling from 6 character prompts to a tested ~22, and replaces
the 5x5 grid with **free-canvas Character Positioning** that the model follows
closely. This changes the recommended order of tools:

1. **Position before you reword.** On V4.5 the fix for swapped or blended
   characters was prompt-order surgery. On V5, set explicit positions —
   official guidance says positioning is now also the primary tool for
   reducing feature bleed and keeping characters consistent. The UI lets you
   place characters in the output viewer with optional grid lines.
2. Character prompt order still maps roughly left→right as a fallback when
   positions aren't set.
3. Per-character Undesired Content fields still exist for blocking a trait
   that bleeds in from another character.
4. For crowds (7+ characters), don't write 20 bespoke character prompts —
   detail the 2–4 foreground characters, describe the crowd in the base
   prompt, and position only the detailed ones.

**Pose layering still applies.** Name what the body is doing across torso/
weight, arms, legs, head/gaze — two or three concrete tags per character plus
one natural-language sentence from that character's point of view. `dynamic
pose` remains noise. Framing must contain the pose (`full body` for
whole-body action).

**Action tags (`source#` / `target#` / `mutual#`): UNVERIFIED on V5.** The
launch material touts "real interactions" via positioning + natural language
and never mentions action-tag syntax. Include them as before (they are V4-era
syntax and unlikely to break anything), but treat positioning + the NL clause
as the load-bearing layer, not the action tag. Re-check docs.

## Emphasis syntax

- Numeric emphasis confirmed on V5. Official examples span `0.5::messy
  hair::` and `0.5::makeup::` (weaken) through `2.1::transparent
  background::` and `4::glitch::` (strengthen), plus negatives in character
  prompts (`-1::shaded face::`). Negatives still invert concepts
  (`-1::monochrome ::` restores color).
- `{}` / `[]` brackets confirmed — an official example uses
  `[[ainiwaffles]]`. Numeric is still preferred for anything precise.
- A1111 `(tag:1.2)` syntax remains inert on NovelAI. Never emit it.
- Weight 3–5 elements at most; official examples show V5 tolerating well
  above the old 1.2–1.4 comfort band when an effect genuinely needs it.

## Text in images

Reworked on V5:

- **Quoting is enough.** Putting text in quotes in the prompt makes the
  frontend auto-build the `Text:` block. Writing `Text:` manually still works
  and disables the auto behavior — use manual mode for multiple separate
  strings or API calls.
- Supported languages include English, Japanese, and Chinese — official
  examples mix scripts in one image. Length limit (chars incl. whitespace):
  ~374 on Curated, ~750 on Full (vs ~118 on V4.5).
- Style and placement respond to natural language: *"A handwritten speech
  bubble with green text and a white background, floating next to the purple
  haired girl's head, 'Hello, world!'"* is the official example pattern —
  medium, color, background, position, then the quoted string.
- **Dialogue belongs to the speaker.** The official multi-character pattern
  puts each speech bubble inside that character's prompt as an NL sentence
  with the quoted line: *"There's a speech bubble next to the boy that says
  'So anyways…'"*. Sound effects and shared signage stay in the base prompt.

## Comic generation (V5-only)

V5 produces fully paneled comic/manga pages in one generation. Training data
covers full multi-panel pages, not just 2koma. The official worked example
follows this division of labor:

- **Base prompt:** total count tags (`2boys, 3girls`), style/quality tags,
  `text, english text, speech bubble, border`, then a natural-language
  paragraph describing the panels in reading order — *"There are three comic
  panels. The first panel shows … The second panel shows a close-up of …"*
- **Each character prompt:** the character's tags + what they're doing +
  **their own speech bubble** as an NL sentence with the quoted line
  (*"There's a speech bubble next to the girl that says 'Ha ha! That one's a
  classic!'"*). Sound effects tied to a character's action also go there
  (*"there's also a 'SLAM' visible on the table"*). Thought clouds work the
  same way.
- A character appearing in multiple panels still gets one character prompt.
- Character Positioning can guide panel placement — position prompts where
  their panels should sit on the page.
- `monochrome, screentone` for manga look; color comic needs neither.
- Iteration guidance: if panel boundaries smear, reduce panel count or
  simplify per-panel actions before adding weights. If a specific panel's
  character drifts, that character needs its own character prompt + position.

## Undesired Content

**V5 UC presets were not published at verification time.** The UI presumably
ships presets — use whatever preset the UI offers for V5 plus 3–8 targeted
additions, same strategy as V4.5. Do not paste the V4.5 Heavy preset string
verbatim into a hand-rolled UC and present it as the V5 preset; if prompting
via API before docs update, start from the V4.5 Heavy list as a provisional
baseline and label it provisional.

- NSFW additions presets historically miss: `censored, mosaic censoring, bar
  censor, blur censor, convenient censoring`
- One stubborn concept: prefer `-2::concept::` in the positive prompt.
- Long SD-style negative walls remain a V3-era habit. Don't.

## Output format

````markdown
## NovelAI V5 Prompt

### Base
```
[base prompt — include layout description here for comic pages]
```

### Character 1 / 2 / ...
```
[character prompt]
```
Position: [where to place this character on the canvas, since free
positioning is now the primary bleed/consistency control]

### Undesired Content
```
[UI preset for V5 + targeted additions; mark provisional if hand-rolled]
```

### Settings
- **Model:** V5 Full (or V5 Curated for SFW-leaning; note Curated inpaint
  falls back to V4.5 for now)
- **Steps:** ≤28 (the normal band; above 28 exits the Opus allowance's
  standard tier)
- **Sampler / Guidance:** UI defaults — V5-specific recommendations not yet
  published
- **Resolution:** UI defaults; remind Opus users that resolution drives
  allowance drain more than steps
- **Seed:** -1, then fix once composition lands

### Iteration notes
[Which 2–3 elements to adjust first, and which layer to reinforce —
position, NL clause, or tag weight, in that order on V5.]
````

State whether the Add Quality Tags toggle should stay on (default: yes, see
Quality section).

## Not yet documented — verify before asserting (as of 2026-08-21)

- Tokenizer/text encoder details (Japanese + CJK text support strongly
  implies the V4.5 "no Unicode / T5-only" note no longer applies — but that
  inference is mine, not NovelAI's; the 703/1471 budgets are from the
  official chart, unit presumed tokens)
- Official Add Quality Tags injection string for V5
- Official V5 UC presets
- Action tag (`source#`/`target#`/`mutual#`) support and reliability on V5 —
  notable that official V5 example prompts express every interaction through
  NL clauses and positioning, never action tags
- `res_mult:` semantics and valid values
- Sampler/steps/guidance recommendations
- Whether `fur dataset` / `background dataset` / `rating:` tags carry over

When any of these matters to the user's request, search docs.novelai.net and
the NovelAI journal first; if still unpublished, say it's unverified rather
than filling the gap.

## Retired / deliberately not carried over from the V4.5 skill

- **Precise Reference section.** Not on V5. Users needing it go to V4.5 via
  `novelai-prompting`.
- **The V4.5 injection string as a known quantity** (`masterpiece, very
  aesthetic, location, no text`). The individual tags live on in official V5
  prompts, but V5's own injection string is unpublished — don't present the
  V4.5 string as V5's.
- **Hardcoded V4.5 UC preset strings as "the presets."** V5's are unknown.
- **Grid-based positioning advice** (5x5 grid, `centers` API coordinates as
  described for V4.5). The grid is gone; free positioning replaces it.
- **~512-token budget framing.** V5's budget is larger and unquantified.
- **`(tag:1.2)` weighting, SD negative walls, underscore tags** — still
  inert/wrong, still banned.
