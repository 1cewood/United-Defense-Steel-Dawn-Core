from build import *
import shutil, sys
variant=sys.argv[1]
folder=work/variant
folder.mkdir(exist_ok=True)
base=Path('.work/rt21/server')
if not (folder/'libraries').exists(): shutil.copytree(base/'libraries',folder/'libraries')
shutil.copy2(base/'eula.txt',folder/'eula.txt')
mods=folder/'mods'
mods.mkdir(exist_ok=True)
if variant=='pack':
    client=Path('.minecraft/versions/1.1.3野外结构改良与建筑更新')
    for p in (base/'mods').glob('*.jar'):
        if 'udsd_sporefield' not in p.name: shutil.copy2(client/'mods'/p.name,mods/p.name)
    for d in ('config','defaultconfigs','kubejs'):
        if not (folder/d).exists(): shutil.copytree(client/d,folder/d)
if variant!='water':
    for m in Path('.minecraft/versions/1.1.3野外结构改良与建筑更新/mods').glob('*.jar'):
        if 'adpother' in m.name.lower() or 'forgeendertech' in m.name.lower():shutil.copy2(m,mods/m.name)
compile_java('testout','SeaTest.java')
with zipfile.ZipFile(mods/'seatest.jar','w') as z:
    z.writestr('pack.mcmeta','{"pack":{"pack_format":15,"description":"Local sea tests"}}')
    z.writestr('META-INF/mods.toml','modLoader="javafml"\nloaderVersion="[47,)"\nlicense="All Rights Reserved"\n[[mods]]\nmodId="seatest"\nversion="1.0"\ndisplayName="Sea Test"\n')
    for k,v in classes('testout').items():z.writestr(k,v)
shutil.copy2(target,mods/target.name)
seed=sys.argv[2]
(folder/'server.properties').write_text(f'server-ip=127.0.0.1\nserver-port=0\nmax-tick-time=240000\nlevel-name=sea{seed}\nlevel-seed={seed}\nview-distance=3\nsimulation-distance=3\nallow-flight=true\nspawn-protection=0\n')
with (folder/'run.log').open("wb") as log:
    p=subprocess.run(['C:/Program Files/Java/jdk-21/bin/java.exe','-Xmx'+('5G' if variant=='pack' else '2600M'),'-Xms512M','-XX:ActiveProcessorCount=6','-Dfile.encoding=UTF-8','-Dsea.span='+sys.argv[3],'@libraries/net/minecraftforge/forge/1.20.1-47.4.10/win_args.txt','nogui'],cwd=folder,stdout=log,stderr=subprocess.STDOUT,timeout=540)
print('exit',p.returncode)
for line in (folder/'run.log').read_text(encoding='utf8',errors='replace').splitlines():
    if 'SEA ' in line or 'FATAL' in line: print(line.encode('ascii','replace').decode())
