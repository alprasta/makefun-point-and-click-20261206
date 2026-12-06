// Tiny WebAudio sound kit: every sound is synthesized, no audio files.
// The context is created on the first click, so browsers allow it.

const SoundKit = (function () {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type, vol) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, ac.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + dur + 0.05);
  }

  return {
    // A soft blip for clicking anything.
    click: function () { tone(660, 0, 0.09, 'triangle', 0.08); },
    // A wooden thunk for the drawer.
    thunk: function () { tone(140, 0, 0.16, 'sine', 0.18); tone(90, 0.02, 0.2, 'sine', 0.14); },
    // A bright metallic click for the key turning.
    unlock: function () { tone(1180, 0, 0.08, 'square', 0.05); tone(880, 0.07, 0.14, 'square', 0.05); },
    // A slow glissando for oil spreading over gears.
    oil: function () { tone(520, 0, 0.5, 'sine', 0.07); tone(780, 0.15, 0.5, 'sine', 0.06); },
    // The clock's chime: four notes, low to high, like a tower bell.
    chime: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone(f, i * 0.32, 1.1, 'sine', 0.14);
        tone(f / 2, i * 0.32, 1.2, 'triangle', 0.07);
      });
    },
    // A short purr: two low pulses.
    purr: function () { tone(110, 0, 0.12, 'sawtooth', 0.04); tone(110, 0.16, 0.12, 'sawtooth', 0.04); },
  };
})();
