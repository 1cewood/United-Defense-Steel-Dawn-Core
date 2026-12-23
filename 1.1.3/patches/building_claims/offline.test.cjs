// node --test patches/building_claims/offline.test.cjs
// Exercise the production handlers with local FTB Chunks, player and Ruins doubles.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {resolve} = require('node:path')
const vm = require('node:vm')
const dir = resolve(__dirname, '../../overrides')
const read = file => readFileSync(resolve(dir, file), 'utf8')
const source = read('kubejs/server_scripts/events/tactical_items_logic.js')
const preview = read('kubejs/server_scripts/events/building_token_preview.js')
const templates = vm.runInNewContext('(' + preview.split('const BTP_TEMPLATES = ')[1].split('\n}')[0] + '\n})')
const items = read('kubejs/startup_scripts/building_deployment_tokens.js').replace(/\/\*[\s\S]*?\*\//g,'')
const registered = [...items.matchAll(/event\.create\('([^']+)'\)/g)].map(m=>'kubejs:'+m[1])
const commands = {}
let current
class Chunk {
    constructor(dim,x,z) {
        if (arguments.length===1) this.dim=dim.level.dimension
        else Object.assign(this,{dim,x,z})
    }
    dimension(){return this.dim}
}
const api = {
    isManagerLoaded:()=>!current.unready,
    getManager:()=>({getChunk(pos){
        if (pos.dim!=='minecraft:overworld') throw Error('unexpected dimension')
        const key=pos.x+','+pos.z
        current.visits.push(key)
        if(current.error)throw Error('simulated FTB error')
        return current.claims.has(key)?{owner:current.owner}:null
    }})
}
const classes = {
    'dev.ftb.mods.ftbchunks.api.FTBChunksAPI':{api:()=>api},
    'dev.ftb.mods.ftblibrary.math.ChunkDimPos':Chunk,
    'atomicstryker.ruins.common.RuinsMod':{getInstance:()=>({getLastLoadedLevel:()=>true})}
}
const ctx=vm.createContext({
    console:{info(){},error:e=>current.errors.push(e)},
    Text:{red:x=>x,green:x=>x},global:{},
    Java:{loadClass(name){if(!classes[name])throw Error(name); return classes[name]}},
    ServerEvents:{commandRegistry:cb=>cb({register(){},commands:{literal(name){
        return {requires(){return this},then(){},executes(fn){commands[name]=fn;return this}}
    }}})},
    ItemEvents:{rightClicked:cb=>{ctx.click=cb}}
})
const end=source.indexOf('\n});',source.indexOf('ItemEvents.rightClicked(event => {'))
assert.ok(end>0)
vm.runInContext(source.slice(0,end+4)+'\nthis.old=UDSD_LEGACY_PROBES; this.modern=UDSD_PREFAB_SPECS;',ctx)
const legacy=Object.keys(ctx.old),modern=Object.keys(ctx.modern)
const rs='kubejs:starter_hut_rs_token',ae='kubejs:starter_hut_ae2_token'
const geometry={}
for(const id of legacy){
    const name=templates[id]
    const tpl=read('config/ruins_config/templateparser/'+name+'.tml')
    const [,w,d]=/^dimensions=(.*)/m.exec(tpl)[1].split(',').map(Number)
    geometry[id]={w,d}
}
function range(id,x,z){
    const {w,d}=geometry[id]
    const x0=x-Math.floor(w/2), z0=z-Math.floor(d/2)
    const result=[]
    for(let i=(x0>>4)-1;i<=((x0+w-1)>>4)+1;i++)
        for(let k=(z0>>4)-1;k<=((z0+d-1)>>4)+1;k++) result.push(i+','+k)
    return result
}
function run(id,o={}){
    const s=current={visits:[],calls:[],messages:[],errors:[],cooldowns:[],claims:new Set(o.claims),
        owner:o.owner||'other',unready:o.unready,error:o.error,canceled:false,permissions:0}
    const spec=ctx.old[id]||ctx.modern[id]
    const x=o.x??70,y=o.y??80,z=o.z??-360
    const tag={contains(k){return Object.hasOwn(this,k)},remove(k){delete this[k]}}
    if(o.anchor)tag.RuinsPreview={X:x,Y:y,Z:z,Dim:'minecraft:overworld',Template:templates[id]}
    const item=s.item={id,count:2,nbt:tag}
    const blocks=new Map()
    const level={dimension:o.dim||'minecraft:overworld',getBlock:(...pos)=>({id:blocks.get(pos.join())||'minecraft:air'})}
    const data=s.data={udsdBuildDeployTick:o.last??10,getBoolean(k){return !!this[k]},
        lastMissionSuccess:o.mission??true,difficultyLevel:'master',activeRaid:o.raid}
    const server={tickCount:500,persistentData:{contains(k){return Object.hasOwn(this,k)},
        putBoolean(k,v){this[k]=v}, getBoolean(k){return !!this[k]},endgame:{active:o.war}},
        getCommands:()=>({performPrefixedCommand(src,cmd){
            s.calls.push(cmd)
            const [,name,a,b,c]=cmd.split(' ')
            if(name!==templates[id])throw Error('wrong template')
            for(const [dx,dy,dz,block] of spec.probes)
                blocks.set([+a+dx,+b+dy-1,+c+dz].join(),block)
            return 1
        }})}
    const p={x:o.anchor?2048:x,y,z:o.anchor?2048:z,level,server,persistentData:data,mainHandItem:item,
        addItemCooldown:(...args)=>s.cooldowns.push(args),tell:m=>s.messages.push(m),playSound(){},
        createCommandSourceStack(){s.permissions++;return {withPermission(){return {}}}}, isCreative:()=>!!o.creative}
    server.players=[p]
    if(o.task)s.result=commands[spec.id]({source:{getPlayer:()=>p}})
    else ctx.click({player:p,server,level,item,cancel(){s.canceled=true}})
    if(!o.error)assert.deepEqual(s.errors,[])
    return s
}
function blocked(s,pattern=/已认领/){
    assert.match(s.messages.join(' '),pattern)
    assert.deepEqual(s.calls,[])
    assert.equal(s.permissions,0)
    assert.equal(s.item.count,2)
    assert.equal(s.data.udsdBuildDeployTick,10)
    assert.deepEqual(s.cooldowns,[])
}
function success(s){
    assert.equal(s.calls.length,1)
    assert.equal(s.item.count,1)
    assert.equal(s.item.nbt.RuinsPreview,undefined)
    assert.equal(s.data.udsdBuildDeployTick,500)
    assert.deepEqual(s.cooldowns,[[s.item.id,60]])
}
test('52 种启用凭证均有预览和部署入口，13 种旧模板尺寸对应实际占地',()=>{
    assert.equal(legacy.length,13)
    assert.equal(modern.length,39)
    assert.deepEqual([...legacy,...modern].sort(),registered.sort())
    assert.deepEqual(Object.keys(templates).sort(),registered)
    assert.deepEqual(Object.keys(commands).sort(),modern.map(id=>ctx.modern[id].id).sort())
    for(const id of legacy){
        const spec=ctx.old[id],{w,d}=geometry[id]
        assert.equal(spec.template,templates[id])
        assert.equal(w,spec.rx*2+(spec.evenX?0:1))
        assert.equal(d,spec.rz*2+(spec.evenZ?0:1))
    }
})
for(const id of legacy){
    test(id+' 原地、锚点、占地边缘和对角保护区',()=>{
        for(const anchor of [false,true]){
            const x=anchor?-16:70,z=anchor?0:-360
            const expected=range(id,x,z)
            const options={x,z,anchor}
            const {w,d}=geometry[id]
            const edge=((x-(w>>1))>>4)+','+((z+d-(d>>1)-1)>>4)
            for(const key of [expected[0],expected.at(-1),edge,(x>>4)+','+(z>>4)]){
                const s=run(id,{...options,claims:[key],owner:anchor?'other':'self'})
                blocked(s)
                assert.equal(s.canceled,true)
                if(anchor) assert.deepEqual(s.item.nbt.RuinsPreview,{X:x,Y:80,Z:z,Dim:'minecraft:overworld',Template:templates[id]})
            }
            const outside=expected.at(-1).split(',').map(Number)
            const ok=run(id,{...options,claims:[(outside[0]+1)+','+outside[1]]})
            success(ok)
            assert.deepEqual(ok.visits,expected)
            assert.equal(ok.calls[0],'testruin '+templates[id]+' '+x+' 80 '+z)
        }
    })
}
test('所有旧凭证逐格平移一个区块，核对跨零、负坐标和偶数模板边界',()=>{
    for(const id of legacy)for(let x=-16;x<0;x++)for(let z=0;z<16;z++){
        const s=run(id,{anchor:true,x,z})
        assert.deepEqual(s.visits,range(id,x,z))
    }
})
test('旧凭证遇领地未加载、查询异常均保留道具、锚点和冷却',()=>{
    for(const id of legacy)for(const mode of ['unready','error']){
        const s=run(id,{anchor:true,[mode]:true})
        blocked(s,/未就绪|无法确认/)
        assert.equal(s.item.nbt.RuinsPreview.Template,templates[id])
        assert.equal(s.errors.length,mode==='error'?1:0)
    }
})
test('复现原认领坐标，双小屋免每日任务，战时、维度和冷却限制保留',()=>{
    for(const id of [ae,rs]){
        const o={mission:false,x:70,y:181,z:-360}
        for(const creative of [false,true])blocked(run(id,{...o,creative,owner:'self',claims:['4,-23']}))
        success(run(id,o))
        blocked(run(id,{...o,war:true}),/终局之战/)
        blocked(run(id,{...o,raid:true}),/袭击/)
        blocked(run(id,{...o,dim:'minecraft:the_nether'}),/主世界/)
        const cd=run(id,{...o,last:490})
        assert.equal(cd.calls.length,0)
        assert.equal(cd.item.count,2)
        assert.equal(cd.data.udsdBuildDeployTick,490)
    }
    for(const id of legacy.filter(k=>k!==ae&&k!==rs))blocked(run(id,{mission:false}),/每日任务/)
    blocked(run('kubejs:xhg_center_token',{y:74}),/Y=63/)
})
test('39 种新版凭证的右键和任务部署都检查最终位置，安全地块照常放行',()=>{
    for(const id of modern)for(const task of [false,true]){
        const o={task,anchor:true,x:70,z:-360}
        const deny=run(id,{...o,claims:['4,-23']})
        blocked(deny)
        if(task)assert.equal(deny.result,0)
        const ok=run(id,o)
        success(ok)
        if(task)assert.equal(ok.result,1)
        const [,name,x,y,z]=ok.calls[0].split(' ')
        assert.equal(name,templates[id])
        const spec=ctx.modern[id], expected=[]
        for(let i=((+x-spec.rx)>>4)-1;i<=((+x+spec.rx)>>4)+1;i++)
            for(let k=((+z-spec.rz)>>4)-1;k<=((+z+spec.rz)>>4)+1;k++)expected.push(i+','+k)
        assert.deepEqual(ok.visits,expected)
    }
})
