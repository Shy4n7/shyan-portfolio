"""Builds hunt.js, the data behind the "Still looking" page, from the TESS hunt results in the QViT-Exo repo.

    python tools/make_hunt.py ../QViT-Exo/results   (run from the site folder)

Reads every tess_hunt*/stars_searched.csv and all_signals.csv it finds there.
"""
import csv, glob, json, re, sys, datetime
root = sys.argv[1]
read = lambda name: [r for f in sorted(glob.glob(f'{root}/tess_hunt*/{name}')) for r in csv.DictReader(open(f))]
num = lambda s, d=None: round(float(s), d) if s not in ('', 'nan', None) else None
stars, signals = {r['tic']: r for r in read('stars_searched.csv')}, read('all_signals.csv')
# the clearest reason first; "too weak" only when nothing more telling failed
WHY = [('orbit_outside_star', 'orbit'), ('not_sinusoid', 'wave'), ('odd_even', 'pair'), ('secondary', 'pair'), ('centroid', 'near'), ('depth', 'big'), ('rp', 'big'),
       ('no_dominant_event', 'once'), ('n_transits', 'once'), ('not_at_gap_edges', 'gap'), ('sde', 'weak'), ('snr', 'weak')]
def why(s):
    weak = float(s['chk_snr>=7.1']) < 7.1 or float(s['chk_sde>=9']) < 9
    for key, code in WHY:
        if re.search(rf'\b{key}', s['failed']) and not (weak and code != 'weak'):
            return code
    return 'weak'
out = []
for tic, r in stars.items():
    own = sorted((s for s in signals if s['tic'] == tic), key=lambda s: -float(s['sde']))
    best = own[0] if own else None
    out.append([int(tic), num(r['tmag'], 1), num(r['teff'], 0), {'recent': 0, 'oldest': 1, 'unsearched': 2}[r['pool']], int(r['sector'])]
               + ([num(best['period'], 2), num(best['depth_ppm'], 0), why(best), int(best['passed'] == 'True')] if best else [None, None, 'none', 0]))
runs = sorted(re.findall(r'(\d{4}-\d\d-\d\d)', ' '.join(glob.glob(f'{root}/TESS_HUNT_RUN_*.md'))))
data = dict(run=runs[-1] if runs else str(datetime.date.today()), signals=len(signals), passed=sum(s['passed'] == 'True' for s in signals), stars=out)
open('hunt.js', 'w').write('// built by make_hunt.py from the TESS hunt results\nwindow.HUNT = ' + json.dumps(data, separators=(',', ':')) + ';\n')
from collections import Counter
print(len(out), 'stars,', data['signals'], 'signals,', data['passed'], 'passed', Counter(o[7] for o in out), 'all:', Counter(map(why, signals)))
