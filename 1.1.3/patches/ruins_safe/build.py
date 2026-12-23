"""Run with Python 3.11+ in the pack workspace. Build only. Never edits a world or a live mod."""
from pathlib import Path
import subprocess, os, zipfile, hashlib, sys
src = Path(__file__).resolve().parent
root = src.parents[1]
build = root/'.work/ruins_safe'
build.mkdir(parents=True,exist_ok=True)
backup = root/'backups/ruins_before_safe_20261222'
base = next((backup/'mods').glob('*ruins*.jar'))
assert hashlib.sha256(base.read_bytes()).hexdigest()=='890988029d920aa8071cbde4650985452741407d806f87884ead27694c932fb3'
lib=root/'.minecraft/libraries'
cp=[base,next(lib.glob('net/minecraft/client/1.20.1-*/client-*-srg.jar'))]
cp.extend(p for p in lib.rglob('*.jar') if not p.name.endswith(('-sources.jar','-javadoc.jar')))
jdk=Path('C:/Program Files/Java/jdk-21/bin')
def compile_to(directory, sources):
    directory.mkdir(exist_ok=True)
    args=['--release','17','-proc:none','-encoding','UTF-8','-d',str(directory),'-cp',os.pathsep.join(map(str,cp)),*map(str,sources)]
    # File paths can be longer than the Windows command line limit.
    argfile=build/'compile.args'
    argfile.write_text('\n'.join('"'+s.replace('\\','/')+'"' for s in args),encoding='utf-8')
    subprocess.run([jdk/'javac.exe','-J-Dfile.encoding=UTF-8','@'+str(argfile)],check=True)
classes=build/'classes'
sources=sorted((src/'src').glob('*.java'))
compile_to(classes, sources)
if '--test' in sys.argv:compile_to(build/'probe',[src/'test/RuinBenchmark.java'])
prefix='atomicstryker/ruins/common/'
replace={p.stem for p in sources}
target=build/'candidate.jar'
with zipfile.ZipFile(base) as old,zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED) as jar:
    for entry in old.infolist():
        path=entry.filename
        if path.startswith(prefix) and path.endswith('.class') and path[len(prefix):-6].split('$')[0] in replace:continue
        jar.writestr(entry,old.read(entry))
    for path in sorted((classes/prefix).glob('*.class')):
        if path.stem.split('$')[0] in replace and path.stem!='RuinGenerator$FlushThread':
            jar.write(path,path.relative_to(classes).as_posix())
with zipfile.ZipFile(target) as jar:
    assert jar.testzip() is None
    assert len(jar.namelist())==len(set(jar.namelist()))
    assert not any('Benchmark' in x for x in jar.namelist())
cfg=(backup/'config/ruins.txt').read_bytes()
(build/'ruins.txt').write_bytes(cfg.rstrip()+b'\n\n# 0=off, 1=success and exceptions, 2=full per-attempt CSV\nauditLevel=1\n# Legacy command-block scan on player section changes\nenableRuinTriggerCommands=false\n')
print('build',target,hashlib.sha256(target.read_bytes()).hexdigest())
