/** Authored home positions and a single pause-safe memory clock; no new physics system. */
export const HOME = {
  frontX: 120,
  rearX: 2180,
  placesX: 650,
  heightX: 350,
  chairX: 1050,
  tableX: 1400,
  upperX: 1830,
  memoryCenter: 1470,
  thomasX: 1350,
  graceX: 1640,
  floor: 700,
} as const;
export const UPSTAIRS = { stairs: 125, window: 540, invitation: 965, note: 1280 } as const;
export const CANAL_TURN_X = 480;
export const DEPARTURE_NOTE =
  'The courtyard wall has split. I braced the stair catch. Trying the canal footpath for a way across. — Grace';
export const REPAIR_INFERENCE =
  'The bracket spans the broken wall. The striped cloth underneath looks like the scrap Grace folded under the chair. She may have made it out. I don’t know what happened to her afterward.';
export const GRACE_MEMORY_SECONDS = 24;
export const GRACE_MEMORY_BEATS = [
  { at: 0, seconds: 2, text: 'The chair. A moment comes back.' },
  {
    at: 2,
    seconds: 5.5,
    text: 'Grace: “You’ve fixed that chair three times. Sit down before it becomes a career.”',
  },
  { at: 7.5, seconds: 2.5, text: 'Thomas: “It still wobbles.”' },
  { at: 10, seconds: 4, text: 'Grace: “There. Now it doesn’t. Come and look.”' },
  {
    at: 14,
    seconds: 7,
    text: 'Grace: “The long way. I like the water. You can survive ten minutes without repairing something.”',
  },
  { at: 21, seconds: 3, text: 'Grace. That’s her name.' },
] as const;
export const HOME_NOTES: Record<string, string> = {
  homeEntered:
    'No. 14. The entry rail, the kitchen, the places at the table. This was my family home.',
  homePlaces:
    'Mum and Dad. Have they been back? The empty places do not tell me what happened to them.',
  homeHeight:
    'Pencilled height marks on the door frame. Daniel’s marks kept climbing. Mine stopped first.',
  homeChair:
    'A chair with an old repair, and then another beside it. I kept finding things to mend here.',
  frontOpen:
    'I unbolted the front door from inside. The same door on Mercer Street. My shadow started the old knock, then stopped: it was already open. No answer came.',
  engaged: 'The printer’s proof names us both. Grace is my fiancée. We were going to marry.',
  departure: DEPARTURE_NOTE + '\n\n' + REPAIR_INFERENCE,
  chapterTwoComplete:
    'At the iron rail I found the turn on her sketch. I chose the canal footpath.',
  graceMemory:
    'Grace. I remember her name, and this ordinary moment together. I do not know where she is now.\n\n' +
    GRACE_MEMORY_BEATS.slice(1, -1)
      .map((b) => b.text)
      .join('\n\n'),
};
