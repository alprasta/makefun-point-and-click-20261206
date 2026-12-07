// Painting: the whole workshop is drawn in code — wall, window, clock,
// workbench, portrait, cat, lamp and Mira herself. No image files.

const Art = (function () {
  const TAU = Math.PI * 2;

  function draw(ctx, s) {
    // Base wall tone first, so a zoomed camera never shows canvas gaps.
    ctx.fillStyle = '#2c1e12';
    ctx.fillRect(0, 0, CFG.width, CFG.sceneBottom);
    ctx.save();
    if (s.cam) {
      // Zoom the scene around the camera focus, clamped so the visible
      // window stays inside the room.
      const halfW = CFG.width / 2 / s.cam.k;
      const halfH = CFG.sceneBottom / 2 / s.cam.k;
      const fx = Math.max(halfW, Math.min(CFG.width - halfW, s.cam.fx));
      const fy = Math.max(halfH, Math.min(CFG.sceneBottom - halfH, s.cam.fy));
      ctx.translate(CFG.width / 2, CFG.sceneBottom / 2);
      ctx.scale(s.cam.k, s.cam.k);
      ctx.translate(-fx, -fy);
    }
    drawRoom(ctx, s);
    drawWindow(ctx, s);
    drawShelves(ctx, s);
    drawClock(ctx, s);
    drawBench(ctx, s);
    drawPortrait(ctx, s);
    drawRugAndCat(ctx, s);
    drawMira(ctx, s);
    drawDust(ctx, s);
    ctx.restore();
    drawIdleShimmer(ctx, s);
    drawHotspotGlow(ctx, s);
    drawVignette(ctx, s);
    // No win panel: the win is the bright room itself, and the win text
    // lives in the dialogue bar (see main.js ?shot=win).
  }

  // ---- the room itself ----

  function drawRoom(ctx, s) {
    // Plaster wall, warm in the lamp light, cool near the window.
    // After the win the lamps bloom: the whole wall lifts a few shades.
    const wall = ctx.createLinearGradient(0, 0, 0, CFG.sceneBottom);
    if (s.won) {
      wall.addColorStop(0, '#6b4f33');
      wall.addColorStop(0.6, '#7d5f3d');
      wall.addColorStop(1, '#54401f');
    } else {
      wall.addColorStop(0, '#3a2a1c');
      wall.addColorStop(0.6, '#4a3421');
      wall.addColorStop(1, '#2c1e12');
    }
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, CFG.width, CFG.sceneBottom);
    // Wooden floorboards.
    ctx.fillStyle = s.won ? '#7d5a34' : '#5d4126';
    ctx.fillRect(0, 470, CFG.width, 70);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = 486; y < 540; y += 18) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CFG.width, y); ctx.stroke();
    }
    for (let x = 90; x < CFG.width; x += 170) {
      ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 24, 540); ctx.stroke();
    }
    // Skirting board.
    ctx.fillStyle = '#3d2716';
    ctx.fillRect(0, 458, CFG.width, 12);
    // Lamp glow spilling from the bench lamp across the room — bigger and
    // warmer now, and brighter still once the clock wakes.
    const glow = ctx.createRadialGradient(700, 330, 10, 700, 330, s.won ? 720 : 540);
    glow.addColorStop(0, s.won ? 'rgba(255,214,130,0.42)' : 'rgba(255,196,110,0.30)');
    glow.addColorStop(1, 'rgba(255,196,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CFG.width, CFG.sceneBottom);
  }

  function drawWindow(ctx, s) {
    // Tall arched window, rain outside, a pale moon.
    const x = 330, y = 60, w = 130, h = 240;
    ctx.save();
    ctx.fillStyle = '#1c2733';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 40);
    ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 40);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.clip();
    // Moon and clouds — the moon climbs as the night's work is done,
    // one step per task, so the window itself tells the time.
    // Brighter still once the clock wakes.
    const steps = GameState.progress();
    const moonX = x + 88 - steps * 9;
    const moonY = y + 42 - steps * 5;
    ctx.fillStyle = s.won ? '#f4efcf' : '#e8e4c8';
    ctx.beginPath(); ctx.arc(moonX, moonY, s.won ? 24 : 20, 0, TAU); ctx.fill();
    // Stars appear as midnight draws near.
    ctx.fillStyle = 'rgba(232,228,200,0.8)';
    for (let i = 0; i < steps; i++) {
      ctx.beginPath(); ctx.arc(x + 14 + i * 22, y + 18 + (i % 2) * 26, 1.8, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(232,228,200,0.25)';
    ctx.beginPath(); ctx.arc(x + 40, y + 70, 26, 0, TAU); ctx.fill();
    // Rain streaks, falling with time.
    ctx.strokeStyle = 'rgba(180,200,220,0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i++) {
      const rx = x + ((i * 47) % w);
      const ry = y + ((i * 83 + s.time * 260) % h);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
    }
    ctx.restore();
    // Frame and mullions.
    ctx.strokeStyle = '#6b4a26';
    ctx.lineWidth = 8;
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
    // A shaft of cold moonlight falling from the window onto the floor —
    // faint by dusk, strong once midnight is saved.
    const beam = ctx.createLinearGradient(x, y + h, x + 60, 540);
    beam.addColorStop(0, s.won ? 'rgba(190,210,235,0.34)' : 'rgba(190,210,235,0.13)');
    beam.addColorStop(1, 'rgba(190,210,235,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h);
    ctx.lineTo(x + w - 8, y + h);
    ctx.lineTo(x + w + 70, 540);
    ctx.lineTo(x - 50, 540);
    ctx.closePath();
    ctx.fill();
  }

  function drawShelves(ctx, s) {
    // Two shelves of jars, tins and spare clock parts above the bench.
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(560, 150, 280, 12);
    ctx.fillRect(560, 240, 280, 12);
    const jars = ['#7a8b6f', '#a8873f', '#6f7f8b', '#8b6f7f', '#a86f3f', '#7f8b6f'];
    jars.forEach(function (c, i) {
      const jx = 575 + i * 46, jy = i < 3 ? 150 : 240;
      ctx.fillStyle = c;
      ctx.fillRect(jx, jy - 34, 30, 34);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(jx + 4, jy - 30, 6, 26);
    });
    // A coil of rope and a spare gear on the lower shelf.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(820, 222, 14, 0, TAU); ctx.stroke();
    drawGear(ctx, 700, 222, 12, 8, '#b08d4f');
  }

  // ---- the three hotspots ----

  function drawClock(ctx, s) {
    const h = HOTSPOTS.clock;
    const cx = h.x + h.w / 2;
    // Case.
    ctx.fillStyle = '#3a2210';
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.fillStyle = '#54341a';
    ctx.fillRect(h.x + 8, h.y + 8, h.w - 16, h.h - 16);
    // Carved top.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.moveTo(h.x - 6, h.y + 26);
    ctx.quadraticCurveTo(cx, h.y - 34, h.x + h.w + 6, h.y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath(); ctx.arc(cx, h.y - 6, 9, 0, TAU); ctx.fill();
    // Face.
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath(); ctx.arc(cx, h.y + 92, 58, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Roman numerals as ticks, hands stopped at dusk: ten to six — until
    // Mira turns the little dial, when both hands swing to midnight at
    // once, and the clock wakes when she winds it after that.
    const MIDNIGHT = -Math.PI / 2;
    const rise = s.handsSet ? 1 : (s.won ? Math.min(1, Math.max(0, (s.time - s.winAt) / 1.0)) : 0);
    const ease = rise * rise * (3 - 2 * rise);
    const hourAngle = (-Math.PI / 2 - 0.5) + (MIDNIGHT - (-Math.PI / 2 - 0.5)) * ease;
    const minuteAngle = (-Math.PI / 2 + 1.15) + (MIDNIGHT - (-Math.PI / 2 + 1.15)) * ease;
    ctx.strokeStyle = '#2e2118';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 48, h.y + 92 + Math.sin(a) * 48);
      ctx.lineTo(cx + Math.cos(a) * 54, h.y + 92 + Math.sin(a) * 54);
      ctx.stroke();
    }
    const hand = function (angle, len, w) {
      ctx.strokeStyle = '#2e2118';
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(cx, h.y + 92);
      ctx.lineTo(cx + Math.cos(angle) * len, h.y + 92 + Math.sin(angle) * len);
      ctx.stroke();
    };
    hand(hourAngle, 34, 4); // hour hand, near six — midnight after the win
    hand(minuteAngle, 48, 3); // minute hand, near ten — midnight after the win
    ctx.fillStyle = '#2e2118';
    ctx.beginPath(); ctx.arc(cx, h.y + 92, 4, 0, TAU); ctx.fill();
    // The little brass dial under the face: Mira turns it to set the
    // hands to midnight. It glints while it still waits to be turned.
    if (s.clockUnlocked && s.clockOiled && !s.handsSet && !s.won) {
      const dx = cx, dy = h.y + 162;
      const glint = 0.6 + Math.sin(s.time * 3) * 0.3;
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath(); ctx.arc(dx, dy, 9, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,180,' + glint + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(dx, dy, 12, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#2e2118';
      ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + 6, dy - 5); ctx.stroke();
    }
    // Door: closed wood, or open showing the gears.
    const doorY = h.y + 180, doorH = 200;
    if (s.clockUnlocked) {
      // Open doorway, dark inside.
      ctx.fillStyle = '#120b06';
      ctx.fillRect(h.x + 22, doorY, h.w - 44, doorH);
      // The gears: two meshed wheels, turning once oiled.
      const spin = s.clockOiled ? s.time * 1.4 : 0;
      drawGear(ctx, cx - 28, doorY + 78, 34, 10, s.clockOiled ? '#d8b25e' : '#8a7a5a');
      drawGear(ctx, cx + 34, doorY + 118, 26, 8, s.clockOiled ? '#d8b25e' : '#8a7a5a');
      drawGear(ctx, cx - 30, doorY + 150, 18, 8, '#b08d4f');
      // Pendulum, swinging once the clock is wound.
      const swing = s.won ? Math.sin(s.time * 2.4) * 0.35 : Math.sin(s.time * 0.6) * 0.05;
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + 4, doorY + 26);
      ctx.lineTo(cx + 4 + Math.sin(swing) * 52, doorY + 26 + Math.cos(swing) * 52);
      ctx.stroke();
      ctx.fillStyle = '#d8b25e';
      ctx.beginPath();
      ctx.arc(cx + 4 + Math.sin(swing) * 52, doorY + 26 + Math.cos(swing) * 52, 13, 0, TAU);
      ctx.fill();
      // Open door panel swung to the left.
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(h.x - 26, doorY, 24, doorH);
    } else {
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(h.x + 22, doorY, h.w - 44, doorH);
      ctx.strokeStyle = '#3a2210';
      ctx.lineWidth = 3;
      ctx.strokeRect(h.x + 22, doorY, h.w - 44, doorH);
      // Keyhole and brass lock plate.
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(cx - 12, doorY + 84, 24, 34);
      ctx.fillStyle = '#2e2118';
      ctx.beginPath(); ctx.arc(cx, doorY + 96, 5, 0, TAU); ctx.fill();
      ctx.fillRect(cx - 2, doorY + 96, 4, 12);
    }
    // Base and feet.
    ctx.fillStyle = '#2c1a0c';
    ctx.fillRect(h.x - 4, h.y + h.h - 14, h.w + 8, 14);
  }

  function drawGear(ctx, x, y, r, teeth, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * TAU;
      ctx.save();
      ctx.rotate(a);
      ctx.fillRect(-3, -r - 7, 6, 9);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, TAU); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawBench(ctx, s) {
    const h = HOTSPOTS.drawer;
    // Bench top and legs.
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(540, 330, 300, 16);
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(552, 346, 18, 124);
    ctx.fillRect(810, 346, 18, 124);
    // The drawer front, pulled open when used.
    const open = s.drawerOpen ? 26 : 0;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(h.x, h.y + open * 0.4, h.w, h.h - open * 0.4);
    ctx.strokeStyle = '#3a2210';
    ctx.lineWidth = 3;
    ctx.strokeRect(h.x, h.y + open * 0.4, h.w, h.h - open * 0.4);
    if (s.drawerOpen) {
      ctx.fillStyle = '#1c1208';
      ctx.fillRect(h.x + 8, h.y + 8, h.w - 16, 26);
      if (!s.noteRead) {
        // A folded note, Grandfather's handwriting on it.
        ctx.fillStyle = '#f3e6c8';
        ctx.fillRect(h.x + 96, h.y + 12, 44, 18);
        ctx.strokeStyle = '#8a6b3f';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(h.x + 102, h.y + 18); ctx.lineTo(h.x + 134, h.y + 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(h.x + 102, h.y + 24); ctx.lineTo(h.x + 128, h.y + 24); ctx.stroke();
      }
    }
    // Brass handle.
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y + 58 + open * 0.4, 16, 0, Math.PI);
    ctx.stroke();
    // Bench lamp, the warm heart of the room.
    const lx = 700, ly = 330;
    ctx.fillStyle = '#2c1a0c';
    ctx.fillRect(lx - 16, ly - 6, 32, 8);
    ctx.fillStyle = '#8a6b3f';
    ctx.fillRect(lx - 3, ly - 66, 6, 60);
    const flick = 0.9 + Math.sin(s.time * 7) * 0.05 + Math.sin(s.time * 13) * 0.03;
    ctx.fillStyle = s.won ? '#ffd982' : '#e8b45e';
    ctx.beginPath();
    ctx.moveTo(lx - 26, ly - 64);
    ctx.lineTo(lx + 26, ly - 64);
    ctx.lineTo(lx + 12, ly - 96);
    ctx.lineTo(lx - 12, ly - 96);
    ctx.closePath();
    ctx.fill();
    const lampGlow = ctx.createRadialGradient(lx, ly - 80, 4, lx, ly - 80, 120 * flick);
    lampGlow.addColorStop(0, s.won ? 'rgba(255,220,140,0.5)' : 'rgba(255,200,110,0.32)');
    lampGlow.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(lx - 130, ly - 200, 260, 240);
    // Tools scattered on the bench: a screwdriver and a small hammer.
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(560, 326); ctx.lineTo(600, 318); ctx.stroke();
    ctx.strokeStyle = '#a86f3f';
    ctx.beginPath(); ctx.moveTo(790, 324); ctx.lineTo(824, 330); ctx.stroke();
  }

  function drawPortrait(ctx, s) {
    const h = HOTSPOTS.portrait;
    // The portrait hangs straight until Mira takes the crank from
    // behind it — then it swings aside, and stays that way.
    const tilt = s.won ? 0 : (s.crankTaken ? 0.12 : 0.03);
    ctx.save();
    ctx.translate(h.x + h.w / 2, h.y + h.h / 2);
    ctx.rotate(tilt);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(-h.w / 2 - 6, -h.h / 2 - 6, h.w + 12, h.h + 12);
    ctx.fillStyle = '#2c3a4a';
    ctx.fillRect(-h.w / 2, -h.h / 2, h.w, h.h);
    // Grandfather: white beard, dark coat, kind eyes.
    ctx.fillStyle = '#d8c9a8';
    ctx.beginPath(); ctx.arc(0, -18, 30, 0, TAU); ctx.fill(); // face
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath(); ctx.arc(0, 8, 16, 0, Math.PI); ctx.fill(); // beard
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.arc(0, -34, 32, Math.PI, TAU); ctx.fill(); // hair
    ctx.fillStyle = '#1c1c22';
    ctx.fillRect(-46, 34, 92, 62); // coat
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(-8, 34, 16, 30); // shirt
    ctx.fillStyle = '#2e2118';
    ctx.beginPath(); ctx.arc(-11, -20, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -20, 3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2e2118';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -8, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // Plaque.
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(-34, h.h / 2 - 22, 68, 14);
    ctx.fillStyle = '#2e2118';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GRANDFATHER', 0, h.h / 2 - 11);
    ctx.restore();
  }

  function drawRugAndCat(ctx, s) {
    // Round braided rug.
    ctx.fillStyle = '#7a3a3a';
    ctx.beginPath(); ctx.ellipse(905, 500, 110, 26, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(905, 500, 88, 20, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(905, 500, 62, 14, 0, 0, TAU); ctx.stroke();
    // Biscuit the cat: curled asleep, or sitting up awake after the win.
    const cx = 905, cy = 492;
    ctx.save();
    ctx.translate(cx, cy);
    if (s.won) {
      // Sitting up, tail curled, eyes open.
      ctx.fillStyle = '#c98d4f';
      ctx.beginPath(); ctx.ellipse(0, -8, 26, 30, 0, 0, TAU); ctx.fill(); // body
      ctx.beginPath(); ctx.arc(0, -44, 18, 0, TAU); ctx.fill(); // head
      ctx.beginPath(); ctx.moveTo(-14, -58); ctx.lineTo(-10, -74); ctx.lineTo(-4, -58); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(14, -58); ctx.lineTo(10, -74); ctx.lineTo(4, -58); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2e2118';
      ctx.beginPath(); ctx.arc(-7, -46, 2.5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -46, 2.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#c98d4f';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(30, 6, 18, 0.4, Math.PI * 0.9); ctx.stroke();
    } else {
      // Curled ball, breathing slowly.
      const breath = 1 + Math.sin(s.time * 1.2) * 0.04;
      ctx.scale(breath, breath);
      ctx.fillStyle = '#c98d4f';
      ctx.beginPath(); ctx.ellipse(0, 0, 46, 22, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-30, -8, 18, 0, TAU); ctx.fill(); // head tucked
      ctx.beginPath(); ctx.moveTo(-44, -22); ctx.lineTo(-40, -36); ctx.lineTo(-34, -22); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#a86f3f';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(10, 4, 26, 0.3, Math.PI * 0.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(-6, -2, 30, 0.2, Math.PI * 0.6); ctx.stroke();
      // Tail wrapped around.
      ctx.strokeStyle = '#c98d4f';
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(6, 2, 34, -0.4, Math.PI * 0.75); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- Mira ----

  function drawMira(ctx, s) {
    const x = s.miraX, feet = MIRA.feetY;
    const bob = s.miraWalking ? Math.abs(Math.sin(s.time * 9)) * 4 : Math.sin(s.time * 1.4) * 1.5;
    ctx.save();
    ctx.translate(x, feet - bob);
    // Mira stands ~1.3x taller now, so she reads as the focal point.
    ctx.scale(s.miraFacing * 1.3, 1.3);
    // Dress: deep teal, apron cream.
    ctx.fillStyle = '#2f6f6a';
    ctx.beginPath();
    ctx.moveTo(-16, -78);
    ctx.lineTo(16, -78);
    ctx.lineTo(26, 0);
    ctx.lineTo(-26, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath();
    ctx.moveTo(-10, -76);
    ctx.lineTo(10, -76);
    ctx.lineTo(14, -18);
    ctx.lineTo(-14, -18);
    ctx.closePath();
    ctx.fill();
    // Arms.
    ctx.strokeStyle = '#2f6f6a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12, -72); ctx.lineTo(-22, -40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -72); ctx.lineTo(22, -40); ctx.stroke();
    // Crimson scarf: a band at the neck and a tail streaming behind her.
    ctx.fillStyle = '#a83232';
    ctx.beginPath();
    ctx.moveTo(-15, -80);
    ctx.lineTo(15, -80);
    ctx.lineTo(13, -68);
    ctx.lineTo(-13, -68);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-12, -76);
    ctx.lineTo(-34, -58);
    ctx.lineTo(-30, -48);
    ctx.lineTo(-10, -66);
    ctx.closePath();
    ctx.fill();
    // The brass key on her belt, glinting as it catches the lamp light.
    const glint = 0.5 + Math.sin(s.time * 3) * 0.4;
    ctx.strokeStyle = '#d8b25e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(18, -34, 4, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -34); ctx.lineTo(30, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(28, -34); ctx.lineTo(28, -30); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,180,' + glint + ')';
    ctx.beginPath();
    ctx.moveTo(18, -44); ctx.lineTo(20, -36); ctx.lineTo(28, -34); ctx.lineTo(20, -32);
    ctx.lineTo(18, -24); ctx.lineTo(16, -32); ctx.lineTo(8, -34); ctx.lineTo(16, -36);
    ctx.closePath();
    ctx.fill();
    // Head, hair bun, face.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(0, -96, 15, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a2c14';
    ctx.beginPath(); ctx.arc(0, -100, 15, Math.PI, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -112, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2e2118';
    ctx.beginPath(); ctx.arc(6, -97, 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a4a3a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(6, -89, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // Boots.
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(-14, -6, 12, 6);
    ctx.fillRect(2, -6, 12, 6);
    ctx.restore();
    // Soft shadow under her feet.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x, feet + 2, 40, 7, 0, 0, TAU); ctx.fill();
  }

  // ---- atmosphere and UI chrome ----

  function drawDust(ctx, s) {
    ctx.fillStyle = s.won ? 'rgba(255,230,170,0.6)' : 'rgba(255,230,170,0.35)';
    for (let i = 0; i < 22; i++) {
      const dx = (i * 173) % 1280;
      const dy = 60 + ((i * 97 + s.time * (6 + i % 5)) % 460);
      ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, TAU); ctx.fill();
    }
  }

  // A soft permanent shimmer on hotspots Mira has not used yet, so the
  // room always shows what can be touched. Faint on purpose — the hover
  // glow is the loud one.
  function drawIdleShimmer(ctx, s) {
    if (s.won) return;
    const open = {
      clock: !s.clockUnlocked,
      drawer: !s.drawerOpen,
      portrait: !s.portraitSeen,
      cat: true,
    };
    for (const id in open) {
      if (!open[id] || s.hover === id) continue;
      const h = HOTSPOTS[id];
      const twinkle = 0.14 + Math.sin(s.time * 2 + h.x) * 0.06;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,220,140,' + twinkle + ')';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 10]);
      ctx.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
      ctx.setLineDash([]);
      // A tiny sparkle at the hotspot's top corner.
      const sx = h.x + h.w - 10, sy = h.y + 8;
      ctx.fillStyle = 'rgba(255,240,180,' + (twinkle + 0.25) + ')';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 2, sy); ctx.lineTo(sx + 6, sy);
      ctx.lineTo(sx + 2, sy + 2); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 2, sy + 2);
      ctx.lineTo(sx - 6, sy); ctx.lineTo(sx - 2, sy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawHotspotGlow(ctx, s) {
    if (!s.hover || s.won) return;
    const h = HOTSPOTS[s.hover];
    if (!h) return;
    const pulse = 0.45 + Math.sin(s.time * 4) * 0.15;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,220,140,' + pulse + ')';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(h.x - 6, h.y - 6, h.w + 12, h.h + 12);
    ctx.setLineDash([]);
    // Label tag above the hotspot.
    ctx.font = 'bold 15px Georgia, serif';
    const label = h.label;
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(CFG.width - tw - 28, h.x + h.w / 2 - tw / 2 - 8));
    ctx.fillStyle = 'rgba(20,12,6,0.85)';
    ctx.fillRect(lx, h.y - 32, tw + 16, 24);
    ctx.fillStyle = '#ffe6a8';
    ctx.fillText(label, lx + 8, h.y - 14);
    ctx.restore();
  }

  function drawVignette(ctx, s) {
    // The vignette lifts once the clock wakes, so the win reads bright.
    const edge = s && s.won ? 0.14 : 0.42;
    const v = ctx.createRadialGradient(640, 300, 320, 640, 300, 780);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,' + edge + ')');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, CFG.width, CFG.sceneBottom);
  }

  return { draw: draw };
})();
