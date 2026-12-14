# Architecture and migration decisions

## Upstairs and canal ending — 2026-11-21

`FamilyHome` owns the curtain, recognition and route tracing. `UpperRoomView` paints a static workroom plate and a separate curtain on first entry. Curtain movement uses the model clock and snaps under reduced motion. `ChapterTwo` records the ending on grounded arrival at the lane rail after tracing the sketch. The document dialog pauses gameplay while its trace button submits the decision to the model. The v3 validator checks engagement, repair attribution and completion in order.

## Home ground floor and Grace memory — 2026-11-17

`FamilyHome` is a pure rule module composed by `ChapterTwo`, keeping the growing continuation split by responsibility. `data/home.ts` owns positions, the 24-second memory beats and journal transcript. The twelfth room connects the gallery rear door and the original x4320 Mercer Street facade; the front connection requires inside release. No upstairs room or final evidence is implemented yet.

The `grace-memory` sequence reuses the model's existing pause/physics/checkpoint ownership. Its actors and caption timings use `sequenceTime`; input cannot move the physical player during staging. The fixed memory camera frames both actors. Completion adds a validated `graceMemory` mark once, with replay and a persistent plain-text journal transcript. Snapshot during first play returns the pre-memory checkpoint; during replay it retains already-earned progress. Starting/travelling resets the transient inside-knock gesture. New home marks require completed gallery progress, and memory/front-door milestones additionally require home entry. Existing v3 envelopes and v1/v2 import order are unchanged.

`FamilyHomeView` paints shared room modules and specific kitchen, sitting-room, stairwell and planning props once with `StaticTexture`. `HomeActors` paints only six Grace poses and three Thomas poses, including seated staging. The purpose-painted actors and four memory props exist only in the home and remain hidden outside its sequence. Idle presentation returns early; pause stops all sequence transforms. RoomView omits covered generic scenery and owns the existing warm memory veil. No new loop, network asset or dependency is introduced.

## Gallery escape and rear landing — 2026-11-17

The eleventh room, `gallery`, includes the rear landing; it does not duplicate the existing courtyard. `rooms.ts` owns warning/speed/safe-floor/settle tuning, the two obstacle bodies and all doors. `ChapterTwo` owns the collapse front and transient settling clock, driven by the existing model update. `ChapterModel.hazardTime` retains the common pause/death/checkpoint policy. Travel/start reset transient encounter state; no new loop or persisted timer is needed. Success requires grounded arrival beyond the canopy plus completed settling. Contact remains lethal during settling; retreat cancels the attempt while the entrance is still physically clear.

`galleryEscaped`, `bracedCatch` and `stairsLowered` extend the existing validated v3 checkpoint marks. They require the continuation/farewell/utility chain; stairs additionally require the repair observation. Save validation deduplicates marks, returns unfinished gallery spawns to the quiet entrance and moves completed spawns clear of the two obstacles. Completed saves restore settled art and safe traversal, never another chase. Courtyard stairs only become available after their release above. The repaired catch remains anonymous; attribution belongs to the unimplemented home sequence.

`GalleryView` paints immutable distance/floor/canopy/debris/landing/repair/stair modules once with `StaticTexture`. Only six bounded roof sections, debris and the front follow the model clock during collapse; minor shake respects reduced motion while essential falling remains. Quiet/settled views stop repeating roof updates. RoomView skips covered generic gallery art, creates the gallery actor only there and the small stair view in the courtyard, and omits a decorative locked stair doorway. The utility door now comes from room geometry, eliminating its old duplicate drawing. The HTML death dialog adds the gallery cause; the rear home door retains an explicit development boundary.

## Apartment and utility continuation — 2026-11-12

`ChapterTwo` owns the pure observations, screen state and second `LampPuzzle`; the puzzle accepts numeric tuning and an obstruction condition, retaining the original defaults for Chapter One. `ChapterModel.activeLamp`/`lampSolved` select the authored room's controls and shadow presentation. `OpeningScene` integrates approach movement, fixed-step stairs/collisions and puzzle framing without another loop. `ResidentialInteriorView` owns only disposable art/props and updates the beam geometry only when lamp position or screen changes. Shared immutable modules replace covered generic RoomView scenery.

There are ten rooms. `rooms.ts` owns apartment steps and utility lamp/screen tuning. The optional `chapter.utility` checkpoint object stores finite/clamped lamp position, power and screen state; `utilityLatch` is a permanent validated mark. Old checkpoints default to an unsolved powered lamp and lowered screen, leaving the original lamp fields untouched. New continuation rooms/marks require the Chapter One/farewell chain. The existing campaign v3 envelope and legacy import order are unchanged. The gallery is a labelled boundary dialog, not a room or completion flag yet.

## Service-passage motion and modular illustration — 2026-11-09

`ServicePassageArt` caches a repeated 768 × 700 tunnel bay, a 512 × 200 ground module and small local props. Ordinary cropped images reuse those modules across the room, avoiding a full unique 2900 × 900 illustration or mutable TileSprite backing surfaces. `ServicePassageView` owns the single trolley container, two wheel images and warning indicator; motion comes from model position, never a tween/second clock. It is allocated only for the passage. Generic interior decorations are skipped in this room. The measured scene contains 27 objects including its two obstacle collision zones, while lane/rest budgets remain six/nine.

`TrolleyRun` is an allocation-free analytic position function for warning, acceleration, cruising and arrestor deceleration, tuned in shared `TROLLEY` level data. ChapterModel owns both the active encounter clock and a short post-escape coast clock, freezes both under pause/title/death, and clears the coast on room travel/start. Escape records the safe exit checkpoint while the vehicle continues physically toward the buffer. A moving vehicle remains lethal on backtracking; snapshots during its coast use that safe checkpoint. Completed-save reloads use the stable stopped position, not a persisted moving hazard. No save schema change. Service camera smoothing remains within the Phaser scene's existing update loop.

## Rest room and persistent flood — 2026-11-09

`RestRoomArt` paints the shelter room into two cached StaticTexture chunks, with body/blanket actors layered independently. RoomView skips the now-covered generic room geometry, extra doorway text and cot primitives; nine scene objects remain in this room. The room's two entrances and destinations stay in `rooms.ts`, alongside shared settled-water height and safe landing position in `FLOOD`. No new scene, loop, dependency or repeated Canvas paint is added.

ChapterModel keeps the completed stairwell physically dangerous: settled-water contact emits the existing flood death cause, while snapshots retain the dry entry checkpoint. A return from the upper room establishes flood escape even for older upper-room states lacking its mark. SaveStore moves completed-flood saves whose ground position is underwater to the shared safe landing; it continues to validate safe floor heights rather than trust stored y. AppController distinguishes the return-visit cause/checkpoint text from the original rising-water encounter. No key or envelope version changes. See opening-design.md, performance.md and verification.md for the interaction and evidence contracts.

## Rendering allocation audit — 2026-11-09

Immutable generated art now goes through `StaticTexture.ts` (or its prepared-canvas uploader) rather than CanvasTexture: paint once, upload once, keep ordinary texture frames without unused ImageData readbacks. Blanket frames crop transparent padding to 288 × 128 with a compensating position offset; all 40 frames remain. RoomView omits covered generic lane scenery and allocates hazards/memory actors only in their authored rooms. Scene shutdown/create clear the skyline array; the lamp polygon only rebuilds when its position changes. See [performance.md](performance.md) for measured allocation deltas, the repeatable development audit and remaining hardware limits. Older CanvasTexture/readback and uncropped-sheet descriptions below predate this change.

## Chapter Two continuation slice — 2026-11-08

`ChapterTwo` is a pure rules module composed by `ChapterModel`, without a new inheritance layer or game loop. It owns entry eligibility, the farewell timeline, and lane discoveries; `ContinuationView` owns disposable blanket/lane presentation through `RoomView`. The existing scene and HTML dialog/focus flow are reused. Eight rooms now exist, including the residential lane. Only the first continuation slice is implemented; the rest of the sequence remains future work.

`LaneArt` now owns the residential lane's local procedural illustration, including the bicycle. `ContinuationView` instantiates two cached texture chunks (at most 1024 × 900 each); the illustration is painted once and reused on room visits. Depth comes from composed skyline/haze, architecture, recessed props, threshold light and paving, without a new animation clock or runtime Canvas repaint. Decorative objects do not add collision zones or new entrances. Room width comes from shared room data. Texture dimensions bound individual allocations, not total GPU memory or device performance.

The farewell cloth is a cached 40-frame sheet painted once by `BlanketArt`, with a folded start, raised moving hem, body-shaped drape and settling folds. `ContinuationView` selects its frame from the model's farewell clock and presents a temporary Thomas sprite guiding the cloth; the scene hides the normal traveller during that action. This presentation never changes the physical player position, starts a tween clock, or repaints the environment each frame. Reloaded completed farewells select the final cloth frame directly. The sheet adds texture memory; no hardware/GPU-memory benchmark is claimed.

SaveStore now writes `{ version: 3, checkpoint }` to `chasing-shadows:campaign:v3`, using the compatible internal checkpoint structure. It reads valid campaign, Chapter One v2, then opening v1, leaving imported keys unchanged. Chapter Two currently uses validated milestone marks (`chapterTwoStarted`, `farewell`, `homeLead`, `laneAlcove`) rather than a separate chapter-state payload; its room and prerequisite validation reject early lane access. Future utility state and rooms still require an explicit schema extension. Begin/replay replaces the campaign with fresh Chapter One progress, preventing stale continuation data taking precedence. Unfinished farewell snapshots retain the pre-action checkpoint. The architecture sections below describe the retained Chapter One systems; their v2 write behavior is historical.

## Target

Chasing Shadows is browser-first. TypeScript provides checked state and event contracts, Phaser provides the game runtime, and Vite provides development and static builds. The versioned lockfile fixes the dependency graph. There are no runtime CDN dependencies.

## Boundaries

`main.ts` creates a `ChapterModel`, an `OpeningScene`, and an `AppController`, then boots Phaser. It does not contain gameplay or a second requestAnimationFrame loop.

`OpeningModel` owns discoveries, the journal, the current interaction, and checkpoint state. It composes `LampPuzzle`, `AccessPuzzle`, and `ShadowBehavior`. Its event union constrains event names and payloads at compile time. It imports no Phaser or DOM implementation.

`OpeningScene` owns Phaser objects and the scene lifecycle. Its static zones use Arcade Physics collision, and a `Player` sprite uses a small pure `Movement` controller to request velocity/jump changes. Phaser integrates the body at a fixed 120 Hz; rendering and the controller sample follow the scene update. Coyote time and jump buffering are measured in seconds. Jump release caps upward velocity for a shorter hop.

`Shadow` is a separate sprite, not a physically simulated environmental shadow. `ShadowBehavior` supplies authored modes and position. Lighting changes its projection during the station interaction. This keeps the supernatural rule deliberate and readable.

`AppController` owns HTML menus, journal, puzzle controls, focus, and accessibility announcements. UI never runs the physics loop. `SaveStore` validates unknown JSON, normalises progression, supports the original v1 save key, and retains an in-memory checkpoint when storage is blocked.

`data/opening.ts` is the source of truth for physical obstacles, movement tuning, lamp bounds/projection, the shutter, and access geometry. Decorative illustration coordinates stay in the art module; gameplay placement does not depend on those decorative coordinates.

## Art and rendering

Original environment illustration is preserved as texture-generation code. At startup, it paints seven world chunks and reusable textures. Phaser renders those images; the full environment is not redrawn by Canvas every frame. Skyline TileSprites provide parallax. Mechanisms, the traveller, the shadow, and dust are independent Phaser game objects.

The traveller's 24-frame sheet is generated locally once. It includes walking, breathing, rising, falling, landing, looking, reaching, knocking, and access gestures. New proportions, articulated limbs, scarf, satchel, boots, and the torn cuff refine the design while preserving the photograph clue. This is procedural prototype illustration, not final hand-drawn production art.

Chunking limits individual texture dimensions, not total GPU memory. Runtime memory, actual startup time, and low-end-device performance still need measurement. The build checks compressed JavaScript size separately from visual quality.

## Reusable interactions

The light puzzle separates **persistent world state** from **temporary interaction state**:

- The shutter's solved flag is permanent in the checkpoint.
- The lamp's x position and on/off state remain adjustable and persist independently.
- Alignment is temporary, drains when interrupted, and has no effect on the latched shutter.
- Revisiting never reissues the light discovery or relocks the exit.
- Stepping away saves the adjusted lamp, and approaching its marker uses ordinary movement.

The access panel is repeatable after solving. Correct repetition recalls the rhythm without duplicating journal entries. A wrong attempt resets only the input sequence.

## Deliberate limits

The chapter uses one reusable Phaser scene. A room event restarts that scene with the same ChapterModel. Shutdown removes room objects, colliders, input listeners, and subscriptions. Seven room definitions describe doors and safe entry locations; interior graphics are recreated per visit. Shared character and original street textures are cached, with a fixed texture set rather than a growing cache per visit. No GPU-memory benchmark is claimed.

ChapterModel extends OpeningModel to preserve the original puzzle contracts. It owns room travel, chapter milestones, hazard clocks, and memory/ending/death sequences. The trolley warns for 2.5 seconds and moves at 210 units/s; water warns for 2.5 seconds and rises at 35 units/s. The lower shelter uses the shared floorAt staircase geometry and vertical camera following.

SaveStore writes a version-2 envelope (`{ version: 2, checkpoint }`) under the new chapter key; the internal checkpoint retains the compatible opening fields plus room, marks, and safe floor height. Validation reconstructs safe floor positions and moves unfinished encounter saves to their entrance. During danger or a sequence, snapshot returns the last safe checkpoint. Legacy finished means photo examined, never chapter complete. The old save key is not overwritten by chapter play.

The HTML interface is retained for keyboard-accessible controls and dialogs. No React dependency is needed for this scope. The UI controller remains larger than the individual systems; split it further if journal/menu features grow.

The build is static and does not add a service worker or hosting account. No desktop engine port, multiplayer, backend, or cloud save is included.

Death is a model event carrying a typed cause. The model enters a terminal-for-this-attempt death sequence and stops advancing until retry() is called. AppController owns the death dialog, keyboard focus, non-dismissal on Escape, and title navigation. retry() accepts only the dead state and restores the last safe checkpoint through the normal start/room lifecycle. Death is not persisted as a resumable checkpoint.
