package atomicstryker.ruins.common;

import com.google.common.io.Files;
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map.Entry;
import java.util.regex.Pattern;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.biome.Biome;
import net.minecraftforge.registries.ForgeRegistries;
import net.minecraftforge.registries.IForgeRegistry;

class FileHandler {
   private static final int WEIGHT = 0;
   private static final int CHANCE = 1;
   private final HashMap<String, HashSet<RuinTemplate>> templates = new HashMap<>();
   private final HashMap<String, int[]> templateDimensions = new HashMap<>();
   private final ResourceLocation dimension;
   private final HashMap<String, double[]> vars = new HashMap<>();
   int triesPerChunkNormal = 6;
   int triesPerChunkNether = 6;
   float chanceToSpawnNormal = 10.0F;
   float chanceToSpawnNether = 10.0F;
   private String[] allowedDimensions = new String[]{"the_nether", "overworld", "the_end"};
   public volatile boolean loaded;
   private final File baseDir;
   int auditLevel = 1;
   boolean enableRuinTriggerCommands;

   // Read these before the generator opens its audit file. Old worlds inherit missing keys.
   private void readSwitches(File file) {
      if (!file.isFile()) return;
      try (BufferedReader reader = new BufferedReader(new FileReader(file))) {
         String line;
         while ((line = reader.readLine()) != null) {
            int eq = line.indexOf('=');
            if (eq <= 0) continue;
            String key = line.substring(0,eq).trim();
            String value = line.substring(eq + 1).trim();
            if ("auditLevel".equals(key) && value.matches("[012]")) auditLevel = Integer.parseInt(value);
            if ("enableRuinTriggerCommands".equals(key)) enableRuinTriggerCommands = Boolean.parseBoolean(value);
         }
      } catch (IOException e) {
         RuinsMod.LOGGER.warn("Could not read Ruins switches from {}",file,e);
      }
   }
   boolean disableLogging = true;
   final File saveFolder;
   public float templateInstancesMinDistance = 256.0F;
   float anyRuinsMinDistance = 64.0F;
   public int anySpawnMinDistance = 32;
   public int anySpawnMaxDistance = Integer.MAX_VALUE;
   public boolean enableStick = true;
   int mediumStructureVolume = 10000;
   int largeStructureVolume = 27324;
   int extraLargeStructureVolume = 250000;
   int mediumStructureSpacing = 192;
   int largeStructureSpacing = 384;
   int extraLargeStructureSpacing = 448;
   int mediumStructureReserve = 48;
   int largeStructureReserve = 144;
   int extraLargeStructureReserve = 160;
   public static boolean enableFixedWidthRuleIds = false;
   private int templateCount;
   private static final Pattern patternSpecificBiome = Pattern.compile("specific_([^=]++)=(.++)");

   public FileHandler(File var1, ResourceLocation var2) {
      this.saveFolder = var1;
      this.baseDir = RuinsMod.getMinecraftBaseDir();
      readSwitches(new File(baseDir, "config/ruins.txt"));
      readSwitches(new File(saveFolder, "ruins.txt"));
      this.loaded = false;
      this.templateCount = 0;
      this.dimension = var2;
      new FileHandler.LoaderThread().start();
   }

   RuinTemplate getTemplate(RandomSource var1, String var2) {
      try {
         double var3 = var1.m_188500_() * this.vars.get(var2)[0];
         RuinTemplate var5 = null;

         for (RuinTemplate var7 : this.templates.get(var2)) {
            var5 = var7;
            if ((var3 -= var7.getWeight()) < 0.0) {
               break;
            }
         }

         return var5;
      } catch (Exception var8) {
         return null;
      }
   }

   RuinTemplate getTemplate(RandomSource var1, String var2, int var3) {
      try {
         HashSet<RuinTemplate> var4 = this.templates.get(var2);
         double var5 = 0.0;

         for (RuinTemplate var8 : var4) {
            if (this.getSizeTier(var8) == var3) {
               var5 += var8.getWeight();
            }
         }

         if (var5 <= 0.0) {
            return null;
         } else {
            double var13 = var1.m_188500_() * var5;
            RuinTemplate var9 = null;

            for (RuinTemplate var11 : var4) {
               if (this.getSizeTier(var11) == var3) {
                  var9 = var11;
                  var13 -= var11.getWeight();
                  if (var13 < 0.0) {
                     return var11;
                  }
               }
            }

            return var9;
         }
      } catch (Exception var12) {
         return null;
      }
   }

   int getSizeTier(RuinTemplate var1) {
      int[] var2 = this.templateDimensions.get(var1.getName());
      if (var2 == null) {
         var2 = this.calculateTemplateDimensions(var1);
      }

      long var3 = (long)var2[0] * (long)var2[1] * (long)var2[2];
      if (var3 >= (long)this.extraLargeStructureVolume) {
         return 3;
      } else if (var3 >= (long)this.largeStructureVolume) {
         return 2;
      } else {
         return var3 >= (long)this.mediumStructureVolume ? 1 : 0;
      }
   }

   int[] getTemplateDimensions(String var1) {
      int[] var2 = this.templateDimensions.get(var1);
      return var2 == null ? null : (int[])var2.clone();
   }

   private int[] calculateTemplateDimensions(RuinTemplate var1) {
      RuinData var2 = var1.getRuinData(0, 0, 0, 0);
      int var3 = Math.max(1, var2.xMax - var2.xMin);
      int var4 = Math.max(1, var2.yMax - var2.yMin + 1);
      int var5 = Math.max(1, var2.zMax - var2.zMin);
      return new int[]{var3, var4, var5};
   }

   private int[] readTemplateDimensions(File var1, RuinTemplate var2) throws IOException {
      String var4;
      try (BufferedReader var3 = new BufferedReader(new FileReader(var1))) {
         while ((var4 = var3.readLine()) != null) {
            if (var4.startsWith("dimensions=")) {
               String[] var5 = var4.substring("dimensions=".length()).split(",");
               if (var5.length == 3) {
                  int var6 = Integer.parseInt(var5[0].trim());
                  int var7 = Integer.parseInt(var5[1].trim());
                  int var8 = Integer.parseInt(var5[2].trim());
                  return new int[]{var7, var6, var8};
               }
            }
         }
      }

      return this.calculateTemplateDimensions(var2);
   }

   boolean useGeneric(RandomSource var1, String var2) {
      double[] var3 = this.vars.get(var2);
      return "generic".equals(var2) || var3 == null || var1.m_188500_() >= var3[1];
   }

   private void loadSpecificTemplates(File var1, String var2) throws Exception {
      File var3 = new File(var1, var2);
      if (!this.templates.containsKey(var2)) {
         this.templates.put(var2, new HashSet<>());
      }

      HashSet<RuinTemplate> var4 = this.templates.get(var2);
      this.addRuins(var3, var2, var4);
   }

   private void recalcBiomeWeight(String var1) {
      Iterator var2 = this.templates.get(var1).iterator();
      double[] var3 = this.vars.get(var1);
      var3[0] = 0.0;

      while (var2.hasNext()) {
         var3[0] += ((RuinTemplate)var2.next()).getWeight();
      }

      this.vars.put(var1, var3);
   }

   private void readPerWorldOptions(File var1) throws Exception {
      File var2 = new File(var1, "ruins.txt");
      if (!var2.exists()) {
         this.copyGlobalOptionsTo(var1);
      }

      BufferedReader var3 = new BufferedReader(new FileReader(var2));

      for (String var4 = var3.readLine(); var4 != null; var4 = var3.readLine()) {
         java.util.regex.Matcher var5;
         String[] var6 = var4.split("=");
         if (var6[0].equals("tries_per_chunk_normal")) {
            this.triesPerChunkNormal = Integer.parseInt(var6[1]);
         } else if (var6[0].equals("chance_to_spawn_normal")) {
            this.chanceToSpawnNormal = Float.parseFloat(var6[1]);
         } else if (var6[0].equals("tries_per_chunk_nether")) {
            this.triesPerChunkNether = Integer.parseInt(var6[1]);
         } else if (var6[0].equals("chance_to_spawn_nether")) {
            this.chanceToSpawnNether = Float.parseFloat(var6[1]);
         } else if (var6[0].equals("disableRuinSpawnCoordsLogging")) {
            this.disableLogging = Boolean.parseBoolean(var6[1]);
         } else if (var6[0].equals("templateInstancesMinDistance")) {
            this.templateInstancesMinDistance = Float.parseFloat(var6[1]);
         } else if (var6[0].equals("anyRuinsMinDistance")) {
            this.anyRuinsMinDistance = Float.parseFloat(var6[1]);
         } else if (var6[0].equals("anySpawnMinDistance")) {
            int var16 = Integer.parseInt(var6[1]);
            this.anySpawnMinDistance = Math.max(var16, 0);
         } else if (var6[0].equals("anySpawnMaxDistance")) {
            int var15 = Integer.parseInt(var6[1]);
            this.anySpawnMaxDistance = var15 > 0 ? var15 : Integer.MAX_VALUE;
         } else if (var6[0].equals("enableStick")) {
            this.enableStick = Boolean.parseBoolean(var6[1]);
         } else if (var6[0].equals("mediumStructureVolume")) {
            this.mediumStructureVolume = Math.max(Integer.parseInt(var6[1]), 1);
         } else if (var6[0].equals("largeStructureVolume")) {
            this.largeStructureVolume = Math.max(Integer.parseInt(var6[1]), this.mediumStructureVolume + 1);
         } else if (var6[0].equals("extraLargeStructureVolume")) {
            this.extraLargeStructureVolume = Math.max(Integer.parseInt(var6[1]), this.largeStructureVolume + 1);
         } else if (var6[0].equals("mediumStructureSpacing")) {
            this.mediumStructureSpacing = Math.max(Integer.parseInt(var6[1]), 16);
         } else if (var6[0].equals("largeStructureSpacing")) {
            this.largeStructureSpacing = Math.max(Integer.parseInt(var6[1]), 16);
         } else if (var6[0].equals("extraLargeStructureSpacing")) {
            this.extraLargeStructureSpacing = Math.max(Integer.parseInt(var6[1]), 16);
         } else if (var6[0].equals("mediumStructureReserve")) {
            this.mediumStructureReserve = Math.max(Integer.parseInt(var6[1]), 0);
         } else if (var6[0].equals("largeStructureReserve")) {
            this.largeStructureReserve = Math.max(Integer.parseInt(var6[1]), 0);
         } else if (var6[0].equals("extraLargeStructureReserve")) {
            this.extraLargeStructureReserve = Math.max(Integer.parseInt(var6[1]), 0);
         } else if (var6[0].equals("allowedDimensions") && var6.length > 1) {
            String[] var14 = var6[1].split(",");
            this.allowedDimensions = new String[var14.length];

            for (int var17 = 0; var17 < var14.length; var17++) {
               this.allowedDimensions[var17] = var14[var17];
            }
         } else if (this.dimension.m_135815_().equals("the_nether") && var6[0].equals("enableFixedWidthRuleIds")) {
            enableFixedWidthRuleIds = Boolean.parseBoolean(var6[1]);
         } else if ((var5 = patternSpecificBiome.matcher(var4)).matches()) {
            boolean var7 = false;
            IForgeRegistry<Biome> var8 = ForgeRegistries.BIOMES;

            for (ResourceLocation var10 : var8.getKeys()) {
               Biome var11 = (Biome)var8.getValue(var10);
               if (var11 != null && var10.m_135815_().equals(var5.group(1))) {
                  double[] var12 = this.vars.get(var10.m_135815_());
                  if (var12 != null) {
                     var12[1] = Math.min(Math.max(Double.parseDouble(var5.group(2)) / 100.0, 0.0), 1.0);
                     var7 = true;
                     this.vars.put(var10.m_135815_(), var12);
                     break;
                  }
               }
            }

            if (!var7 && !this.disableLogging) {
               System.out.println("Did not find Matching Biome for config string: [" + var5.group(1) + "]");
            }
         }
      }

      var3.close();
   }

   private void addRuins(File var1, String var2, HashSet<RuinTemplate> var3) {
      File[] var4 = var1.listFiles();
      String var5 = this.dimension.m_135815_();
      if (var4 != null) {
         for (File var9 : var4) {
            try {
               RuinTemplate var10 = new RuinTemplate(var9.getCanonicalPath(), var9.getName());
               if (var10.acceptsDimension(var5)) {
                  var3.add(var10);
                  this.templateDimensions.put(var10.getName(), this.readTemplateDimensions(var9, var10));

                  for (String var12 : var10.getBiomesToSpawnIn()) {
                     for (Entry var14 : ForgeRegistries.BIOMES.getEntries()) {
                        Biome var15 = (Biome)var14.getValue();
                        if (var15 != null && ((ResourceKey)var14.getKey()).m_135782_().m_135815_().equals(var12) && !var12.equals(var2)) {
                           if (!this.templates.containsKey(var12)) {
                              this.templates.put(var12, new HashSet<>());
                           }

                           this.templates.get(var12).add(var10);
                        }
                     }
                  }

                  RuinsMod.LOGGER.info("Successfully loaded template " + var9.getName() + " with weight " + var10.getWeight() + ".");
                  this.templateCount++;
               }
            } catch (RuinTemplate.IncompatibleModException var16) {
               RuinsMod.LOGGER.error("IncompatibleModException", var16);
            } catch (Exception var17) {
               RuinsMod.LOGGER.error("There was a problem loading the file: " + var9.getName(), var17);
            }
         }
      } else {
         RuinsMod.LOGGER.info("Did not find any Building data for {}, creating empty folder for it: {}", var1, var1.mkdir() ? "success" : "failed");
      }
   }

   boolean allowsDimension(String var1) {
      for (String var5 : this.allowedDimensions) {
         if (var5.equalsIgnoreCase(var1)) {
            return true;
         }
      }

      return false;
   }

   private void copyGlobalOptionsTo(File var1) throws Exception {
      File var2 = new File(var1, "ruins.txt");
      if (!var2.exists()) {
         File var3 = new File(baseDir, "config");
         File var4 = new File(var3, "ruins.txt");
         if (!var4.exists()) {
            this.createDefaultGlobalOptions(var3);
         }

         Files.copy(var4, var2);
      }
   }

   private void createDefaultGlobalOptions(File var1) throws Exception {
      File var2 = new File(var1, "ruins.txt");
      PrintWriter var3 = new PrintWriter(new BufferedWriter(new FileWriter(var2)));
      var3.println("# Global Options for the Ruins mod");
      var3.println("#");
      var3.println("# tries_per_chunk is the number of times, per chunk, that the generator will");
      var3.println("#     attempt to create a ruin.");
      var3.println("#");
      var3.println("# chance_to_spawn is the chance, out of 100, that a ruin will be generated per");
      var3.println("#     try in this chunk.  This may still fail if the ruin does not have a");
      var3.println("#     suitable place to generate.");
      var3.println("#");
      var3.println("# specific_<biome name> is the chance, out of 100, that a ruin spawning in the");
      var3.println("#     specified biome will be chosen from the biome specific folder.  If not,");
      var3.println("#     it will choose a generic ruin from the folder of the same name.");
      var3.println("#");
      var3.println("tries_per_chunk_normal=6");
      var3.println("chance_to_spawn_normal=10");
      var3.println("tries_per_chunk_nether=6");
      var3.println("chance_to_spawn_nether=10");
      var3.println("#");
      var3.println("# prevent a message from being logged every time a ruin is built");
      var3.println("disableRuinSpawnCoordsLogging=true");
      var3.println("#");
      var3.println("# minimum distance a template must have from instances of itself");
      var3.println("templateInstancesMinDistance=256");
      var3.println("#");
      var3.println("# legacy compatibility/audit radius; cross-template collision uses occupied 16x16 chunks");
      var3.println("anyRuinsMinDistance=64");
      var3.println("#");
      var3.println("# min/max distances overworld templates can have from world spawn (0 = no limit)");
      var3.println("anySpawnMinDistance=32");
      var3.println("anySpawnMaxDistance=0");
      var3.println("#");
      var3.println("# allow displaying a block's data by hitting it with a stick");
      var3.println("enableStick=true");
      var3.println("auditLevel=1");
      var3.println("enableRuinTriggerCommands=false");
      var3.println("# size-priority generation: volumes are width*length*height; spacing/reserve are blocks");
      var3.println("mediumStructureVolume=10000");
      var3.println("largeStructureVolume=27324");
      var3.println("extraLargeStructureVolume=250000");
      var3.println("mediumStructureSpacing=192");
      var3.println("largeStructureSpacing=384");
      var3.println("extraLargeStructureSpacing=448");
      var3.println("mediumStructureReserve=48");
      var3.println("largeStructureReserve=144");
      var3.println("extraLargeStructureReserve=160");
      var3.println("#");
      var3.println("# dimension IDs whitelisted for ruins spawning, add custom dimensions IDs here as needed");
      var3.println("allowedDimensions=overworld,the_end,the_nether");
      var3.println("#");
      var3.println("# make /parseruin rule IDs line up nicely in template files");
      var3.println("# note: overworld (i.e., dimension 0) setting applies to all dimensions");
      var3.println("enableFixedWidthRuleIds=false");
      var3.println("#");
      var3.println(
         "# tileentity blocks, those (nonvanilla)blocks which cannot function without storing their nbt data, full name as stick dictates, seperated by commata"
      );
      var3.println("teblocks=");
      var3.println();

      for (Entry var5 : ForgeRegistries.BIOMES.getEntries()) {
         Biome var6 = (Biome)var5.getValue();
         if (var6 != null) {
            var3.println("specific_" + ((ResourceKey)var5.getKey()).m_135782_().m_135815_() + "=75");
         }
      }

      var3.flush();
      var3.close();
   }

   private class LoaderThread extends Thread {
      @Override
      public void run() {
         File var1;
         try {
            var1 = baseDir;
         } catch (Exception var11) {
            System.err.println("Could not access the main Minecraft directory; error: " + var11);
            System.err.println("The ruins mod could not be loaded.");
            var11.printStackTrace();
            FileHandler.this.loaded = true;
            return;
         }

         try {
            File var2 = new File(var1, "logs/ruins_log_dim_" + FileHandler.this.dimension + ".txt");
            if (var2.exists() && (!var2.delete() || !var2.createNewFile())) {
               throw new RuntimeException("Ruins crashed trying to access file: " + var2.getAbsolutePath());
            }
         } catch (Exception var12) {
            System.err.println("There was an error when creating the log file.");
            System.err.println("The ruins mod could not be loaded.");
            var12.printStackTrace();
            FileHandler.this.loaded = true;
            return;
         }

         File var13 = new File(var1, "config/ruins_config/");
         if (!var13.exists()) {
            System.out.println("Could not access the resources path for the ruins templates, file doesn't exist!");
            System.err.println("The ruins mod could not be loaded.");
            FileHandler.this.loaded = true;
         } else {
            try {
               HashSet var3 = new HashSet();
               FileHandler.this.templates.put("generic", var3);
               FileHandler.this.addRuins(new File(var13, "generic"), "generic", var3);
            } catch (Exception var10) {
               RuinsMod.LOGGER.error("There was an error when loading the generic ruins templates:", var10);
            }

            IForgeRegistry<Biome> var14 = ForgeRegistries.BIOMES;

            for (ResourceLocation var5 : var14.getKeys()) {
               Biome var6 = (Biome)var14.getValue(var5);
               if (var6 != null) {
                  try {
                     FileHandler.this.loadSpecificTemplates(var13, var5.m_135815_());
                  } catch (Exception var9) {
                     RuinsMod.LOGGER.error("There was an error when loading the {} ruins templates:", var5.m_135815_(), var9);
                  }
               }
            }

            for (String var16 : FileHandler.this.templates.keySet()) {
               double[] var17 = new double[2];
               FileHandler.this.vars.put(var16, var17);
               FileHandler.this.recalcBiomeWeight(var16);
            }

            try {
               RuinsMod.LOGGER.info("Loading options from: {}", FileHandler.this.saveFolder.getCanonicalPath());
               FileHandler.this.readPerWorldOptions(FileHandler.this.saveFolder);
            } catch (Exception var8) {
               RuinsMod.LOGGER.error("There was an error when loading the options file.  Defaults will be used instead.", var8);
            }

            FileHandler.this.loaded = true;
            RuinsMod.LOGGER.info("Ruins mod loaded successfully for world {} template files: {}", FileHandler.this.saveFolder, FileHandler.this.templateCount);
         }
      }
   }
}
