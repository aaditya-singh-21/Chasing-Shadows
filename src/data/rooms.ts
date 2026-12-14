import type { RoomId } from '../core/types.ts';
import { HOME, UPSTAIRS } from './home.ts';
export interface Door {
  x: number;
  to: RoomId;
  spawn: number;
  label: string;
  requires?: string;
}
export interface Room {
  width: number;
  floor: number;
  title: string;
  doors: Door[];
}
export const FLOOD = { settledY: 930, landingX: 1660 } as const;
export const ROOMS: Record<RoomId, Room> = {
  street: {
    width: 6620,
    floor: 700,
    title: 'Mercer Street',
    doors: [
      { x: 5100, to: 'workshop', spawn: 180, label: 'Enter workshop', requires: 'panelOpen' },
      { x: 3980, to: 'shelter-hall', spawn: 180, label: 'Enter shelter', requires: 'shortcut' },
      { x: 4480, to: 'courtyard', spawn: 160, label: 'Enter courtyard' },
      { x: 4850, to: 'courtyard', spawn: 1400, label: 'Take courtyard passage' },
      { x: 4320, to: 'home', spawn: 220, label: 'Enter No. 14', requires: 'frontOpen' },
    ],
  },
  workshop: {
    width: 1800,
    floor: 700,
    title: 'Maintenance workshop',
    doors: [
      { x: 100, to: 'street', spawn: 5010, label: 'Return to street' },
      {
        x: 1600,
        to: 'service-passage',
        spawn: 300,
        label: 'Enter service passage',
        requires: 'power',
      },
    ],
  },
  'service-passage': {
    width: 2900,
    floor: 700,
    title: 'Shelter service passage',
    doors: [
      { x: 100, to: 'workshop', spawn: 1500, label: 'Return to workshop' },
      { x: 2650, to: 'shelter-hall', spawn: 300, label: 'Enter shelter' },
    ],
  },
  'shelter-hall': {
    width: 1800,
    floor: 700,
    title: 'Station shelter · hall',
    doors: [
      { x: 100, to: 'street', spawn: 3980, label: 'Unbolt front door / return outside' },
      {
        x: 1600,
        to: 'shelter-lower',
        spawn: 200,
        label: 'Enter lower shelter',
        requires: 'brother',
      },
    ],
  },
  'shelter-lower': {
    width: 1900,
    floor: 1300,
    title: 'Station shelter · utilities',
    doors: [
      { x: 100, to: 'shelter-hall', spawn: 1500, label: 'Return upstairs' },
      { x: 1720, to: 'shelter-rest', spawn: 180, label: 'Enter upper rest room' },
    ],
  },
  'shelter-rest': {
    width: 1500,
    floor: 700,
    title: 'Station shelter · rest room',
    doors: [
      { x: 100, to: 'shelter-lower', spawn: FLOOD.landingX, label: 'Return to stair landing' },
      {
        x: 1370,
        to: 'residential-lane',
        spawn: 180,
        label: 'Leave through upper exit',
        requires: 'farewell',
      },
    ],
  },
  'residential-lane': {
    width: 1900,
    floor: 700,
    title: 'Residential lane · behind Mercer Street',
    doors: [
      { x: 100, to: 'shelter-rest', spawn: 1260, label: 'Return to Daniel' },
      {
        x: 1510,
        to: 'apartment',
        spawn: 180,
        label: 'Enter apartment stair hall',
        requires: 'farewell',
      },
    ],
  },
  apartment: {
    width: 1500,
    floor: 700,
    title: 'Mercer apartments · stair hall',
    doors: [
      { x: 100, to: 'residential-lane', spawn: 1410, label: 'Return to the lane' },
      { x: 470, to: 'utility', spawn: 180, label: 'Enter communal utility room' },
    ],
  },
  utility: {
    width: 1800,
    floor: 700,
    title: 'Mercer apartments · communal utility',
    doors: [
      { x: 100, to: 'apartment', spawn: 450, label: 'Return to stair hall' },
      {
        x: 1630,
        to: 'gallery',
        spawn: 200,
        label: 'Enter covered gallery',
        requires: 'utilityLatch',
      },
    ],
  },
  gallery: {
    width: 2700,
    floor: 700,
    title: 'Covered gallery · No. 14 rear approach',
    doors: [
      {
        x: 2490,
        to: 'home',
        spawn: 2070,
        label: 'Enter the family home',
        requires: 'galleryEscaped',
      },
      { x: 100, to: 'utility', spawn: 1530, label: 'Return to utility room' },
      {
        x: 2200,
        to: 'courtyard',
        spawn: 1120,
        label: 'Descend the service stairs',
        requires: 'stairsLowered',
      },
    ],
  },
  upstairs: {
    width: 1536,
    floor: HOME.floor,
    title: 'No. 14 · upstairs workroom',
    doors: [{ x: UPSTAIRS.stairs, to: 'home', spawn: HOME.upperX, label: 'Go back downstairs' }],
  },
  home: {
    width: 2300,
    floor: HOME.floor,
    title: 'No. 14 · family home',
    doors: [
      {
        x: HOME.upperX,
        to: 'upstairs',
        spawn: UPSTAIRS.stairs + 60,
        label: 'Go upstairs',
      },
      {
        x: HOME.frontX,
        to: 'street',
        spawn: 4320,
        label: 'Step onto Mercer Street',
        requires: 'frontOpen',
      },
      { x: HOME.rearX, to: 'gallery', spawn: 2390, label: 'Return to the rear landing' },
    ],
  },
  courtyard: {
    width: 1600,
    floor: 700,
    title: 'No. 14 · courtyard',
    doors: [
      { x: 100, to: 'street', spawn: 4480, label: 'Return to street' },
      { x: 1450, to: 'street', spawn: 4850, label: 'Open courtyard gate' },
      {
        x: 1120,
        to: 'gallery',
        spawn: 2180,
        label: 'Climb to No. 14 rear landing',
        requires: 'stairsLowered',
      },
    ],
  },
};
export const LOWER_STEPS = Array.from({ length: 7 }, (_, i) => ({
  left: 650 + i * 130,
  top: 1300 - (i + 1) * 60,
}));
export const SERVICE_OBSTACLES = [1100, 1770] as const;
export const GALLERY = {
  entryX: 200,
  triggerX: 360,
  warningSeconds: 3,
  speed: 170,
  startX: 60,
  stopX: 1660,
  safeX: 1730,
  settleSeconds: 1.2,
  catchX: 2100,
  stairsX: 2200,
  homeX: 2490,
} as const;
export const GALLERY_OBSTACLES = [
  { x: 850, width: 88, height: 44 },
  { x: 1270, width: 100, height: 48 },
] as const;
export const APARTMENT_PARAPET = { x: 1260, y: 360, width: 50, height: 320 } as const;
export const APARTMENT_STEPS = Array.from({ length: 5 }, (_, i) => ({
  left: 620 + i * 110,
  top: 700 - (i + 1) * 36,
}));
export const UTILITY_LAMP = {
  min: 480,
  max: 800,
  initial: 780,
  standX: 950,
  target: 1400,
  projection: 1.15,
  tolerance: 25,
  holdSeconds: 1.35,
  speed: 115,
  interactLeft: 820,
  interactRight: 1100,
} as const;
export const UTILITY_SCREEN = { x: 1180, handleX: 1230 } as const;
export const TROLLEY = {
  startX: 80,
  triggerX: 450,
  warningSeconds: 2.5,
  speed: 210,
  accelerationSeconds: 1.5,
  brakingDistance: 180,
  stopX: 2300,
  bufferX: 2445,
  safeX: 2510,
  railY: 676,
  halfLength: 132,
  collisionMargin: 14,
  topY: 496,
} as const;
export function floorAt(room: RoomId, x: number): number {
  let floor = ROOMS[room].floor;
  if (room === 'shelter-lower')
    for (const step of LOWER_STEPS) if (x >= step.left) floor = step.top;
  if (room === 'apartment')
    for (const step of APARTMENT_STEPS) if (x >= step.left) floor = step.top;
  return floor;
}
