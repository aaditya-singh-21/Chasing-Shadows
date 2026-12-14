# Runtime performance audit — 2026-11-09

## Upstairs follow-up — 2026-11-21

The isolated Chromium allocation audit passed with six upstairs scene objects. Two static textures add 353,796 source pixels, approximately 1.35 MiB at RGBA8. With all rooms warm the audit counted 73 sources, 23,769,988 pixels and zero retained readback bytes. Six return cycles held the same cache and three skyline references. Existing lane/rest/passage/apartment/utility/gallery/home totals were 6/9/27/20/29/39/30. The production runtime bundle measured 404.2 KiB gzip against the 500 KiB budget. These figures describe allocations and build size. Device FPS remains unmeasured.

## Home follow-up — 2026-11-17

The expanded fixture passes with **30 home scene objects**, 71 registered texture sources, 23,416,192 source pixels and zero retained ImageData readback bytes. It warms the home and revisits it on all six room cycles; source counts/pixels and three skyline references remain stable. Existing lane/rest/passage/apartment/utility/gallery budgets remain 6/9/27/20/29/39. The RGBA8 source-area estimate is **89.33 MiB**, about 5.51 MiB above the previous 83.82 MiB baseline; this is a measured allocation-fixture estimate, not total VRAM/process memory or an FPS claim.

Shared wall/floor/door modules and cached specific props avoid a new full-room panorama. The memory uses only nine generated actor poses and four small props, driven by the existing clock. Actors are allocated only in the home; idle presentation returns early, and no Canvas painting, particles or autonomous tween clock runs per frame. Runtime JavaScript is approximately **400.3 KiB gzip**, within the 500 KiB budget. Cold startup, low-end frame pacing and physical-device memory remain unmeasured.

## Gallery follow-up — 2026-11-17

The final repeated-room audit passes with 39 gallery objects including the two obstacle bodies, 55 texture sources, 21,972,100 source pixels and zero retained ImageData readback bytes. The warmed cache stays fixed through six gallery/apartment/utility/workshop/street round trips; skyline references remain three. Existing lane/rest/passage/apartment/utility budgets remain 6/9/27/20/29. Source-area RGBA8 estimate is 83.82 MiB, about 5.98 MiB above the preceding 77.84 MiB baseline. This is an explicit art-memory cost, not measured total VRAM or process memory.

The new scene reuses bounded static modules rather than another full-room panorama. Six roof/debris sections and one front image animate only during collapse from the existing clock; no particles, tween clock, network asset or dependency was added. Quiet/settled roofs stop updating, and the new shared door connection removed a duplicate utility drawing. The runtime JavaScript build estimate is approximately 394.8 KiB gzip, below the 500 KiB budget. Low-end hardware frame pacing, cold startup, physical-device performance and total GPU memory remain unmeasured.

## Apartment and utility follow-up — 2026-11-12

The new interiors share 512-pixel wall/floor modules and a reusable door, with small room-specific illustration and puzzle textures. They allocate 20 apartment objects (including the stair/parapet collision zones) and 29 utility objects. The browser audit reports 46 texture sources, 20,404,220 source pixels, zero retained ImageData readback bytes and 77.84 MiB of source pixels in RGBA8 terms, about 6.31 MiB above the preceding passage baseline. This is source-area accounting, not total VRAM/process memory or a measured FPS gain. The six/nine/27 lane/rest/passage budgets remain intact.

Art paints/uploads once through `StaticTexture`; no room panorama repaints, particles, tweens or extra clock were added. The utility view compares numeric/boolean state before updating props and retriangulates the beam only when its geometry changes. The second lamp uses the same pure puzzle implementation and shared HTML controls. Runtime JavaScript is approximately 390.6 KiB gzip estimate, within the 500 KiB budget. Low-end frame pacing, cold startup and physical-device GPU memory remain unmeasured.

## Service-passage follow-up

The passage revamp reuses a tunnel-bay texture across four images and a ground texture across six images, with small separately cached vehicle/door/arrestor/guard/light props. It does not paint a unique room-sized image or repaint scenery per frame. The final allocation fixture reports 27 passage scene objects (including two physical obstacle zones), six lane objects, nine rest-room objects, 38 registered texture sources, 18,750,960 source pixels and zero retained ImageData readback bytes. Warmed texture counts remain stable over the six round trips. Source pixels are approximately 71.53 MiB in RGBA8 terms, about 4.11 MiB more than after the rest-room revamp; this is an explicit art-memory tradeoff, not total GPU memory. The production JavaScript is about 386 KiB gzip, below the 500 KiB budget.

Only the trolley container/wheels and warning indicator update with model motion. The analytic trolley position function allocates no per-frame arrays/objects, the wheels only update when position changes, and wall/track detail is baked once. No extra physics loop, tween clock, library, audio asset or network dependency was introduced. The allocation fixture now inspects the room-only ServicePassageView and checks its object budget. The earlier audit tables below describe previous stages of the artwork.

## Rest-room follow-up

The later Daniel-room visual revamp adds two immutable cached texture chunks (1500 × 900 total pixels) and omits the generic scenery/doorway/cot primitives they replace. The updated browser fixture reports nine rest-room objects, six lane objects, a stable warmed cache of 27 registered sources, zero retained ImageData readback bytes, and approximately 67.42 MiB of source pixel area in RGBA8 terms. The additional room illustration costs approximately 5.15 MiB per RGBA8 copy; it is an explicit visual-quality/memory tradeoff, not a claim that adding art is free. All room-only actor and cache-stability assertions pass. The before/after audit table below records the earlier optimization before this additional illustration.

The audit found concrete rendering/allocation waste and fixed it without changing puzzles, physics tuning, input, story, save formats, art resolution, or animation frame count. A broad architectural rewrite or dependency replacement was not justified by this check.

## Evidence and changes

Measurements below use in-app Chromium and a synthetic browser fixture loading the current chapter assets and cycling the shared scene between rooms. These are allocations and operation counts, not total process memory, measured VRAM, frame-rate gains, or hardware acceptance.

| Check                                                         | Before               | After                                     | Change                                                                                                                |
| ------------------------------------------------------------- | -------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Retained `ImageData` buffers on registered generated textures | 66.02 MiB            | 0 bytes                                   | Immutable artwork now uses ordinary Phaser textures backed by a canvas, without CanvasTexture's unused pixel readback |
| Registered texture source pixel area, expressed as RGBA8      | 66.03 MiB            | 62.27 MiB                                 | Transparent blanket padding cropped; source detail and all 40 frames retained                                         |
| Skyline references after six street returns                   | 6, 9, 12, 15, 18, 21 | 3 on every return                         | Clear the scene's skyline array on shutdown/create instead of retaining destroyed TileSprites                         |
| Lane display-list objects                                     | 45                   | 6                                         | Skip fully covered generic scenery; create hazards and memory actors only in rooms using them                         |
| Stationary lamp beam geometry rebuilds                        | Every scene update   | Once on entry, then none while stationary | Rebuild/retriangulate only when lamp position changes                                                                 |

The final regression fixture reported 25 registered texture sources, 16,324,516 source pixels, no retained readback buffers, stable texture counts after warm-up and six round trips, and exactly one projection rebuild after moving the lamp. Its 500 ms stationary sample contained 60 active updates and no beam rebuilds. The earlier baseline fixture counted one beam rebuild for each sampled update. Counts are not draw-call or total-memory measurements; the display list also includes non-rendering objects.

The blanket's packed frame dimensions changed from 320 × 192 to 288 × 128, with the corresponding origin offset applied to preserve its world position. This removes 40% of the sheet's pixels, or 3.75 MiB in RGBA8 terms for a single full-sheet copy. Canvas backing stores, texture uploads, framebuffers, mipmaps/driver overhead, text textures and engine allocations have separate costs. Removing ImageData references allows their buffers to be reclaimed, but does not promise an immediate matching reduction in OS-reported memory.

The sampled scene-update CPU median/p95 were approximately 0.1/0.2 ms before and after at the browser's observed timer resolution. This short development fixture does not measure GPU work, the complete frame pipeline or real-device startup. No CPU/FPS improvement percentage is claimed.

The production runtime remains approximately **381 KiB gzip**, below the existing 500 KiB budget. Its size changed from about 380.7 to 380.9 KiB during this work: the benefit is lower runtime allocation and redundant work, not a smaller download. The diagnostic page is a development entry and is not included in `dist/` by the normal production build.

## Implementation boundaries

- `StaticTexture.ts` paints before upload and uses the installed Phaser version's typed `TextureManager.create` API plus a base frame. Artwork can remain canvas-backed for context recovery without retaining a separate full ImageData buffer. Numeric character/blanket frames are registered on that same texture.
- Mutable CanvasTexture remains appropriate when pixel-readback operations or live canvas updates are actually required. None of the current generated artwork uses those facilities; do not add per-frame texture refreshes for static scenery.
- `RoomView` creates trolley, flood water and Daniel memory objects only in their authored rooms. The lane's cached illustration already supplies its background and doorway, so generic interior decorations are omitted there.
- Scene shutdown releases skyline references; Phaser's installed InputPlugin shutdown already removes its scoped pointer listeners. Existing model/keyboard/scale subscriptions have shutdown handlers. No blanket rewrite of listener management was needed.
- The beam's polygon `setTo` calls Phaser's bounds/path rebuild and triangulation; avoiding unchanged calls removes real work. Other tiny per-frame allocations/DOM operations were left alone because this audit did not establish them as a bottleneck.
- Keep the fixed 120 Hz physics step, visual quality, essential animation, local assets and the single Phaser loop. No engine switch, framework, dependency, fidelity reduction, service worker or gameplay change was introduced.

## Repeat the allocation check

With dependencies installed, run:

```sh
npm run dev -- --port 4174
```

Open `http://127.0.0.1:4174/scripts/performance-audit.html` and choose **Run allocation audit**. The fixture uses its own in-memory model, does not create an AppController or access localStorage, and intentionally inspects scene fields for diagnostics. It warms all room assets, checks room-specific allocations, performs six street/workshop round trips, checks stationary/moving beam rebuilds and compares the warmed/final texture cache in the same room. A successful run reports `pass: true` and an empty errors array. It is covered by formatting checks but executes in a browser, separately from the pure Node test suite.

For gameplay/visual acceptance, build and use the production preview on a separate origin. The audit fixture does not replace actual input tests or a human playthrough.

## Remaining priorities

The retained asset cache is bounded for the current chapter slice, but about 62 MiB of source pixels is still substantial once canvas backing stores and other browser/GPU allocations are included. Before greatly expanding the city, profile cold startup, sustained frame pacing, GPU/process memory and repeated travel on a representative lower-end device. Then decide whether chapter-specific asset eviction or pre-generated/compressed art would provide a meaningful benefit while preserving backtracking. Eagerly unloading current textures would trade memory for repeated painting/upload hitches, so it was not added speculatively.

Device frame pacing, physical-phone touch, Safari/Firefox, long-session heap growth, peak memory and actual compressed transfer sizes remain unmeasured. Keep the bundle budget, use cached static artwork and repeat the allocation fixture as more rooms are added.
