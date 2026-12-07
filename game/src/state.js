// Game state: what is open, oiled, wound, and won; where Mira stands;
// which inventory item is selected; the dialogue line on screen.

const GameState = (function () {
  function fresh() {
    return {
      drawerOpen: false,
      noteRead: false, // Grandfather's torn note has been found in the drawer
      crankTaken: false,
      crankHidden: true, // the crank waits behind Grandfather's portrait
      clockUnlocked: false,
      clockOiled: false,
      handsSet: false, // the hands have been turned to midnight
      won: false,
      selected: null, // inventory id, or null
      miraX: MIRA.homeX,
      miraTargetX: MIRA.homeX,
      miraFacing: 1, // 1 right, -1 left
      miraWalking: false,
      hover: null, // hotspot id under the mouse
      cam: null, // screenshot camera { fx, fy, k } or null for the full room
      portraitSeen: false, // Grandfather's advice has been read once
      portraitVisits: 0, // how often Mira has asked the portrait for help
      time: 0, // seconds since load, drives pendulum, rain, lamp flicker
      winAt: 0,
    };
  }

  const state = fresh();

  // Inventory starts with two objects, as the game opens.
  const inventory = [
    { id: 'key', name: 'Brass Key', desc: 'A heavy brass key, warm from Mira\u2019s pocket.' },
    { id: 'oil', name: 'Oil Can', desc: 'A little brass oil can, nearly full.' },
  ];

  function reset() {
    const f = fresh();
    for (const k in f) state[k] = f[k];
    inventory.length = 0;
    inventory.push(
      { id: 'key', name: 'Brass Key', desc: 'A heavy brass key, warm from Mira\u2019s pocket.' },
      { id: 'oil', name: 'Oil Can', desc: 'A little brass oil can, nearly full.' },
    );
    Dialogue.say(LINES.intro);
  }

  function addItem(item) {
    if (!inventory.some(function (i) { return i.id === item.id; })) inventory.push(item);
  }

  function hasItem(id) {
    return inventory.some(function (i) { return i.id === id; });
  }

  // How far the night has come: five steps stand between dusk and
  // midnight, and the moon in the window climbs one step at a time.
  function progress() {
    return (state.clockUnlocked ? 1 : 0) + (state.clockOiled ? 1 : 0) +
      (state.noteRead ? 1 : 0) + (state.crankTaken ? 1 : 0) +
      (state.handsSet ? 1 : 0);
  }

  return {
    state: state,
    inventory: inventory,
    reset: reset,
    addItem: addItem,
    hasItem: hasItem,
    progress: progress,
  };
})();
