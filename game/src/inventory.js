// The inventory strip: a wooden bar at the bottom of the screen holding
// Mira's objects. Click one to pick it up (selected), click it again to
// put it back down. A selected object is used by clicking a hotspot.

const Inventory = (function () {
  const SLOT = 78;
  const GAP = 16;

  function slotRect(i) {
    const total = GameState.inventory.length * (SLOT + GAP) - GAP;
    const x0 = (CFG.width - total) / 2;
    return { x: x0 + i * (SLOT + GAP), y: CFG.inventoryTop + 1, w: SLOT, h: SLOT };
  }

  function itemAt(px, py) {
    for (let i = 0; i < GameState.inventory.length; i++) {
      const r = slotRect(i);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return GameState.inventory[i];
    }
    return null;
  }

  function draw(ctx, s) {
    // Wooden strip with a brass edge.
    ctx.fillStyle = '#2c1a0c';
    ctx.fillRect(0, CFG.inventoryTop, CFG.width, CFG.inventoryBottom - CFG.inventoryTop);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(0, CFG.inventoryTop, CFG.width, 3);
    ctx.fillStyle = '#b9a586';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 24, CFG.inventoryTop + 26);
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = '#8a7a5a';
    // The hint shares the strip with the slots: with four objects the
    // slots start further left, so the hint gets the short version.
    const hint = s.selected
      ? 'Using: ' + selectedName() + ' \u2014 click something in the room.'
      : (GameState.inventory.length >= 4
        ? 'Click an object, then click the room to use it.'
        : 'Click an object to pick it up, then click something in the room.');
    ctx.fillText(hint, 150, CFG.inventoryTop + 26);

    GameState.inventory.forEach(function (item, i) {
      const r = slotRect(i);
      const selected = s.selected === item.id;
      if (selected) {
        // A warm halo around the slot, so the picked-up object reads even
        // in a small thumbnail.
        ctx.save();
        ctx.shadowColor = 'rgba(255,217,130,0.9)';
        ctx.shadowBlur = 18;
        ctx.fillStyle = '#6b4a26';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.restore();
      } else {
        ctx.fillStyle = '#3d2716';
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
      ctx.strokeStyle = selected ? '#ffd982' : '#8a6b3f';
      ctx.lineWidth = selected ? 4 : 2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      // Icons draw ~1.35x larger than before.
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2 - 6);
      ctx.scale(1.35, 1.35);
      ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2 - 6));
      drawItemIcon(ctx, item.id, r.x + r.w / 2, r.y + r.h / 2 - 6);
      ctx.restore();
      ctx.fillStyle = selected ? '#ffe6a8' : '#d8c9a8';
      ctx.font = (selected ? 'bold ' : '') + '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.name, r.x + r.w / 2, r.y + r.h - 8);
    });
    ctx.textAlign = 'left';
  }

  function selectedName() {
    const item = GameState.inventory.find(function (i) { return i.id === GameState.state.selected; });
    return item ? item.name : '';
  }

  // Each inventory object is drawn as a small painted icon.
  function drawItemIcon(ctx, id, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    if (id === 'key') {
      ctx.strokeStyle = '#d8b25e';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-6, 0, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(18, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(13, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 7); ctx.stroke();
    } else if (id === 'oil') {
      ctx.fillStyle = '#b08d4f';
      ctx.beginPath();
      ctx.moveTo(-12, -8); ctx.lineTo(8, -8); ctx.lineTo(12, 10); ctx.lineTo(-12, 10);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#d8b25e';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(18, -14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-4, -16); ctx.stroke();
      ctx.fillStyle = '#2e2118';
      ctx.font = 'bold 9px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OIL', 0, 6);
    } else if (id === 'note') {
      // A folded paper scrap, Grandfather's handwriting on it.
      ctx.fillStyle = '#f3e6c8';
      ctx.beginPath();
      ctx.moveTo(-12, -10); ctx.lineTo(12, -10); ctx.lineTo(10, 10); ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a6b3f';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-7, -4); ctx.lineTo(7, -4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, 1); ctx.lineTo(7, 1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, 6); ctx.lineTo(3, 6); ctx.stroke();
    } else if (id === 'crank') {
      ctx.strokeStyle = '#d8b25e';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(16, -2); ctx.stroke();
      ctx.fillStyle = '#d8b25e';
      ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.textAlign = 'left';
  }

  return { slotRect: slotRect, itemAt: itemAt, draw: draw, drawItemIcon: drawItemIcon };
})();
