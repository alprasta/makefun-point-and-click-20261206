// Main loop: tick the clock, walk Mira, reveal dialogue, paint the room.
// Shot presets (?shot=start|drawer|clock|win) set a fixed state so the
// screenshots are reproducible: they show real game states, not mockups.

const Game = (function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const s = GameState.state;
  let last = performance.now();

  function applyShotPreset() {
    const shot = new URLSearchParams(location.search).get('shot');
    if (!shot) return;
    if (shot === 'drawer') {
      s.drawerOpen = true;
      s.noteRead = true;
      GameState.addItem({ id: 'note', name: 'Torn Note', desc: 'Grandfather\u2019s handwriting: \u201cThe crank sleeps behind my smile.\u201d' });
      // Close-up on the bench: the open drawer, the lamp, the note in hand.
      s.cam = { fx: 684, fy: 371, k: 1.6 };
      s.selected = 'note';
      Dialogue.say(LINES.drawerClosed);
    } else if (shot === 'clock') {
      // A real playthrough reaches here through the drawer and the
      // portrait first, so the note is read, the crank is found, the
      // clock is unlocked and oiled — and the hands are set to midnight.
      s.drawerOpen = true;
      s.noteRead = true;
      GameState.addItem({ id: 'note', name: 'Torn Note', desc: 'Grandfather\u2019s handwriting: \u201cThe crank sleeps behind my smile.\u201d' });
      s.crankHidden = false;
      s.crankTaken = true;
      GameState.addItem({ id: 'crank', name: 'Crank', desc: 'Grandfather\u2019s winding crank \u2014 it turns the Great Clock.' });
      s.clockUnlocked = true;
      s.clockOiled = true;
      s.handsSet = true;
      // Close-up on the clock: face at midnight, open door, turning gears.
      s.cam = { fx: 427, fy: 270, k: 1.5 };
      s.selected = 'crank';
      Dialogue.say(LINES.clockReady);
    } else if (shot === 'win') {
      s.drawerOpen = true;
      s.noteRead = true;
      GameState.addItem({ id: 'note', name: 'Torn Note', desc: 'Grandfather\u2019s handwriting: \u201cThe crank sleeps behind my smile.\u201d' });
      s.crankHidden = false;
      s.crankTaken = true;
      GameState.addItem({ id: 'crank', name: 'Crank', desc: 'Grandfather\u2019s winding crank \u2014 it turns the Great Clock.' });
      s.clockUnlocked = true;
      s.clockOiled = true;
      s.handsSet = true;
      s.won = true;
      s.winAt = 0;
      // The win shot is the whole room, bright: no camera, no dark panel.
      // The hands swing to midnight on their own (see Art.drawClock).
      Dialogue.say(LINES.win);
    } else {
      // The cover: Mira's first look at the room, with the clock already
      // glowing and labelled so the goal is obvious in the thumbnail.
      s.hover = 'clock';
      Dialogue.say(LINES.intro);
    }
    // Reveal the whole dialogue line at once for screenshots.
    for (let i = 0; i < 400; i++) Dialogue.tick(1);
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    s.time += dt;
    // Walk Mira toward her target.
    if (s.miraWalking) {
      const dx = s.miraTargetX - s.miraX;
      const step = MIRA.speed * dt;
      if (Math.abs(dx) <= step) {
        s.miraX = s.miraTargetX;
        s.miraWalking = false;
      } else {
        s.miraX += Math.sign(dx) * step;
      }
    }
    Dialogue.tick(dt);
    // Paint.
    ctx.clearRect(0, 0, CFG.width, CFG.height);
    Art.draw(ctx, s);
    Dialogue.draw(ctx);
    Inventory.draw(ctx, s);
    requestAnimationFrame(tick);
  }

  function start() {
    Input.bind(canvas);
    applyShotPreset();
    requestAnimationFrame(tick);
  }

  // Exposed for headless playtesting: the live state, inventory and lines.
  window.__game = {
    state: s,
    inventory: GameState.inventory,
    lines: LINES,
    reset: GameState.reset,
    click: Input.onClick,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  return { start: start };
})();
