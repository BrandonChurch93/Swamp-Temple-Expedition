// Tests of the trial of the film's drawer (tools/film-trial.mjs): what it refuses of its flags, the folder it writes
// under, and the quality it encodes with, a key of the trial's own (the lead's ruling FC-15 of Dec 14, 2026, point 3).
// Nothing is drawn, encoded or written here, no browser is started and no picture is opened: the functions are asked
// by hand, and the tree's config is read as it stands.
import { describe, expect, it } from 'vitest';
import { readConfig } from '../../tools/lib/config.mjs';
import { filmRunSettings } from '../../tools/lib/film-command.mjs';
import { TRIAL_FOLDER, TRIAL_QUALITY_AT, TRIAL_WORDS, trialConfig, trialFaults, trialQuality } from '../../tools/film-trial.mjs';

const real = readConfig();
const FLAGS = { tier: 'rough', cut: 'out/work/film/trial/made-up/MADE-UP.cut.json', takes: 'out/work/film/trial/made-up/MADE-UP.takes.json' };

describe('the quality of the trial, a key of its own', () => {
  it('reads the trial\'s own key and nothing else, and refuses in words where it names no number', () => {
    expect(TRIAL_QUALITY_AT).toBe('tools.film.trial.quality');
    expect(trialQuality({ tools: { film: { trial: { quality: 17 } } }, film: { roughCut: { quality: 29 } } })).toBe(17);
    for (const none of [{}, { tools: { film: {} } }, { tools: { film: { trial: {} } } }, { tools: { film: { trial: { quality: null } } } }, { tools: { film: { trial: { quality: '14' } } } }, { tools: { film: { trial: { quality: NaN } } } }]) {
      expect(() => trialQuality({ ...none, film: { roughCut: { quality: 29 } } })).toThrow(/tools\.film\.trial\.quality holds no number: the trial encodes with a quality of its own, read there and nowhere else/);
    }
  });

  it('hands the command a copy whose preview-size quality is the trial\'s own, under the folder named trial, and changes nothing of the config it was handed', () => {
    const before = JSON.stringify(real);
    const made = trialConfig(real);
    expect(JSON.stringify(real)).toBe(before);
    expect(made.film.roughCut.quality).toBe(real.tools.film.trial.quality);
    expect(made.tools.film.folder).toBe(`${real.tools.film.folder}/${TRIAL_FOLDER}`);
    // Nothing else of the copy differs: put the two back and it is the config.
    const back = { ...made, film: { ...made.film, roughCut: { ...made.film.roughCut, quality: real.film.roughCut.quality } }, tools: { ...made.tools, film: { ...made.tools.film, folder: real.tools.film.folder } } };
    expect(JSON.stringify(back)).toBe(before);
    // The film command, handed the copy, encodes a preview-size run at the trial's number and writes under the trial folder.
    for (const tier of ['rough', 'preview']) {
      const settings = filmRunSettings({ config: made, tier });
      expect(settings.quality).toBe(real.tools.film.trial.quality);
      expect(settings.folder).toBe(`${real.tools.film.folder}/${TRIAL_FOLDER}/${tier}`);
    }
    // Handed the config itself, the command reads the rough cut's own number as before: the trial's key is the trial's alone.
    expect(filmRunSettings({ config: real, tier: 'rough' }).quality).toBe(real.film.roughCut.quality);
    // The film tier stays refused while the film's own quality is unset, in the copy as in the config.
    expect(() => filmRunSettings({ config: made, tier: 'film' })).toThrow(/tools\.film\.quality is not named/);
  });

  it('leaves the quality as it stands where the config names none for the trial: the command is never handed a made-up number', () => {
    const bare = { ...real, tools: { ...real.tools, film: { ...real.tools.film, trial: undefined } } };
    expect(trialConfig(bare).film.roughCut.quality).toBe(real.film.roughCut.quality);
    expect(() => trialQuality(bare)).toThrow(/holds no number/);
  });

  it('the tree\'s config today: the trial\'s quality is a number with its note, the rough cut\'s stays 29 and the film\'s stays unset', () => {
    expect(typeof real.tools.film.trial.quality).toBe('number');
    expect(real.tools.film.trial.note).toMatch(/FC-15/);
    expect(real.tools.film.trial.note).toMatch(/MEASURED/);
    expect(real.film.roughCut.quality).toBe(29);
    expect(real.tools.film.quality).toBeNull();
    expect(real.tools.film.proof.maxMeanDifference).toBe(0.5);
  });
});

describe('what the trial refuses of its flags', () => {
  it('takes a made-up cut list, a list of takes and a preview-size tier', () => {
    expect(trialFaults({ flags: FLAGS })).toEqual([]);
    expect(trialFaults({ flags: { ...FLAGS, tier: 'preview', lanes: 1, plan: true } })).toEqual([]);
  });

  it('refuses the film tier, the film\'s own cut list by its path, a join with sound, and a flag left out', () => {
    expect(trialFaults({ flags: { ...FLAGS, tier: 'film' } }).join(' ')).toMatch(/the tier film is refused here/);
    expect(trialFaults({ flags: { ...FLAGS, cut: 'cut/CUTLIST.json' } }).join(' ')).toMatch(/the trial draws a made-up cut list alone, never the film's own/);
    expect(trialFaults({ flags: { ...FLAGS, cut: './cut/../cut/CUTLIST.json' } }).join(' ')).toMatch(/never the film's own/);
    expect(trialFaults({ flags: { ...FLAGS, sound: 'out/work/sound/mix.wav' } }).join(' ')).toMatch(/--sound is refused here/);
    expect(trialFaults({ flags: {} })).toHaveLength(3);
  });

  it('says of itself in words that it is a trial and no film', () => {
    expect(TRIAL_WORDS).toMatch(/THIS IS A TRIAL OF THE DRAWER, NOT A FILM/);
    expect(TRIAL_WORDS).toMatch(/nothing of it is shown, copied out or delivered/);
    expect(TRIAL_FOLDER).toBe('trial');
  });
});
