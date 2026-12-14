import type { ChapterModel } from './ChapterModel.ts';
import type { Interaction } from './types.ts';
import { LampPuzzle } from '../systems/Puzzles.ts';
import { UTILITY_LAMP, UTILITY_SCREEN, GALLERY } from '../data/rooms.ts';
import { CANAL_TURN_X } from '../data/home.ts';
import { FamilyHome } from './FamilyHome.ts';

export const FAREWELL_SECONDS = 6;
export const CHAPTER_TWO_NOTES: Record<string, string> = {
  farewell:
    'I covered Daniel with the blanket. My shadow offered him a hand, then stopped. It saw what I saw.',
  homeLead:
    'No. 14 on Mercer Street. Home. Mum and Dad might have gone back there. The upper shelter exit leads to the lane behind the block.',
  laneAlcove:
    'A repaired bicycle carrier. An old maintenance tag with my name. I used to look after things here.',
  laneBlocked:
    'The rear approach to No. 14 has fallen away. The apartment service entrance goes around the damage.',
  oldRoute:
    'The shadow tried the old upper connection. The walkway is gone. Memory cannot put it back. There is a utility door below.',
  apartmentAlcove:
    'A chair waiting for a new rung. A place set for a meal. Ordinary things left unfinished.',
  utilityLatch:
    'The maintenance screen cut off the light. With it rolled away, the shadow reached the gallery latch. It caught open.',
  galleryEscaped:
    'The canopy came down behind me. The stone alcove held. The floor is intact; the gallery is safe to cross now.',
  bracedCatch:
    'The courtyard wall split through the stair mounting. A bracket crosses the fracture, with patterned cloth packed into the broken edge. Someone braced it after the damage. I cannot tell who, or when.',
  stairsLowered:
    'The braced catch held. I lowered the service stairs to the same courtyard behind No. 14. I can return to Mercer Street this way.',
};

/** Pure continuation rules. Rendering and dialog ownership stay outside this module. */
export class ChapterTwo {
  readonly home: FamilyHome;
  readonly lamp = new LampPuzzle(UTILITY_LAMP);
  screenOpen = false;
  private settleTime = -1;
  private settleFrom = 0;
  private readonly model: ChapterModel;
  constructor(model: ChapterModel) {
    this.model = model;
    this.home = new FamilyHome(model);
  }
  resetEncounter(): void {
    this.home.reset();
    this.settleTime = -1;
    this.settleFrom = 0;
  }
  get galleryFront(): number {
    if (this.model.marks.has('galleryEscaped')) return GALLERY.stopX;
    if (this.settleTime >= 0)
      return (
        this.settleFrom +
        (GALLERY.stopX - this.settleFrom) * Math.min(1, this.settleTime / GALLERY.settleSeconds)
      );
    return Math.min(
      GALLERY.stopX,
      GALLERY.startX + Math.max(0, this.model.hazardTime - GALLERY.warningSeconds) * GALLERY.speed,
    );
  }
  get galleryContact(): boolean {
    const m = this.model;
    return (
      m.room === 'gallery' &&
      !m.marks.has('galleryEscaped') &&
      m.hazardTime > GALLERY.warningSeconds &&
      m.player.x - 14 <= this.galleryFront
    );
  }

  begin(): boolean {
    const m = this.model;
    if (!m.started || m.inTitle || m.sequence || !m.marks.has('chapterComplete')) return false;
    if (m.marks.has('chapterTwoStarted')) return false;
    m.marks.add('chapterTwoStarted');
    m.travel('shelter-rest', 800);
    m.say('Daniel. I cannot leave you like this.', 7);
    return true;
  }

  get interaction(): Interaction | null {
    const m = this.model;
    if (!m.marks.has('chapterTwoStarted')) return null;
    const home = this.home.interaction;
    if (home) return home;
    if (m.room === 'shelter-rest' && !m.marks.has('farewell') && Math.abs(m.player.x - 980) < 200)
      return { id: 'farewell', label: 'Cover Daniel' };
    if (m.room === 'residential-lane' && Math.abs(m.player.x - CANAL_TURN_X) < 90)
      return {
        id: 'canal-turn',
        label: m.marks.has('chapterTwoComplete')
          ? 'Revisit the chapter ending'
          : 'Look down the canal footpath',
      };
    if (m.room === 'residential-lane' && m.player.x > 1710)
      return { id: 'lane-look', label: 'Look toward No. 14' };
    if (m.room === 'utility') {
      if (Math.abs(m.player.x - UTILITY_SCREEN.handleX) < 85)
        return {
          id: 'utility-screen',
          label: this.screenOpen ? 'Lower maintenance screen' : 'Roll up maintenance screen',
        };
      if (m.player.x > UTILITY_LAMP.interactLeft && m.player.x < UTILITY_LAMP.interactRight)
        return { id: 'utility-lamp', label: 'Adjust service lamp' };
      if (m.player.x > 1550 && !m.marks.has('utilityLatch'))
        return {
          id: 'gallery-look',
          label: m.marks.has('utilityLatch')
            ? 'Look through the gallery door'
            : 'Examine the high gallery latch',
        };
    }
    if (m.room === 'gallery' && m.marks.has('galleryEscaped')) {
      if (!m.marks.has('stairsLowered') && Math.abs(m.player.x - GALLERY.stairsX) < 100)
        return { id: 'landing-catch', label: 'Lower the service stairs' };
      if (Math.abs(m.player.x - GALLERY.catchX) < 65)
        return { id: 'landing-catch', label: 'Examine the braced stair catch' };
    }
    return null;
  }

  interact(id: string): boolean {
    const m = this.model;
    if (this.home.interact(id)) return true;
    if (id === 'farewell') {
      m.checkpoint();
      m.sequence = 'farewell';
      m.sequenceTime = 0;
      m.walkTarget = null;
      m.say('');
      return true;
    }
    if (id === 'canal-turn') {
      if (m.marks.has('chapterTwoComplete')) m.events.emit({ type: 'canal-ending' });
      else m.say('Past the iron rail, steps wind down to the water.');
      return true;
    }
    if (id === 'lane-look') {
      this.discover('laneBlocked');
      m.say(CHAPTER_TWO_NOTES.laneBlocked!, 8);
      return true;
    }
    if (id === 'utility-screen') {
      this.screenOpen = !this.screenOpen;
      m.checkpoint();
      m.events.emit({ type: 'sound', value: 'switch' });
      m.say(
        this.screenOpen ? 'The latch is in the light now.' : 'The screen cuts off the projection.',
      );
      return true;
    }
    if (id === 'utility-lamp') {
      m.mode = 'approach-lamp';
      m.walkTarget = UTILITY_LAMP.standX;
      return true;
    }
    if (id === 'gallery-look') {
      if (!m.marks.has('utilityLatch')) {
        m.say(
          'The high latch holds the door. Its shadow falls across the wall. The screen is in the way.',
          8,
        );
        return true;
      }
      return true;
    }
    if (id === 'landing-catch') {
      this.discover('bracedCatch');
      if (Math.abs(m.player.x - GALLERY.stairsX) < 100 && !m.marks.has('stairsLowered')) {
        this.discover('stairsLowered');
        m.events.emit({ type: 'sound', value: 'gate' });
      } else m.events.emit({ type: 'inspect-detail', value: 'catch' });
      return true;
    }
    return false;
  }

  private updateGallery(dt: number): void {
    const m = this.model;
    if (m.marks.has('galleryEscaped')) {
      if (m.player.x > GALLERY.catchX - 110) this.discover('bracedCatch');
      return;
    }
    if (m.player.x > GALLERY.triggerX && m.hazardTime < 0) {
      m.hazardTime = 0;
      m.say('The roof is coming down. Run right — jump the fallen beams! The stone doorway!', 9);
      m.events.emit({ type: 'sound', value: 'gate' });
    }
    if (m.hazardTime < 0) return;
    m.hazardTime += dt;
    if (this.galleryContact) {
      m.die('gallery');
      return;
    }
    if (
      m.player.x >= GALLERY.safeX &&
      m.player.grounded &&
      Math.abs(m.player.y - 700) < 2 &&
      this.settleTime < 0
    ) {
      this.settleFrom = this.galleryFront;
      this.settleTime = 0;
      m.say('The stonework is holding. Stay clear while the canopy falls.', 5);
    }
    if (this.settleTime >= 0) {
      this.settleTime += dt;
      if (this.galleryContact) {
        m.die('gallery');
        return;
      }
      if (
        this.settleTime >= GALLERY.settleSeconds &&
        m.player.grounded &&
        m.player.x >= GALLERY.safeX &&
        Math.abs(m.player.y - 700) < 2
      ) {
        m.hazardTime = -1;
        this.discover('galleryEscaped');
        m.events.emit({ type: 'sound', value: 'gate' });
      }
    }
  }

  private discover(id: string): void {
    const m = this.model;
    if (m.marks.has(id)) return;
    m.marks.add(id);
    m.checkpoint();
    m.say(CHAPTER_TWO_NOTES[id]!, 8);
  }

  update(dt: number, axis = 0): boolean {
    const m = this.model;
    if (this.home.update(dt)) return true;
    if (m.sequence === 'farewell') {
      m.time += dt;
      m.sequenceTime += dt;
      m.shadow.state.mode = m.sequenceTime < 3 ? 'reach' : 'linger';
      m.shadow.state.x = 1080;
      m.shadow.state.y = 700;
      if (m.sequenceTime >= FAREWELL_SECONDS) {
        m.sequence = null;
        m.marks.add('farewell');
        m.marks.add('homeLead');
        m.checkpoint();
        m.say('That door on Mercer. No. 14. Home. They might have gone home.', 9);
      }
      return true;
    }
    if (
      m.room !== 'residential-lane' &&
      m.room !== 'apartment' &&
      m.room !== 'utility' &&
      m.room !== 'gallery'
    )
      return false;
    m.time += dt;
    m.shadow.state.x = m.player.x + 70;
    m.shadow.state.y = m.player.y;
    m.shadow.state.facing = m.player.facing;
    m.shadow.state.mode = 'follow';
    if (m.room === 'gallery') this.updateGallery(dt);
    if (m.room === 'residential-lane') {
      if (
        m.marks.has('departure') &&
        !m.marks.has('chapterTwoComplete') &&
        m.player.grounded &&
        Math.abs(m.player.x - CANAL_TURN_X) < 78
      ) {
        m.walkTarget = null;
        m.marks.add('chapterTwoComplete');
        m.checkpoint();
        m.events.emit({ type: 'canal-ending' });
        return true;
      }
      if (m.player.x > 700 && m.player.x < 1000) this.discover('laneAlcove');
      if (m.player.x > 1680) this.discover('laneBlocked');
    }
    if (m.room === 'apartment') {
      if (m.player.x > 260 && m.player.x < 340) this.discover('apartmentAlcove');
      if (m.player.x > 1060 && m.player.y <= 540) this.discover('oldRoute');
      if (m.player.x > 970 && !m.marks.has('utilityLatch')) {
        m.shadow.state.x = 1190;
        m.shadow.state.y = 520;
        m.shadow.state.mode = m.marks.has('oldRoute') ? 'linger' : 'knock';
      }
    }
    if (m.room === 'utility') {
      if (
        m.mode === 'approach-lamp' &&
        Math.abs(m.player.x - UTILITY_LAMP.standX) < 8 &&
        m.player.grounded
      ) {
        m.mode = 'lamp';
        m.walkTarget = null;
        m.events.emit({ type: 'puzzle', value: 'lamp' });
      }
      if (m.mode === 'lamp') {
        this.lamp.move(this.lamp.x + axis * dt * UTILITY_LAMP.speed);
        m.shadow.state.mode = 'project';
        m.shadow.state.x = this.screenOpen
          ? this.lamp.projection(m.player.x)
          : UTILITY_SCREEN.x - 30;
        if (this.lamp.update(dt, m.player.x, m.marks.has('utilityLatch'), !this.screenOpen)) {
          this.discover('utilityLatch');
          m.leavePuzzle();
          m.events.emit({ type: 'sound', value: 'gate' });
        }
      }
    }
    return true;
  }
}
