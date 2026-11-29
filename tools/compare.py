"""Compare two screenshot folders pixel by pixel: python tools/compare.py before after [--tol PREFIX=PIXELS ...]

Exact by default. --tol s_=200 lets files whose name starts with s_ differ by up to 200 pixels: tools/states.py is not
repeatable to the last pixel even on unchanged code (about 100 pixels in the zoom-ring/dial corner differ between runs)."""
import sys, pathlib
from PIL import Image, ImageChops
args = sys.argv[1:]
tol = {}
while '--tol' in args:
    i = args.index('--tol'); k, v = args[i + 1].split('='); tol[k] = int(v); del args[i:i + 2]
a, b = map(pathlib.Path, args[:2])
bad = 0
names = sorted({p.name for p in a.glob('*.png')} | {p.name for p in b.glob('*.png')})
for n in names:
    pa, pb = a / n, b / n
    if not (pa.exists() and pb.exists()):
        print('MISSING', n); bad += 1; continue
    ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
    if ia.size != ib.size:
        print('SIZE', n, ia.size, ib.size); bad += 1; continue
    diff = ImageChops.difference(ia, ib)
    box = diff.getbbox()
    npx = diff.convert('L').point(lambda v: 255 if v else 0).histogram()[255] if box else 0
    allowed = max([t for k, t in tol.items() if n.startswith(k)] or [0])
    ok = npx <= allowed
    print('same ' if box is None else ('~ok  ' if ok else 'DIFF '), n, '' if box is None else f'{npx}px {box}')
    bad += not ok
print(f'{len(names)} images, {bad} differ'); sys.exit(1 if bad else 0)
