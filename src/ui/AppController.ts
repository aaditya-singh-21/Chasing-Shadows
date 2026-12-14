import type { ChapterModel as OpeningModel } from '../core/ChapterModel.ts';
import type { GameEvent, SaveData } from '../core/types.ts';
import type { OpeningScene } from '../scenes/OpeningScene.ts';
import { ACCESS, NOTES } from '../data/opening.ts';
import { employeePortraitSVG } from '../art/ChapterDetails.ts';
import { photographSVG } from '../art/photograph.ts';
import { Soundscape } from '../systems/Soundscape.ts';
import { SaveStore, SETTINGS_KEY, notesFromFlags } from '../systems/SaveStore.ts';
import { ui, type DialogId } from './dom.ts';
import { CHAPTER_TWO_NOTES } from '../core/ChapterTwo.ts';
import { detailViews, envelopeArt } from '../art/ClueCloseups.ts';
import { HOME_NOTES, DEPARTURE_NOTE, REPAIR_INFERENCE } from '../data/home.ts';

const DETAIL_CAPTIONS = { height: 'homeHeight', places: 'homePlaces', chair: 'homeChair' } as const;

export class AppController {
  private readonly sound = new Soundscape();
  private readonly store = new SaveStore();
  private readonly model: OpeningModel;
  private readonly scene: OpeningScene;
  private subtitleUntil = 0;
  private saveUntil = 0;
  private photoStage = 0;
  private helpReturn: DialogId | null = null;
  private lastLocation = '';
  private lastObjective = '';
  private lastCue = '';
  private lastChapter = '';
  private showWholeSequence = false;
  private accessFeedbackUntil = 0;
  private switchingDialogs = false;

  constructor(model: OpeningModel, scene: OpeningScene) {
    this.model = model;
    this.scene = scene;
    model.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    try {
      const preferences: unknown = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null');
      if (
        preferences &&
        typeof preferences === 'object' &&
        'reduced' in preferences &&
        typeof preferences.reduced === 'boolean'
      )
        model.reducedMotion = preferences.reduced;
    } catch {
      /* Use the system setting when storage is unavailable. */
    }
    ui('begin-button').disabled = true;
    ui('continue-button').disabled = true;
    ui('continue-button').hidden = !this.store.checkpoint;
    scene.onReady = () => {
      ui('begin-button').disabled = false;
      ui('continue-button').disabled = false;
    };
    scene.onFrame = () => this.update();
    model.events.on((event) => this.handle(event));
    this.bind();
  }

  private handle(event: GameEvent): void {
    switch (event.type) {
      case 'sound':
        this.sound.play(event.value);
        break;
      case 'say': {
        const span = document.createElement('span');
        span.textContent = event.value.text;
        ui('subtitle').replaceChildren(span);
        this.subtitleUntil = this.model.time + event.value.seconds;
        break;
      }
      case 'save':
      case 'autosave':
        this.save(event.value, event.type === 'save');
        break;
      case 'note':
        ui('journal-dot').hidden = false;
        ui('screen-reader-status').textContent =
          `Journal updated: ${NOTES[event.value].title.replace(/[.!?]+$/, '')}.`;
        break;
      case 'puzzle':
        this.puzzle(event.value);
        break;
      case 'sequence':
        this.accessFeedbackUntil = 0;
        this.updateSequence();
        break;
      case 'sequence-wrong':
        this.accessFeedbackUntil = this.model.time + 2;
        this.updateSequence();
        break;
      case 'identity':
        this.photoStage = 2;
        ui('photograph').innerHTML = employeePortraitSVG();
        ui('photograph').classList.remove('remembering');
        ui('photograph').setAttribute(
          'aria-label',
          'Employee of the Month. Portrait of Thomas, with his coat and amber scarf.',
        );
        ui('photo-title').textContent = 'Thomas. That is my name.';
        ui('photo-description').textContent =
          'City Transit Authority · Employee of the Month · THOMAS · Maintenance, Terminus 07. The face and scarf match mine.';
        this.setPhotoButton('Remember my name');
        this.openDialog('photo-dialog');
        break;
      case 'photo':
        this.openPhoto();
        break;
      case 'death': {
        const copy = {
          gallery: 'The gallery roof collapsed on you.',
          trolley: 'The maintenance trolley caught you.',
          flood: this.model.marks.has('flood')
            ? 'You fell into the flooded stairwell.'
            : 'The rising water overtook you.',
          unknown: 'You could not make it through.',
        };
        ui('death-reason').textContent = copy[event.value];
        ui('death-checkpoint').textContent =
          this.model.room === 'shelter-lower'
            ? this.model.marks.has('flood')
              ? 'Restart on the dry upper stair landing. Your discoveries are safe.'
              : 'Restart at the dry lower-shelter entrance. Your memory of Daniel is safe.'
            : this.model.room === 'service-passage'
              ? this.model.marks.has('trolley')
                ? 'Restart beyond the rail buffer. Your discoveries are safe.'
                : 'Restart at the service-passage entrance, before the trolley moves.'
              : this.model.room === 'gallery'
                ? 'Restart at the quiet gallery entrance. The utility latch stays open and your discoveries are safe.'
                : 'Restart from your last safe checkpoint.';
        this.save(this.model.snapshot(), false);
        this.openDialog('death-dialog');
        ui('retry-button').focus();
        break;
      }
      case 'chapter-end':
        ui('next-chapter').hidden = this.model.marks.has('chapterTwoStarted');
        this.openDialog('ending-dialog');
        break;
      case 'inspect-detail': {
        const key = event.value;
        const detail = detailViews[key];
        this.inspect(
          detail.title,
          detail.art,
          key === 'catch' ? CHAPTER_TWO_NOTES.bracedCatch! : HOME_NOTES[DETAIL_CAPTIONS[key]]!,
        );
        break;
      }
      case 'family-paper': {
        if (event.value === 'envelope') {
          const ready = this.model.marks.has('graceMemory');
          this.inspect(
            'The cream envelope',
            envelopeArt,
            ready
              ? 'The flap is unsealed. There’s a card inside.'
              : 'The paper box looks familiar. I should look at the planning table downstairs.',
            ready,
          );
          break;
        }
        const invitation = event.value === 'invitation';
        ui('paper-dialog').classList.toggle('sketch-paper', !invitation);
        ui('paper-title').textContent = invitation ? 'Thomas & Grace' : 'The way across';
        ui('paper-inscription').textContent = invitation
          ? 'Please join us to celebrate our wedding'
          : DEPARTURE_NOTE;
        ui('paper-caption').textContent = invitation
          ? 'A printer’s proof. In the margin, two pencilled ticks beside our names. We were going to be married. Grace… my fiancée.'
          : this.model.marks.has('departure')
            ? REPAIR_INFERENCE
            : this.model.marks.has('bracedCatch')
              ? 'A pencil line runs from the rear landing to the iron rail. The stair catch is circled twice.'
              : 'She drew the broken stair catch. I should look at the mounting on the rear landing.';
        ui('route-trace').hidden =
          invitation || this.model.marks.has('departure') || !this.model.marks.has('bracedCatch');
        this.openDialog('paper-dialog');
        break;
      }
      case 'canal-ending':
        this.openDialog('canal-dialog');
        break;
      case 'room':
        this.scene.clearInput();
        break;
      case 'start':
        break;
    }
  }

  private inspect(title: string, art: string, caption: string, envelope = false): void {
    ui('detail-title').textContent = title;
    ui('detail-art').innerHTML = art;
    ui('detail-caption').textContent = caption;
    ui('open-envelope').hidden = !envelope;
    this.openDialog('detail-dialog');
  }

  private save(checkpoint: SaveData, announce: boolean): void {
    this.store.write(checkpoint);
    if (announce) {
      ui('save-indicator').textContent = this.store.available
        ? '◇  DISCOVERY SAVED'
        : 'Save unavailable · keep this tab open';
      this.saveUntil = this.model.time + (this.store.available ? 3 : 5);
    }
    ui('continue-button').hidden = false;
  }

  private begin(resume = false): void {
    this.helpReturn = null;
    this.closeDialogs();
    ui('title-screen').hidden = true;
    ui('game-hud').hidden = false;
    ui('pause-button').hidden = false;
    ui('touch-controls').hidden = false;
    ui('lamp-controls').hidden = true;
    ui('panel-controls').hidden = true;
    this.model.start(resume ? this.store.checkpoint : null);
    this.save(this.model.snapshot(), false);
    this.lastLocation = '';
    this.lastObjective = '';
    ui('journal-dot').hidden = true;
    this.scene.clearInput();
    ui('world').focus({ preventScroll: true });
    this.sound.suspend(false);
    if (
      resume &&
      this.model.marks.has('chapterComplete') &&
      !this.model.marks.has('chapterTwoStarted')
    ) {
      ui('next-chapter').hidden = false;
      this.openDialog('ending-dialog');
    }
  }

  private closeDialogs(): void {
    this.switchingDialogs = true;
    document
      .querySelectorAll<HTMLDialogElement>('dialog[open]')
      .forEach((dialog) => dialog.close());
    this.switchingDialogs = false;
  }
  private openDialog(id: DialogId): void {
    this.scene.clearInput();
    this.model.paused = true;
    ui('interaction').hidden = true;
    this.sound.suspend(true);
    this.closeDialogs();
    ui(id).showModal();
  }
  private pause(): void {
    if (!this.model.started || this.model.inTitle || document.querySelector('dialog[open]')) return;
    this.save(this.model.snapshot(), false);
    ui('checkpoint-note').textContent = this.store.available
      ? 'Progress saved on this device.'
      : 'Browser storage is unavailable. Keep this tab open to retain progress.';
    this.openDialog('pause-dialog');
  }

  private journal(): void {
    const entries = ui('journal-entries');
    entries.replaceChildren();
    const ids = this.model.started
      ? this.model.notes
      : this.store.checkpoint
        ? notesFromFlags(this.store.checkpoint.flags)
        : (['waking'] as const);
    ids.forEach((id, index) => {
      const entry = document.createElement('article');
      entry.className = 'journal-entry';
      const number = document.createElement('span');
      number.className = 'entry-number';
      number.textContent = `${String(index + 1).padStart(2, '0')} / ${id === 'waking' ? 'THE TERMINUS' : 'A DISCOVERY'}`;
      const title = document.createElement('h3');
      title.textContent = NOTES[id].title;
      const text = document.createElement('p');
      text.textContent = NOTES[id].text;
      entry.append(number, title, text);
      entries.append(entry);
    });
    const chapterNotes: Record<string, string> = {
      ...CHAPTER_TWO_NOTES,
      ...HOME_NOTES,
      identity:
        'Thomas · Maintenance. Employee of the Month. The portrait has my face and scarf. I know my name.',
      brother:
        'Daniel is my younger brother. I remember mending his bag while he insisted he could carry it.',
      trolley:
        'I reached the safe side of the track. The arrestor stands between the trolley and the shelter.',
      flood: 'The lower shelter flooded. I reached the upper landing.',
      chapterComplete: 'I found Daniel in the rest room. My brother is dead.',
      courtyard: 'A repaired water pump. The same mark as the workshop tools.',
      suitcase: 'A dark red mark on the suitcase handle.',
    };
    for (const [id, text] of Object.entries(chapterNotes))
      if (this.model.marks.has(id)) {
        const entry = document.createElement('article');
        entry.className = 'journal-entry';
        const title = document.createElement('h3');
        title.textContent =
          id === 'engaged'
            ? 'The invitation'
            : id === 'departure'
              ? 'Her pencil sketch'
              : id === 'chapterTwoComplete'
                ? 'The long way'
                : id === 'graceMemory'
                  ? 'A memory of Grace'
                  : id === 'chapterComplete'
                    ? 'Daniel'
                    : id === 'brother'
                      ? 'My brother'
                      : 'A fragment';
        const copy = document.createElement('p');
        copy.textContent = text;
        if (id === 'graceMemory' || id === 'departure') copy.style.whiteSpace = 'pre-line';
        entry.append(title, copy);
        entries.append(entry);
      }
    ui('journal-dot').hidden = true;
    this.openDialog('journal-dialog');
  }

  private showHelp(from: DialogId | null = null): void {
    this.helpReturn = from;
    ui('reduced-motion').checked = this.model.reducedMotion;
    this.openDialog('help-dialog');
  }
  private updateSequence(): void {
    ui('sequence-progress').setAttribute(
      'aria-label',
      `${this.model.access.input.length} of 4 gestures entered`,
    );
    [...ui('sequence-progress').children].forEach((dot, index) =>
      dot.classList.toggle('filled', index < this.model.access.input.length),
    );
  }

  private puzzle(mode: 'lamp' | 'panel' | null): void {
    ui('lamp-controls').hidden = mode !== 'lamp';
    ui('panel-controls').hidden = mode !== 'panel';
    ui('interaction').hidden = true;
    this.scene.clearInput();
    if (mode === 'lamp') {
      ui('lamp-slider').min = String(this.model.activeLamp.tuning.min);
      ui('lamp-slider').max = String(this.model.activeLamp.tuning.max);
      ui('lamp-slider').value = String(this.model.activeLamp.x);
      ui('lamp-copy').textContent = this.model.lampSolved
        ? 'The latch is open. You can still move the light.'
        : 'Bring your shadow’s hand to the shadow of the latch.';
      ui('lamp-slider').focus({ preventScroll: true });
    } else if (mode === 'panel') {
      this.showWholeSequence = false;
      this.accessFeedbackUntil = 0;
      this.lastCue = '';
      this.updateSequence();
      ui('show-sequence').textContent = 'Show the whole rhythm';
      document
        .querySelector<HTMLButtonElement>('[data-symbol="0"]')
        ?.focus({ preventScroll: true });
    } else ui('world').focus({ preventScroll: true });
  }

  private openPhoto(): void {
    this.photoStage = 0;
    ui('photograph').innerHTML = photographSVG();
    ui('photograph').classList.remove('remembering');
    ui('photograph').setAttribute(
      'aria-label',
      'An old staff photograph: four transit workers. One wears your distinctive scarf and coat, with its torn cuff.',
    );
    ui('photo-title').textContent = 'You were here before.';
    ui('photo-description').textContent =
      'The same scarf. The same torn cuff. You are standing among people you don’t remember.';
    this.setPhotoButton('Look closer');
    this.openDialog('photo-dialog');
    ui('photo-dialog').scrollTop = 0;
  }
  private setPhotoButton(text: string): void {
    const label = ui('photo-next').querySelector('[data-label]');
    if (label) label.textContent = text;
  }

  private async toggleSound(): Promise<void> {
    const enabled = await this.sound.toggle();
    ui('sound-button').classList.toggle('sound-on', enabled);
    ui('sound-button').setAttribute('aria-label', enabled ? 'Mute sound' : 'Enable sound');
    ui('sound-button').setAttribute('aria-pressed', String(enabled));
    if (enabled) this.sound.suspend(this.model.paused);
  }
  private async fullscreen(): Promise<void> {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await ui('game-shell').requestFullscreen();
    } catch {
      this.model.say('Fullscreen is unavailable here. You can still play in this window.');
    }
  }

  private bind(): void {
    ui('next-chapter').addEventListener('click', () => {
      if (this.model.chapterTwo.begin()) {
        this.closeDialogs();
        this.model.paused = false;
        this.sound.suspend(false);
        ui('world').focus({ preventScroll: true });
      }
    });
    ui('death-dialog').addEventListener('cancel', (event) => event.preventDefault());
    ui('retry-button').addEventListener('click', () => {
      if (this.model.sequence !== 'death') return;
      this.closeDialogs();
      if (this.model.retry()) {
        this.scene.clearInput();
        this.sound.suspend(false);
        ui('world').focus({ preventScroll: true });
      }
    });
    ui('death-menu').addEventListener('click', () => ui('menu-button').click());

    document.getElementById('ending-journal')?.addEventListener('click', () => this.journal());
    document
      .getElementById('ending-menu')
      ?.addEventListener('click', () => ui('menu-button').click());
    const m = this.model;
    ui('begin-button').addEventListener('click', () => this.begin());
    ui('continue-button').addEventListener('click', () => this.begin(true));
    ui('sound-button').addEventListener('click', () => {
      void this.toggleSound();
    });
    ui('fullscreen-button').addEventListener('click', () => {
      void this.fullscreen();
    });
    document.addEventListener('fullscreenchange', () =>
      ui('fullscreen-button').setAttribute(
        'aria-label',
        document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen',
      ),
    );
    ui('pause-button').addEventListener('click', () => this.pause());
    ui('home-link').addEventListener('click', (event) => {
      event.preventDefault();
      this.pause();
    });
    ui('title-controls').addEventListener('click', () => this.showHelp());
    ui('help-button').addEventListener('click', () => this.showHelp('pause-dialog'));
    ui('journal-button').addEventListener('click', () => this.journal());
    ui('pause-journal').addEventListener('click', () => this.journal());
    ui('interaction').addEventListener('click', () => m.interact());
    ui('menu-button').addEventListener('click', () => {
      this.save(m.snapshot(), false);
      this.helpReturn = null;
      this.closeDialogs();
      m.paused = true;
      m.inTitle = true;
      this.scene.clearInput();
      ui('title-screen').hidden = false;
      ui('game-hud').hidden = true;
      ui('pause-button').hidden = true;
      ui('touch-controls').hidden = true;
      ui('lamp-controls').hidden = true;
      ui('panel-controls').hidden = true;
      ui('begin-button').focus();
    });
    ui('lamp-slider').addEventListener('input', () => m.setLamp(Number(ui('lamp-slider').value)));
    ui('lamp-power').addEventListener('click', () => m.toggleLamp());
    ui('leave-lamp').addEventListener('click', () => m.leavePuzzle());
    ui('leave-panel').addEventListener('click', () => m.leavePuzzle());
    document
      .querySelectorAll<HTMLButtonElement>('[data-symbol]')
      .forEach((button) =>
        button.addEventListener('click', () => m.enterSymbol(Number(button.dataset.symbol))),
      );
    ui('show-sequence').addEventListener('click', () => {
      this.showWholeSequence = !this.showWholeSequence;
      ui('show-sequence').textContent = this.showWholeSequence
        ? 'Watch the shadow again'
        : 'Show the whole rhythm';
    });
    ui('reduced-motion').addEventListener('change', () => {
      m.reducedMotion = ui('reduced-motion').checked;
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({ reduced: m.reducedMotion }));
      } catch {
        /* Session settings still apply. */
      }
    });
    document
      .querySelectorAll<HTMLButtonElement>('[data-close]')
      .forEach((button) =>
        button.addEventListener('click', () => button.closest('dialog')?.close()),
      );
    document.querySelectorAll<HTMLDialogElement>('dialog').forEach((dialog) =>
      dialog.addEventListener('close', () => {
        if (this.switchingDialogs || document.querySelector('dialog[open]')) return;
        if (dialog.id === 'help-dialog' && this.helpReturn) {
          const previous = this.helpReturn;
          this.helpReturn = null;
          this.openDialog(previous);
          return;
        }
        m.paused = !m.started || m.inTitle || m.sequence === 'death';
        this.sound.suspend(m.paused);
        if (!m.paused) ui('world').focus({ preventScroll: true });
      }),
    );
    ui('open-envelope').addEventListener('click', () => m.chapterTwo.home.openEnvelope());
    ui('canal-menu').addEventListener('click', () => ui('menu-button').click());
    ui('route-trace').addEventListener('click', () => {
      if (m.chapterTwo.home.traceRoute()) {
        ui('paper-caption').textContent = REPAIR_INFERENCE;
        ui('route-trace').hidden = true;
        ui('paper-dialog').querySelector<HTMLButtonElement>('[data-close]')?.focus();
      }
    });
    ui('photo-next').addEventListener('click', () => {
      if (this.photoStage === 2) {
        ui('photo-dialog').close();
        return;
      }
      if (this.photoStage === 0) {
        this.photoStage = 1;
        ui('photograph').classList.add('remembering');
        ui('photograph').setAttribute(
          'aria-label',
          'Your shadow’s hand reaches across the photograph to the person beside you.',
        );
        ui('photo-title').textContent = 'It doesn’t reach for you.';
        ui('photo-description').textContent =
          'Its hand settles on the person beside you. You don’t recognise them. Your shadow does.';
        this.setPhotoButton('Remember this');
        this.sound.play('unease');
      } else {
        m.finish();
        ui('photo-dialog').close();
      }
    });
    ui('keep-exploring').addEventListener('click', () => ui('ending-dialog').close());
    ui('replay-button').addEventListener('click', () => this.begin());
    window.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]'))
        return;
      const key = event.key.toLowerCase();
      if (key === 'escape') {
        event.preventDefault();
        this.pause();
      }
      if (key === 'm' && !event.repeat) {
        event.preventDefault();
        void this.toggleSound();
      }
      if (key === 'f' && !event.repeat) {
        event.preventDefault();
        void this.fullscreen();
      }
      if (!m.started || m.paused || m.inTitle) return;
      if (key === 'j' && !event.repeat) {
        event.preventDefault();
        this.journal();
      }
      if (key === 'e' && !event.repeat) {
        event.preventDefault();
        m.interact();
      }
      if (key === 'l' && m.mode === 'lamp' && !event.repeat) {
        event.preventDefault();
        m.toggleLamp();
      }
      if (m.mode === 'panel' && ['1', '2', '3'].includes(key) && !event.repeat) {
        event.preventDefault();
        m.enterSymbol(Number(key) - 1);
      }
    });
    window.addEventListener('blur', () => {
      this.scene.clearInput();
      this.pause();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.scene.clearInput();
        this.pause();
      }
    });
    document.querySelectorAll<HTMLButtonElement>('[data-hold]').forEach((button) => {
      const direction = button.dataset.hold === 'left' ? 'left' : 'right';
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.scene.controls?.setHold(direction, true);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
        button.addEventListener(type, () => this.scene.controls?.setHold(direction, false));
    });
    document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((button) => {
      button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        if (button.dataset.action === 'jump') {
          button.setPointerCapture(event.pointerId);
          this.scene.controls?.jump(true);
        } else m.interact();
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
        button.addEventListener(type, () => {
          if (button.dataset.action === 'jump') this.scene.controls?.jump(false);
        });
    });
  }

  private update(): void {
    const m = this.model;
    if (!m.started || m.inTitle) return;
    const chapter = m.marks.has('chapterTwoStarted') ? '02 CHAPTER TWO' : '01 THE LAST STOP';
    if (chapter !== this.lastChapter) {
      this.lastChapter = chapter;
      ui('chapter-marker').textContent = chapter;
    }
    if (this.lastLocation !== m.location) {
      this.lastLocation = m.location;
      ui('location').textContent = m.location;
    }
    if (this.lastObjective !== m.objective) {
      this.lastObjective = m.objective;
      ui('objective').textContent = m.objective;
    }
    const interaction = m.interaction;
    ui('interaction').hidden = !interaction;
    if (interaction) ui('interaction-label').textContent = interaction.label;
    ui('subtitle').classList.toggle(
      'visible',
      m.time < this.subtitleUntil && !m.paused && m.mode === 'walk',
    );
    ui('save-indicator').classList.toggle('visible', m.time < this.saveUntil);
    if (m.mode === 'lamp') {
      ui('lamp-slider').value = String(Math.round(m.activeLamp.x));
      ui('lamp-power').textContent = m.activeLamp.on ? 'Switch light off' : 'Switch light on';
      ui('lamp-power').setAttribute('aria-pressed', String(m.activeLamp.on));
      const blocked = m.room === 'utility' && !m.chapterTwo.screenOpen;
      const status =
        blocked && m.activeLamp.on
          ? 'The maintenance screen blocks the shadow. Step away and roll it up.'
          : !m.activeLamp.on
            ? 'The light is off.'
            : m.lampSolved
              ? 'The latch stays open. The shadow still follows the light.'
              : m.activeLamp.distance(m.player.x) < 25
                ? 'Hold the light. It’s reaching…'
                : m.activeLamp.distance(m.player.x) < 80
                  ? 'Almost. A little further.'
                  : 'The shadows are apart.';
      if (ui('lamp-status').textContent !== status) ui('lamp-status').textContent = status;
      ui('alignment-fill').style.width = `${m.activeLamp.alignment * 100}%`;
    }
    if (m.mode === 'panel') {
      const index = Math.floor(m.access.time / ACCESS.beatSeconds) % 7,
        symbol = ACCESS.sequence[index];
      const cue =
        m.time < this.accessFeedbackUntil
          ? 'The rhythm slips away. Watch once more.'
          : this.showWholeSequence
            ? '○ Circle · △ Triangle · │ Line · ○ Circle'
            : symbol === undefined
              ? 'A pause. Then it begins again.'
              : `${index + 1} / 4 · ${['○', '│', '△'][symbol]} ${ACCESS.symbols[symbol]}`;
      if (this.lastCue !== cue) {
        this.lastCue = cue;
        ui('sequence-cue').textContent = cue;
      }
      document
        .querySelectorAll<HTMLButtonElement>('[data-symbol]')
        .forEach((button) =>
          button.classList.toggle(
            'cue',
            !this.showWholeSequence && Number(button.dataset.symbol) === symbol,
          ),
        );
    }
  }
}
