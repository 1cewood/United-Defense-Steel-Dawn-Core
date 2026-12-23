"""Build from the installed 1.2.0 or its archived copy. Run from the workspace root."""
from pathlib import Path
import json, hashlib, subprocess, zipfile
src=Path(__file__).resolve().parent
work=Path(".work/sea130")
work.mkdir(exist_ok=True,parents=True)
name="[1cewood的沦陷区]udsd_sporefield-1.2.0.jar"
orig=Path("backups/sporefield_1.2.0")/name
if not orig.exists(): orig=Path(".minecraft/versions/1.1.3野外结构改良与建筑更新/mods")/name
assert hashlib.sha256(orig.read_bytes()).hexdigest()=="809b0055d8149bacf5d97a2de7c97ac55711fbdc2fa1d3aaa5442e1fa4ef2a02"
target=work/name.replace('1.2.0','1.3.0')
libs=Path(".work/rt21/server/libraries")
cp=';'.join(str(p) for p in libs.rglob('*.jar') if not p.name.startswith('server-1.20.1') or p.name.endswith('-srg.jar'))
def compile_java(out,*names):
    subprocess.run(['C:/Program Files/Java/jdk-21/bin/javac.exe','-encoding','UTF-8','--release','17','-proc:none','-cp',cp,'-d',work/out,*[src/n for n in names]],check=True)
def classes(out):
    folder=work/out
    return {p.relative_to(folder).as_posix():p.read_bytes() for p in folder.rglob('*.class')}
def js(obj):
    return (json.dumps(obj,ensure_ascii=False,indent=2)+'\n').encode()
def op(kind,a,b):
    return dict(type='minecraft:'+kind,argument1=a,argument2=b)
def clamp(v,lo,hi):
    return dict(type='minecraft:clamp',input=v,min=lo,max=hi)
def noise(key,scale):
    return dict(type="minecraft:noise",noise=key,xz_scale=scale,y_scale=0.0)
def build():
    compile_java('out','SporeSea.java','SeaMixin.java')
    with zipfile.ZipFile(orig) as z: data={n:z.read(n) for n in z.namelist()}
    data.update(classes('out'))
    data['META-INF/MANIFEST.MF']=data['META-INF/MANIFEST.MF'].replace(b'Implementation-Version: 1.1.1',b'Implementation-Version: 1.3.0').rstrip()+b'\r\nMixinConfigs: udsd_sporefield.sea.mixins.json\r\n\r\n'
    data['META-INF/mods.toml']=data['META-INF/mods.toml'].replace(b'version="1.2.0"',b'version="1.3.0"')
    data['udsd_sporefield.sea.mixins.json']=js(dict(required=True,minVersion="0.8",package="com.icewood.udsd.sporefield.seamixin",compatibilityLevel="JAVA_17",mixins=["SeaMixin"],injectors={"defaultRequire":1}))
    root='data/udsd_sporefield/worldgen/'
    base=root+'density_function/base_terrain.json'
    settings=root+'noise_settings/sporefield.json'
    obj=json.loads(data[settings])
    assert obj['sea_level']==32 and not obj['aquifers_enabled']
    data[settings]=data[settings].replace(b'"sea_level": 32',b'"sea_level": 63')
    assert json.loads(data[settings])['sea_level']==63
    data[root+'noise/coast.json']=js(dict(firstOctave=-8,amplitudes=[1.0,1.0,0.65,0.28]))
    # 30th and 20th percentile of the sampled coast field. Relative to Y=62,
    # positive height is dry. The two underwater bands meet at Y=60.
    coast=op("add",0.166,noise('udsd_sporefield:coast',1.0))
    data[root+'density_function/coast.json']=js(dict(type="minecraft:cache_2d",argument=coast))
    n='udsd_sporefield:coast'
    beach=op("mul",20.4,n)
    sea=op("add",-2.0,op("mul",11.0,op("add",0.098,n)))
    shore=op("max",op("mul",50.0,n),op("max",beach,sea))
    land=op("add",10.0,op("mul",13.6,noise("minecraft:surface",0.025)))
    height=op("min",clamp(land,2.0,48.0),clamp(shore,-4.8,48.0))
    # The original vertical gradient is (72-y)/136. Keep the result affine
    # in y so 8-block vertical interpolation does not move the depth limits.
    vertical=json.loads(data[base])['argument1']
    data[base]=js(op("add",vertical,op("mul",1/136,op("add",-10.0,height))))
    with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for k,v in data.items():
            zi=zipfile.ZipInfo(k,(2026,12,23,0,0,0))
            z.writestr(zi,v,compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(target) as z:
        assert not z.testzip()
    print(target,hashlib.sha256(target.read_bytes()).hexdigest())
if __name__=='__main__':build()
