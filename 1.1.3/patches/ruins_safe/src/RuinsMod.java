package atomicstryker.ruins.common;

import java.io.File;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.entity.CommandBlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.common.MinecraftForge;
import net.minecraftforge.event.RegisterCommandsEvent;
import net.minecraftforge.event.entity.EntityEvent.EnteringSection;
import net.minecraftforge.event.entity.player.PlayerEvent.BreakSpeed;
import net.minecraftforge.event.level.BlockEvent.BreakEvent;
import net.minecraftforge.event.level.LevelEvent.Save;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.DistExecutor;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.fml.common.Mod.EventBusSubscriber;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

@Mod("ruins")
@EventBusSubscriber(
   modid = "ruins",
   value = {Dist.DEDICATED_SERVER}
)
public class RuinsMod {
   public static final Logger LOGGER = LogManager.getLogger();
   public static final String TEMPLATE_PATH_MC_EXTRACTED = "config/ruins_config/";
   public static final String TEMPLATE_PATH_JAR = "ruins_config";
   public static final int DIR_NORTH = 0;
   public static final int DIR_EAST = 1;
   public static final int DIR_SOUTH = 2;
   public static final int DIR_WEST = 3;
   public static final String BIOME_ANY = "generic";
   static final String MOD_ID = "ruins";
   public static IProxy proxy = (IProxy)DistExecutor.runForDist(() -> () -> new RuinsClient(), () -> () -> new RuinsServer());
   private static RuinsMod instance = null;
   private final ConcurrentHashMap<ResourceLocation, RuinsMod.WorldHandle> generatorMap;
   private long nextInfoTime;
   private volatile Level lastLoadedLevel;
   private volatile boolean stopping;
   private static volatile File baseDirectory;

   void startSession() {
      generatorMap.clear();
      lastLoadedLevel = null;
      baseDirectory = proxy.getBaseDir();
      stopping = false;
   }

   void stopSession(boolean release) {
      stopping = true;
      for (WorldHandle wh : generatorMap.values()) wh.generator.finishSaving();
      if (release) {
         generatorMap.clear();
         lastLoadedLevel = null;
         baseDirectory = null;
      }
   }

   public RuinsMod() {
      instance = this;
      this.generatorMap = new ConcurrentHashMap<>();
      MinecraftForge.EVENT_BUS.register(this);
      MinecraftForge.EVENT_BUS.register(new CommandParseTemplate());
      LOGGER.info("Ruins instance built, events registered");
   }

   public static RuinsMod getInstance() {
      return instance;
   }

   private static File getWorldSaveDir(Level iWorld) {
      if (iWorld instanceof ServerLevel world) {
         try {
            Field declaredField = world.m_7726_().m_8483_().getClass().getDeclaredField("f_78146_");
            declaredField.setAccessible(true);
            return (File)declaredField.get(world.m_7726_().m_8483_());
         } catch (Exception var3) {
            var3.printStackTrace();
         }
      }

      return null;
   }

   public static File getMinecraftBaseDir() {
      File base = baseDirectory;
      return base != null ? base : proxy.getBaseDir();
   }

   @SubscribeEvent
   public void onEnteringChunk(EnteringSection event) {
      if (instance != null && event.getEntity() instanceof Player && !event.getEntity().m_9236_().m_5776_()) {
         if (!(event.getEntity().m_9236_() instanceof ServerLevel)) {
            return;
         }

         ServerLevel world = (ServerLevel)event.getEntity().m_9236_();
         if (!world.m_215010_().m_220467_()) {
            return;
         }

         RuinsMod.WorldHandle wh = instance.getWorldHandle(world);
         if (wh == null || !wh.fileHandle.loaded || !wh.fileHandle.allowsDimension(world.m_46472_().m_135782_().m_135815_())) {
            return;
         }

         int xMove = 0;
         int zMove = 0;
         if (event.getNewPos().m_123170_() > event.getOldPos().m_123170_()) {
            xMove = 1;
         } else if (event.getNewPos().m_123170_() < event.getOldPos().m_123170_()) {
            xMove = -1;
         }

         if (event.getNewPos().m_123222_() > event.getOldPos().m_123222_()) {
            zMove = 1;
         } else if (event.getNewPos().m_123222_() < event.getOldPos().m_123222_()) {
            zMove = -1;
         }

         if (xMove == 0 && zMove == 0) {
            return;
         }

         int projectedChunkX = event.getNewPos().m_123170_() + xMove * 7;
         int projectedChunkZ = event.getNewPos().m_123222_() + zMove * 7;

         for (int iterX = projectedChunkX - 2; iterX <= projectedChunkX + 2; iterX++) {
            for (int iterZ = projectedChunkZ - 2; iterZ <= projectedChunkZ + 2; iterZ++) {
               int deltaX = iterX - event.getNewPos().m_123170_();
               int deltaZ = iterZ - event.getNewPos().m_123222_();
               double euclidChunkDistance = Math.sqrt((double)(deltaX * deltaX + deltaZ * deltaZ));
               if (!(euclidChunkDistance < 5.0)) {
                  this.inspectChunk(world, new ChunkPos(iterX, iterZ), wh);
               }
            }
         }
      }
   }

   private void inspectChunk(ServerLevel world, ChunkPos chunkPos, RuinsMod.WorldHandle worldHandle) {
      if (stopping || !worldHandle.generator.canGenerate()) return;
      if (world.m_7232_(chunkPos.f_45578_, chunkPos.f_45579_)) {
         BlockPos ruinsMarkerBlockPos = new BlockPos(chunkPos.m_45604_(), world.m_141937_(), chunkPos.m_45605_());
         BlockState blockState = world.m_8055_(ruinsMarkerBlockPos);
         if (!blockState.m_60713_(Blocks.f_50375_)) {
            world.m_7731_(ruinsMarkerBlockPos, Blocks.f_50375_.m_49966_(), 3);
            LOGGER.trace("Ruins generation for chunk {}", chunkPos);
            if (world.m_46472_().m_135782_().m_135815_().equals("the_nether")) {
               worldHandle.generator.generateNether(world, world.f_46441_, chunkPos.m_45604_(), chunkPos.m_45605_());
            } else {
               worldHandle.generator.generateNormal(world, world.f_46441_, chunkPos.m_45604_(), chunkPos.m_45605_());
            }
         }
      }
   }

   @SubscribeEvent
   public void registerCommands(RegisterCommandsEvent evt) {
      LOGGER.info("Ruins registerCommands");
      evt.getDispatcher().register(CommandParseTemplate.BUILDER);
      evt.getDispatcher().register(CommandTestTemplate.BUILDER);
   }

   @SubscribeEvent
   public void onBreakSpeed(BreakSpeed event) {
      if (event.getEntity().m_9236_() instanceof ServerLevel) {
         RuinsMod.WorldHandle wh = this.getWorldHandle((ServerLevel)event.getEntity().m_9236_());
         if (wh != null && wh.fileHandle.enableStick) {
            ItemStack is = event.getEntity().m_21205_();
            if (is.m_41720_() == Items.f_42398_ && System.currentTimeMillis() > this.nextInfoTime) {
               this.nextInfoTime = System.currentTimeMillis() + 1000L;
               BlockEntity te = event.getEntity().m_9236_().m_7702_((BlockPos)event.getPosition().get());
               event.getEntity().m_213846_(Component.m_237113_(RuleStringNbtHelper.StringFromBlockState(event.getState(), te)));
            }
         }
      }
   }

   @SubscribeEvent
   public void onBreak(BreakEvent event) {
      if (event.getPlayer() != null && event.getLevel() instanceof ServerLevel) {
         RuinsMod.WorldHandle wh = this.getWorldHandle((ServerLevel)event.getLevel());
         if (wh != null && wh.fileHandle.enableStick) {
            ItemStack is = event.getPlayer().m_21205_();
            if (is.m_41720_() == Items.f_42398_ && System.currentTimeMillis() > this.nextInfoTime) {
               this.nextInfoTime = System.currentTimeMillis() + 1000L;
               BlockEntity te = event.getPlayer().m_9236_().m_7702_(event.getPos());
               event.getPlayer().m_213846_(Component.m_237113_(RuleStringNbtHelper.StringFromBlockState(event.getState(), te)));
               event.setCanceled(true);
            }
         }
      }
   }

   @SubscribeEvent
   public void eventWorldSave(Save evt) {
      if (!stopping && evt.getLevel() instanceof ServerLevel world) {
         // KubeJS calls this method directly for /testruin registry access.
         // A save alone must not start a new template loader for an unused dimension.
         if (lastLoadedLevel == null) lastLoadedLevel = world;
         WorldHandle wh = generatorMap.get(world.m_46472_().m_135782_());
         if (wh != null) wh.generator.flushPosFile(world.m_7654_().m_129910_().m_5462_());
      }
   }

   @SubscribeEvent
   public void onEntityEnteringChunk(EnteringSection event) {
      if (event.getEntity() instanceof Player && !event.getEntity().m_9236_().f_46443_) {
         WorldHandle wh = generatorMap.get(event.getEntity().m_9236_().m_46472_().m_135782_());
         if (!stopping && wh != null && wh.fileHandle.enableRuinTriggerCommands) this.executeCommandBlockLogic(event);
      }
   }

   public Level getLastLoadedLevel() {
      return this.lastLoadedLevel;
   }

   private void executeCommandBlockLogic(EnteringSection event) {
      ArrayList<CommandBlockEntity> tecblist = new ArrayList<>();

      for (int xoffset = -4; xoffset <= 4; xoffset++) {
         for (int zoffset = -4; zoffset <= 4; zoffset++) {
            if (event.getEntity().m_9236_().m_7232_(event.getNewPos().m_123170_() + xoffset, event.getNewPos().m_123222_() + zoffset)) {
               for (BlockEntity teo : event.getEntity()
                  .m_9236_()
                  .m_6325_(event.getNewPos().m_123170_() + xoffset, event.getNewPos().m_123222_() + zoffset)
                  .m_62954_()
                  .values()) {
                  if (teo instanceof CommandBlockEntity) {
                     CommandBlockEntity tecb = (CommandBlockEntity)teo;
                     if (tecb.m_59141_().m_45438_().startsWith("RUINSTRIGGER ")) {
                        tecb.m_59141_().m_6590_(tecb.m_59141_().m_45438_().substring(13));
                        tecblist.add(tecb);
                     }
                  }
               }
            }
         }
      }

      for (CommandBlockEntity tecb2 : tecblist) {
         tecb2.m_59141_().m_45414_(event.getEntity().m_9236_());
         BlockPos pos = tecb2.m_58899_();
         LOGGER.info("Ruins executed and killed Command Block at [{}]", pos);
         event.getEntity().m_9236_().m_7471_(pos, false);
      }
   }

   private RuinsMod.WorldHandle getWorldHandle(ServerLevel world) {
      RuinsMod.WorldHandle wh = null;
      if (!stopping && !world.m_5776_()) {
         if (!this.generatorMap.containsKey(world.m_46472_().m_135782_())) {
            wh = new RuinsMod.WorldHandle();
            ConfigFolderPreparator.copyFromJarIfNotPresent(new File(getMinecraftBaseDir(), "config/ruins_config/"));
            this.initWorldHandle(wh, world);
            if (wh.generator == null) return null;
            this.generatorMap.put(world.m_46472_().m_135782_(), wh);
         } else {
            wh = this.generatorMap.get(world.m_46472_().m_135782_());
         }
      }

      return wh;
   }

   private void initWorldHandle(RuinsMod.WorldHandle worldHandle, ServerLevel world) {
      try {
         File worlddir = getWorldSaveDir(world);
         LOGGER.info("Ruins mod determines World Save Dir to be at: {}", worlddir);
         if (worlddir == null) throw new IllegalStateException("Missing dimension data folder");
         this.lastLoadedLevel = world;
         worldHandle.fileHandle = new FileHandler(worlddir, world.m_46472_().m_135782_());
         worldHandle.generator = new RuinGenerator(worldHandle.fileHandle, world);
      } catch (Exception var4) {
         LOGGER.error("There was a problem loading the ruins mod:");
         LOGGER.error(var4.getMessage());
         var4.printStackTrace();
      }
   }

   private class WorldHandle {
      FileHandler fileHandle;
      RuinGenerator generator;
   }
}
