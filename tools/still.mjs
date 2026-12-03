// npm run still: draws one frame of a take, or one view, to a PNG in out/work/stills/ with its record.
//
//   npm run still -- --view testscene                       one view (any view of `views`, or testscene)
//   npm run still -- --frame 45                             one frame of the take (the stand-in take until `npm run perform` makes takes)
//   npm run still -- --take out/work/takes/x.json --frame 45
//   --tier rough|preview|film   --width 1280 --height 720   --format preview|sceneStill|final
//   --diagnostic ids            a diagnostic view (flat colours, drawn by code from the scene)
//   --out <file under out/work/>
//   --pieces                    also writes the test scene's placed pieces to out/work/testscene/pieces.json
//
// With no --tier a still is drawn at the film tier and a frame at the preview tier; with no size, a still
// at formats.sceneStill and a frame at formats.preview (kit/05-ARCHITECTURE.md, Recording and rendering).
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { drawFrame, drawStill, loadTake, openShowcase, recordOf, standInTake, writeOut } from './lib/capture.mjs';
import { mayRecord } from './lib/preset-core.mjs';

function sizeOf(config, flags, isFrame) {
  const named = {
    preview: config.formats.preview,
    sceneStill: config.formats.sceneStill,
    final: /4K/i.test(String(config.film.finalResolution)) ? { width: 3840, height: 2160 } : null,
  };
  if (flags.width || flags.height) {
    const width = Number(flags.width);
    const height = Number(flags.height);
    if (!Number.isInteger(width) || !Number.isInteger(height)) throw new Error('--width and --height are whole numbers of pixels, given together.');
    return { width, height };
  }
  const name = flags.format ?? (isFrame ? 'preview' : 'sceneStill');
  if (!named[name]) throw new Error(`--format ${name} is not a format. The formats are: preview, sceneStill, final.`);
  return { width: named[name].width, height: named[name].height };
}

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const isFrame = flags.frame !== undefined;
  if (!isFrame && !flags.view && !flags.pieces) throw new Error('Give --view <view> or --frame <index> (or --pieces). Example: npm run still -- --view testscene --tier rough');
  const tier = flags.tier ?? (isFrame ? 'preview' : 'film');
  if (!config.tiers[tier] || typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier. The tiers are: rough, preview, film.`);
  const { width, height } = sizeOf(config, flags, isFrame);
  const diagnostic = typeof flags.diagnostic === 'string' ? flags.diagnostic : null;
  const query = flags.seed !== undefined ? { seed: flags.seed } : {};

  const session = await openShowcase({ mode: 'capture', width, height, tier, query });
  try {
    if (flags.pieces) {
      const doc = await session.page.evaluate(() => window.showcase.testscene.pieces());
      const file = writeOut(rootPath('out', 'work', 'testscene', 'pieces.json'), JSON.stringify(doc, null, 1) + '\n');
      console.log(`pieces: ${doc.count} pieces of the heavy test scene (seed ${doc.seed}) -> ${relative(rootPath(), file)}`);
      if (!isFrame && !flags.view) return;
    }
    let drawn;
    let name;
    if (isFrame) {
      const index = Number(flags.frame);
      if (!Number.isInteger(index) || index < 0) throw new Error('--frame is a whole number, 0 or more.');
      const take = typeof flags.take === 'string' ? JSON.parse(readFileSync(resolve(flags.take), 'utf8')) : standInTake(config);
      // A take that was given asks for a place: the frame is drawn only where the page says its preset is built.
      const loaded = mayRecord(session, await loadTake(session, take), { given: typeof flags.take === 'string' });
      if (diagnostic) await session.page.evaluate((d) => window.showcase.setDiagnostic(d), diagnostic);
      drawn = await drawFrame(session, index);
      drawn.take = loaded;
      name = `frame-${String(index).padStart(5, '0')}`;
    } else {
      drawn = await drawStill(session, { view: flags.view, tier, width, height, diagnostic });
      name = `view-${flags.view}`;
    }
    const stem = `${name}${diagnostic ? `-${diagnostic}` : ''}-${tier}-${width}x${height}`;
    const file = typeof flags.out === 'string' ? resolve(flags.out) : rootPath('out', 'work', 'stills', `${stem}.png`);
    if (!file.startsWith(rootPath('out', 'work'))) throw new Error('--out must be a file under out/work/.');
    writeOut(file, drawn.png);
    const record = recordOf(session, {
      what: isFrame ? 'one frame of a take' : 'one view', file: relative(rootPath(), file), sha256: drawn.sha256, pixelSha256: drawn.pixelSha256,
      width: drawn.width, height: drawn.height, tier, diagnostic, seconds: +drawn.seconds.toFixed(3), loadSeconds: +session.loadSeconds.toFixed(3),
      drawn: drawn.record, take: drawn.take ?? null,
    });
    writeOut(file.replace(/\.png$/, '') + '.json', JSON.stringify(record, null, 1) + '\n');
    console.log(`still: ${relative(rootPath(), file)}`);
    console.log(`  ${drawn.width}x${drawn.height}, tier ${tier} (${drawn.record.samples} sample${drawn.record.samples === 1 ? '' : 's'})${diagnostic ? `, diagnostic ${diagnostic}` : ''}, ${drawn.seconds.toFixed(2)} s to draw, ${session.loadSeconds.toFixed(2)} s to load`);
    console.log(`  sha256 ${drawn.sha256}`);
    if (drawn.record.standIn) console.log(`  STAND-IN: this is the heavy test scene${drawn.record.standsInFor ? `, standing in for the view ${drawn.record.standsInFor}, which is not built` : ''}.`);
  } finally {
    await session.close();
  }
}

main().catch((e) => {
  console.error(`still: ${e.message}`);
  process.exit(1);
});
