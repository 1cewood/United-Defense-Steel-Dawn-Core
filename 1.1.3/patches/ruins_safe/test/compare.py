"""Run from workspace root after before/after/restart. No live saves or mods are opened."""
from pathlib import Path
import csv, statistics, re, zlib
base=Path('.work/ruins_safe')
logs={m:(base/(m+'.log')).read_text(encoding='utf8',errors='ignore') for m in ['before','after','restart']}
for log in logs.values():
    assert '[RQA] DONE' in log and '[RQA] FAIL' not in log

def check(mode):
    log=logs[mode]
    assert re.findall(r'collision5000ms=[.0-9]+ pass=(\d+)',log)==['2667']*6
    print(mode,re.search(r'real480ms=.*',log).group(),re.search(r'rewrites=\d+',log).group())
    for test in ['scan2000ms','collision5000ms','reject1000ms','cleanSaveMs']:
        samples=[float(v) for v in re.findall(r'\[RQA\] '+test+'=([0-9.]+)',log)][-5:]
        assert len(samples)==5
        print(test,statistics.median(samples))
    audit=base/(mode+'.csv')
    with audit.open(encoding='utf8',newline='') as f:
        rows=list(csv.DictReader(f))
    print('audit',len(rows),'rows',audit.stat().st_size,'bytes')
    successes=[r for r in rows if r['event']=='SUCCESS']
    occupied=set()
    for r in successes:
        x1,z1,x2,z2=[int(r[k]) for k in ['xMin','zMin','xMax','zMax']]
        d=max(x2-x1,z2-z1)
        area={(x,z) for x in range((x1+x2-d)//32,(x1+x2+d)//32+1)
                    for z in range((z1+z2-d)//32,(z1+z2+d)//32+1)}
        assert not occupied & area
        occupied.update(area)
    print('new structures',len(successes),'nonoverlapping chunks',len(occupied))
    return successes

a,b=map(check,['before','after'])
assert len(a)==len(b)==21
for r,s in zip(a,b):
    assert all(r[k]==s[k] for k in ['x','z','template','actualTier','requestedTier','attemptIndex','chanceRoll'])
    if any(r[k]!=s[k] for k in ['xMin','zMin','xMax','zMax']):
        print('corrected XZ bounds',s['template'])
print('identical anchors, templates, tiers, attempt indices and rolls')
assert 'OK all persisted rows loaded' in logs['restart']
for filename,count in [('after.txt',12022),('restart.txt.bak',12023),('restart.txt',12024)]:
    lines=(base/filename).read_bytes().splitlines()
    rows=[l for l in lines if l and not l.startswith(b'#')]
    assert len(rows)==count and all(int(l.split()[1])<=int(l.split()[4]) for l in rows)
    crc=zlib.crc32(b''.join(l+b'\n' for l in rows))
    assert lines[-1].decode()==f'# END count={count} crc32={crc:x}'
    print(filename,lines[-1].decode())
