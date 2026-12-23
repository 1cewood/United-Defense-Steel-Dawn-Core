package atomicstryker.ruins.common;
import java.lang.reflect.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.Blocks;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.event.entity.EntityEvent;
import net.minecraftforge.common.util.FakePlayerFactory;
import net.minecraftforge.event.level.LevelEvent;

@Mod.EventBusSubscriber(modid="ruins")
public class RuinBenchmark {
    static int ticks;
    static boolean done;
    static Object handle;
    static int fault;
    static boolean reached;
    @SubscribeEvent public static void inject(EventRuinTemplateSpawn event){
        if(fault==0||event.testingRuin)return;
        reached=true;
        if(fault==1&&event.isPrePhase)event.setCanceled(true);
        if((fault==2&&event.isPrePhase)||(fault==3&&!event.isPrePhase))
            throw new IllegalStateException("RQA deliberate fault "+fault);
    }
    static Object field(Object o,String name) throws Exception {
        Field f=o.getClass().getDeclaredField(name);f.setAccessible(true);return f.get(o);
    }
    static void log(String msg){System.out.println("[RQA] "+msg);}
    static void ok(boolean b,String msg){if(!b)throw new AssertionError(msg);log("OK "+msg);}
    static void waitWrite(RuinGenerator g) throws Exception {
        AtomicBoolean b=(AtomicBoolean)field(g,"flushing");
        for(int i=0;b.get()&&i<10000;i++) Thread.sleep(1);
        if(b.get())throw new AssertionError("flush timeout");
    }
    static double ms(long start){return (System.nanoTime()-start)/1e6;}
    @SubscribeEvent public static void tick(TickEvent.ServerTickEvent ev){
        if(done || ev.phase!=TickEvent.Phase.END || ++ticks<10)return;
        try {
            ServerLevel w=ev.getServer().m_129783_();
            RuinsMod mod=RuinsMod.getInstance();
            if(handle==null){
                mod.eventWorldSave(new LevelEvent.Save(w));
                Method get=RuinsMod.class.getDeclaredMethod("getWorldHandle",ServerLevel.class);get.setAccessible(true);
                handle=get.invoke(mod,w);
            }
            FileHandler file=(FileHandler)field(handle,"fileHandle");
            if(!file.loaded){if(ticks>1500)throw new AssertionError("loader");return;}
            done=true;
            RuinGenerator g=(RuinGenerator)field(handle,"generator");
            waitWrite(g);
            Set<?> set=(Set<?>)field(g,"registeredRuins");
            int first=set.size();
            Path positions=file.saveFolder.toPath().resolve("RuinsPositionsFile.txt");
            log("loaded="+first+" world="+file.saveFolder+" minY="+w.m_141937_());
            ok(first>=12000,"legacy loaded");
            boolean restart=Files.exists(Path.of("restart.flag"));
            Method init=g.getClass().getDeclaredMethod("ensureSpatialIndexReady");init.setAccessible(true);
            init.invoke(g);
            Method inspect=RuinsMod.class.getDeclaredMethod("inspectChunk",ServerLevel.class,ChunkPos.class,handle.getClass());inspect.setAccessible(true);
            w.m_6325_(-5,-5);
            BlockPos marker=new BlockPos(-80,w.m_141937_(),-80);
            if(restart){
                ok(first==12022,"all persisted rows loaded");
                ok(w.m_8055_(marker).m_60713_(Blocks.f_50375_),"marker persisted");
                inspect.invoke(mod,w,new ChunkPos(-5,-5),handle);
                ok(set.size()==first,"marker skips");
                RuinTemplate template=file.getTemplate(RandomSource.m_216335_(91L),"generic",0);
                Method test=RuinGenerator.class.getDeclaredMethod("checkMinDistance",Level.class,RuinTemplate.class,RuinData.class,String[].class);
                test.setAccessible(true);
                String[] why={"","",""};
                ok(!(boolean)test.invoke(g,w,template,new RuinData(-191,-190,210,240,144,145,"new.tml"),why)
                    &&why[0].equals("CHUNK_OCCUPIED"),"restored XZ collision, different height");
                var manual=new RuinTemplate("config/ruins_config/generic/salvage_cache_19.tml","salvage_cache_19.tml",false);
                int built=manual.doBuild(w,RandomSource.m_216335_(91L),6,69,6,0,true,false);
                ok(built>=-64 && set.size()==first,"manual test build excluded");
                Method build=RuinGenerator.class.getDeclaredMethod("createBuilding",Level.class,RandomSource.class,int.class,int.class,boolean.class,int.class,int.class,int.class,double.class);
                build.setAccessible(true);
                for(int f=1;f<=3;f++){
                    fault=f;reached=false;
                    for(int i=0;i<30 && !reached;i++){
                        w.m_6325_(20,20);
                        build.invoke(g,w,RandomSource.m_216335_(132L+i),328,328,false,0,0,0,0d);
                    }
                    fault=0;
                    ok(reached && set.size()==first+(f==3?1:0),"fault stage "+f);
                    ok(((Set<?>)field(g,"pendingRuins")).isEmpty() && ((Set<?>)field(g,"pendingChunks")).isEmpty()
                        && ((Map<?,?>)field(g,"pendingSpatialIndex")).isEmpty(),"released pending "+f);
                }
                ok(!(boolean)test.invoke(g,w,template,new RuinData(328,329,66,77,328,329,"other.tml"),why),"failed build protected");
                g.flushPosFile("After");
                // A later commit must be included by the server stopping event without another explicit save.
                for(int i=0;i<30 && set.size()==first+1;i++){
                    w.m_6325_(-20,20);
                    build.invoke(g,w,RandomSource.m_216335_(88L+i),-312,328,false,0,0,0,0d);
                }
                ok(set.size()==first+2,"commit following async save");
                log("DONE");return;
            }
            for(int x=-12;x<12;x++)for(int z=-10;z<10;z++)w.m_6325_(x,z);
            RandomSource rng=RandomSource.m_216335_(49987L);
            long start=System.nanoTime();
            for(int x=-12;x<12;x++)for(int z=-10;z<10;z++)g.generateNormal(w,rng,x*16,z*16);
            log("real480ms="+ms(start)+" generated="+(set.size()-first));
            ok(set.size()>first,"real builds");
            g.flushPosFile("Bench");waitWrite(g);
            Files.copy(positions,Path.of("after480.txt"),StandardCopyOption.REPLACE_EXISTING);
            EntityEvent.EnteringSection event=new EntityEvent.EnteringSection(FakePlayerFactory.getMinecraft(w),0,1);
            for(int i=0;i<250;i++)mod.onEntityEnteringChunk(event);
            for(int j=0;j<5;j++){
                start=System.nanoTime();
                for(int i=0;i<2000;i++)mod.onEntityEnteringChunk(event);
                log("scan2000ms="+ms(start));
            }
            // Occupied area: same 1000 generation calls per batch, no block writes.
            int count=set.size();
            Method test=RuinGenerator.class.getDeclaredMethod("checkMinDistance", Level.class,RuinTemplate.class,RuinData.class,String[].class);
            test.setAccessible(true);
            RuinTemplate template=file.getTemplate(RandomSource.m_216335_(101L),"generic",0);
            String[] reasons={"","","-1"};
            for(int j=-1;j<5;j++){
                int pass=0;
                start=System.nanoTime();
                for(int i=0;i<5000;i++){
                    int x=10000+32*(i%100)+(i%3==0?0:16), z=10000+32*(i/100);
                    RuinData candidate=new RuinData(x,x+8,70,80,z,z+8,i%5==0?"legacy.tml":"other.tml");
                    if((boolean)test.invoke(g,w,template,candidate,reasons))pass++;
                }
                log("collision5000ms="+ms(start)+" pass="+pass);
            }
            for(int j=-1;j<5;j++){
                rng=RandomSource.m_216335_(101L);
                start=System.nanoTime();
                for(int i=0;i<1000;i++)g.generateNormal(w,rng,-16,-16);
                log("reject1000ms="+ms(start));
            }
            ok(set.size()==count,"no additional generation");
            int rewrites=0;
            for(int j=0;j<5;j++){
                var last=Files.getLastModifiedTime(positions);
                start=System.nanoTime();
                g.flushPosFile("Bench");waitWrite(g);
                if(!last.equals(Files.getLastModifiedTime(positions)))rewrites++;
                log("cleanSaveMs="+ms(start));
            }
            log("rewrites="+rewrites);
            inspect.invoke(mod,w,new ChunkPos(-5,-5),handle);
            ok(w.m_8055_(marker).m_60713_(Blocks.f_50375_),"marker written");
            count=set.size();inspect.invoke(mod,w,new ChunkPos(-5,-5),handle);
            ok(set.size()==count,"repeat skipped");
            ok(((Set<?>)field(g,"pendingRuins")).isEmpty(),"no pending");
            log("DONE");
        } catch(Throwable t){done=true;t.printStackTrace();log("FAIL "+t);}
    }
}
