"""Build the Paxi override from Spore's installed configured feature."""
from pathlib import Path
import json, zipfile

client = Path('.minecraft/versions/1.1.3野外结构改良与建筑更新')
source = next((client/'mods').glob('* spore_1.20.1_2.2.0j.jar'))
dest = Path('.work/foliage_native/udsd_spore_ground_foliage_1.1.3.zip')
dest.parent.mkdir(parents=True, exist_ok=True)
feature = 'data/spore/worldgen/configured_feature/ground_fungal_foliage.json'
with zipfile.ZipFile(source) as jar:
    config = json.loads(jar.read(feature))

assert config['type'] == 'minecraft:flower'
patch = config['config']
provider = patch['feature']['feature']['config']['to_place']
assert provider['type'] == 'minecraft:weighted_state_provider'
pool = provider['entries']
assert {entry['data']['Name']:entry['weight'] for entry in pool} == {
    'spore:growths_big':4, 'spore:growths_small':4, 'spore:fungal_stem_sapling':2,
    'spore:blomfung':4, 'spore:bloomfung2':4, 'spore:remains':1,
}
# Integer units of 1/5 allow the infrequent biomass bulb from the old mod.
for entry in pool:
    entry['weight'] *= 5
for block, weight in {
    'growth_mycelium':5, 'biomass_bulb':1,
    'fungal_clamp':20, 'bile_lump':10, 'fang_lump':5, 'exploding_lump':5,
}.items():
    pool.append({'data':{'Name':'spore:'+block},'weight':weight})

# Offset dilution of the existing pool and invalid attempts at occupied blocks.
patch['tries'] = 204
metadata = {'pack':{'pack_format':15, 'description':'统合防御 · Spore 原生地表植被与陷阱'}}
with zipfile.ZipFile(dest, 'w') as out:
    for name, obj in [('pack.mcmeta', metadata), (feature, config)]:
        out.writestr(zipfile.ZipInfo(name, (2026,12,23,0,0,0)),
                     json.dumps(obj, ensure_ascii=False, indent=2).encode('utf8'),
                     compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(dest) as out:
    assert not out.testzip()
    assert json.loads(out.read(feature)) == config
print(dest, 'tries', patch['tries'], 'total weight', sum(e['weight'] for e in pool))
