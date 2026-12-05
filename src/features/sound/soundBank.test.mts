/**
 * Unit tests for the sound bank: every sound is well formed, each duel sound
 * ends before the duel moves on, so sounds never run into each other, and the
 * UI sounds stay shorter and quieter than every duel sound.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FUSE, FUSE_SEGMENTS, RULES, VERSUS } from "../../config/game.ts";
import {
  DUEL_SOUND_NAMES,
  SOUND_NAMES,
  soundLength,
  type SoundName,
  SOUNDS,
  UI_SOUND_NAMES,
  type UiSoundName,
} from "./soundBank.ts";

type DuelSoundName = Exclude<SoundName, UiSoundName>;

/** The pause after each duel sound's event: the sound must end inside it. */
const LIMITS: Record<DuelSoundName, number> = {
  count: RULES.countdownBeatMs,
  go: RULES.countdownGoMs,
  right: RULES.hitPauseMs,
  comeback: RULES.hitPauseMs,
  stageClear: RULES.stageClearMs,
  heartBreak: RULES.revealMs,
  rivalHit: RULES.revealMs,
  wrong: RULES.revealMs,
  // One segment of the shortest fuse any duel can burn.
  tick:
    Math.min(VERSUS.fuseMinMs, ...Object.values(FUSE).map((f) => f.floorMs)) /
    FUSE_SEGMENTS,
  win: 1_000,
  lose: 1_000,
  dailyDone: 1_000,
  rivalJoined: 1_000,
};

/** The longest each UI sound may last: one note, or a two-note blip. */
const UI_LIMITS: Record<UiSoundName, number> = {
  click: 40,
  toggle: 40,
  open: 80,
  close: 80,
};
const UI_MAX_LEVEL = 0.2;

const levels = (names: readonly SoundName[]) =>
  names.flatMap((n) => SOUNDS[n].map((v) => v.level));
const quietestDuelVoice = Math.min(...levels(DUEL_SOUND_NAMES));
const shortestDuelSound = Math.min(...DUEL_SOUND_NAMES.map(soundLength));

describe("SOUNDS", () => {
  for (const name of SOUND_NAMES) {
    it(`${name} has well-formed voices`, () => {
      const voices = SOUNDS[name];

      assert.ok(voices.length > 0);

      for (const v of voices) {
        assert.ok(["square", "triangle", "noise"].includes(v.wave));

        if (v.wave !== "noise") {
          assert.ok(v.freq > 0);

          if (v.slideTo != null) {
            assert.ok(v.slideTo > 0);
          }
        }

        assert.ok(v.start >= 0);
        assert.ok(v.length > 0);
        assert.ok(v.level > 0 && v.level <= 1);
      }
    });
  }

  for (const name of DUEL_SOUND_NAMES) {
    it(`${name} ends before the duel moves on (${soundLength(name)} < ${LIMITS[name]} ms)`, () => {
      assert.ok(soundLength(name) < LIMITS[name]);
    });
  }

  for (const name of UI_SOUND_NAMES) {
    it(`${name} lasts at most ${UI_LIMITS[name]} ms, shorter than every duel sound`, () => {
      assert.ok(soundLength(name) <= UI_LIMITS[name]);
      assert.ok(soundLength(name) < shortestDuelSound);
    });

    it(`${name} is at most ${UI_MAX_LEVEL} and quieter than the quietest duel voice`, () => {
      for (const level of levels([name])) {
        assert.ok(level <= UI_MAX_LEVEL);
        assert.ok(level < quietestDuelVoice);
      }
    });
  }

  it("the quietest duel voice is 0.4, so UI sounds are at most half of it", () => {
    assert.equal(quietestDuelVoice, 0.4);
  });

  it("rivalHit is a strike, then heartBreak 50 ms later", () => {
    assert.equal(soundLength("rivalHit"), soundLength("heartBreak") + 50);
  });
});
