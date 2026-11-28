"""Compare two screenshot folders pixel by pixel: python tools/compare.py before after"""
import sys, pathlib
from PIL import Image, ImageChops
a, b = map(pathlib.Path, sys.argv[1:3])
bad = 0
names = sorted({p.name for p in a.glob('*.png')} | {p.name for p in b.glob('*.png')})
for n in names:
    pa, pb = a / n, b / n
    if not (pa.exists() and pb.exists()):
        print('MISSING', n); bad += 1; continue
    ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
    if ia.size != ib.size:
        print('SIZE', n, ia.size, ib.size); bad += 1; continue
    d = ImageChops.difference(ia, ib).getbbox()
    print('same ' if d is None else 'DIFF ', n, '' if d is None else d)
    bad += d is not None
print(f'{len(names)} images, {bad} differ'); sys.exit(1 if bad else 0)
