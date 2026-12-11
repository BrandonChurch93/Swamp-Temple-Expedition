import json, sys
a = json.load(open(sys.argv[1]))
for run in a['runs']:
    print('RUN', run['name'], '| loading line', run.get('loadingLine'), '| fault', run.get('fault'), '| said', len(run.get('said', [])))
    for s in run['steps']:
        m = s['m']; c = m['canvas']; g = c['gl'] or {}
        print(f" {s['step']} [{s['at']} s]: inner {m['inner']} dpr {m['dpr']} html {m['htmlBackground']} scheme {m['colorScheme']} | canvas rect {c['rect']} drawing {c['drawing']} style {c['styleWH']} stage {c['stage']} | gl buffer {g.get('buffer')} alpha {g.get('alpha')} clear {g.get('clear')} viewport {g.get('viewport')} | gap under {round(m['inner'][1]-c['rect'][3],1)} right {round(m['inner'][0]-c['rect'][2],1)} | loading shown {m['loadingShown']}")
        for e in m['shown']:
            if e['name'] in ('div#stage', 'canvas#view'): continue
            print(f"    {e['name']} in {e['parent']} rect {e['rect']} font {e['font']} bg {e['background']} op {e['opacity']} {e['visibility']} {e['position']} lines {e.get('lines')} text {e['text'][:60]!r}")
