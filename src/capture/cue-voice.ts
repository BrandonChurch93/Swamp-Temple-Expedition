// The page's side of a sound at a cue (./cue-sound.ts says which slice of which pack): it fetches a pack once,
// from the site's own files, decodes it and plays slices of it. Nothing here is asked for unless the pack index
// names a slice, so a silent world asks for no file. A pack that is not there, or that the browser cannot decode,
// is said once in the console and stays silent: sound never stops the walk. It reads no clock of its own and
// touches no state.
import type { CuePlay } from './cue-sound.ts';

/** Makes the voice: `address` is where the packs stand (a relative address), `say` takes the words of a fault. */
export function cueVoice(address: string, say: (text: string) => void): (play: CuePlay) => void {
  let context: AudioContext | null = null;
  const packs = new Map<string, Promise<AudioBuffer | null>>();
  const pack = (file: string, into: AudioContext): Promise<AudioBuffer | null> => {
    let known = packs.get(file);
    if (!known) {
      known = fetch(`${address}${file}`)
        .then((answer) => {
          if (!answer.ok) throw new Error(`the site answered ${answer.status}`);
          return answer.arrayBuffer();
        })
        .then((bytes) => into.decodeAudioData(bytes))
        .catch((e: unknown) => {
          say(`The sound pack ${file} is not played: ${e instanceof Error ? e.message : String(e)}.`);
          return null;
        });
      packs.set(file, known);
    }
    return known;
  };
  return (play) => {
    try {
      context ??= new AudioContext();
      const into = context;
      if (into.state === 'suspended') void into.resume().catch(() => undefined);
      void pack(play.file, into).then((buffer) => {
        if (!buffer) return;
        const source = into.createBufferSource();
        source.buffer = buffer;
        source.connect(into.destination);
        source.start(0, play.startSeconds, play.seconds);
      });
    } catch (e) {
      say(`The sound of ${play.cue} is not played: ${e instanceof Error ? e.message : String(e)}.`);
    }
  };
}
