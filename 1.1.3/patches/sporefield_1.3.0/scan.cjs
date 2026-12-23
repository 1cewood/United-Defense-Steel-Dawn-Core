const fs=require('fs'), zlib=require('zlib')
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

function scan(mode,seed,ax,az){
const dir='.work/sea130/'+mode+'/sea'+seed+'/dimensions/udsd_sporefield/udsd_sporefield/region/'
const field=new Uint8Array(65536).fill(255),hist=[0,0,0,0,0,0,0]
let wet=0, planes=0
for(let file of fs.readdirSync(dir).filter(f=>f.endsWith('.mca'))){
 let b=fs.readFileSync(dir+file)
 for(let k=0;k<1024;k++){
 let p=b.readUIntBE(k*4,3)*4096;if(!p || b[p+4]!=2)continue
 let o=parse(zlib.inflateSync(b.subarray(p+5,p+4+b.readUInt32BE(p))))
 let x=(o.xPos-ax+8)*16,z=(o.zPos-az+8)*16
 if(o.Status!='minecraft:full'||x<0||x>=256||z<0||z>=256)continue
 let bs=o.sections.find(s=>s.Y===3).block_states
 let bits=Math.max(4,Math.ceil(Math.log2(bs.palette.length))),per=Math.floor(64/bits)
 const at=(i,y)=>{
  let j=(y-48)*256+i
  let v=bs.data?bs.data.readBigUInt64BE(Math.floor(j/per)*8):0n
  return bs.palette[Number((v>>BigInt(j%per*bits))&((1n<<BigInt(bits))-1n))].Name
 }
 for(let i=0;i<256;i++){
 let d=0
 while(d<6&&at(i,62-d)===(mode==='water'?'minecraft:water':'adpother:polluted_water'))d++
 field[(z+(i>>4))*256+x+(i%16)]=d
 hist[d]++; if(d)wet++;planes+=d
 }
 }
}
if(field.includes(255))throw Error('incomplete')
console.log(mode,ax,az,hist,wet,planes)
return field
}
let a=scan('adp',1132026,2564,1965)
let b=scan('water',1132026,2564,1965)
console.log('different depth',a.filter((v,i)=>v!==b[i]).length)
fs.writeFileSync('.work/sea130/map.bin',a)
const report="analysis/沦陷区1.3.0浅海实测"
fs.mkdirSync(report,{recursive:true})
const palette=['c8b199','b6dfac','85c597','4ba68d','237e76','124b59']
function png(field,key){
 const size=512
 const raw=Buffer.alloc((size*3+1)*size)
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  let d=field[(z>>1)*256+(x>>1)]
  let off=z*(size*3+1)+1+3*x
  raw.writeUIntBE(parseInt(palette[d],16),off,3)
 }
 function u(v){let b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
 function part(k,v){let c=Buffer.concat([Buffer.from(k),v]);return Buffer.concat([u(v.length),c,u(zlib.crc32(c))])}
 fs.writeFileSync(report+'/'+key+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),part('IHDR',Buffer.concat([u(size),u(size),Buffer.from([8,2,0,0,0])])),part('IDAT',zlib.deflateSync(raw)),part('IEND',Buffer.alloc(0))]))
}
png(a,'1132026')
if(process.argv.length>2){
 const f=scan('pack',1223,Number(process.argv[2]),Number(process.argv[3]))
 png(f,'1223')
}
