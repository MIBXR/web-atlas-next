---
name: rig-c-skill
description: Single-image anime character layer decomposition (See-through), deterministic 2D skeletal rigging and weighted mesh compilation (@rig-c/parts + @rig-c/core), and zero-dependency browser playback (@rig-c/play).
---

# See-through + rig-c 2D Character Rigging Workflow

Turn a single static anime illustration (full-body, floating, or portrait) into an anatomically rigged, mesh-deformed, seamlessly looping 2D web character with real joint hierarchies (head/neck, independent upperarm/forearm, thigh/shin/shoes, tail, ears, hair/skirt/ribbon wave chains) — instead of warping one uncut PNG with a single rectangular grid.

## Pipeline Overview

```text
Single PNG ─► rig-parts inputs (pad square)
          ─► See-through (AI layer decomposition + occlusion inpainting → .psd)
          ─► tools/psd_to_wrapper.py (flatten PSD layer masks → RGBA PNGs + layers.json)
          ─► rig-parts layers / assemble / propose (--keypoints) / build --loop
          ─► skeleton.model.json + skeleton.png (single packed atlas)
          ─► vendor/rig-c-play@1.31.1/index.js (MIT Canvas/DOM browser player)
```

## Bundled Upstream Skills (Read Before Editing Specs)

- `skills/rig-parts/SKILL.md` — Layer verification, part assembly, keypoint-guided skeleton & mesh proposal, and full `build --loop`.
- `skills/rigc/SKILL.md` — Core compiler (`rigc build`, `rigc inspect`, `rigc render`) and assertion gates.
- `skills/rigc-rigging/SKILL.md` — Bone hierarchy, contour/lattice weighted meshes, limb splitting, and cloth/hair chains.
- `skills/rigc-motion/SKILL.md` — Authoring looping motions (e.g., 6.0s zero-gravity float, phase-offset limb/tail/hair waves, eye blinks).
- `skills/rigc-face/SKILL.md` — Head frame, eye blink squashing, iris/lash rigging.
- `skills/rigc-ingest/SKILL.md` — Ingesting custom or hand-edited part PNGs.
- `skills/rig-play/SKILL.md` — Embedding `@rig-c/play` (`RigPlayer` / `CanvasRenderer` / `DomRenderer`) in browser pages and syncing time/phase.

## Step-by-Step Execution

### 1. Install CLI Tools (One-Time in Working Scratch Dir)
Requires Bun 1.4+ and Python 3.10+ (`uv`).

```sh
bun add @rig-c/parts @rig-c/core @rig-c/play
```

### 2. Pad Source Painting into Square Input
`rig-parts inputs` requires an opaque RGB PNG (composite transparent characters onto pure white `#FFFFFF` first) so See-through's square inference canvas maps back to original coordinates with zero pixel drift:

```sh
bun x rig-parts inputs --source inputs/painting.png --config config.json --out work
```

### 3. Layer Decomposition via See-through
Feed `work/st_input_full.png` to See-through with **`tblr_split=True`** (splits left/right arms, eyes, and ears):
- **CLI (Hugging Face Space)**: `uv run --with gradio_client --with pillow python tools/seethrough_gradio.py work/st_input_full.png inputs/full.psd --resolution 1024` (reads `~/.cache/huggingface/token` or `HF_TOKEN`).
- **Web Demo (No GPU)**: Upload `work/st_input_full.png` to [Hugging Face Space](https://huggingface.co/spaces/24yearsold/see-through-demo) or [ModelScope Demo](https://modelscope.cn/studios/ljsabc/See-Through), check **Split arms, eyes and ears**, and save as `inputs/full.psd`.
- *(Optional high-res face pass)*: After step 4, run `bun x rig-parts propose --head-box --no-back-hair --full inputs/layers/full --canvas <W>x<H>`, put `head_box` in `config.json`, run `rig-parts inputs` to get `work/st_input_head.png`, and decompose it as `inputs/head.psd`.

### 4. Convert PSD Masks to `rig-parts` Wrapper Format & Audit
See-through web PSDs store alpha in PSD layer masks; flatten them into cropped RGBA PNGs + `layers.json`:

```sh
uv run --with pillow --with psd-tools python tools/psd_to_wrapper.py inputs/full.psd inputs/layers/full --sheet work/seethrough_sheet.png
bun x rig-parts layers inputs/layers/full
```

Inspect `work/seethrough_sheet.png` before proceeding:
- Check z-order (e.g., `legwear` / `footwear` should normally be behind `bottomwear`, and enable `assemble.yield_refused: true` if a bent knee sits in front of skirt lining).
- Recover any non-human accessories dropped by See-through (e.g., animal ear fins) via painting residual diff, or split merged accessories (e.g., tail attached to skirt, left/right shoes) into separate layers.

### 5. Assemble Parts & Propose Anatomical Skeleton (`--keypoints`)
Always inspect `work/propose/render/landmarks.png` and supply a `spine-parts-keypoints/1` body-18 `keypoints.json` for posed/floating characters so `rig-parts` splits `upperarm_r/forearm_r`, `upperarm_l/forearm_l`, `thigh_r/shin_r`, and `thigh_l/shin_l` cleanly:

```sh
bun x rig-parts assemble --propose-plan --source inputs/painting_1024.png --full inputs/layers/full --config config.json --write-config config.json
bun x rig-parts assemble --source inputs/painting_1024.png --full inputs/layers/full --config config.json --out work/assembled
bun x rig-parts propose --parts work/assembled/rig --source inputs/painting_1024.png --keypoints inputs/keypoints.json --no-bust "poster rig" --out work/propose --write-config config.json
```

### 6. Customize Motion & Compile Verified Atlas
Edit `config.json` to match your target loop duration (e.g. `6.0s` seamless cycle), add floating leg/shoe/tail/ear/ribbon tracks, then compile and verify:

```sh
bun x rig-parts build --config config.json --source inputs/painting_1024.png --full inputs/layers/full --out work/build --loop
bun x rigc inspect --candidate work/build/check/build --show art,bones,mesh --hide-bone "*_ctl" --max 1024 --out work/build/inspect.png
```

Inspect `work/build/idle.gif`, `work/build/inspect.png`, and `work/build/check/motion_heat.png`. Never ship a rig that fails `rig-parts build` gates.

### 7. Embed in Web Page with Vendored `@rig-c/play`
Copy only `work/build/check/build/skeleton.model.json` and `skeleton.png` into your demo's `assets/` folder and render with the MIT-licensed vendored runtime at `vendor/rig-c-play@1.31.1/index.js` (supports deterministic `setTime(seconds)` scrubbing and single-canvas rendering without any commercial SDK).

## Production Pitfalls & Quality Checklist

1. **Wide / hanging bell sleeves — never hard-slice with `limbs.arm_*`**: Hard elbow slicing works for tight sleeves or bare arms, but slices wide hanging sleeves open with a dark diagonal gap whenever the forearm rotates. Keep `handwear_r` / `handwear_l` unbroken and drive them with multi-bone weighted `meshes` instead.
2. **Prevent moving-leg ghosting & 1px dark occluder speckles**: Split skirts into front `bottomwear` + rear `skirt_lining` so legs swing cleanly between them; avoid blind global `yield_refused: true` without `keep_under_occluders`. Use `seam: "silhouette"`, explicit `keep_under_occluders`, and `edited_parts` to strip leaked thigh pixels from `bottomwear` and 1px dark boundary halos from `hair_back` / `topwear` / `neck`.
3. **No `head_box` pass → keep the face unified & skip synthetic blinking**: Full-body-only See-through runs (especially at 768px) produce coarse 10–15px `eyewhite`/`iris`/`lash`/`mouth` cutouts that look stiff when blinked and leave dotted double-contour seams around the eyes. Drop those sub-layers and blink tracks, and bind one crisp unified original-art `face` (or full head) rigidly to `head`.
4. **Always supersample `CanvasRenderer` (`renderer.pixelRatio = 2`)**: Never set `renderer.pixelRatio < 1` in Canvas 2D mode—downscaled triangle clipping amplifies edge noise and jaggies. Render offscreen at `pixelRatio = 2` and composite smoothly onto the poster canvas.
