// Hotspots: what happens when Mira is sent to a thing in the room,
// with or without an inventory object in hand.

const Hotspots = (function () {
  function at(px, py) {
    if (py > CFG.sceneBottom) return null;
    for (const id in HOTSPOTS) {
      const h = HOTSPOTS[id];
      if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return id;
    }
    // Mira herself answers when clicked (she stands ~1.3x taller now).
    const s = GameState.state;
    if (Math.abs(px - s.miraX) < 46 && py > MIRA.feetY - 152 && py < MIRA.feetY + 8) return 'mira';
    return null;
  }

  function walkTo(id) {
    const s = GameState.state;
    const h = HOTSPOTS[id];
    const target = h ? Math.max(60, Math.min(CFG.width - 60, h.x + h.w / 2)) : s.miraX;
    // Stand a little to the side of wide hotspots so she does not hide them.
    s.miraTargetX = id === 'clock' ? h.x + h.w + 44 : target;
    s.miraFacing = s.miraTargetX >= s.miraX ? 1 : -1;
    s.miraWalking = true;
    return new Promise(function (resolve) {
      const check = setInterval(function () {
        if (!s.miraWalking) {
          clearInterval(check);
          resolve();
        }
      }, 50);
    });
  }

  // Run the interaction for a hotspot, after Mira walks over.
  function use(id) {
    const s = GameState.state;
    const item = s.selected;
    s.selected = null; // using an object spends the selection, win or lose
    if (id === 'clock') return useClock(item);
    if (id === 'drawer') return useDrawer(item);
    if (id === 'portrait') return usePortrait(item);
    if (id === 'cat') return useCat(item);
    if (id === 'mira') {
      SoundKit.click();
      Dialogue.say(LINES.self);
    }
  }

  function useClock(item) {
    const s = GameState.state;
    if (s.won) { Dialogue.say(LINES.clockDone); return; }
    if (item === 'key') {
      if (s.clockUnlocked) { Dialogue.say(LINES.clockUnlocked); return; }
      s.clockUnlocked = true;
      SoundKit.unlock();
      Dialogue.say(LINES.unlocked);
      return;
    }
    if (item === 'oil') {
      if (!s.clockUnlocked) { Dialogue.say(LINES.tooEarlyOil); return; }
      if (s.clockOiled) { Dialogue.say(LINES.clockOiled); return; }
      s.clockOiled = true;
      SoundKit.oil();
      Dialogue.say(LINES.oiled);
      return;
    }
    if (item === 'crank') {
      if (!s.clockUnlocked) { Dialogue.say(LINES.tooEarlyCrank); return; }
      if (!s.clockOiled) { Dialogue.say(LINES.tooEarlyCrank); return; }
      win();
      return;
    }
    // No item in hand: describe the clock's state.
    if (!s.clockUnlocked) { SoundKit.click(); Dialogue.say(LINES.clockLocked); return; }
    if (!s.clockOiled) { SoundKit.click(); Dialogue.say(LINES.clockUnlocked); return; }
    SoundKit.click();
    Dialogue.say(LINES.clockOiled);
  }

  function useDrawer(item) {
    const s = GameState.state;
    if (item) {
      Dialogue.say(item === 'key' ? LINES.wrongKey : item === 'oil' ? LINES.wrongOil : LINES.wrongCrank);
      return;
    }
    if (!s.drawerOpen) {
      s.drawerOpen = true;
      SoundKit.thunk();
      if (!s.crankTaken) {
        s.crankTaken = true;
        GameState.addItem({ id: 'crank', name: 'Crank', desc: 'Grandfather\u2019s winding crank \u2014 it turns the Great Clock.' });
      }
      Dialogue.say(LINES.drawerClosed);
      return;
    }
    SoundKit.click();
    Dialogue.say(LINES.drawerEmpty);
  }

  function usePortrait(item) {
    if (item) {
      Dialogue.say(item === 'key' ? LINES.wrongKey : item === 'oil' ? LINES.wrongOil : LINES.wrongCrank);
      return;
    }
    GameState.state.portraitSeen = true;
    SoundKit.click();
    Dialogue.say(GameState.state.clockOiled ? LINES.portraitAgain : LINES.portrait);
  }

  function useCat(item) {
    const s = GameState.state;
    if (item) {
      Dialogue.say(item === 'key' ? LINES.wrongKey : item === 'oil' ? LINES.wrongOil : LINES.wrongCrank);
      return;
    }
    if (s.won) { SoundKit.purr(); Dialogue.say(LINES.catAwake); return; }
    SoundKit.purr();
    Dialogue.say(LINES.cat);
  }

  function win() {
    const s = GameState.state;
    s.won = true;
    s.winAt = s.time;
    SoundKit.chime();
    Dialogue.say(LINES.win);
  }

  return { at: at, walkTo: walkTo, use: use };
})();
