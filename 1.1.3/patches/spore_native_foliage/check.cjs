const fs=require('fs'), zlib=require('zlib')
const region='/dimensions/udsd_sporefield/udsd_sporefield/region/'
function parse(b){
 let i=0
 function str(){let s=b.readUInt16BE(i);i+=2;return b.toString('utf8',i,i+=s)}
 function read(t){
 switch(t){
 case 1:return b.readInt8(i++)
 case 2:i+=2;return b.readInt16BE(i-2)
 case 3:i+=4;return b.readInt32BE(i-4)
 case 4:case 6:i+=8;return
 case 5:i+=4;return
 case 7:case 11:case 12:let n=read(3)*(t==7?1:t==11?4:8);return b.subarray(i,i+=n)
 case 8:return str()
 case 9:let type=read(1);return Array.from({length:read(3)},()=>read(type))
 case 10:let obj={},id;while(id=read(1)){let key=str();obj[key]=read(id)}return obj
 default:throw Error('bad '+t)
 }}
 let root=read(1);str();return read(root)
}


const assert=require("node:assert/strict")
const newDir=(process.argv[2] || '.work/flora131/pack/native1223')+region
const W='adpother:polluted_water'
const traps=['spore:fungal_clamp','spore:fang_lump','spore:bile_lump','spore:exploding_lump']
const additions=[...traps,'spore:growth_mycelium','spore:biomass_bulb']
const ambient=['spore:growths_small','spore:growths_big','spore:blomfung','spore:bloomfung2','spore:remains','spore:fungal_stem_sapling']
const N=384,x0=542*16,z0=-2302*16
const ground=new Array(N*N),h=new Array(N*N),depth=new Array(N*N),dots=[]
let chunks=0,wet=0,closed=0
const below=[0,0,0,0],water=new Set()
for(const file of fs.readdirSync(newDir).filter(f=>f.endsWith('.mca'))){
 const b=fs.readFileSync(newDir+file)
 for(let k=0;k<1024;k++){
  let p=b.readUIntBE(k*4,3)*4096
  if(!p||b[p+4]!=2)continue
  const o=parse(zlib.inflateSync(b.subarray(p+5,p+4+b.readUInt32BE(p))))
  let cx=o.xPos,cz=o.zPos
  if(o.Status!='minecraft:full'||cx<542||cx>=566||cz< -2302||cz>= -2278)continue
  chunks++
  const a=[]
  for(const s of o.sections){
   const bs=s.block_states;if(!bs || (s.Y<3 && !bs.palette.some(t=>traps.includes(t.Name))) || bs.palette.every(t=>t.Name==='minecraft:air')) continue
   const bits=Math.max(4,Math.ceil(Math.log2(bs.palette.length))),per=Math.floor(64/bits),mask=(1n<<BigInt(bits))-1n
   let v=0n
   for(let j=0;j<4096;j++){
    if(j%per==0&&bs.data)v=bs.data.readBigUInt64BE(Math.floor(j/per)*8)
    const {Name:id,Properties:props}=bs.palette[bs.data?Number(v&mask):0]
    if(bs.data)v>>=BigInt(bits)
    let i=j%256,y=s.Y*16+(j>>8)
    if(id==='minecraft:air'||id==='minecraft:cave_air')continue
    a[y*256+i]=id
    if(id===W&&y>=58&&y<=62)water.add([cx,cz,i,y].join('/'))
    if(traps.includes(id)){
        if(props?.waterlogged==='true')wet++
        if(id===traps[0] && props?.open!=='true')closed++
        if(y<63)below[traps.indexOf(id)]++
        else dots.push([cx*16+(i%16),y,cz*16+(i>>4),traps.indexOf(id)])
    }
   }
  }
  for(let i=0;i<256;i++){
    const j=(cz*16+(i>>4)-z0)*N+(cx*16+(i%16)-x0)
    let y=a.length>>8
    while(y>48&&!a[y*256+i])y--
    while(y>48&&[...additions,...ambient,'minecraft:red_mushroom','minecraft:brown_mushroom'].includes(a[y*256+i]))y--
    ground[j]=a[y*256+i];h[j]=y
    let d=0;while(a[(62-d)*256+i]===W)d++
    depth[j]=d
  }
 }
}
assert(chunks===576&&ground.every(x=>x))

const keys=Array.from(new Set(ground))
const byType=traps.map((id,i)=>dots.filter(p=>p[3]===i).length)
const old=JSON.parse(fs.readFileSync('.work/flora132/map.json'))
const waterDiff=depth.filter((n,i)=>n!==old.depth[i]).length
const terrainDiff=ground.filter((v,i)=>v!==old.keys[old.ground[i]]).length
const heightDiff=h.filter((v,i)=>v!==old.h[i]).length
const hidden=dots.filter(([x,y,z])=>y<=h[(z-z0)*N+x-x0]).length
const delta=Object.fromEntries(traps.map((id,i)=>[id,{above:byType[i],below:below[i]}]))
console.log({chunks,atOrAbove63:dots.length,delta,wet,closed,hidden,waterDiff,terrainDiff,heightDiff,waterBlocks:water.size,keys})
fs.writeFileSync('.work/foliage_native/map.json',JSON.stringify({x0,z0,N,dots,keys,ground:ground.map(g=>keys.indexOf(g)),h,depth}))
assert(wet===0 && closed===0)
assert(byType.every(n=>n>0))

