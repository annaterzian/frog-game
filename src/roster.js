import { FIRST_FROG } from './frog.js';

// Every frog that can turn up in the game. Each one is a "recipe": a handful of numbers
// and colours the Frog class turns into a 3D frog. The frog workshop will add to this
// list once Anna approves new frogs; only `approved` frogs appear in the catching pond.
//
// Wild frogs have no names: you name a frog when you catch it. The ids are just labels
// for us (and the workshop).
// skittish (0..1): how easily the frog gets spooked when you approach it.
//
// bodyType is one of Anna's body types (bean, brick, pear, loaf; see src/bodies.js) and
// variant picks which of its two versions (0 or 1). Body types are looks only for now.
// Colours are the same for every frog until the colour and eye parts arrive.
const GREEN = { body: '#8db85e', belly: '#e8e8ae', eyes: '#e6c23e', eyeMismatch: 0.03 };

// One frog per body type and version. mouth: 1 slight smile, 0 flat, -1 slight frown.
const BODY_FROGS = [
  { id: 'bean-1', bodyType: 'bean', variant: 0, seed: 101, mouth: 0, skittish: 0.3 },
  { id: 'bean-2', bodyType: 'bean', variant: 1, seed: 102, mouth: 0.3, skittish: 0.4 },
  { id: 'brick-1', bodyType: 'brick', variant: 0, seed: 201, mouth: 0, skittish: 0.15 },
  { id: 'brick-2', bodyType: 'brick', variant: 1, seed: 202, mouth: -0.3, skittish: 0.2 },
  { id: 'pear-1', bodyType: 'pear', variant: 0, seed: 301, mouth: -0.6, skittish: 0.5 },
  { id: 'pear-2', bodyType: 'pear', variant: 1, seed: 302, mouth: -0.4, skittish: 0.45 },
  { id: 'loaf-1', bodyType: 'loaf', variant: 0, seed: 401, mouth: -0.3, skittish: 0.6 },
  { id: 'loaf-2', bodyType: 'loaf', variant: 1, seed: 402, mouth: 0, skittish: 0.7 },
].map((f) => ({ ...GREEN, ...f, approved: true }));

export const ROSTER = [
  ...BODY_FROGS,
  // The frog reserve: the first four frogs, from before the body types. They no longer turn
  // up in the wild, but they're kept (and can come back), and frogs you already caught stay.
  { ...FIRST_FROG, id: 'pip', skittish: 0.3, approved: false, reserve: true },
  {
    id: 'dunk',
    seed: 27,
    body: '#6f8f3e',
    belly: '#d9cf96',
    spots: '#4b6a2b',
    eyeMismatch: 0.28,
    plumpness: 1.22,
    eyeSize: 0.85,
    skittish: 0.15,
    approved: false,
    reserve: true,
  },
  {
    id: 'mudge',
    seed: 52,
    body: '#8a7a4c',
    belly: '#e2d4a4',
    spots: '#5f5232',
    eyeMismatch: 0.08,
    plumpness: 1.05,
    eyeSize: 1.2,
    skittish: 0.5,
    approved: false,
    reserve: true,
  },
  {
    id: 'flim',
    seed: 90,
    body: '#9db85c',
    belly: '#f2ebc0',
    spots: '#6e8a3a',
    eyeMismatch: 0.22,
    plumpness: 0.88,
    eyeSize: 1.1,
    skittish: 0.75,
    approved: false,
    reserve: true,
  },
];

export function recipeById(id) {
  return ROSTER.find((r) => r.id === id);
}

export function wildRecipes() {
  return ROSTER.filter((r) => r.approved);
}

// Name ideas offered when you catch a frog. You can type your own instead.
export const NAME_IDEAS = [
  'Dunk', 'Mudge', 'Flim', 'Bort', 'Glub', 'Plonk', 'Wendel', 'Sprock', 'Gus', 'Nubbin', 'Dorf',
  'Tuber', 'Blep', 'Clod', 'Squelch', 'Pudding', 'Lumpy', 'Gerald', 'Burp', 'Doug', 'Mossbert',
  'Pebble', 'Gnorm', 'Wobbs', 'Fennel', 'Kevin', 'Sludge', 'Biscuit', 'Hubert', 'Pond Steve',
];
