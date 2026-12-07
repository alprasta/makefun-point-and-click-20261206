// Grandfather's portrait: the NPC who remembers what Mira has done.
// His advice changes with the night's progress, so asking him twice is
// never the same conversation — and he always knows the next step.

const NPC = (function () {
  // One line per stage of the night. The stage is read from the live
  // state, so the portrait can never contradict what Mira has done.
  function lineFor(s) {
    if (s.won) {
      return 'Grandfather: \u201cYou did it, Mira. The town sleeps soundly tonight \u2014 because of you.\u201d';
    }
    if (s.handsSet) {
      return 'Grandfather: \u201cNow wind it, Mira. The hands point to twelve \u2014 wake the town.\u201d';
    }
    if (s.crankTaken) {
      return 'Grandfather: \u201cThe hands must point to twelve before the heart will beat. Turn the little dial, under the face.\u201d';
    }
    if (s.noteRead) {
      return 'Grandfather: \u201cBehind my smile, Mira. I kept the crank close, where no thief would look.\u201d';
    }
    if (s.clockOiled) {
      return 'Grandfather: \u201cThe gears gleam, but the crank is not where you left it. Check my drawer \u2014 and read what you find.\u201d';
    }
    if (s.clockUnlocked) {
      return 'Grandfather: \u201cOil the gears before you wind the clock, Mira \u2014 a dry heart breaks when it wakes.\u201d';
    }
    return 'Grandfather: \u201cThe key is on your belt, Mira \u2014 the clock only opens for family.\u201d';
  }

  // A second visit in the same stage gets a shorter nudge instead of
  // the full line — he remembers that he already told her.
  function lineForVisit(s) {
    const visits = s.portraitVisits || 0;
    if (visits > 1 && !s.won) {
      if (!s.clockUnlocked) return 'Grandfather: \u201cStill here? The key, Mira. On your belt.\u201d';
      if (!s.clockOiled) return 'Grandfather: \u201cOil first, wind second. I said it twice now.\u201d';
      if (!s.noteRead) return 'Grandfather: \u201cThe drawer, Mira. Read what you find there.\u201d';
      if (!s.crankTaken) return 'Grandfather: \u201cBehind my smile. You heard me the first time.\u201d';
      if (!s.handsSet) return 'Grandfather: \u201cThe little dial. Twelve. Then wind.\u201d';
    }
    return lineFor(s);
  }

  // The night in one word, for the midnight dots and for debugging:
  // locked, oiled, note, crank, midnight, awake.
  function stage(s) {
    if (s.won) return 'awake';
    if (s.handsSet) return 'midnight';
    if (s.crankTaken) return 'crank';
    if (s.noteRead) return 'note';
    if (s.clockOiled) return 'oiled';
    return 'locked';
  }

  return { lineFor: lineFor, lineForVisit: lineForVisit, stage: stage };
})();
