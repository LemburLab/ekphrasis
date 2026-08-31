# NovelAI V5 Prompt Examples

Worked examples for V5-specific capabilities. Written 2026-08-21 (launch day)
from official launch-post patterns — treat as starting points, not verified
recipes; iterate.

## Example 1 — VN sprite with transparent background

Replaces the old white-background-then-cut workflow.

**Base:**
```
1girl, visual novel sprite, high complexity, full body, standing, facing viewer, 2.1::transparent background::
```

**Character 1:**
```
girl, long silver hair, blunt bangs, red eyes, black sailor uniform, red neckerchief, arms behind back, slight smile, looking at viewer. She stands in a neutral idle pose suitable for a visual novel sprite.
```

Notes: transparency weight per official tip. For an expression set, keep the
seed fixed and swap only the expression tags. Enhance/upscale after, not
before, cutting into a sprite sheet.

## Example 2 — 4-panel manga page in one generation

**Base:**
```
1girl, monochrome, screentone, high complexity, text, english text, speech bubble, border. There are four comic panels read top to bottom. The first panel shows the girl finding a cat in a cardboard box in the rain. The second panel shows a close-up of the cat staring at her. The third panel shows her walking home holding the box under her umbrella, the cat peeking out. The fourth panel shows the cat sleeping on her bed while she works at her desk.
```

**Character 1:**
```
girl, short brown hair, hoodie, jeans. She appears in every panel as the same character. In the fourth panel there's a speech bubble next to her head that says "So much for one night only."
```

Notes: per the official pattern, dialogue lives in the speaker's character
prompt; the base prompt carries panel structure. The quoted string
auto-builds the `Text:` block. If panel boundaries smear, cut to 3 panels or
simplify per-panel action before reaching for weights. If the cat drifts
between panels, give it its own character prompt (`other, cat, ...`).

## Example 3 — five characters, positioning-first

Band on stage, each member distinct.

**Base:**
```
5girls, concert stage, night, stage lights, crowd silhouettes in foreground, wide shot, high complexity, depthness
```

**Characters 1–5:** one prompt each — `girl,` + hair/eyes/outfit + instrument
+ 2–3 concrete pose tags + one NL sentence ("She plays bass at stage left,
leaning back."). No count numbers in character prompts.

**Positions:** place all five explicitly on the canvas (stage-left → right).
On V5 this, not prompt order, is the primary control for keeping members
from blending.

Notes: if one member still absorbs another's hair color, add that color to
the absorbing character's own UC field.
