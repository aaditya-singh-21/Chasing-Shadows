import { MEMORY_DURATION, MEMORY_BEATS } from '../data/memory.ts';
import { OpeningModel } from './OpeningModel.ts';
import type { DeathCause, Flag, Interaction, RoomId, SaveData } from './types.ts';
import { ROOMS, floorAt, FLOOD, TROLLEY, GALLERY } from '../data/rooms.ts';
import { trolleyPosition } from '../systems/TrolleyRun.ts';
import { validateSave } from '../systems/SaveStore.ts';
import { ChapterTwo } from './ChapterTwo.ts';

export class ChapterModel extends OpeningModel {
  readonly chapterTwo = new ChapterTwo(this);
  get activeLamp() {
    return this.room === 'utility' ? this.chapterTwo.lamp : this.lamp;
  }
  get lampSolved(): boolean {
    return this.room === 'utility' ? this.marks.has('utilityLatch') : this.flags.gateOpen;
  }
  room: RoomId = 'street';
  marks = new Set<string>();
  hazardTime = -1;
  sequenceTime = 0;
  sequence: 'memory' | 'ending' | 'death' | 'farewell' | 'grace-memory' | null = null;
  private safe: SaveData | null = null;
  private trolleyCoastTime = -1;
  get trolleyX(): number {
    if (this.marks.has('trolley') && this.trolleyCoastTime < 0) return TROLLEY.stopX;
    return trolleyPosition(this.trolleyCoastTime >= 0 ? this.trolleyCoastTime : this.hazardTime);
  }
  get waterY(): number {
    return this.marks.has('flood')
      ? FLOOD.settledY
      : Math.max(FLOOD.settledY, 1430 - Math.max(0, this.hazardTime - 2.5) * 35);
  }
  get danger(): boolean {
    return (
      this.hazardTime >= 0 ||
      this.trolleyCoastTime >= 0 ||
      (this.room === 'shelter-lower' && this.marks.has('flood'))
    );
  }
  private raw(): SaveData {
    return {
      ...super.snapshot(),
      x: this.player.x,
      chapter: {
        room: this.room,
        y: this.player.y,
        marks: [...this.marks],
        utility: {
          lampX: this.chapterTwo.lamp.x,
          lampOn: this.chapterTwo.lamp.on,
          screenOpen: this.chapterTwo.screenOpen,
        },
      },
    };
  }
  checkpoint(): void {
    this.safe = this.raw();
    this.events.emit({ type: 'save', value: this.safe });
  }
  override snapshot(): SaveData {
    return this.danger || this.sequence ? (this.safe ?? this.raw()) : this.raw();
  }
  override start(raw: unknown = null): void {
    const save = validateSave(raw);
    this.room = save?.chapter?.room ?? 'street';
    this.marks = new Set(save?.chapter?.marks ?? []);
    this.hazardTime = -1;
    this.chapterTwo.resetEncounter();
    this.trolleyCoastTime = -1;
    this.sequence = null;
    this.sequenceTime = 0;
    this.chapterTwo.lamp.x = save?.chapter?.utility?.lampX ?? this.chapterTwo.lamp.tuning.initial;
    this.chapterTwo.lamp.on = save?.chapter?.utility?.lampOn !== false;
    this.chapterTwo.lamp.alignment = 0;
    this.chapterTwo.screenOpen = save?.chapter?.utility?.screenOpen === true;
    super.start(save);
    this.player.y = save?.chapter?.y ?? floorAt(this.room, this.player.x);
    this.safe = this.raw();
    this.events.emit({ type: 'room' });
  }
  travel(room: RoomId, x: number): void {
    if (this.mode !== 'walk') this.leavePuzzle();
    if (this.room === 'gallery' && room === 'utility' && this.hazardTime >= 0)
      this.say('Back inside. The utility room is clear.', 5);
    // Reaching the upper room already establishes escape, including older room saves.
    if (this.room === 'shelter-rest' && room === 'shelter-lower') this.marks.add('flood');
    this.room = room;
    this.player = { x, y: floorAt(room, x), vx: 0, vy: 0, grounded: true, facing: 1 };
    this.walkTarget = null;
    this.mode = 'walk';
    this.hazardTime = -1;
    this.chapterTwo.resetEncounter();
    this.trolleyCoastTime = -1;
    this.shadow.reset(x);
    this.events.emit({ type: 'room' });
    this.checkpoint();
  }
  override setLamp(x: number): void {
    if (this.room !== 'utility') {
      super.setLamp(x);
      return;
    }
    if (this.mode === 'lamp' && !this.paused) this.chapterTwo.lamp.move(x);
  }
  override toggleLamp(): void {
    if (this.room !== 'utility') {
      super.toggleLamp();
      return;
    }
    if (this.mode !== 'lamp' || this.paused) return;
    this.chapterTwo.lamp.on = !this.chapterTwo.lamp.on;
    this.events.emit({ type: 'sound', value: 'switch' });
  }
  override leavePuzzle(): void {
    this.chapterTwo.lamp.alignment = 0;
    super.leavePuzzle();
  }
  private mark(id: string, text: string): void {
    if (this.marks.has(id)) return;
    this.marks.add(id);
    this.say(text, 7);
    this.checkpoint();
  }
  override get interaction(): Interaction | null {
    if (this.sequence || this.paused || !this.started || !this.player.grounded) return null;
    if (this.chapterTwo.galleryContact) return null;
    if (this.room === 'shelter-lower' && this.marks.has('flood') && this.player.y >= FLOOD.settledY)
      return null;
    if (this.mode !== 'walk') return super.interaction;
    const x = this.player.x;
    const continuation = this.chapterTwo.interaction;
    if (continuation) return continuation;
    const door = ROOMS[this.room].doors.find(
      (d) =>
        Math.abs(d.x - x) < 100 &&
        (!d.requires || this.marks.has(d.requires) || this.flags[d.requires as Flag]),
    );
    if (door) return { id: 'travel', label: door.label };
    if (
      (this.room === 'street' && Math.abs(x - 5920) < 150) ||
      (this.room === 'workshop' && Math.abs(x - 500) < 150)
    )
      return { id: 'identity', label: 'Read Employee of the Month — Thomas' };
    if (this.room === 'workshop' && Math.abs(x - 1250) < 140)
      return {
        id: 'power',
        label: this.marks.has('power') ? 'Service power restored' : 'Restore service power',
      };
    if (this.room === 'workshop' && Math.abs(x - 700) < 140)
      return { id: 'photo', label: 'Examine staff photograph' };
    return this.room === 'street' ? super.interaction : null;
  }
  override interact(): void {
    if (this.sequence || this.paused) return;
    if (this.room !== 'street' && this.mode !== 'walk') {
      this.leavePuzzle();
      return;
    }
    const target = this.interaction;
    if (target && this.chapterTwo.interact(target.id)) return;
    if (target?.id === 'travel') {
      const door = ROOMS[this.room].doors.find(
        (d) =>
          Math.abs(d.x - this.player.x) < 100 &&
          (!d.requires || this.marks.has(d.requires) || this.flags[d.requires as Flag]),
      );
      if (!door) return;
      if (this.room === 'shelter-hall' && door.to === 'street') this.marks.add('shortcut');
      this.travel(door.to, door.spawn);
      return;
    }
    if (target?.id === 'identity') {
      this.mark('identity', 'THOMAS. Employee of the Month. The man in the portrait… that is me.');
      this.events.emit({ type: 'identity' });
      return;
    }
    if (target?.id === 'power') {
      this.mark('power', 'Emergency supply restored. The service route is open.');
      return;
    }
    if (target?.id === 'photo') {
      this.events.emit({ type: 'photo' });
      return;
    }
    super.interact();
  }
  override finish(): void {
    super.finish();
    this.mark('photoExamined', 'The shadow reaches for the woman beside me. It remembers her.');
  }
  retry(): boolean {
    if (this.sequence !== 'death' || !this.safe) return false;
    this.start(this.safe);
    return true;
  }
  die(cause: DeathCause = 'unknown'): void {
    if (this.sequence) return;
    this.sequence = 'death';
    this.sequenceTime = 0;
    this.walkTarget = null;
    this.say('');
    this.events.emit({ type: 'death', value: cause });
  }
  override update(dt: number, axis = 0): void {
    if (this.paused || !this.started || this.inTitle) return;
    if (this.sequence === 'death') return;
    dt = Math.min(dt, 0.05);
    if (this.chapterTwo.update(dt, axis)) return;
    if (this.sequence) {
      this.time += dt;
      const previous = this.sequenceTime;
      this.sequenceTime += dt;
      if (this.sequence === 'memory')
        for (const beat of MEMORY_BEATS)
          if (previous < beat.at && this.sequenceTime >= beat.at) this.say(beat.text, 4);
      if (this.sequence === 'memory' && this.sequenceTime > MEMORY_DURATION) {
        this.sequence = null;
        this.mark('brother', 'Daniel. My younger brother. I remember him.');
      } else if (this.sequence === 'ending' && this.sequenceTime > 9) {
        this.sequence = null;
        this.mark('chapterComplete', 'Daniel is dead. My brother is dead.');
        this.events.emit({ type: 'chapter-end' });
      }
      return;
    }
    if (this.room === 'street') {
      if (this.player.x > 620 && !this.marks.has('suitcase'))
        this.mark('suitcase', 'A dark red mark on the handle. Is that blood?');
      super.update(dt, axis);
      if (this.player.x > 5750 && this.player.x < 6100)
        this.mark('identity', 'THOMAS. Employee of the Month. My face, my scarf… that is my name.');
      if (this.player.x > 6240 && !this.marks.has('road-end'))
        this.mark(
          'road-end',
          'The passage ends in rubble. The maintenance workshop may have another way through.',
        );
      return;
    }
    this.time += dt;
    const x = this.player.x;
    this.shadow.state.x = x + 70;
    this.shadow.state.y = this.player.y;
    this.shadow.state.facing = this.player.facing;
    if (this.room === 'service-passage' && this.trolleyCoastTime >= 0) {
      this.trolleyCoastTime += dt;
      if (this.trolleyX >= TROLLEY.stopX) {
        this.trolleyCoastTime = -1;
        this.events.emit({ type: 'sound', value: 'gate' });
      } else if (
        Math.abs(x - this.trolleyX) < TROLLEY.halfLength + TROLLEY.collisionMargin &&
        this.player.y > TROLLEY.topY
      )
        this.die('trolley');
    }
    if (this.room === 'workshop' && x > 350)
      this.mark('identity', 'Employee of the Month: THOMAS. My face, my scarf… that is my name.');
    if (this.room === 'courtyard' && x > 600)
      this.mark(
        'courtyard',
        'A repaired pump. The same little mark as the tools in the workshop. Someone cared for this place.',
      );
    if (this.room === 'shelter-hall' && x > 650 && !this.marks.has('brother')) {
      this.sequence = 'memory';
      this.sequenceTime = 0;
      this.walkTarget = null;
      this.say(MEMORY_BEATS[0].text, 3);
    }
    if (this.room === 'service-passage' && !this.marks.has('trolley')) {
      if (x > TROLLEY.triggerX && this.hazardTime < 0) {
        this.hazardTime = 0;
        this.say(
          'The brake cable is slipping. Run! Jump the cable guards. Shelter beyond the buffer!',
        );
        this.events.emit({ type: 'sound', value: 'gate' });
      }
      if (this.hazardTime >= 0) this.hazardTime += dt;
      if (x > TROLLEY.safeX) {
        this.trolleyCoastTime = this.hazardTime;
        this.hazardTime = -1;
        this.mark(
          'trolley',
          'Clear of the track. The arresting buffer protects the shelter doorway.',
        );
      } else if (
        this.hazardTime > TROLLEY.warningSeconds &&
        Math.abs(x - this.trolleyX) < TROLLEY.halfLength + TROLLEY.collisionMargin &&
        this.player.y > TROLLEY.topY
      )
        this.die('trolley');
    }
    if (this.room === 'shelter-lower' && !this.marks.has('flood')) {
      if (x > 420 && this.hazardTime < 0) {
        this.hazardTime = 0;
        this.say('The pipe is giving way. Take the rising steps!');
        this.events.emit({ type: 'sound', value: 'gate' });
      }
      if (this.hazardTime >= 0) this.hazardTime += dt;
      if (x > 1600 && this.player.y < 920) {
        this.hazardTime = -1;
        this.mark('flood', 'Above the water. A rest room at the top.');
      } else if (this.hazardTime > 2.5 && this.waterY < this.player.y - 20) this.die('flood');
    }
    if (this.room === 'shelter-lower' && this.marks.has('flood') && this.player.y >= FLOOD.settledY)
      this.die('flood');
    if (
      this.room === 'shelter-rest' &&
      x > 820 &&
      !this.marks.has('chapterComplete') &&
      this.marks.has('brother')
    ) {
      this.sequence = 'ending';
      this.sequenceTime = 0;
      this.walkTarget = null;
      this.say('Daniel. No… not you.', 9);
    }
  }
  override get location(): string {
    return this.room === 'street'
      ? this.player.x > 5280
        ? 'MERCER STREET · TRANSIT FORECOURT'
        : super.location
      : ROOMS[this.room].title;
  }
  override get objective(): string {
    if (this.sequence === 'grace-memory') return 'A memory of home.';
    if (this.marks.has('chapterTwoComplete'))
      return 'Chapter Two complete. Revisit the neighbourhood.';
    if (this.marks.has('departure')) {
      if (this.room === 'residential-lane')
        return 'Walk to the canal rail left of the bicycle alcove.';
      if (this.room === 'apartment' || this.room === 'utility' || this.room === 'gallery')
        return 'Go left through the service rooms to the residential lane.';
      return 'Return through No. 14’s rear landing to the residential lane.';
    }
    if (this.room === 'upstairs')
      return this.marks.has('engaged')
        ? 'Unfold the sketch on the writing shelf.'
        : this.marks.has('graceMemory')
          ? 'Examine the cream envelope on the cutting table.'
          : 'The paper box looks familiar. Visit the planning table downstairs.';
    if (this.room === 'home')
      return this.marks.has('graceMemory')
        ? 'Grace. I remember her. Explore the house and look toward the upper landing.'
        : 'Explore the family home. Look at the planning table.';
    if (this.marks.has('chapterTwoStarted') && this.marks.has('stairsLowered')) {
      if (this.room === 'street')
        return 'No. 14 is here. The courtyard service stairs reach its rear landing.';
      if (this.room === 'courtyard')
        return 'Climb the service stairs to No. 14, or return to Mercer Street.';
    }
    if (this.room === 'gallery')
      return this.marks.has('galleryEscaped')
        ? this.marks.has('stairsLowered')
          ? 'No. 14. Explore the rear landing or return through the courtyard.'
          : 'Examine the repaired catch and lower the courtyard stairs.'
        : this.hazardTime >= 0
          ? this.player.x >= GALLERY.safeX
            ? 'The alcove holds. Keep clear while the roof settles.'
            : 'Run right. Jump the beams. Reach the stone doorway.'
          : 'Cross the gallery. Watch the damaged canopy.';
    if (this.room === 'residential-lane')
      return 'Find another way to No. 14. Try the apartment service entrance.';
    if (this.room === 'apartment')
      return 'The upper connection is broken. Look for the utility door below.';
    if (this.room === 'utility')
      return this.marks.has('utilityLatch')
        ? 'The gallery latch is open. Enter through the far door.'
        : 'Roll away the screen. Use the light to reach the gallery latch.';
    if (this.room === 'shelter-rest' && this.marks.has('chapterTwoStarted'))
      return this.marks.has('farewell')
        ? 'Take the upper exit. Look for home.'
        : 'Stay with Daniel. Cover him before leaving.';
    const objectives: Partial<Record<RoomId, string>> = {
      workshop: 'Look for something familiar. Restore service power.',
      'service-passage': this.marks.has('trolley')
        ? 'Clear of the track. Enter the shelter beyond the arrestor.'
        : this.hazardTime >= 0
          ? 'Run right. Jump the cable guards and reach the shelter.'
          : 'Follow the inspection path. Watch the trolley’s brake cable.',
      'shelter-hall': this.marks.has('brother')
        ? 'Find a way through the lower shelter.'
        : 'Look at the photograph under the lamp.',
      'shelter-lower': this.marks.has('flood')
        ? 'The lower stairs are flooded. Stay on the dry landing or return to the rest room.'
        : 'Take the rising steps. Stay above the water.',
      'shelter-rest': this.marks.has('chapterComplete')
        ? 'Daniel. My brother.'
        : 'Approach the emergency cot.',
      courtyard: 'Explore the courtyard passage.',
    };
    return objectives[this.room] ?? super.objective;
  }
}
