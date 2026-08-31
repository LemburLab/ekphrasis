# Rencana Implementasi & Pengayaan Fitur NovelAI V4.5 (Koeksistensi V5 & V4.5)

Rencana desain dan implementasi untuk mempertahankan serta memperkaya fitur-fitur **NovelAI Diffusion V4.5** yang telah matang (khususnya alur kerja *Precise Reference*, *Vibe Transfer*, *Dataset tags*, *Art Style presets*, dan *Multi-character interactions*) berdampingan secara harmonis dengan NovelAI V5 di Ekphrasis.

---

## Background & Rationale

NovelAI Diffusion V5 membawa lompatan detail dan teks, namun pada fase peluncuran awal **belum mendukung Precise Reference (Character/Style Consistency) dan Vibe Transfer**. Pengguna yang membutuhkan konsistensi karakter yang ketat dari gambar referensi atau transfer *art style* masih sangat bergantung pada **NovelAI Diffusion V4.5**.

Oleh karena itu, Ekphrasis memposisikan **V5 dan V4.5 sebagai duo pelengkap**:
1. **V5 (Full/Curated)**: Digunakan untuk generasi ilustrasi baru berkualitas tinggi, komik multi-panel, teks in-image, sprite berlatar transparan (alpha channel), dan komposisi karakter bebas.
2. **V4.5 (Full/Curated)**: Digunakan untuk alur kerja yang membutuhkan konsistensi karakter referensi (*Precise Reference*), adaptasi gaya visual (*Vibe Transfer*), dan pemisahan dataset spesifik (*background dataset*, *fur dataset*).

Rencana ini merealisasikan pengayaan fitur V4.5 yang selama ini ada di roadmap / codebase agar langsung siap pakai di UI Ekphrasis.

---

## Fitur yang Diperkaya (Enrichment Scope)

### 1. Art Style & Medium Presets UI (`STYLE_PRESETS`)
Membangun antarmuka untuk data `STYLE_PRESETS`:
- **Movements**: `art nouveau`, `ukiyo-e`, `impressionism`, `realistic`, `surrealism`, `cyberpunk`, `retro 90s artstyle`
- **Traditional Media**: `watercolor`, `oil painting`, `ink drawing`, `graphite sketch`, `pastel`, `gouache`, `colored pencil`
- **Digital Media**: `painterly`, `lineart`, `vector style`, `flat color`, `cel shaded`, `chibi`
- Pengguna dapat mengklik satu tombol untuk langsung meng-append style tag ke prompt aktif.

### 2. Dataset & Rating Tag Quick Toggles
Menyediakan quick toggle chip untuk tag khusus V4.5/V4:
- **Dataset Toggles**:
  - `background dataset` (Mode spesifik V4.5 untuk pemandangan/latar murni tanpa memicu karakter acak)
  - `fur dataset` (Mode furry/anthro V4+)
- **Rating Tag Quick Selector**:
  - `rating:general` (SFW / aman)
  - `rating:sensitive` (Ecchi / mild)
  - `rating:questionable` (NSFW borderline)
  - `rating:explicit` (NSFW penuh)

### 3. V4.5 Character Reference Sheet & Turnaround Generator
Pembuatan gambar referensi untuk *Precise Reference* V4.5 memerlukan prompt lembar karakter (*turnaround sheet*) yang presisi:
- **Character Turnaround**: `character sheet, turnaround, multiple views, full body, neutral pose, simple background, white background`
- **Expression Sheet**: `expression sheet, facial expression study, multiple views, headshot, close-up, simple background`
- **Costume Concept**: `costume design sheet, clothing details, accessories breakdown, full body, simple background`

### 4. Multi-Character Interaction Builder (V4 / V4.5)
Menyediakan helper untuk sintaks interaksi multi-karakter V4/V4.5:
- `source#action`, `target#action`, `mutual#action`
- Aksi umum: `holding hands`, `hugging`, `kissing`, `looking at each other`, `standing next to each other`.

### 5. Negative Weight Suppression Presets (V4.5)
Tag supresi cepat untuk artefak umum di V4.5:
- `-0.8::feet::`, `-1::extra limbs::`, `-1::bad anatomy::`, `-1::monochrome::`

---

## Architecture & Code Changes

```
ekphrasis/
├── ekphrasis.user.js          # Tambah Style & Modifiers UI panel section, quick toggles, turnaround presets, interaction builder
├── PLAN.md                    # File rencana implementasi di master repo
├── README.md                  # Update dokumentasi fitur V4.5 tools & styles
├── ROADMAP.md                 # Update roadmap checklist
├── todo.md                    # Update todo list
└── index.html                 # Update landing page feature cards
```

---

## Verification Plan

### Automated Verification
- Jalankan validasi sintaks Node.js untuk memastikan integritas skrip:
  ```powershell
  node scratch/verify.js
  ```

### Manual Verification
- Uji klik tombol preset Style (misal `watercolor`, `ukiyo-e`) -> pastikan masuk ke editor prompt.
- Uji klik toggle Dataset (`background dataset`) dan Rating (`rating:general`) -> pastikan tersemat rapi.
- Uji Character Turnaround preset -> pastikan template referensi langsung siap pakai untuk Precise Reference V4.5.
- Uji pergantian model antara V4.5 Full dan V5 Full pada footer strip.
