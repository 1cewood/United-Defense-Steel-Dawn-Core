package sea.test;
import java.util.*;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.levelgen.DensityFunction.SinglePointContext;
import net.minecraftforge.common.MinecraftForge;
import net.minecraftforge.event.server.ServerStartedEvent;
import net.minecraftforge.fml.common.Mod;

@Mod("seatest")
public class SeaTest {
 public SeaTest(){MinecraftForge.EVENT_BUS.addListener(this::run);}
 void run(ServerStartedEvent event) {
  try{
   for(ServerLevel level:event.getServer().m_129785_()){
    if(level.m_46472_().m_135782_().toString().equals("udsd_sporefield:udsd_sporefield")) test(level);
   }
  }catch(Throwable e){e.printStackTrace();}
  finally{event.getServer().m_7570_(false);}
 }
 void test(ServerLevel level){
  var reg=BuiltInRegistries.f_256975_;
  var source=level.m_7726_();
  var router=source.m_214994_().m_224578_();
  var density=router.f_209390_();
  var block=reg.m_6612_(new ResourceLocation("adpother:polluted_water")).orElse(net.minecraft.world.level.block.Blocks.f_49990_);
  System.out.println("SEA start seed="+level.m_7328_()+" sea="+source.m_8481_().m_6337_()+" expect="+reg.m_7981_(block));
  var r=new Random(201221);
  int[] classes=new int[7];
  int ax=0,az=0;
  double best=999;
  for(int i=0;i<250000;i++){
   int x=(r.nextInt(25000)-12500)*4,z=(r.nextInt(25000)-12500)*4;
   double h=62+density.m_207386_(new SinglePointContext(x,62,z))*136;
   int depth=Math.min(6,Math.max(0,63-(int)Math.ceil(h)));
   classes[depth]++;
   if(i<500 && Math.abs(h-61)<best){ax=x>>4;az=z>>4;best=Math.abs(h-61);}
  }
  System.out.println("SEA density="+Arrays.toString(classes)+" shoreChunk="+ax+","+az);
  int[] columns=new int[7];
  for(int i=0;i<20000;i++){
   int x=r.nextInt(100000)-50000,z=r.nextInt(100000)-50000;
   var col=source.m_8481_().m_214184_(x,z,level,source.m_214994_());
   int depth=0;
   while(depth<6 && col.m_183556_(62-depth).m_60713_(block))depth++;
   columns[depth]++;
  }
  System.out.println("SEA baseColumns="+Arrays.toString(columns));
  Map<String,Integer> biomes=new TreeMap<>(),fluids=new TreeMap<>();
  int[] hist=new int[7];int undercut=0,upper=0,lower=0,nonsource=0,generated=0;
  int span=Integer.getInteger("sea.span",12);
  for(int a=0;a<span;a++){
   for(int b=0;b<span;b++){
    int cx=ax+a-span/2,cz=az+b-span/2;
    var c=level.m_6325_(cx,cz);generated++;
    for(int i=0;i<16;i++)for(int j=0;j<16;j++){
     int x=cx*16+i,z=cz*16+j;
     if(i%4==0&&j%4==0)biomes.merge(c.m_203495_(x>>2,15,z>>2).m_203543_().get().m_135782_().toString(),1,Integer::sum);
     int d=0;
     for(int y=62;y>=57;y--){
      var state=c.m_8055_(new BlockPos(x,y,z));
      if(!state.m_60713_(block)){
       if(d>0 && state.m_60795_())undercut++;
       if(!state.m_60819_().m_76178_())fluids.merge(reg.m_7981_(state.m_60734_()).toString(),1,Integer::sum);
       break;
      }
      if(!state.m_60819_().m_76170_())nonsource++;
      d++;
     }
     hist[d]++;
     if(c.m_8055_(new BlockPos(x,63,z)).m_60713_(block))upper++;
     if(c.m_8055_(new BlockPos(x,57,z)).m_60713_(block))lower++;
    }
   }
   if(a%4==0)System.out.println("SEA progress="+generated+" "+Arrays.toString(hist));
  }
  System.out.println("SEA finish chunks="+generated+" depth="+Arrays.toString(hist)+" unsupported="+undercut+" above="+upper+" below="+lower+" nonsource="+nonsource+" otherFluids="+fluids+" biomes="+biomes);
 }
}
