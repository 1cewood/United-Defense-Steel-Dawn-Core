from pathlib import Path
import shutil,sys,zipfile,subprocess,time,os
base=Path('.work/ruins_safe').resolve()
s=base/'server'
mode=sys.argv[1]
assert mode in ('before','after','restart','full','off')
assert 'server-ip=127.0.0.1' in (s/'server.properties').read_text()
name='After' if mode=='restart' else mode.capitalize()
world=s/name
log=base/(mode+'.log')
assert not log.exists(),log
if mode=='restart':
 assert (world/'data/RuinsPositionsFile.txt').is_file()
else:
 assert not world.exists(),world
jar=next((s/'mods').glob('*ruins*.jar'))
orig=next(Path('backups/ruins_before_safe_20261222/mods').glob('*ruins*.jar'))
old=mode=='before'
shutil.copy2(orig if old else base/'candidate.jar',jar)
with zipfile.ZipFile(jar,'a') as z:
 for c in (base/'probe').rglob('*.class'):z.write(c,c.relative_to(base/'probe').as_posix())
if mode!='restart':
 (s/'restart.flag').unlink(missing_ok=True)
 d=world/'data';d.mkdir(parents=True)
 with (d/'RuinsPositionsFile.txt').open('w',encoding='utf-8') as f:
  f.write('# Legacy rows, no footer\n')
  for i in range(12000):
   x=10000+32*(i%100);z=10000+32*(i//100)
   f.write(f'{x} 64 {z} {x+7} 72 {z+7} legacy.tml\n')
  f.write('-80 0 -80 -65 -46 -65 old_negative.tml\n')
 if old:shutil.copyfile(orig.parents[1]/'config/ruins.txt',s/'config/ruins.txt')
 else:
  shutil.copyfile(base/'ruins.txt',s/'config/ruins.txt')
  if mode in ['full','off']:(d/'ruins.txt').write_text((base/'ruins.txt').read_text().replace('auditLevel=1','auditLevel='+('2' if mode=='full' else '0')))
else:(s/'restart.flag').touch()
with log.open('xb') as out:
 p=subprocess.Popen(['C:/Program Files/Java/jdk-21/bin/java.exe','@user_jvm_args.txt','@libraries/net/minecraftforge/forge/1.20.1-47.4.10/win_args.txt','nogui','--world',name],cwd=s,stdout=out,stderr=subprocess.STDOUT,stdin=subprocess.PIPE,creationflags=subprocess.CREATE_NO_WINDOW)
 print('pid',p.pid,flush=True)
 try:
  for _ in range(420):
   if p.poll()!=None:break
   time.sleep(1)
   data=log.read_bytes()
   if b'[RQA] DONE' in data or b'[RQA] FAIL' in data or b'Failed to start the minecraft server' in data:break
 finally:
  if p.poll()==None:p.stdin.write(b'stop\r\n');p.stdin.flush()
  try:rc=p.wait(timeout=95)
  except subprocess.TimeoutExpired:p.terminate();rc=p.wait()
 print('exit',rc)
 if (s/'after480.txt').exists() and mode!='restart':shutil.copy2(s/'after480.txt',base/(mode+'.txt'))
 assert rc==0 and b'[RQA] DONE' in log.read_bytes()
 if (world/'data/RuinsSpawnAudit.csv').exists():shutil.copy2(world/'data/RuinsSpawnAudit.csv',base/(mode+'.csv'))
 if mode=='restart':
  for ext in ['','.bak']:
   shutil.copy2(world/('data/RuinsPositionsFile.txt'+ext),base/('restart.txt'+ext))
