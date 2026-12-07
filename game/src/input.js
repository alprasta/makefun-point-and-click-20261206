// Mouse input: hover glow, inventory selection, and sending Mira to a hotspot.
// Click coordinates are scaled from the displayed canvas to its 1280x720 space.

const Input = (function () {
  let busy = false; // true while Mira is walking to a hotspot

  function bind(canvas) {
    canvas.addEventListener('mousemove', function (ev) {
      const p = toGame(ev, canvas);
      GameState.state.hover = Hotspots.at(p.x, p.y);
      canvas.style.cursor = GameState.state.hover || Inventory.itemAt(p.x, p.y) ? 'pointer' : 'default';
    });

    canvas.addEventListener('click', function (ev) {
      const p = toGame(ev, canvas);
      onClick(p.x, p.y);
    });
  }

  function toGame(ev, canvas) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (CFG.width / r.width),
      y: (ev.clientY - r.top) * (CFG.height / r.height),
    };
  }

  function onClick(px, py) {
    const s = GameState.state;
    // The win panel: any click starts over.
    if (s.won) {
      GameState.reset();
      return;
    }
    // A click on the dialogue bar finishes the line at once, so the
    // player never waits on the typewriter to act.
    if (py >= CFG.dialogueTop && py <= CFG.dialogueBottom && Dialogue.isTyping()) {
      Dialogue.complete();
      return;
    }
    // Inventory first: pick an object up or put it down.
    const item = Inventory.itemAt(px, py);
    if (item) {
      SoundKit.click();
      s.selected = s.selected === item.id ? null : item.id;
      return;
    }
    // Then the room: walk to the hotspot, then use it — unless Mira is
    // already standing close, in which case she just uses it at once.
    const id = Hotspots.at(px, py);
    if (!id || busy) return;
    if (Math.abs(Hotspots.approachX(id) - s.miraX) < 140) {
      Hotspots.use(id);
      return;
    }
    busy = true;
    Hotspots.walkTo(id).then(function () {
      busy = false;
      Hotspots.use(id);
    });
  }

  return { bind: bind, onClick: onClick, toGame: toGame };
})();
