// The whole walk at an address, read on the page itself (the lead's note n2471, Dec 4, 2026). No test and no part of the build.
//
// The page plays a take by itself where its address ends in
//   ?mode=autopilot&take=takes/whole.take.json.gz&stats=1
// and the file takes/whole.take.json.gz lies beside the built files. The stats line in the page's corner then shows the
// tick as it runs and, at the end, "take takes/whole.take.json.gz: ended at tick <n>".
//
// This one expression, run in the console of the frame that holds the site, at any moment and as often as wanted,
// gives one line: the commit, the tick and the take's last tick, whether the take has ended, the walk's state, a fault
// or a notice if there is one, the requests that failed, the hosts asked, the frames shown and the seconds since the
// page was opened. It reads; it changes nothing on the page.
(() => {
  const s = window.showcase;
  const i = s.info();
  const a = i.world.autopilot;
  let t;
  let threw = 'none';
  try {
    t = s.state();
  } catch (e) {
    threw = e.message;
  }
  const notice = document.getElementById('notice');
  const asked = performance.getEntriesByType('resource');
  const failed = asked.filter((r) => r.responseStatus >= 400 || (r.responseStatus === 0 && r.transferSize === 0 && r.decodedBodySize === 0));
  const hosts = [...new Set(asked.map((r) => new URL(r.name).host))];
  const shown = /mean of (\d+) so far/.exec(document.getElementById('stats')?.textContent ?? '');
  return [
    `commit ${i.hashes.commit ?? 'unknown'}${i.hashes.commitDirty ? ' (built from changed files)' : ''}`,
    `tick ${t ? t.tick : '?'} of ${a.endTick}`,
    `take ${a.take}: loaded ${a.loaded}, ended ${a.ended}`,
    `state ${t ? t.walker.table.at : '?'}`,
    `fault ${t && t.fault ? t.fault.words : a.fault ?? threw}`,
    `notice ${notice && !notice.hidden ? notice.textContent : 'none'}`,
    `requests ${asked.length}, failed ${failed.length}${failed.length ? ` (${failed.map((r) => r.name).join(', ')})` : ''}`,
    `hosts ${hosts.join(', ')}`,
    `frames shown ${shown ? shown[1] : '?'}`,
    `seconds ${Math.round(performance.now() / 1000)}`,
  ].join(' | ');
})()
