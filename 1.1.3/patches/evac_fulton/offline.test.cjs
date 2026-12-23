// Run with node --test patches/evac_fulton/offline.test.cjs. No Minecraft process or world.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')
const { resolve } = require('node:path')
const root = resolve(__dirname, '../../overrides')
const read = path => readFileSync(resolve(root, path), 'utf8')
const home = 'minecraft:overworld', zone = 'udsd_sporefield:udsd_sporefield'
const itemId = 'kubejs:fulton_recovery_device', record = 'udsdFultonBarrelRecovery'
class Pos {
    constructor(x,y,z){ Object.assign(this,{x,y,z}) }
    getX(){return this.x} getY(){return this.y} getZ(){return this.z}
    equals(b){return String(this)===String(b)}
    toString(){return [this.x,this.y,this.z].join(',')}
}
class Tag {
    constructor(data={}){Object.assign(this,structuredClone(data))}
    getBoolean(k){return !!this[k]} getDouble(k){return this[k]} getLong(k){return this[k]} getInt(k){return this[k]}
    contains(k){return Object.hasOwn(this,k)} remove(k){delete this[k]} put(k,v){this[k]=v}
    putInt(k,v){this[k]=v} putLong(k,v){this[k]=v} putString(k,v){this[k]=v}
    copy(){return new Tag(this)} equals(b){return require('node:util').isDeepStrictEqual(this,b)}
}
function list(values=[]){
    return {values, get:i=>values[i],size:()=>values.length,add:v=>{if(!values.includes(v))values.push(v)},
        iterator(){let i=0;return {hasNext:()=>i<values.length,next:()=>values[i++],remove:()=>values.splice(--i,1)}}}
}
function evac(){
    const callbacks={}, logs=[], people=new Map(), sessions=list(), pending=list()
    const overworld={dimension:home,getSharedSpawnPos:()=>new Pos(-30,70,42)}
    const server={overworld:()=>overworld,getPlayerList:()=>({getPlayer:id=>people.get(id)})}
    const state={pending,sessions,dirty:0}
    const field=k=>({get:o=>o[k],getInt:o=>o[k],getBoolean:o=>o[k],getLong:o=>o[k],setInt:(o,v)=>o[k]=v,setLong:(o,v)=>o[k]=v})
    const method=f=>({invoke:(o,args)=>f(o,...args)})
    const hooks=Object.fromEntries(['sessions','pending','team','x','z','born','held','members'].map(k=>[k,field(k)]))
    Object.assign(hooks,{
        stateGet:method(()=>state),dirty:method(o=>o.dirty++),visualTick:method(()=>{}),
        clearOnsite:method((_,p)=>p.tag.remove('udsdOnSiteEvacBorn')),
        validDestination:method((_,s,d,flag,key)=>!!d[flag]&&Number.isFinite(d[key+'X'])),
        destinationLevel:method(()=>overworld),
        move:method((_,p,level,x,y,z)=>{
            p.calls++
            if(p.fail==='throw')throw new Error('mock move error')
            if(p.fail==='cancel')return
            Object.assign(p,{level,x,y,z})
            if(p.fail==='after')throw new Error('post move')
        })
    })
    const rules={advance:(team,age,occupied,held)=>{
        if(team?age>=6000:age>=3600&&!occupied)return -2
        if(!occupied)return 0
        return held+1>=(team?1200:300)?-1:held+1
    }}
    const context=vm.createContext({hooks,global:{},console:{error:e=>logs.push(e),warn:e=>logs.push(e)},
        ForgeEvents:{onEvent:(name,cb)=>callbacks[name.split(/[.$]/).pop()]=cb},
        Java:{loadClass:n=>n.endsWith('ExpeditionRules')?rules:n.endsWith('Component')?{literal:s=>s}:
            {__javaObject__:{getDeclaredMethods:()=>[{getName:()=>'getGameTime',getParameterCount:()=>0,setAccessible(){},invoke:()=>overworld.now}]}}}})
    vm.runInContext(read('kubejs/startup_scripts/sporefield_evacuation_height.js')+'\nudsdEvacHeightHooks=hooks',context)
    function player(name,y=64){
        const uuid={toString:()=>name}
        const p={uuid,tag:new Tag(),level:{dimension:zone},x:-1,y,z:1,alive:true,calls:0,messages:[],
            getX(){return this.x},getY(){return this.y},getZ(){return this.z},isAlive(){return this.alive},
            getPersistentData(){return this.tag},sendSystemMessage(m){this.messages.push(m)},displayClientMessage(){}}
        people.set(uuid,p)
        return p
    }
    function session(players,team=false){
        const s={members:list(players.map(p=>p.uuid)),x:-10,z:4,team,held:team?1199:299,born:1}
        sessions.add(s)
        return s
    }
    function tick(n){overworld.now=n;callbacks.ServerTickEvent({phase:'END',getServer:()=>server})}
    return {state,logs,people,player,session,tick,hooks,server,login:p=>callbacks.PlayerLoggedInEvent({getEntity:()=>p})}
}
function recordTeamWaves(f,random){
    const waves=[]
    f.server.getLevel=dim=>{assert.equal(dim,zone);return {getRandom:()=>random}}
    Object.assign(f.hooks,{
        evolved:list(['normal']),hyper:list(['hyper']),calamity:list(['calamity']),
        waveMob:{invoke:(_,args)=>waves.push([args[2].held,args[3]])}
    })
    return waves
}
test('团队全程六波，按登记人数刷怪，按在场人数判定灾厄，结束后只返程一次',()=>{
    const f=evac(), a=f.player('a'), b=f.player('b'), s=f.session([a,b],true)
    s.held=0
    const waves=recordTeamWaves(f,{nextInt:()=>0,nextBoolean:()=>true,nextFloat:()=>0.09})
    for(let n=1;n<=1220;n++){
        b.y=n===200?129:64
        f.tick(n)
    }
    assert.deepEqual(waves,[1,200,400,600,800,1000].flatMap(n=>
        ['normal','normal','normal','normal','hyper',...(n===200?[]:['calamity'])].map(type=>[n,type])))
    assert.deepEqual([a.calls,b.calls,f.state.sessions.size(),f.state.pending.size()],[1,1,0,0])
    assert.deepEqual(f.logs,[])
})
test('单波异常不阻塞其他团队返程，下一波照常生成',()=>{
    const f=evac(), a=f.player('a'), b=f.player('b')
    f.session([a],true).held=199
    f.session([b],true)
    const waves=recordTeamWaves(f,{nextInt:()=>0,nextBoolean:()=>false})
    const original=f.hooks.waveMob
    f.hooks.waveMob={invoke:()=>{throw new Error('test failure')}}
    f.tick(20)
    assert.equal(b.calls,1)
    assert.equal(f.logs.length,1)
    assert.match(f.logs[0],/团队刷怪失败.*进度=200/)
    f.hooks.waveMob=original
    for(let n=21;n<=220;n++)f.tick(n)
    assert.deepEqual(waves,[[400,'normal'],[400,'normal']])
})
test('团队第1200 tick，负区块、Y边界、离线和死亡过滤，复用原生 UUID',()=>{
    const f=evac(), ps=[55,56,128,129,65,65,65].map((y,i)=>f.player('p'+i,y))
    ps[4].alive=false;ps[5].x=0;f.people.delete(ps[6].uuid)
    f.session(ps,true);f.tick(19)
    assert.deepEqual(f.state.pending.values,[ps[1].uuid,ps[2].uuid])
    assert.equal(f.state.sessions.size(),0)
    f.tick(20);f.tick(40)
    assert.deepEqual(ps.map(p=>p.calls),[0,1,1,0,0,0,0])
    assert.equal(f.state.pending.size(),0);assert.ok(f.state.dirty);assert.deepEqual(f.logs,[])
})
for(const mode of ['airdrop','settlement','spawn']){
    test('个人/原地第300 tick 返程 '+mode,()=>{
        const f=evac(),p=f.player('a')
        Object.assign(p.tag,{udsdOnSiteEvacBorn:1,udsdOnSiteEvacX:-10,udsdOnSiteEvacZ:4,
            hasAirdropCoordinate:true,airdropX:mode==='airdrop'?-2.1:NaN,airdropY:85,airdropZ:4,
            hasSettlement:mode!=='spawn',settlementX:11,settlementY:66,settlementZ:4})
        f.session([p]);f.tick(20)
        assert.equal(p.tag.contains('udsdOnSiteEvacBorn'),false)
        assert.deepEqual([p.x,p.y,p.z],mode==='airdrop'?[-2.5,213,4.5]:mode==='settlement'?[11.5,194,4.5]:[-29.5,198,42.5])
        assert.deepEqual(f.logs,[])
    })
}
test('离开区域重置，航线过期不入队',()=>{
    const f=evac(),p=f.player('a',55),s=f.session([p]);f.tick(20)
    assert.equal(s.held,0);f.tick(3620);assert.equal(f.state.sessions.size(),0);assert.equal(p.calls,0)
})
test('抛错和静默拒绝各自限重试，不阻塞队友，重登后恢复',()=>{
    const f=evac(),a=f.player('a'),b=f.player('b'),c=f.player('c')
    a.fail='throw';b.fail='cancel';f.session([a,b,c],true)
    for(const t of [20,40,120,220,320,420])f.tick(t)
    assert.deepEqual([a.calls,b.calls,c.calls],[3,3,1]);assert.equal(f.state.pending.size(),2)
    assert.equal(f.logs.length,6);a.fail=b.fail=null;f.login(a);f.login(b);f.tick(440)
    assert.equal(f.state.pending.size(),0);assert.equal(a.calls,4);assert.equal(b.calls,4)
})
test('离线与死亡保留资格，落地后异常不重复搬运',()=>{
    const f=evac(),p=f.player('a');f.session([p]);f.tick(19);f.people.delete(p.uuid);f.tick(20)
    f.people.set(p.uuid,p);p.alive=false;f.tick(40);assert.equal(f.state.pending.size(),1)
    p.alive=true;p.fail='after';f.tick(60);p.y-=25;f.tick(160)
    assert.equal(p.calls,1);assert.equal(f.state.pending.size(),0)
})
class Living {
    constructor(){this.uuid='mob';this.hp=1000}
    isPlayer(){return !!this.player} isAlive(){return true} getHealth(){return this.hp}
    isPassenger(){return !!this.riding} getPassengers(){return {isEmpty:()=>true}}
    getYaw(){return 45} getPitch(){return 25} getBbWidth(){return 1} getBbHeight(){return 2}
    getX(){return this.x} getY(){return this.y} getZ(){return this.z}
    teleportTo(level,x,y,z,set,yaw,pitch){
        assert.deepEqual([yaw,pitch],[45,25])
        if(this.fail==='reject')return false
        if(this.fail==='silent')return true
        if(this.fail==='throw')throw Error('mock')
        this.level.entities.delete(this.uuid)
        const entity=this.level===level?this:Object.assign(new Living(),this)
        Object.assign(entity,{level,x,y,z});level.entities.set(entity.uuid,entity);return true
    }
}
class Vehicle extends Living {}
class Barrel {
    constructor(data){this.data=new Tag(data)}
    equals(b){return b===this} saveWithFullMetadata(){return this.data.copy()}
    clearContent(){this.data.Items=[]} isEmpty(){return !this.data.Items.length}
    setLootTable(t){assert.equal(t,null);delete this.data.LootTable;delete this.data.LootTableSeed}
    load(data){this.data=data.copy()} setChanged(){}
}
class World {
    constructor(dimension){this.dimension=dimension;this.entities=new Map();this.blocks=new Map();this.drops=[]}
    isClientSide(){return !!this.client} getEntity(id){return this.entities.get(id)}
    isLoaded(){return !this.unloaded} getMaxBuildHeight(){return 80} getMinBuildHeight(){return 0}
    getBlock(x,y,z){return {id:this.blocks.has(String(new Pos(x,y,z)))?'minecraft:barrel':y<=64?'minecraft:stone':'minecraft:air'}}
    getBlockEntity(pos){return this.blocks.get(String(pos))} getBlockState(){return 'barrel'} sendBlockUpdated(){}
    removeBlock(pos){
        if(this.removeFail)return false
        const barrel=this.getBlockEntity(pos)
        if(barrel.data.LootTable)this.drops.push('unpacked')
        this.drops.push(...(barrel.data.Items||[]));this.blocks.delete(String(pos));return true
    }
    setBlockAndUpdate(pos){
        if(this.writeFail)return false
        const b=new Barrel({Items:[]});this.blocks.set(String(pos),b)
        if(this.partial)b.load=()=>{throw Error('partial write')}
        return true
    }
}
function fulton(same=false){
    const src=new World(same?home:zone),dst=same?src:new World(home), messages=[], logs=[], cb={}
    const data=new Tag({hasSettlement:true,settlementDim:home,settlementX:10,settlementY:64,settlementZ:11})
    const player={uuid:'caller',persistentData:data,getPersistentData:()=>data,tell:m=>messages.push(m),isCreative:()=>!!player.creative,
        getCooldowns:()=>({isOnCooldown:()=>!!player.cooldown,addCooldown:(_,ticks)=>player.cooldown=ticks}),playSound(){}}
    const e={player,server:{getLevel:()=>dst},item:{item:{},id:itemId,count:2},level:src,
        block:{x:2,y:65,z:4,properties:{open:'false'}},target:new Living(),cancel(){throw Error('EventExit')}}
    e.target.level=src;src.entities.set('mob',e.target)
    const classes={LivingEntity:Living,VehicleEntity:Vehicle,CompoundTag:Tag,BlockPos:Pos,Collections:{emptySet:()=>new Set()}}
    const context=vm.createContext({Java:{loadClass:n=>classes[n.split('.').pop()]},global:{},console:{error:m=>logs.push(m)},
        ItemEvents:{entityInteracted:(id,fn)=>{assert.equal(id,itemId);cb.mob=fn}},
        BlockEvents:{rightClicked:(id,fn)=>{assert.equal(id,'minecraft:barrel');cb.barrel=fn}}})
    const homecheck=read('kubejs/server_scripts/events/homecheck.js')
    vm.runInContext('function isOverworldLevel(l){return l.dimension==="minecraft:overworld"}\n'+
        homecheck.slice(homecheck.indexOf('function resolvePortableAirdropCenter('),homecheck.indexOf('global.resolvePortableAirdropCenter ='))+
        '\nglobal.resolvePortableAirdropCenter=resolvePortableAirdropCenter',context)
    vm.runInContext(read('kubejs/server_scripts/events/fulton_recovery_device.js'),context)
    function click(type){assert.throws(()=>cb[type](e),/EventExit/)}
    function barrel(items={Items:[{Slot:0,id:'gold',Count:64}]}){
        src.blocks.set('2,65,4',new Barrel({x:2,y:65,z:4,CustomName:'test',Lock:'key',...items}))
    }
    return {src,dst,e,player,cb,click,data,logs,messages,barrel}
}
for(const same of [true,false]){
    test('生物回收、冷却与重复点击 '+(same?'同维':'跨维'),()=>{
        const f=fulton(same);f.click('mob');f.click('mob')
        assert.equal(f.e.item.count,1);assert.equal(f.player.cooldown,200)
        assert.equal(f.dst.entities.size,1);assert.equal(f.src.entities.size,same?1:0)
        assert.equal(f.dst.getEntity('mob').x,10.5);assert.deepEqual(f.logs,[])
    })
}
for(const mode of ['player','riding','hp','vehicle','reject','silent','throw','unloaded','noBase','duplicate']){
    test('生物拒绝或异常不扣道具 '+mode,()=>{
        const f=fulton()
        if(mode==='vehicle')f.e.target=Object.assign(new Vehicle(),{type:'superbwarfare:tank'})
        else if(mode==='unloaded')f.dst.unloaded=true
        else if(mode==='noBase')f.data.hasSettlement=false
        else if(mode==='duplicate')f.dst.entities.set('mob',new Living())
        else if(mode==='hp')f.e.target.hp=1001
        else if(['player','riding'].includes(mode))f.e.target[mode]=true
        else f.e.target.fail=mode
        f.click('mob');assert.equal(f.e.item.count,2);assert.ok(!f.player.cooldown)
        assert.equal(f.src.entities.size,1);assert.equal(f.messages.length,1)
        if(!['silent','throw'].includes(mode))assert.deepEqual(f.logs,[])
    })
}
test('专用坐标优先、未加载不回退，创造不扣装置',()=>{
    const f=fulton();f.player.creative=true
    Object.assign(f.data,{hasAirdropCoordinate:true,airdropX:30,airdropY:65,airdropZ:42})
    f.dst.isLoaded=pos=>pos.x!==30
    f.click('mob');assert.equal(f.e.item.count,2);assert.equal(f.src.entities.size,1)
    f.dst.isLoaded=()=>true;f.click('mob');assert.equal(f.dst.getEntity('mob').x,30.5)
    assert.equal(f.e.item.count,2);assert.equal(f.player.cooldown,200)
})
test('非装置、客户端不拦截也不搬运',()=>{
    const f=fulton();f.e.item.id='other';f.cb.barrel(f.e);f.e.item.id=itemId;f.src.client=true;f.cb.mob(f.e)
    assert.equal(f.e.item.count,2);assert.equal(f.src.entities.size,1);assert.deepEqual(f.logs,[])
})
for(const [name,payload] of Object.entries({empty:{Items:[]},full:{Items:Array.from({length:27},(_,Slot)=>({Slot,Count:64,id:'test'}))},loot:{LootTable:'test',LootTableSeed:17}})){
    test('木桶完整搬运、无源掉落 '+name,()=>{
        const f=fulton();f.barrel(payload);f.click('barrel');f.click('barrel')
        assert.deepEqual(f.logs,[]);assert.deepEqual(f.src.drops,[]);assert.equal(f.src.blocks.size,0)
        assert.deepEqual(f.dst.blocks.get('10,65,11').data,new Tag({x:10,y:65,z:11,CustomName:'test',Lock:'key',...payload}))
        assert.equal(f.e.item.count,1);assert.equal(f.player.cooldown,200);assert.ok(!f.data.contains(record))
    })
}
for(const mode of ['open','unloaded','removeFail','writeFail','partial']){
    test('木桶拒绝、回滚或保留待核对记录 '+mode,()=>{
        const f=fulton();f.barrel();const original=f.src.blocks.get('2,65,4').data.copy()
        if(mode==='open')f.e.block.properties.open='true'
        else if(mode==='removeFail')f.src.removeFail=true
        else f.dst[mode]=true
        f.click('barrel');assert.equal(f.e.item.count,2);assert.deepEqual(f.src.drops,[])
        if(mode==='partial'){
            assert.equal(f.src.blocks.size,0);assert.deepEqual(f.data[record].snapshot,original)
            f.click('barrel');assert.match(f.messages.at(-1),/管理员核对/)
        }else{
            assert.deepEqual(f.src.blocks.get('2,65,4').data,original)
            assert.equal(f.dst.blocks.size,0);assert.ok(!f.data.contains(record))
        }
    })
}
test('未开奖木桶删除被拒，原地恢复战利品表和种子',()=>{
    const f=fulton();f.barrel({LootTable:'ruins',LootTableSeed:987})
    const original=f.src.blocks.get('2,65,4').data.copy()
    f.src.removeFail=true;f.click('barrel')
    assert.deepEqual(f.src.blocks.get('2,65,4').data,original)
    assert.ok(!f.data.contains(record));assert.equal(f.e.item.count,2);assert.deepEqual(f.src.drops,[])
})
test('同维木桶搬运，源和目标合计一个容器',()=>{
    const f=fulton(true);f.barrel();f.click('barrel')
    assert.equal(f.src.blocks.size,1);assert.ok(f.dst.blocks.has('10,65,11'));assert.deepEqual(f.src.drops,[])
    assert.equal(f.e.item.count,1)
})
test('目标在加载库存后被监听器拆掉，不二次恢复源库存',()=>{
    const f=fulton();f.barrel()
    f.dst.sendBlockUpdated=pos=>f.dst.removeBlock(pos)
    f.click('barrel')
    assert.equal(f.src.blocks.size,0);assert.equal(f.dst.blocks.size,0)
    assert.equal(f.dst.drops.length,1);assert.equal(f.src.drops.length,0)
    assert.ok(f.data.contains(record));assert.equal(f.e.item.count,2)
})
test('任务书改动只涉及说明文本，保持原任务和 SNBT 结构',()=>{
    const chapter='config/ftbquests/quests/chapters/field_expedition.snbt'
    // Compare with the pre-change chapter, ignoring only prose in the seven edited lines.
    const updated=read(chapter).replace(/\r\n/g,'\n')
    const lines=updated.split('\n')
    for(const i of [15,76,78,118,119,121,124]){
        lines[i-1]=lines[i-1].replace(/"(?:[^"\\\r\n]|\\.)*"/g,'""')
    }
    const digest=require('node:crypto').createHash('sha256').update(lines.join('\n')).digest('hex')
    assert.equal(digest,'9483d517619e7da6127698a099a075b6f1f1e610114b3d2893a4e74f5344ed2a')
    assert.ok(!updated.includes('不检查 Y 轴'))
    assert.ok(updated.includes('56–128'))
})
