"""Every file in js/ must be reachable from the entry point js/init.js through import statements (side-effect imports
included). A module nothing imports never runs: its event listeners are silently dead. Exit 1 if any file is unreachable."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1] / 'js'
seen, todo = set(), [ROOT / 'init.js']
while todo:
    f = todo.pop()
    if f in seen: continue
    seen.add(f)
    for m in re.finditer(r"""(?:import|export)\s*(?:[^'";]*?\sfrom\s*)?['"](\.[^'"]+)['"]""", f.read_text()):
        todo.append((f.parent / m.group(1)).resolve())
allf = {p.resolve() for p in ROOT.rglob('*.js')}
dead = sorted(allf - seen)
for p in dead: print('UNREACHABLE', p.relative_to(ROOT.parent))
print(f'{len(allf)} files in js/, {len(dead)} not reachable from js/init.js'); sys.exit(1 if dead else 0)
