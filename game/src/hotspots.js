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

  // Where Mira stops to use a hotspot — shared by the walk and by the
  // near-use shortcut in Input, so both agree on the same spot.
  function approachX(id) {
    const s = GameState.state;
    const h = HOTSPOTS[id];
    const target = h ? Math.max(60, Math.min(CFG.width - 60, h.x + h.w / 2)) : s.miraX;
    return id === 'clock' ? h.x + h.w + 44 : target;
  }

  function walkTo(id) {
    const s = GameState.state;
    s.miraTargetX = approachX(id);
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
      if (!s.handsSet) { Dialogue.say(LINES.needMidnight); return; }
      win();
      return;
    }
    // No item in hand: describe the clock's state — or turn the little
    // dial, if the clock is oiled, the crank is found, and the hands
    // still point at ten to six.
    if (!s.clockUnlocked) { SoundKit.click(); Dialogue.say(LINES.clockLocked); return; }
    if (!s.clockOiled) { SoundKit.click(); Dialogue.say(LINES.clockUnlocked); return; }
    if (s.crankTaken && !s.handsSet) {
      s.handsSet = true;
      SoundKit.unlock();
      Dialogue.say(LINES.handsSet);
      return;
    }
    if (s.handsSet) { SoundKit.click(); Dialogue.say(LINES.clockReady); return; }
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
      if (!s.noteRead) {
        // The drawer holds a torn note, not the crank — Grandfather hid
        // the crank behind his own portrait, and the note says so.
        s.noteRead = true;
        GameState.addItem({ id: 'note', name: 'Torn Note', desc: 'Grandfather\u2019s handwriting: \u201cThe crank sleeps behind my smile.\u201d' });
      }
      Dialogue.say(LINES.drawerClosed);
      return;
    }
    SoundKit.click();
    Dialogue.say(LINES.drawerEmpty);
  }

  function usePortrait(item) {
    const s = GameState.state;
    if (item) {
      Dialogue.say(item === 'key' ? LINES.wrongKey : item === 'oil' ? LINES.wrongOil : LINES.wrongCrank);
      return;
    }
    s.portraitSeen = true;
    s.portraitVisits += 1;
    SoundKit.click();
    // The note tells Mira where to look: after reading it, the portrait
    // swings aside and the crank is there, warm as a handshake.
    if (s.noteRead && s.crankHidden) {
      s.crankHidden = false;
      s.crankTaken = true;
      GameState.addItem({ id: 'crank', name: 'Crank', desc: 'Grandfather\u2019s winding crank \u2014 it turns the Great Clock.' });
      Dialogue.say(LINES.crankFound);
      return;
    }
    Dialogue.say(NPC.lineForVisit(s));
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

  return { at: at, walkTo: walkTo, approachX: approachX, use: use };
})();
