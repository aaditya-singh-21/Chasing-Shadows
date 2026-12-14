# Opening design: The Last Stop

Chapter Two ending, 2026-11-21: the upstairs papers can be reopened. Closing the sketch before tracing it leaves the decision available. Its route refers to the existing rear landing, apartments and lane. Walking to the iron rail after tracing opens the full-screen Chapter Two Complete card. Returning to title and continuing preserves the completed world.

Chapter Two continuation, 2026-11-17: the home ground floor is now enterable from the rear landing, with a separately unbolted front-door loop to the original Mercer Street facade. Quiet family places, height marks and a repaired chair add domestic life without casualty proof. The planning table offers a pause-safe 24-second Grace memory, recovering her name and showing her humour and canal-walk preference. A journal transcript and replay remain available; unfinished reloads restore the safe pre-memory state. There is no new threat, engagement reveal or current-survival claim. The upper stairwell is the development boundary; see [chapter-two-sequence.md](chapter-two-sequence.md).

Service-passage refinement, 2026-11-09: the environmental pursuit uses a loaded maintenance trolley on a recessed rail bed beside the inspection path. Steel ribs, pipework, vents and darker wall bays frame two existing low cable-guard jump obstacles. The shelter doorway sits beyond a visible arrestor and the end of the rails. Keep this a physical service trolley with no driver/creature, not a new passenger train or catastrophe explanation.

The same 2.5-second warning precedes a gradual release toward the existing 210-unit/s cruising speed. Wheel rotation follows distance; small body jolts stop under pause and are omitted with reduced ambient motion. During the warning, the service camera eases slightly toward the trolley, then follows the escape forward. Reaching the safe side records escape but no longer teleports the trolley to its final position: it continues toward the sand drag and settles against the arrestor. A player backtracking into it while it is still moving can die and retry from the safe exit checkpoint. Leaving/reloading after escape restores its stable parked aftermath. The original pre-encounter checkpoint and intentional E doorway entry are retained.

Rest-room refinement, 2026-11-09: Daniel's room now uses cached shelter illustration with high cold windows, a half-drawn curtain, worn surfaces, linen shelves and a warm pool around the cot. The left door deliberately returns to the dry upper landing of the existing flooded stairwell; the right upper exit still requires the farewell. The stair door is available before Daniel's body discovery as well as afterward. Returning does not drain the water or rerun the original rising-water encounter. Stepping/falling into the settled water opens YOU DIED, with Try again restoring the upper landing and preserving discoveries/farewell. The submerged lower-hall exit cannot be used to escape water death. Checkpoints while revisiting the flooded stairwell retain the last safe entry rather than an airborne/wet position.

2026-11-08 implementation update: Chapter One's body discovery remains its endpoint. A new explicit continuation action starts Chapter Two in the rest room, where covering Daniel leads to a residential-lane slice. The full chapter is not complete. See [chapter-two-design.md](chapter-two-design.md) and [verification.md](verification.md); statements below describing the farewell as future work predate this slice.

The farewell's cloth begins folded at the foot of the cot. Thomas bends toward it, guides the raised edge across Daniel, lets the folds fall over his outline and the mattress edge, then steps back. The six-second authored action and the shadow's changing response pause with gameplay. Its final drape persists on return/reload, while interruption reloads the folded pre-action state. This replaces the original expanding rectangular cover without changing story progression or save format.

## Narrative contract

An abandoned city, an amnesiac protagonist, and a shadow that retains traces of their former self. The opening establishes familiarity and attachment. It does not establish guilt, explain the disappearance, or identify the person the protagonist previously wanted to save.

The accepted direction is an identity mystery: the player gradually suspects who they used to be. The protagonist is Thomas; the woman in the photograph is Grace, his fiancée. The catastrophe killed the other citizens, including Thomas's family. Thomas and Grace survived by luck and are separated; evidence that she is alive will guide later exploration. These truths are author knowledge, not information disclosed by the current opening. The shadow's unfinished rescue intention remains the working larger premise; the final ending is undecided. Keep survival simple rather than inventing a special protection mechanism. See [story-and-world.md](story-and-world.md) for confirmed decisions and proposed progression.

The expanded Chapter One follows local leads without a known final destination and ends on proof that Thomas's younger brother died; the brother's body may be shown. It does not end on a live response or proof of Grace's survival. Thomas's parents' deaths are discovered individually later. His shadow is a part of his conscience formed from old memories, not an informed guide to the catastrophe's aftermath. The photograph is now a mid-chapter discovery. Chapter completion is separate and occurs after Daniel’s body scene.

Thomas recovers part of his identity, including his name and recognition of his younger brother, before the body discovery. Finding the brother confirms his death rather than suddenly revealing Thomas's entire identity. The approved expansion also includes survival/pursuit gameplay with death returning to the last checkpoint, prioritizing story and gameplay over difficulty. The chapter now implements an unstable trolley and rising water, safe checkpoint recovery, and the quiet body discovery.

## Visual direction

Side-scrolling 2D with a shallow, layered city. Muted blue-grey distance, olive stone and plaster, pale tiles, and restrained amber light. The protagonist has a coat, scarf, and torn cuff that can be recognised in the photograph. Human proportions are simplified for readable silhouettes. The shadow is larger and darker, with matching features but independent gestures.

This is original code-drawn prototype artwork. The reference to Hollow Knight informs readable silhouettes, layered depth, and exploration; its characters, world, assets, and combat system are not reproduced.

## Original opening sequence (retained within Chapter One)

| Space                | Player action                            | Shadow behaviour                                        | New information                                                 |
| -------------------- | ---------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------- |
| Tram 07              | Walk, jump a suitcase, open the door     | Follows movement with a small stylised delay            | People appear to have left belongings behind                    |
| Platform             | Walk beneath station lights              | Remains behind and turns its head independently         | It can act without the player                                   |
| Station shutter      | Slide a lamp along a bounded rail        | Projection extends, then reaches for the latch's shadow | It can affect a physical latch through its shadow               |
| Mercer Street        | Traverse boxes and approach No. 14       | Knocks twice, waits, then knocks once; repeats          | It has a personal attachment to this place                      |
| Maintenance entrance | Watch and repeat four gestures           | Demonstrates Circle, Triangle, Line, Circle             | It knows a restricted access routine                            |
| Maintenance room     | Examine a staff photograph in two stages | Reaches toward the person beside the protagonist        | The protagonist worked here; someone else matters to the shadow |

The location/objective HUD gives direction without explaining the shadow's identity. Short first-person captions describe the protagonist's observations. A journal preserves discoveries. Puzzles have no damage or time pressure.

The suitcase teaches jumping and now has a small reddish/blood-like mark that Thomas notices automatically during passage, without an inspection prompt. Its abandonment needs no explanation beyond the catastrophe. A personal connection to the brother through a repair or remembered gesture remains proposed. See the story record for details and implementation boundaries.

## Mechanics

Movement uses Phaser Arcade Physics, controlled acceleration and braking, variable-height jumps, buffered jumping, a small coyote window, and collision against a flat floor and three authored obstacles. Closed doors/shutters block progression. Mouse walking follows a destination until obstructed or overridden by directional input.

The shadow is a separate actor with follow, linger, project, reach, knock, and code poses. Its interactions are authored; environmental lighting is not a universal physical shadow simulation.

The lamp has a constrained range. Its position controls the shadow projection. The player walks to its operating position and must align the projection within a tolerance for 1.35 seconds. Breaking alignment or switching the light off drains progress. The gate animates open before it can be crossed. After solving, the shutter stays latched open and the lamp remains movable and switchable. Its position and power persist through checkpoint restores.

The access panel repeats four gestures with a pause between cycles. Wrong input clears the attempt and gives visible feedback. A text cue accompanies each gesture, and an optional full-rhythm hint remains available. The earlier knock cannot leave the demonstration offscreen when entering this puzzle. The panel can be revisited after unlocking to recall the rhythm without duplicating discoveries.

## Scope and next decisions

Chapter One is complete as a playable prototype, with a satisfactory full playthrough reported by the user on 2026-11-08. The approved continuation is documented in [chapter-two-design.md](chapter-two-design.md). Its planned quiet farewell begins after Daniel's discovery; it is not yet playable and does not add Grace's survival evidence to Chapter One. Chapter Two's exact level sequence still needs design.

See the [detailed playable-sequence draft](chapter-two-sequence.md) for a proposed continuation action, farewell, route, and discoveries. Its execution details remain under review; this does not alter the implemented opening or its ending.

The slice uses TypeScript, Phaser, and Vite for browser-first development. It tests readability, movement, the relationship with the shadow, and the two interactions. Static website deployment is supported by the build, while hosting and offline service-worker caching are outside this migration.

Evaluate with human playtests before expanding:

- Do players notice the first independent movement without being told what it means?
- Does the lamp interaction communicate a rule they can explain afterward?
- Does the knock create attachment or curiosity?
- Does the photograph make them ask who the other person is?
- Are jumping and travel helping the mood, and how long does an unaided run take?

The approved expansion direction includes selected enterable buildings, traversable interiors, and connecting routes while preserving side-scrolling movement. The seven-room implementation includes the workshop, courtyard loop, shelter shortcut, service passage, lower shelter, and rest room. Proposed routes and their save/state requirements are described in [story-and-world.md](story-and-world.md).

Further work should also follow playtest observations: refine character art/animation, tune atmosphere and sound, measure target-device performance, and adjust traversal/pacing. Combat, branching endings, a fully open city, and the catastrophe's exact explanation remain outside this opening.

### Chapter review refinements (2026-10-30)

Walking right past the unlocked workshop stays on Mercer Street. Only E/the interaction button enters the building; the forecourt remains explorable through to the rubble barrier. The main shelter service route still goes through the workshop. An Employee of the Month portrait names Thomas in both the forecourt and workshop, with a readable close-up interaction. The automatic observation remains available without opening a dialog.

Daniel’s memory is now an 18-second sequence: recognition, handle repair, objection, bag handoff, and departure with timed captions. It pauses with gameplay and records completion once. Daniel has a brown-coat sheet and the rest-room body is purpose-painted horizontally, supported by bedding and a pillow, with a slack arm and dried blood. No new explanation for his death or Grace’s fate is added.

### Death and retry (2026-10-30)

Death freezes the failed encounter and opens an explicit YOU DIED screen with its cause, a checkpoint explanation, Try again, and Return to title. The player chooses when to retry; there is no automatic respawn timer. Escape cannot dismiss the death screen into a dead game state. Returning to title preserves the pre-encounter save; Continue starts there safely. Earlier journal discoveries remain intact.
