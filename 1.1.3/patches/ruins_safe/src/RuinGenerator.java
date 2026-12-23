package atomicstryker.ruins.common;

import it.unimi.dsi.fastutil.longs.LongOpenHashSet;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map.Entry;
import java.util.concurrent.ConcurrentSkipListSet;
import java.util.concurrent.atomic.AtomicBoolean;
import net.minecraft.core.BlockPos;
import net.minecraft.core.BlockPos.MutableBlockPos;
import net.minecraft.resources.ResourceKey;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraftforge.registries.ForgeRegistries;

class RuinGenerator {
   static final int WORLD_MIN_HEIGHT = -64;
   private static final int SPATIAL_CELL_SIZE = 256;
   private final FileHandler fileHandler;
   private final RuinStats stats;
   private final ConcurrentSkipListSet<RuinData> registeredRuins;
   private final ConcurrentSkipListSet<RuinData> pendingRuins;
   private final HashMap<Long, HashSet<RuinData>> registeredSpatialIndex;
   private final HashMap<Long, HashSet<RuinData>> pendingSpatialIndex;
   private final LongOpenHashSet occupiedChunks;
   private final LongOpenHashSet pendingChunks;
   private final File auditFile;
   private final String auditSession;
   private final HashMap<String, Integer> templateSuccessCounts;
   private BufferedWriter auditWriter;
   private int auditLinesSinceFlush;
   private int numTries = 0;
   private int LastNumTries = 0;
   private final AtomicBoolean flushing;
   private volatile boolean spatialIndexReady;

   public RuinGenerator(FileHandler var1, Level var2) {
      this.fileHandler = var1;
      this.stats = new RuinStats();
      this.registeredRuins = new ConcurrentSkipListSet<>();
      this.pendingRuins = new ConcurrentSkipListSet<>();
      this.registeredSpatialIndex = new HashMap<>();
      this.pendingSpatialIndex = new HashMap<>();
      this.occupiedChunks = new LongOpenHashSet();
      this.pendingChunks = new LongOpenHashSet();
      this.spatialIndexReady = false;
      this.flushing = new AtomicBoolean(false);
      this.store = new PositionStore(var1.saveFolder.toPath());
      this.auditFile = new File(var1.saveFolder, "RuinsSpawnAudit.csv");
      this.auditSession = Long.toString(System.currentTimeMillis());
      this.templateSuccessCounts = new HashMap<>();
      this.auditLinesSinceFlush = 0;
      try {
         registeredRuins.addAll(store.load());
         positionsReady = true;
      } catch (Exception ex) {
         RuinsMod.LOGGER.error("Ruins disabled for {}: unreadable positions; existing files will not be overwritten", var1.saveFolder, ex);
      }
      if (fileHandler.auditLevel > 0) initializeAudit(var2);
   }

   boolean canGenerate() {
      return positionsReady && !closing;
   }

   // updated under registeredRuins, not on audit/inspection or on loading legacy rows
   private volatile long changeVersion, savedVersion;
   private volatile boolean closing;
   private boolean positionsReady;
   private Thread saveThread;
   private final PositionStore store;

   private void saveLatest() {
      try {
         final long version;
         final RuinData[] rows;
         synchronized (registeredRuins) {
            version = changeVersion;
            if (!positionsReady || version == savedVersion) return;
            rows = registeredRuins.toArray(RuinData[]::new);
         }
         store.write(rows);
         savedVersion = version;
      } catch (Exception ex) {
         RuinsMod.LOGGER.error("Ruins coordinate save failed in {}; retaining dirty version for retry", fileHandler.saveFolder, ex);
      }
   }

   synchronized void flushPosFile(String worldName) {
      flushAudit();
      if (closing || !positionsReady || changeVersion == savedVersion || !flushing.compareAndSet(false, true)) return;
      try {
         saveThread = new Thread(() -> {
            try { saveLatest(); }
            finally { flushing.set(false); }
         }, "Ruins position save");
         saveThread.start();
      } catch (RuntimeException ex) {
         flushing.set(false);
         RuinsMod.LOGGER.error("Ruins could not start save thread", ex);
      }
   }

   void finishSaving() {
      Thread writer;
      synchronized (this) {
         closing = true;
         writer = saveThread;
      }
      try {
         if (writer != null && writer.isAlive()) {
            writer.join(15000);
            if (writer.isAlive()) {
               RuinsMod.LOGGER.error("Timed out waiting for Ruins coordinates in {}; will not race the active writer",fileHandler.saveFolder);
               return;
            }
         }
         saveLatest();
      } catch (InterruptedException ex) {
         Thread.currentThread().interrupt();
         RuinsMod.LOGGER.error("Interrupted closing Ruins coordinates in {}",fileHandler.saveFolder,ex);
      } finally {
         closeAudit();
      }
   }

   void generateNormal(Level var1, RandomSource var2, int var3, int var4) {
      if (!canGenerate()) return;
      this.ensureSpatialIndexReady();
      int var5 = this.getPriorityTier(var3, var4);
      boolean var6 = this.isInHigherPriorityReserve(var3 + 8, var4 + 8, var5);

      for (int var7 = 0; var7 < this.fileHandler.triesPerChunkNormal; var7++) {
         double var8 = var2.m_188500_() * 100.0;
         boolean var10 = var5 > 0 && var7 == 0;
         if (!var10 && !(var8 < (double)this.fileHandler.chanceToSpawnNormal)) {
            if (fileHandler.auditLevel == 2) this.writeAudit(var1, "CHANCE_REJECTED", "", "", var5, -1, var7, var8, var3 + 8, Integer.MIN_VALUE, var4 + 8, -1, null, "", -1);
         } else if (!var6) {
            int var12 = var3 + var2.m_188503_(16);
            int var13 = var4 + var2.m_188503_(16);
            if (this.createBuilding(var1, var2, var12, var13, false, var5, var5, var7, var8) && var5 > 0) {
               return;
            }
         } else {
            if (fileHandler.auditLevel == 2) this.writeAudit(var1, "RESERVED_SKIP", "", "", var5, -1, var7, var8, var3 + 8, Integer.MIN_VALUE, var4 + 8, -1, null, "", -1);
         }
      }
   }

   void generateNether(Level var1, RandomSource var2, int var3, int var4) {
      if (!canGenerate()) return;
      this.ensureSpatialIndexReady();

      for (int var5 = 0; var5 < this.fileHandler.triesPerChunkNether; var5++) {
         double var6 = var2.m_188500_() * 100.0;
         if (var6 < (double)this.fileHandler.chanceToSpawnNether) {
            this.createBuilding(var1, var2, var3 + var2.m_188503_(16), var4 + var2.m_188503_(16), true, 0, 0, var5, var6);
         } else {
            if (fileHandler.auditLevel == 2) this.writeAudit(var1, "CHANCE_REJECTED", "", "", 0, -1, var5, var6, var3 + 8, Integer.MIN_VALUE, var4 + 8, -1, null, "", -1);
         }
      }
   }

   private boolean createBuilding(Level world, RandomSource rng, int x, int z, boolean nether, int requested, int tier, int attempt, double chance) {
      int rotation = rng.m_188503_(4); // consume even for fixed orientations
      String biome = world.m_204166_(new BlockPos(x,world.m_5736_(),z)).m_203543_().get().m_135782_().m_135815_();
      if (fileHandler.useGeneric(rng,biome)) biome = "generic";
      stats.biomes.merge(biome,1,Integer::sum);
      RuinTemplate template = fileHandler.getTemplate(rng,biome,tier);
      boolean detail = fileHandler.auditLevel == 2 && auditWriter != null;
      if (template == null) {
         if (detail) writeAudit(world,"NO_TEMPLATE_IN_TIER",biome,"",requested,tier,attempt,chance,x,Integer.MIN_VALUE,z,rotation,null,"",-1);
         return false;
      }
      if (++numTries > LastNumTries + 5000) { LastNumTries = numTries; printStats(); }
      rotation = template.effectiveRotation(rotation);
      int min = world.m_141937_();
      int y = findSuitableY(world,template,x,z,nether);
      String name = template.getName();
      if (y <= min) {
         stats.noSurfaceFails++;
         if (detail) writeAudit(world,"NO_SURFACE",biome,name,requested,tier,attempt,chance,x,y,z,rotation,null,"",-1);
         return false;
      }
      RuinData candidate = template.getRuinData(x,y,z,rotation);
      int[] footprint = chunkFootprintBounds(candidate);
      String[] why = detail ? new String[]{"","","-1"} : null;
      synchronized (registeredRuins) {
         if (!checkMinDistance(world,template,candidate,why,footprint)) {
            stats.minDistFails++;
            if (detail) writeAudit(world,why[0],biome,name,requested,tier,attempt,chance,x,y,z,rotation,candidate,why[1],Integer.parseInt(why[2]));
            return false;
         }
         pendingRuins.add(candidate);
         addToSpatialIndex(pendingSpatialIndex,candidate);
         addChunkFootprint(pendingChunks,footprint);
      }

      RuinTemplate.BuildProgress progress = new RuinTemplate.BuildProgress();
      RuinData committed = null;
      RuntimeException failure = null;
      String[] nearest = null;
      try {
         int adjusted = template.checkArea(world,x,y,z,rotation);
         if (adjusted < min) {
            stats.levelingFails++;
            if (detail) writeAudit(world,"AREA_REJECTED",biome,name,requested,tier,attempt,chance,x,y,z,rotation,candidate,"",-1);
            return false;
         }
         y = adjusted;
         int bottom = template.doBuildNestedSafe(world,rng,x,y,z,rotation,false,false,progress);
         if (bottom < min) {
            if (detail) writeAudit(world,"BUILD_REJECTED",biome,name,requested,tier,attempt,chance,x,y,z,rotation,candidate,"",-1);
            return false;
         }
         committed = template.boundsAt(world,candidate,bottom);
      } catch (RuntimeException ex) {
         failure = ex;
         if (progress.started) committed = template.boundsAt(world,candidate,progress.bottom);
      } finally {
         synchronized (registeredRuins) {
            pendingRuins.remove(candidate);
            removeFromSpatialIndex(pendingSpatialIndex,candidate);
            removeChunkFootprint(pendingChunks,footprint);
            if (committed != null) {
               if (detail && failure == null) nearest = findNearestIndexedRuin(committed,template);
               if (registeredRuins.add(committed)) {
                  changeVersion++;
                  addToSpatialIndex(registeredSpatialIndex,committed);
                  addChunkFootprint(occupiedChunks,footprint);
               }
            }
         }
      }
      if (failure != null) {
         String reason = committed == null ? "BUILD_EXCEPTION_BEFORE_WRITE" : "BUILD_EXCEPTION_PARTIAL_REGISTERED";
         RuinsMod.LOGGER.error("Ruin {} {} at [{}/{} /{}]",name,reason,x,y,z,failure);
         writeAudit(world,reason,biome,name,requested,tier,attempt,chance,x,y,z,rotation,committed==null ? candidate : committed,"",-1);
         return committed != null;
      }
      stats.numCreated++;
      if (!fileHandler.disableLogging) RuinsMod.LOGGER.info("Creating ruin {} of Biome {} at [{}|{}|{}]",name,biome,x,y,z);
      if (auditWriter != null) {
         templateSuccessCounts.merge(name,1,Integer::sum);
         writeAudit(world,"SUCCESS",biome,name,requested,tier,attempt,chance,x,progress.bottom,z,rotation,committed,
            nearest==null ? "" : nearest[0],nearest==null ? -1 : Integer.parseInt(nearest[1]));
      }
      return true;
   }

   private int getPriorityTier(int var1, int var2) {
      int var3 = Math.floorDiv(var1, 16);
      int var4 = Math.floorDiv(var2, 16);
      if (this.isPrioritySlot(var3, var4, this.fileHandler.extraLargeStructureSpacing, 73428767)) {
         return 3;
      } else if (this.isPrioritySlot(var3, var4, this.fileHandler.largeStructureSpacing, 912931)) {
         return 2;
      } else {
         return this.isPrioritySlot(var3, var4, this.fileHandler.mediumStructureSpacing, 19349663) ? 1 : 0;
      }
   }

   private boolean isInPriorityReserve(int var1, int var2) {
      return this.isNearPrioritySlot(var1, var2, this.fileHandler.extraLargeStructureSpacing, this.fileHandler.extraLargeStructureReserve, 73428767)
         || this.isNearPrioritySlot(var1, var2, this.fileHandler.largeStructureSpacing, this.fileHandler.largeStructureReserve, 912931)
         || this.isNearPrioritySlot(var1, var2, this.fileHandler.mediumStructureSpacing, this.fileHandler.mediumStructureReserve, 19349663);
   }

   private boolean isInHigherPriorityReserve(int var1, int var2, int var3) {
      if (var3 < 3 && this.isNearPrioritySlot(var1, var2, this.fileHandler.extraLargeStructureSpacing, this.fileHandler.extraLargeStructureReserve, 73428767)) {
         return true;
      } else {
         return var3 < 2 && this.isNearPrioritySlot(var1, var2, this.fileHandler.largeStructureSpacing, this.fileHandler.largeStructureReserve, 912931)
            ? true
            : var3 < 1 && this.isNearPrioritySlot(var1, var2, this.fileHandler.mediumStructureSpacing, this.fileHandler.mediumStructureReserve, 19349663);
      }
   }

   private boolean isPrioritySlot(int var1, int var2, int var3, int var4) {
      int var5 = Math.max(1, var3 / 16);
      int var6 = Math.floorDiv(var1, var5);
      int var7 = Math.floorDiv(var2, var5);
      return var1 == this.slotChunk(var6, var7, var5, var4) && var2 == this.slotChunk(var7, var6, var5, var4 ^ -1640531527);
   }

   private boolean isNearPrioritySlot(int var1, int var2, int var3, int var4, int var5) {
      if (var4 <= 0) {
         return false;
      } else {
         int var6 = Math.max(1, var3 / 16);
         int var7 = Math.floorDiv(var1, 16);
         int var8 = Math.floorDiv(var2, 16);
         int var9 = Math.floorDiv(var7, var6);
         int var10 = Math.floorDiv(var8, var6);
         long var11 = (long)var4 * (long)var4;

         for (int var13 = -1; var13 <= 1; var13++) {
            for (int var14 = -1; var14 <= 1; var14++) {
               int var15 = var9 + var13;
               int var16 = var10 + var14;
               int var17 = this.slotChunk(var15, var16, var6, var5) * 16 + 8;
               int var18 = this.slotChunk(var16, var15, var6, var5 ^ -1640531527) * 16 + 8;
               long var19 = (long)var1 - (long)var17;
               long var21 = (long)var2 - (long)var18;
               if (var19 * var19 + var21 * var21 <= var11) {
                  return true;
               }
            }
         }

         return false;
      }
   }

   private int slotChunk(int var1, int var2, int var3, int var4) {
      long var5 = (long)var1 * 341873128712L + (long)var2 * 132897987541L + (long)var4;
      var5 ^= var5 >>> 33;
      var5 *= -49064778989728563L;
      var5 ^= var5 >>> 33;
      return var1 * var3 + Math.floorMod((int)(var5 ^ var5 >>> 32), var3);
   }

   private void initializeAudit(Level var1) {
      try {
         boolean var2 = !this.auditFile.exists() || this.auditFile.length() == 0L;
         this.auditWriter = new BufferedWriter(new FileWriter(this.auditFile, true));
         if (var2) {
            this.auditWriter
               .write(
                  "session,epochMillis,event,dimension,biome,requestedTier,actualTier,attemptIndex,chanceRoll,template,rotation,x,y,z,xMin,yMin,zMin,xMax,yMax,zMax,width,height,length,volume,nearestTemplate,nearestGap,overlap,sessionTemplateSuccesses"
               );
            this.auditWriter.newLine();
         }

         if (fileHandler.auditLevel == 2) this.writeAudit(var1, "SESSION_START", "", "", -1, -1, -1, -1.0, 0, Integer.MIN_VALUE, 0, -1, null, "", -1);
         this.flushAudit();
      } catch (IOException var3) {
         this.auditWriter = null;
         RuinsMod.LOGGER.error("Could not open Ruins spawn audit file {}", this.auditFile, var3);
      }
   }

   private synchronized void writeAudit(
      Level var1,
      String var2,
      String var3,
      String var4,
      int var5,
      int var6,
      int var7,
      double var8,
      int var10,
      int var11,
      int var12,
      int var13,
      RuinData var14,
      String var15,
      int var16
   ) {
      if (this.auditWriter != null) {
         try {
            String var17 = var1.m_46472_().m_135782_().m_135815_();
            int[] var18 = var4.isEmpty() ? null : this.fileHandler.getTemplateDimensions(var4);
            int var19 = var14 == null ? Integer.MIN_VALUE : var14.xMin;
            int var20 = var14 == null ? Integer.MIN_VALUE : var14.yMin;
            int var21 = var14 == null ? Integer.MIN_VALUE : var14.zMin;
            int var22 = var14 == null ? Integer.MIN_VALUE : var14.xMax;
            int var23 = var14 == null ? Integer.MIN_VALUE : var14.yMax;
            int var24 = var14 == null ? Integer.MIN_VALUE : var14.zMax;
            long var25 = var18 == null ? (var14 == null ? -1L : (long)var22 - (long)var19) : (long)var18[0];
            long var27 = var18 == null ? (var14 == null ? -1L : (long)var23 - (long)var20 + 1L) : (long)var18[1];
            long var29 = var18 == null ? (var14 == null ? -1L : (long)var24 - (long)var21) : (long)var18[2];
            long var31 = var14 == null ? -1L : var25 * var27 * var29;
            int var33 = !var4.isEmpty() && this.templateSuccessCounts.containsKey(var4) ? this.templateSuccessCounts.get(var4) : 0;
            boolean var34 = var16 == 0;
            String[] var35 = new String[]{
               this.auditSession,
               Long.toString(System.currentTimeMillis()),
               var2,
               var17,
               var3,
               this.tierName(var5),
               this.tierName(var6),
               Integer.toString(var7),
               var8 < 0.0 ? "" : String.format(Locale.ROOT, "%.4f", var8),
               var4,
               var13 < 0 ? "" : Integer.toString(var13),
               Integer.toString(var10),
               var11 == Integer.MIN_VALUE ? "" : Integer.toString(var11),
               Integer.toString(var12),
               var14 == null ? "" : Integer.toString(var19),
               var14 == null ? "" : Integer.toString(var20),
               var14 == null ? "" : Integer.toString(var21),
               var14 == null ? "" : Integer.toString(var22),
               var14 == null ? "" : Integer.toString(var23),
               var14 == null ? "" : Integer.toString(var24),
               var14 == null ? "" : Long.toString(var25),
               var14 == null ? "" : Long.toString(var27),
               var14 == null ? "" : Long.toString(var29),
               var14 == null ? "" : Long.toString(var31),
               var15,
               var16 < 0 ? "" : Integer.toString(var16),
               Boolean.toString(var34),
               Integer.toString(var33)
            };

            for (int var36 = 0; var36 < var35.length; var36++) {
               if (var36 > 0) {
                  this.auditWriter.write(44);
               }

               this.auditWriter.write(this.csv(var35[var36]));
            }

            this.auditWriter.newLine();
            this.auditLinesSinceFlush++;
            if ("SUCCESS".equals(var2) || var2.startsWith("BUILD_EXCEPTION") || this.auditLinesSinceFlush >= 64) {
               this.auditWriter.flush();
               this.auditLinesSinceFlush = 0;
            }
         } catch (IOException var37) {
            RuinsMod.LOGGER.error("Could not write Ruins spawn audit file {}", this.auditFile, var37);
            this.auditWriter = null;
         }
      }
   }

   private synchronized void flushAudit() {
      if (this.auditWriter != null) {
         try {
            this.auditWriter.flush();
            this.auditLinesSinceFlush = 0;
         } catch (IOException var2) {
            RuinsMod.LOGGER.error("Could not flush Ruins spawn audit file {}", this.auditFile, var2);
         }
      }
   }

   synchronized void closeAudit() {
      if (this.auditWriter != null) {
         try {
            this.auditWriter.flush();
            this.auditWriter.close();
         } catch (IOException var5) {
            RuinsMod.LOGGER.error("Could not close Ruins spawn audit file {}", this.auditFile, var5);
         } finally {
            this.auditWriter = null;
            this.auditLinesSinceFlush = 0;
         }
      }
   }

   private String csv(String var1) {
      String var2 = var1 == null ? "" : var1;
      return "\"" + var2.replace("\"", "\"\"") + "\"";
   }

   private String tierName(int var1) {
      switch (var1) {
         case 0:
            return "small";
         case 1:
            return "medium";
         case 2:
            return "large";
         case 3:
            return "extra_large";
         default:
            return "";
      }
   }

   private String[] findNearestIndexedRuin(RuinData var1, RuinTemplate var2) {
      String var3 = "";
      int var4 = -1;
      int var5 = (int)(var2.uniqueMinDistance == 0 ? this.fileHandler.templateInstancesMinDistance : (float)var2.uniqueMinDistance);
      int var6 = Math.max(var5, (int)this.fileHandler.anyRuinsMinDistance);
      RuinData var7 = this.expand(var1, var6);

      for (RuinData var9 : this.collectSpatialCandidates(var7)) {
         int var10 = this.horizontalGap(var1, var9);
         if (var4 < 0 || var10 < var4) {
            var4 = var10;
            var3 = var9.name;
         }
      }

      return new String[]{var3, Integer.toString(var4)};
   }

   private void ensureSpatialIndexReady() {
      if (!this.spatialIndexReady) {
         synchronized (this.registeredRuins) {
            if (!this.spatialIndexReady) {
               this.registeredSpatialIndex.clear();
               this.occupiedChunks.clear();

               for (RuinData var3 : this.registeredRuins) {
                  this.addToSpatialIndex(this.registeredSpatialIndex, var3);
                  this.addChunkFootprint(this.occupiedChunks, chunkFootprintBounds(var3));
               }

               this.spatialIndexReady = true;
               RuinsMod.LOGGER
                  .info(
                     "Ruins chunk occupancy restored {} persisted structures into {} occupied chunks and {} spatial cells",
                     this.registeredRuins.size(),
                     this.occupiedChunks.size(),
                     this.registeredSpatialIndex.size()
                  );
            }
         }
      }
   }

   private RuinData expand(RuinData var1, int var2) {
      return new RuinData(var1.xMin - var2, var1.xMax + var2, var1.yMin, var1.yMax, var1.zMin - var2, var1.zMax + var2, var1.name);
   }

   private HashSet<RuinData> collectSpatialCandidates(RuinData var1) {
      HashSet var2 = new HashSet();
      this.collectSpatialCandidates(this.registeredSpatialIndex, var1, var2);
      this.collectSpatialCandidates(this.pendingSpatialIndex, var1, var2);
      return var2;
   }

   private void collectSpatialCandidates(HashMap<Long, HashSet<RuinData>> var1, RuinData var2, HashSet<RuinData> var3) {
      int var4 = Math.floorDiv(var2.xMin, 256);
      int var5 = Math.floorDiv(var2.xMax, 256);
      int var6 = Math.floorDiv(var2.zMin, 256);
      int var7 = Math.floorDiv(var2.zMax, 256);

      for (int var8 = var4; var8 <= var5; var8++) {
         for (int var9 = var6; var9 <= var7; var9++) {
            HashSet var10 = (HashSet)var1.get(this.spatialCellKey(var8, var9));
            if (var10 != null) {
               var3.addAll(var10);
            }
         }
      }
   }

   private void addToSpatialIndex(HashMap<Long, HashSet<RuinData>> var1, RuinData var2) {
      int var3 = Math.floorDiv(var2.xMin, 256);
      int var4 = Math.floorDiv(var2.xMax, 256);
      int var5 = Math.floorDiv(var2.zMin, 256);
      int var6 = Math.floorDiv(var2.zMax, 256);

      for (int var7 = var3; var7 <= var4; var7++) {
         for (int var8 = var5; var8 <= var6; var8++) {
            var1.computeIfAbsent(this.spatialCellKey(var7, var8), var0 -> new HashSet<>()).add(var2);
         }
      }
   }

   private void removeFromSpatialIndex(HashMap<Long, HashSet<RuinData>> var1, RuinData var2) {
      int var3 = Math.floorDiv(var2.xMin, 256);
      int var4 = Math.floorDiv(var2.xMax, 256);
      int var5 = Math.floorDiv(var2.zMin, 256);
      int var6 = Math.floorDiv(var2.zMax, 256);

      for (int var7 = var3; var7 <= var4; var7++) {
         for (int var8 = var5; var8 <= var6; var8++) {
            long var9 = this.spatialCellKey(var7, var8);
            HashSet var11 = (HashSet)var1.get(var9);
            if (var11 != null) {
               var11.remove(var2);
               if (var11.isEmpty()) {
                  var1.remove(var9);
               }
            }
         }
      }
   }

   private long spatialCellKey(int var1, int var2) {
      return (long)var1 << 32 ^ (long)var2 & 4294967295L;
   }

   private void addChunkFootprint(LongOpenHashSet var1, int[] var3) {

      for (int var4 = var3[0]; var4 <= var3[1]; var4++) {
         for (int var5 = var3[2]; var5 <= var3[3]; var5++) {
            var1.add(this.spatialCellKey(var4, var5));
         }
      }
   }

   private void removeChunkFootprint(LongOpenHashSet var1, int[] var3) {

      for (int var4 = var3[0]; var4 <= var3[1]; var4++) {
         for (int var5 = var3[2]; var5 <= var3[3]; var5++) {
            var1.remove(this.spatialCellKey(var4, var5));
         }
      }
   }

   private boolean checkChunkFootprint(LongOpenHashSet var1, int[] var5, String var3, String[] var4) {

      for (int var6 = var5[0]; var6 <= var5[1]; var6++) {
         for (int var7 = var5[2]; var7 <= var5[3]; var7++) {
            if (var1.contains(this.spatialCellKey(var6, var7))) {
               if (var4 == null) return false;
               var4[0] = var3;
               var4[1] = "chunk[" + var6 + "," + var7 + "]";
               var4[2] = "-1";
               return false;
            }
         }
      }

      return true;
   }

   private int[] chunkFootprintBounds(RuinData var1) {
      long var2 = (long)var1.xMax - (long)var1.xMin;
      long var4 = (long)var1.zMax - (long)var1.zMin;
      long var6 = Math.max(var2, var4);
      long var8 = (long)var1.xMin + (long)var1.xMax;
      long var10 = (long)var1.zMin + (long)var1.zMax;
      int var12 = (int)Math.floorDiv(var8 - var6, 2L);
      int var13 = (int)Math.floorDiv(var8 + var6, 2L);
      int var14 = (int)Math.floorDiv(var10 - var6, 2L);
      int var15 = (int)Math.floorDiv(var10 + var6, 2L);
      return new int[]{Math.floorDiv(var12, 16), Math.floorDiv(var13, 16), Math.floorDiv(var14, 16), Math.floorDiv(var15, 16)};
   }

   private int horizontalGap(RuinData var1, RuinData var2) {
      long var3 = Math.max(0L, Math.max((long)var2.xMin - (long)var1.xMax, (long)var1.xMin - (long)var2.xMax));
      long var5 = Math.max(0L, Math.max((long)var2.zMin - (long)var1.zMax, (long)var1.zMin - (long)var2.zMax));
      double var7 = Math.sqrt((double)(var3 * var3 + var5 * var5));
      return var7 >= 2.147483647E9 ? Integer.MAX_VALUE : (int)Math.floor(var7);
   }

   private void printStats() {
      if (!this.fileHandler.disableLogging) {
         int var1 = this.stats.numCreated + this.stats.levelingFails;
         RuinsMod.LOGGER.info("Current Stats:");
         RuinsMod.LOGGER.info("    Total Tries:                 " + var1);
         RuinsMod.LOGGER.info("    Number Created:              " + this.stats.numCreated);
         RuinsMod.LOGGER.info("    Min Dist fails:              " + this.stats.minDistFails);
         RuinsMod.LOGGER.info("    No Surface fails:            " + this.stats.noSurfaceFails);
         RuinsMod.LOGGER.info("    Leveling fails:              " + this.stats.levelingFails);

         for (Entry var3 : ForgeRegistries.BIOMES.getEntries()) {
            Biome var4 = (Biome)var3.getValue();
            if (var4 != null) {
               Integer var5 = this.stats.biomes.get(ForgeRegistries.BIOMES.getKey(var4).m_135815_());
               if (var5 != null) {
                  RuinsMod.LOGGER.info(ForgeRegistries.BIOMES.getKey(var4).m_135815_() + ": " + var5 + " Biome building attempts");
               }
            }
         }

         RuinsMod.LOGGER.info("Any-Biome: " + this.stats.biomes.get("generic") + " building attempts");
         RuinsMod.LOGGER.info("");
      }
   }

   private boolean checkMinDistance(Level world, RuinTemplate template, RuinData candidate, String[] why) {
      return checkMinDistance(world,template,candidate,why,chunkFootprintBounds(candidate));
   }

   private boolean checkMinDistance(Level var1, RuinTemplate var2, RuinData var3, String[] var4, int[] footprint) {
      if (var1.m_46472_().m_135782_().m_135815_().equals("overworld")) {
         BlockPos var5 = new BlockPos(var1.m_6106_().m_6789_(), var1.m_6106_().m_6527_(), var1.m_6106_().m_6526_());
         int var6 = Math.max(this.fileHandler.anySpawnMinDistance, var2.spawnMinDistance);
         if (var3.xMin - var5.m_123341_() < var6
            && var5.m_123341_() - var3.xMax < var6
            && var3.zMin - var5.m_123343_() < var6
            && var5.m_123343_() - var3.zMax < var6) {
            if (var4 == null) return false;
            var4[0] = "SPAWN_MIN_DISTANCE";
            var4[1] = "<world_spawn>";
            var4[2] = "0";
            return false;
         }

         int var7 = Math.min(this.fileHandler.anySpawnMaxDistance, var2.spawnMaxDistance);
         if (var3.xMax - var5.m_123341_() > var7
            || var5.m_123341_() - var3.xMin > var7
            || var3.zMax - var5.m_123343_() > var7
            || var5.m_123343_() - var3.zMin > var7) {
            if (var4 == null) return false;
            var4[0] = "SPAWN_MAX_DISTANCE";
            var4[1] = "<world_spawn>";
            var4[2] = "0";
            return false;
         }
      }

      if (!checkChunkFootprint(occupiedChunks,footprint,"CHUNK_OCCUPIED",var4)) return false;
      if (!pendingChunks.isEmpty() && !checkChunkFootprint(pendingChunks,footprint,"CHUNK_OCCUPIED_PENDING",var4)) return false;
      int distance = var2.uniqueMinDistance == 0 ? (int)fileHandler.templateInstancesMinDistance : var2.uniqueMinDistance;
      RuinData area = expand(var3,distance);
      return clearOfSameName(registeredSpatialIndex,area,var3,var4,"SAME_TEMPLATE_DISTANCE")
          && (pendingSpatialIndex.isEmpty() || clearOfSameName(pendingSpatialIndex,area,var3,var4,"SAME_TEMPLATE_DISTANCE_PENDING"));
   }

   private boolean clearOfSameName(HashMap<Long,HashSet<RuinData>> index, RuinData area, RuinData candidate,
                                    String[] why, String reason) {
      int xMax = Math.floorDiv(area.xMax,SPATIAL_CELL_SIZE);
      int zMax = Math.floorDiv(area.zMax,SPATIAL_CELL_SIZE);
      for (int x = Math.floorDiv(area.xMin,SPATIAL_CELL_SIZE); x <= xMax; x++) {
         for (int z = Math.floorDiv(area.zMin,SPATIAL_CELL_SIZE); z <= zMax; z++) {
            HashSet<RuinData> bucket = index.get(spatialCellKey(x,z));
            if (bucket == null) continue;
            for (RuinData other : bucket) {
               if (!other.name.equals(candidate.name) || !area.intersectsWith(other)) continue;
               if (why != null) {
                  why[0] = reason;
                  why[1] = other.name;
                  why[2] = Integer.toString(horizontalGap(candidate,other));
               }
               return false;
            }
         }
      }
      return true;
   }

   private int findSuitableY(Level var1, RuinTemplate var2, int var3, int var4, boolean var5) {
      if (!var5) {
         MutableBlockPos var11 = new MutableBlockPos();

         for (int var13 = var1.m_151558_() - 1; var13 > -64; var13--) {
            var11.m_122178_(var3, var13, var4);
            BlockState var15 = var1.m_8055_(var11);
            if (var15.m_60713_(Blocks.f_50752_)) {
               return var1.m_141937_() - 1;
            }

            if (!var2.isIgnoredBlock(var15) && var2.isAcceptableSurface(var1, var15, var11)) {
               return var13 + 1;
            }
         }

         return var1.m_141937_() - 1;
      } else {
         if (var3 % 2 == 1 ^ var4 % 2 == 1) {
            for (int var6 = var1.m_151558_() - 1; var6 > -64; var6--) {
               BlockPos var7 = new BlockPos(var3, var6, var4);
               BlockState var8 = var1.m_8055_(var7);
               if (var8.m_60713_(Blocks.f_50752_)) {
                  return var1.m_141937_() - 1;
               }

               if (var8.m_60713_(Blocks.f_50016_)) {
                  while (var6 > -64) {
                     BlockPos var9 = new BlockPos(var3, var6, var4);
                     if (!var2.isIgnoredBlock(var1.m_8055_(var9))) {
                        if (var2.isAcceptableSurface(var1, var8, var9)) {
                           return var6 + 1;
                        }

                        return var1.m_141937_() - 1;
                     }

                     var6--;
                  }
               }
            }
         } else {
            boolean var10 = false;

            for (int var12 = 0; var12 < var1.m_151558_(); var12++) {
               BlockPos var14 = new BlockPos(var3, var12, var4);
               BlockState var16 = var1.m_8055_(var14);
               if (var16.m_60713_(Blocks.f_50752_)) {
                  return var1.m_141937_() - 1;
               }

               if (var2.isIgnoredBlock(var16)) {
                  return var10 ? var12 : var1.m_141937_() - 1;
               }

               var10 = var2.isAcceptableSurface(var1, var16, var14);
            }
         }

         return var1.m_141937_() - 1;
      }
   }

}
