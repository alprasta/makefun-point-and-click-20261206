// The dialogue line: one line of text at a time, with a typewriter reveal,
// drawn in the dialogue bar under the scene.

const Dialogue = (function () {
  let text = LINES.intro;
  let shown = 0; // characters revealed so far
  let speaker = 'Mira';

  function say(line) {
    // Lines are written "Name: words" or plain narration.
    const cut = line.indexOf(': ');
    if (cut > 0 && cut < 24) {
      speaker = line.slice(0, cut);
      text = line.slice(cut + 2);
    } else {
      speaker = '';
      text = line;
    }
    shown = 0;
  }

  // A click on the dialogue bar finishes the line at once, instead of
  // making the player wait for the typewriter.
  function complete() {
    shown = text.length;
  }

  function isTyping() {
    return shown < text.length;
  }

  function tick(dt) {
    if (shown < text.length) shown = Math.min(text.length, shown + dt * 55);
  }

  function draw(ctx) {
    const x = 24, y = CFG.dialogueTop, w = CFG.width - 48, h = CFG.dialogueBottom - CFG.dialogueTop;
    // Parchment bar.
    ctx.save();
    ctx.fillStyle = '#f3e6c8';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a6b3f';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Speaker name.
    ctx.fillStyle = '#6b4423';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textBaseline = 'top';
    const name = speaker ? speaker + ':' : '';
    if (name) ctx.fillText(name, x + 16, y + 10);
    // The line itself, wrapped to two rows.
    ctx.fillStyle = '#2e2118';
    ctx.font = '18px Georgia, serif';
    const words = text.slice(0, Math.floor(shown)).split(' ');
    const lines = wrapWords(ctx, words, w - (name ? 110 : 32));
    lines.slice(0, 2).forEach(function (ln, i) {
      ctx.fillText(ln, x + (name ? 110 : 16), y + 10 + i * 24);
    });
    // Midnight, as five small dots: each step of the night fills one in,
    // so the stakes are always visible under the words.
    const done = GameState.progress();
    ctx.fillStyle = '#8a6b3f';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Midnight ' + '\u25CF'.repeat(done) + '\u25CB'.repeat(5 - done), x + w - 16, y + h - 12);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  function wrapWords(ctx, words, maxW) {
    const lines = [];
    let cur = '';
    words.forEach(function (word) {
      const trial = cur ? cur + ' ' + word : word;
      if (ctx.measureText(trial).width > maxW && cur) {
        lines.push(cur);
        cur = word;
      } else {
        cur = trial;
      }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  return { say: say, tick: tick, draw: draw, complete: complete, isTyping: isTyping, get text() { return text; } };
})();
