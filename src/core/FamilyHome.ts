import type { ChapterModel } from './ChapterModel.ts';
import type { Interaction } from './types.ts';
import {
  HOME,
  UPSTAIRS,
  HOME_NOTES,
  GRACE_MEMORY_BEATS,
  GRACE_MEMORY_SECONDS,
} from '../data/home.ts';

/** Quiet household discoveries and memory rules; sprites and dialogs live elsewhere. */
export class FamilyHome {
  private model: ChapterModel;
  private frontRecall = -1;
  constructor(model: ChapterModel) {
    this.model = model;
  }
  reset(): void {
    this.frontRecall = -1;
  }
  get interaction(): Interaction | null {
    const m = this.model;
    const x = m.player.x;
    if (m.room === 'upstairs') {
      if (Math.abs(x - UPSTAIRS.window) < 95)
        return {
          id: 'curtain',
          label: m.marks.has('curtainOpen') ? 'Draw the curtain closed' : 'Pull back the curtain',
        };
      if (Math.abs(x - UPSTAIRS.invitation) < 105)
        return {
          id: 'invitation',
          label: m.marks.has('engaged')
            ? 'Read the wedding proof again'
            : 'Examine the cream envelope',
        };
      if (Math.abs(x - UPSTAIRS.note) < 105)
        return { id: 'departure-note', label: 'Unfold the pencil sketch' };
      return null;
    }
    if (m.room !== 'home') return null;
    if (Math.abs(x - HOME.frontX) < 100 && !m.marks.has('frontOpen'))
      return { id: 'home-front', label: 'Unbolt the front door' };
    if (Math.abs(x - HOME.heightX) < 75)
      return { id: 'home-height', label: 'Read the height marks' };
    if (Math.abs(x - HOME.placesX) < 100)
      return { id: 'home-places', label: 'Look at the familiar table places' };
    if (Math.abs(x - HOME.chairX) < 80)
      return { id: 'home-chair', label: 'Examine the repaired chair' };
    if (Math.abs(x - HOME.tableX) < 120)
      return {
        id: 'grace-memory',
        label: m.marks.has('graceMemory')
          ? 'Recall the table memory'
          : 'Look at the planning table',
      };
    return null;
  }
  private discover(id: string, caption = HOME_NOTES[id]!): void {
    const m = this.model;
    if (!m.marks.has(id)) {
      m.marks.add(id);
      m.checkpoint();
    }
    m.say(caption, 8);
  }
  interact(id: string): boolean {
    const m = this.model;
    switch (id) {
      case 'home-front':
        this.discover('frontOpen', 'The same door, from this side. Already open. No answer.');
        this.frontRecall = 0;
        m.events.emit({ type: 'sound', value: 'door' });
        return true;
      case 'home-height':
        this.discover('homeHeight', '');
        m.events.emit({ type: 'inspect-detail', value: 'height' });
        return true;
      case 'home-places':
        this.discover('homePlaces', '');
        m.events.emit({ type: 'inspect-detail', value: 'places' });
        return true;
      case 'home-chair':
        this.discover('homeChair', '');
        m.events.emit({ type: 'inspect-detail', value: 'chair' });
        return true;
      case 'curtain':
        if (m.marks.has('curtainOpen')) m.marks.delete('curtainOpen');
        else m.marks.add('curtainOpen');
        m.checkpoint();
        m.say(
          m.marks.has('curtainOpen')
            ? 'Beyond the rooftops, a strip of water. Closer than it looked from the street.'
            : 'The light narrows to a seam.',
        );
        return true;
      case 'invitation':
        m.events.emit({
          type: 'family-paper',
          value: m.marks.has('engaged') ? 'invitation' : 'envelope',
        });
        return true;
      case 'departure-note':
        if (!m.marks.has('engaged'))
          m.say(
            'A folded sheet from the paper box. I should look at the envelope on the cutting table first.',
          );
        else m.events.emit({ type: 'family-paper', value: 'note' });
        return true;
      case 'grace-memory':
        m.checkpoint();
        m.sequence = 'grace-memory';
        m.sequenceTime = 0;
        m.walkTarget = null;
        m.say(GRACE_MEMORY_BEATS[0].text, GRACE_MEMORY_BEATS[0].seconds);
        return true;
      default:
        return false;
    }
  }
  openEnvelope(): void {
    const m = this.model;
    if (
      m.room !== 'upstairs' ||
      Math.abs(m.player.x - UPSTAIRS.invitation) >= 105 ||
      !m.marks.has('graceMemory')
    )
      return;
    this.discover('engaged', '');
    m.events.emit({ type: 'family-paper', value: 'invitation' });
  }
  traceRoute(): boolean {
    const m = this.model;
    if (
      m.room !== 'upstairs' ||
      Math.abs(m.player.x - UPSTAIRS.note) >= 105 ||
      !m.marks.has('engaged') ||
      !m.marks.has('bracedCatch')
    )
      return false;
    this.discover('departure', 'She may have made it out of here. The canal path. I can try that.');
    return true;
  }
  update(dt: number): boolean {
    const m = this.model;
    if (m.room !== 'home' && m.room !== 'upstairs') return false;
    m.time += dt;
    if (m.sequence === 'grace-memory') {
      const before = m.sequenceTime;
      m.sequenceTime += dt;
      for (const beat of GRACE_MEMORY_BEATS)
        if (before < beat.at && m.sequenceTime >= beat.at) m.say(beat.text, beat.seconds);
      if (m.sequenceTime >= GRACE_MEMORY_SECONDS) {
        m.sequence = null;
        m.marks.add('graceMemory');
        m.checkpoint();
        m.say('Grace. That’s her name. I remember this. I don’t know where she is now.', 8);
      }
      return true;
    }
    m.shadow.state.x = m.player.x + 70;
    m.shadow.state.y = m.player.y;
    m.shadow.state.facing = m.player.facing;
    m.shadow.state.mode = 'follow';
    if (m.room === 'upstairs') {
      if (m.marks.has('engaged') && Math.abs(m.player.x - UPSTAIRS.invitation) < 100) {
        m.shadow.state.mode = 'reach';
        m.shadow.state.x = UPSTAIRS.invitation - 90;
      }
      return true;
    }
    if (!m.marks.has('homeEntered'))
      this.discover('homeEntered', 'The entry rail. The kitchen. Home.');
    if (Math.abs(m.player.x - HOME.placesX) < 85 && !m.marks.has('homePlaces'))
      this.discover('homePlaces', 'Mum and Dad. Have they been back?');
    if (this.frontRecall >= 0) {
      this.frontRecall += dt;
      if (this.frontRecall < 1.8 && m.player.x < 300) {
        m.shadow.state.mode = 'knock';
        m.shadow.state.x = HOME.frontX + 40;
        m.shadow.state.facing = -1;
        m.shadow.state.timer = this.frontRecall;
      } else this.frontRecall = -1;
    }
    return true;
  }
}
