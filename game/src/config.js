// The Clockmaker's Last Key — configuration: sizes, hotspot shapes, text.
// Every number here is a design choice for this game alone.

const CFG = {
  width: 1280,
  height: 720,
  sceneBottom: 540,
  dialogueTop: 548,
  dialogueBottom: 624,
  inventoryTop: 632,
  inventoryBottom: 712,
};

// Hotspot rectangles in scene coordinates. Each one is a thing in the room
// Mira can walk up to and use. The three of them are the game's hotspots.
const HOTSPOTS = {
  clock:    { x: 78,  y: 84,  w: 178, h: 448, label: 'Grandfather Clock' },
  drawer:   { x: 566, y: 348, w: 236, h: 118, label: 'Workbench Drawer' },
  portrait: { x: 1006, y: 82, w: 158, h: 190, label: 'Portrait of Grandfather' },
  cat:      { x: 830, y: 452, w: 150, h: 78,  label: 'Sleeping Cat' },
};

// Where Mira stands, and how far she walks toward a hotspot she was sent to.
const MIRA = {
  homeX: 430,
  feetY: 528,
  speed: 260, // pixels per second
};

const LINES = {
  intro: 'Mira: The Great Clock stopped at dusk. If I don\u2019t wake it before midnight, the whole town sleeps forever\u2026',
  clockLocked: 'Mira: The clock door is locked tight. The brass key on my belt should fit \u2014 if I use it on the clock.',
  clockUnlocked: 'Mira: The door swings open! Dusty gears inside, stiff as a rusted gate. They need oil before anything will turn.',
  clockOiled: 'Mira: The gears gleam now. One good wind with the crank and the old heart should beat again.',
  clockDone: 'Mira: Listen \u2014 it ticks! The Great Clock is awake.',
  drawerClosed: 'Mira: Under the rags \u2014 a torn note in Grandfather\u2019s hand. \u201cThe crank sleeps behind my smile.\u201d',
  drawerEmpty: 'Mira: Just rags and spare screws now. The note is already in my pocket.',
  crankFound: 'Mira: Behind the portrait \u2014 of course! The crank, warm as a handshake.',
  needMidnight: 'Mira: The crank turns, but the hands resist \u2014 Grandfather said the hands must point to twelve first. The little dial, under the face.',
  handsSet: 'Mira: The little dial turns \u2014 the hands creep toward twelve. Now the clock is ready to wake.',
  clockReady: 'Mira: The hands point to midnight. One good wind with the crank and the old heart should beat again.',
  drawerLockedHint: 'Mira: The drawer is stuck. A firm pull should do it.',
  portrait: 'Grandfather: \u201cOil the gears before you wind the clock, Mira \u2014 a dry heart breaks when it wakes.\u201d His portrait always did know best.',
  portraitAgain: 'Mira: \u201cOil first, wind second.\u201d Right. One thing at a time.',
  cat: 'Mira: Biscuit hasn\u2019t moved since dusk. Even the cat knows the clock is asleep.',
  catAwake: 'Biscuit: *mrrp!* (The cat stretches, wide awake at last.)',
  self: 'Mira: Me? I\u2019m the apprentice. Tonight I\u2019m the whole clock shop.',
  wrongKey: 'Mira: The key doesn\u2019t fit there. The clock is the only lock in this room.',
  wrongOil: 'Mira: Oil belongs on gears, not on that. The clock\u2019s insides are thirsty.',
  wrongCrank: 'Mira: The crank only turns the clock. Winding anything else would be\u2026 ambitious.',
  tooEarlyOil: 'Mira: The door is still locked \u2014 I can\u2019t oil gears I can\u2019t reach.',
  tooEarlyCrank: 'Mira: The gears are dry and stiff. Oil first, or the crank will only strain.',
  needKeyFirst: 'Mira: Locked. I need the brass key for this door.',
  unlocked: 'Mira: *click!* The brass key turns. The clock door creaks open.',
  oiled: 'Mira: A careful drop on every tooth\u2026 the gears shine like new pennies.',
  win: 'The Great Clock lives again! Its chime rolls over the rooftops, lamps bloom in every window, and Biscuit wakes with a stretch. Midnight is saved \u2014 thanks to Mira.',
  winSub: 'The town will wake to a working clock. Click to play again.',
  hintBar: 'Grandfather\u2019s portrait remembers everything \u2014 ask him when you\u2019re stuck. Click an object, then click the room to use it.',
};
