package atomicstryker.ruins.common;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Set;
import java.util.Map.Entry;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import net.minecraft.core.BlockPos;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.resources.ResourceKey;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.BonemealableBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraftforge.common.MinecraftForge;
import net.minecraftforge.fml.ModList;
import net.minecraftforge.registries.ForgeRegistries;
import net.minecraftforge.registries.IForgeRegistry;

public class RuinTemplate {
   private static final Pattern patternRuleRaw = Pattern.compile("(?:[^*=^]*\\*)?(?:rule[^=^]*)?[=^]");
   private static final Pattern patternRule = Pattern.compile("(?:([1-9]\\d{0,4})\\*)?(rule[^=^]*)?([=^])(?:([1-9]\\d{0,4})\\*)?(.*)");
   private static Set<String> installed_mods_ = null;
   private final String name;
   private final RuinTemplate.VariantRuleset variantRuleset;
   private final ArrayList<RuinTemplateLayer> layers;
   private final HashSet<String> biomes;
   private final boolean debugging;
   private final ArrayList<RuinTemplate.AdjoiningTemplateData> adjoiningTemplates;
   private final Set<String> acceptedDimensions = new HashSet<>();
   public int uniqueMinDistance = 0;
   public int spawnMinDistance = 0;
   public int spawnMaxDistance = Integer.MAX_VALUE;
   IForgeRegistry<Biome> biomeRegistry = null;
   private BlockState[] acceptedSurfaces;
   private BlockState[] deniedSurfaces;
   private int height = 0;
   private int width = 0;
   private int length = 0;
   private int overhang = 0;
   private int embed = 0;
   private int randomOffMin = 0;
   private int randomOffMax = 0;
   private double weight = 1.0;
   private int leveling = 4;
   private int lbuffer = 0;
   private int w_off = 0;
   private int l_off = 0;
   private boolean preserveWater = false;
   private boolean preserveLava = false;
   private boolean preventRotation = false;
   private final List<RuinTemplate.BonemealMarker> bonemealMarkers = new ArrayList<>();

   public RuinTemplate(String var1, String var2, boolean var3) throws Exception {
      this.name = var2;
      this.debugging = var3;
      ArrayList var4 = new ArrayList();
      this.variantRuleset = new RuinTemplate.VariantRuleset();
      this.layers = new ArrayList<>();
      this.biomes = new HashSet<>();
      this.adjoiningTemplates = new ArrayList<>();
      BufferedReader var5 = new BufferedReader(new FileReader(var1));

      for (String var6 = var5.readLine(); var6 != null; var6 = var5.readLine()) {
         var4.add(var6);
      }

      this.parseFile(var4);
      var5.close();
   }

   public RuinTemplate(String var1, String var2) throws Exception {
      this(var1, var2, false);
   }

   @Override
   public boolean equals(Object var1) {
      return var1 instanceof RuinTemplate && ((RuinTemplate)var1).name.equals(this.name);
   }

   @Override
   public int hashCode() {
      return this.name.hashCode();
   }

   public String getName() {
      return this.name;
   }

   public double getWeight() {
      return this.weight;
   }

   long getVolume() {
      return (long)this.width * (long)this.length * (long)this.height;
   }

   public HashSet<String> getBiomesToSpawnIn() {
      return this.biomes;
   }

   public boolean isIgnoredBlock(BlockState var1) {
      return !var1.m_280296_() || this.preserveWater && var1.m_60713_(Blocks.f_49990_) || this.preserveLava && var1.m_60713_(Blocks.f_49991_);
   }

   public boolean isAcceptableSurface(Level var1, BlockState var2, BlockPos var3) {
      for (BlockState var7 : this.deniedSurfaces) {
         if (var2 == var7) {
            return false;
         }
      }

      if (this.acceptedSurfaces.length == 0) {
         return var2.m_280296_();
      } else {
         for (BlockState var11 : this.acceptedSurfaces) {
            if (var2 == var11) {
               return true;
            }
         }

         return false;
      }
   }

   public int checkArea(Level var1, int var2, int var3, int var4, int var5) {
      return this.checkArea(var1, var2, var3, var4, var5, 0);
   }

   private int checkArea(Level var1, int var2, int var3, int var4, int var5, int var6) {
      int var7 = var2 + this.w_off;
      int var8 = var4 + this.l_off;
      int var9 = this.width;
      int var10 = this.length;
      if (!this.preventRotation && (var5 == 1 || var5 == 3)) {
         var7 = var2 + this.l_off;
         var8 = var4 + this.w_off;
         var9 = this.length;
         var10 = this.width;
      }

      int var11 = var3 - 1 + this.height + var6;
      int var12 = var3 - 1 - this.height - var6;
      int[][] var13 = new int[var9][var10];
      int var14 = var7 + var9;
      int var15 = var8 + var10;

      for (int var16 = var7; var16 < var14; var16++) {
         for (int var17 = var8; var17 < var15; var17++) {
            boolean var18 = false;

            for (int var19 = var11; var19 >= var12; var19--) {
               BlockPos var20 = new BlockPos(var16, var19, var17);
               BlockState var21 = var1.m_8055_(var20);
               if (!this.isIgnoredBlock(var21)) {
                  if (!this.isAcceptableSurface(var1, var21, var20)) {
                     return var1.m_141937_() - 1;
                  }

                  var13[var16 - var7][var17 - var8] = var19;
                  var18 = true;
                  break;
               }
            }

            if (!var18) {
               var13[var16 - var7][var17 - var8] = var1.m_141937_() - 1;
            }
         }
      }

      double var30 = 0.0;
      double var31 = 0.0;

      for (int[] var23 : var13) {
         for (int var27 : var23) {
            if (var27 > var1.m_141937_()) {
               var31++;
               var30 += (double)var27;
            }
         }
      }

      int var33 = var31 > (double)var1.m_141937_() ? (int)Math.round(var30 / var31) : var3;
      int var35 = this.overhang;

      for (int[] var39 : var13) {
         for (int var29 : var39) {
            if (var29 < var1.m_141937_()) {
               if (--var35 < 0) {
                  RuinsMod.LOGGER.debug("overhang fail at [{}|{}|{}]", var7, var33, var8);
                  return var1.m_141937_() - 1;
               }
            } else if (Math.abs(var33 - var29) > this.leveling) {
               RuinsMod.LOGGER.debug("leveling fail at [{}|{}|{}]: {} > {}", var7, var33, var8, Math.abs(var33 - var29), this.leveling);
               return var1.m_141937_() - 1;
            }
         }
      }

      return var33 + 1;
   }

   int effectiveRotation(int requested) {
      return preventRotation ? 0 : requested;
   }

   static final class BuildProgress {
      int bottom;
      boolean started;
   }

   RuinData boundsAt(Level world, RuinData horizontal, int bottom) {
      int depth = leveling > 0 && lbuffer >= 0 ? leveling : 0;
      return new RuinData(horizontal.xMin, horizontal.xMax, Math.max(world.m_141937_(), bottom - depth),
          Math.min(world.m_141928_() - 1, bottom + Math.max(height, depth) - 1),
          horizontal.zMin, horizontal.zMax, name);
   }

   public RuinData getRuinData(int var1, int var2, int var3, int var4) {
      var4 = effectiveRotation(var4);
      int var5 = 0;
      int var6 = 0;
      if (this.leveling > 0 && this.lbuffer >= 0) {
         var5 = this.lbuffer;
         var6 = this.leveling;
      }

      int var7;
      int var8;
      int var9;
      int var10;
      if (var4 != 1 && var4 != 3) {
         var7 = var1 + this.w_off - var5;
         var8 = var7 + this.width + var5;
         var9 = var3 + this.l_off - var5;
         var10 = var9 + this.length + var5;
      } else {
         var7 = var1 + this.l_off - var5;
         var8 = var7 + this.length + var5;
         var9 = var3 + this.w_off - var5;
         var10 = var9 + this.width + var5;
      }

      return new RuinData(var7, var8, var2 - var6, var2 + this.height - 1, var9, var10, this.name);
   }

   public int doBuild(Level var1, RandomSource var2, int var3, int var4, int var5, int var6, boolean var7, boolean var8) {
      return doBuildNestedSafe(var1,var2,var3,var4,var5,var6,var7,var8,null);
   }

   int doBuildNestedSafe(Level var1, RandomSource var2, int var3, int var4, int var5, int var6, boolean var7, boolean var8, BuildProgress progress) {
      try {
         return this.doBuildNested(var1, var2, var3, var4, var5, var6, var7, var8, progress);
      } catch (Exception var10) {
         RuinsMod.LOGGER.error("An Exception was thrown while building Ruin: {}", this.getName());
         System.err.println("Faulty Template name: " + this.getName());
         var10.printStackTrace();
         if (var10 instanceof RuntimeException) {
            throw (RuntimeException)var10;
         } else {
            throw new RuntimeException("Failed to build Ruin " + this.getName(), var10);
         }
      }
   }

   private int doBuildNested(Level var1, RandomSource var2, int var3, int var4, int var5, int var6, boolean var7, boolean var8, BuildProgress progress) {
      ArrayList var9 = new ArrayList();
      ArrayList var10 = new ArrayList();
      Iterator var11 = this.layers.iterator();
      int var12 = -this.embed + (this.randomOffMax > this.randomOffMin ? var2.m_188503_(this.randomOffMax - this.randomOffMin) + this.randomOffMin : 0);
      int var13 = var1.m_141928_();
      int var14 = Math.max(Math.min(var4 + var12, var13 - this.height), var1.m_141937_());
      int var15 = var14 - var12;
      if (progress != null) progress.bottom = var14;
      if (this.preventRotation) {
         var6 = 0;
      }

      if (MinecraftForge.EVENT_BUS.post(new EventRuinTemplateSpawn(var1, this, var3, var14, var5, var6, var7, true))) {
         RuinsMod.LOGGER.info("Forge Event came back negative, no spawn");
         return var1.m_141937_() - 1;
      } else {
         int var16;
         int var17;
         int var18;
         int var19;
         boolean var20;
         if (var6 != 1 && var6 != 3) {
            var20 = false;
            var16 = var3 + this.w_off;
            var18 = this.width;
            var17 = var5 + this.l_off;
            var19 = this.length;
         } else {
            var20 = true;
            var16 = var3 + this.l_off;
            var18 = this.length;
            var17 = var5 + this.w_off;
            var19 = this.width;
         }

         ArrayList var21 = this.variantRuleset.getVariants(var2);
         if (this.leveling > 0 && this.lbuffer >= 0) {
            BlockState var22 = this.getLevelingFillBlock(var1, var3, var14, var5);
            if (var22 != null) {
               if (progress != null) progress.started = true;
               this.levelSite(var1, var22, var3, var14, var5, var20, var2, (RuinTemplateRule)var21.get(0));
            }
         }

         while (var11.hasNext()) {
            RuinTemplateLayer var30 = (RuinTemplateLayer)var11.next();

            for (int var23 = 0; var23 < this.width; var23++) {
               for (int var24 = 0; var24 < this.length; var24++) {
                  int var25 = var30.getRuleAt(var23, var24);
                  int var26 = var23;
                  int var27 = var24;
                  switch (var6) {
                     case 1:
                        var26 = var18 - 1 - var24;
                        var27 = var23;
                        break;
                     case 2:
                        var26 = var18 - 1 - var23;
                        var27 = var19 - 1 - var24;
                        break;
                     case 3:
                        var26 = var24;
                        var27 = var19 - 1 - var23;
                  }

                  RuinTemplateRule var28 = (RuinTemplateRule)var21.get(var25);
                  if (progress != null && !progress.started) progress.started = true;
                  var28.doBlock(var1, var2, new BlockPos(var16 + var26, var15 + var12, var17 + var27), var6);
               }
            }

            var12++;
         }

         this.doLateRuns(var1, var2, var9, var10);

         for (RuinTemplate.BonemealMarker var33 : this.bonemealMarkers) {
            BlockPos var35 = var33.getPosition();
            BlockState var37 = var1.m_8055_(var35);
            Block var39 = var37.m_60734_();
            RuinsMod.LOGGER.info("Now considering bonemeal flag at {}, block: {}", var35, var39);
            if (var39 instanceof BonemealableBlock) {
               int var41 = var33.getCount();
               BonemealableBlock var43 = (BonemealableBlock)var39;

               int var29;
               for (var29 = 0; var29 < var41 && var43.m_7370_(var1, var35, var37, var1.f_46443_); var29++) {
                  var43.m_214148_((ServerLevel)var1, var1.f_46441_, var35, var37);
                  var37 = var1.m_8055_(var35);
                  var39 = var37.m_60734_();
                  if (!(var39 instanceof BonemealableBlock)) break;
                  var43 = (BonemealableBlock)var39;
               }

               if (var29 > 0) {
                  RuinsMod.LOGGER.info("Applied {} bonemeal at {}, now block: {}", var29, var35, var39);
               }
            }
         }

         this.bonemealMarkers.clear();

         for (RuinTemplate.AdjoiningTemplateData var34 : this.adjoiningTemplates) {
            RuinsMod.LOGGER.info("Considering to spawn adjoining {} of Ruin {}...", var34.adjoiningTemplate.getName(), this.getName());
            float var36 = var1.f_46441_.m_188501_() * 100.0F;
            if (var36 < var34.spawnchance) {
               int var38 = var1.f_46441_.m_188503_(4);
               int var40 = var3 + var34.relativeX;
               int var42 = var5 + var34.relativeZ;
               int var44 = var34.adjoiningTemplate.checkArea(var1, var40, var14, var42, var38, var34.acceptableY);
               if (var44 > var1.m_141937_() && Math.abs(var14 - var44) <= var34.acceptableY) {
                  RuinsMod.LOGGER
                     .info(
                        "Creating adjoining {} of Ruin {} at [{}|{}|{}], rot:{}", var34.adjoiningTemplate.getName(), this.getName(), var40, var44, var42, var38
                     );
                  var34.adjoiningTemplate.doBuild(var1, var2, var40, var44, var42, var38, false, var8);
               } else {
                  RuinsMod.LOGGER
                     .info("Adjoining area around [{}|{}|{}] was rejected, targetY:{}, diff:{}", var40, var14, var42, var44, Math.abs(var14 - var44));
               }
            } else {
               RuinsMod.LOGGER.info("Spawnchance [%.2f] too low. Random got [%.2f], no spawn", var34.spawnchance, var36);
            }
         }

         MinecraftForge.EVENT_BUS.post(new EventRuinTemplateSpawn(var1, this, var3, var14, var5, var6, var7, false));
         return var14;
      }
   }

   private BlockState getLevelingFillBlock(Level var1, int var2, int var3, int var4) {
      BlockState var5 = null;
      int var6 = Math.max(var3 - this.height, 0) - 1;

      for (int var7 = var3 - 1; var7 > var6; var7--) {
         BlockPos var8 = new BlockPos(var2, var7, var4);
         BlockState var9 = var1.m_8055_(var8);
         if (!this.isIgnoredBlock(var9)) {
            if (this.isAcceptableSurface(var1, var9, var8)) {
               var5 = var9;
            }
            break;
         }
      }

      return var5;
   }

   private void doLateRuns(Level var1, RandomSource var2, ArrayList<RuinRuleProcess> var3, ArrayList<RuinRuleProcess> var4) {
      for (RuinRuleProcess var6 : var3) {
         var6.doBlock(var1, var2);
      }

      for (RuinRuleProcess var8 : var4) {
         var8.doBlock(var1, var2);
      }
   }

   private void levelSite(Level var1, BlockState var2, int var3, int var4, int var5, boolean var6, RandomSource var7, RuinTemplateRule var8) {
      int var9 = var3 + this.w_off - this.lbuffer;
      int var10 = var5 + this.l_off - this.lbuffer;
      int var11 = this.width + 2 * this.lbuffer;
      int var12 = this.length + 2 * this.lbuffer;
      if (var6) {
         var9 = var3 + this.l_off - this.lbuffer;
         var10 = var5 + this.w_off - this.lbuffer;
         var11 = this.length + 2 * this.lbuffer;
         var12 = this.width + 2 * this.lbuffer;
      }

      int var13 = var9 + var11;
      int var14 = var10 + var12;
      int var15 = var4 + this.leveling;

      for (int var16 = var9; var16 < var13; var16++) {
         for (int var17 = var10; var17 < var14; var17++) {
            for (int var18 = var4 - this.leveling; var18 < var4; var18++) {
               BlockPos var19 = new BlockPos(var16, var18, var17);
               if (this.isIgnoredBlock(var1.m_8055_(var19))) {
                  var1.m_7731_(var19, var2, 2);
               }
            }

            for (int var20 = var4; var20 < var15; var20++) {
               var8.doBlock(var1, var7, new BlockPos(var16, var20, var17), 0);
            }
         }
      }
   }

   private void parseFile(ArrayList<String> var1) throws Exception {
      this.parseVariables(var1);
      Iterator var2 = var1.iterator();
      int var3 = 0;
      int var4 = 0;
      int var5 = 0;
      int var6 = 0;
      int var7 = 0;
      int var8 = 0;
      RuinTemplate.ParserState var9 = RuinTemplate.ParserState.PRE_RULE_PHASE;

      while (var2.hasNext()) {
         String var10 = (String)var2.next();
         var3++;
         if (!var10.startsWith("#") && !var10.isEmpty()) {
            if (var10.startsWith("layer")) {
               if (var7 > 1) {
                  int var20 = var4;
                  var4 += (var7 - 1) * (var4 - var5 + 1);
                  if (this.debugging) {
                     RuinsMod.LOGGER
                        .info(
                           "template [{}] line [{}]: duplicating group from rules #{}-#{} ({} times) to create rules #{}-#{}",
                           this.name,
                           var3,
                           var5,
                           var20,
                           var7,
                           var20 + 1,
                           var4
                        );
                  }

                  var7 = 0;
               }

               var9 = RuinTemplate.ParserState.POST_RULE_PHASE;
               ArrayList var21 = new ArrayList();

               for (String var22 = (String)var2.next(); !var22.startsWith("endlayer"); var22 = (String)var2.next()) {
                  if (var22.charAt(0) != '#') {
                     var21.add(var22);
                  }
               }

               this.layers.add(new RuinTemplateLayer(var21, this.width, this.length, this.variantRuleset.size()));
            } else {
               Matcher var11;
               if ((var11 = patternRule.matcher(var10)).matches()) {
                  if (var9 == RuinTemplate.ParserState.POST_RULE_PHASE) {
                     throw new Exception("Template file problem: A Rule was defined after a layer! Define all rules before the first layer!");
                  }

                  boolean var12 = var9 == RuinTemplate.ParserState.PRE_RULE_PHASE;
                  boolean var13 = var11.group(1) != null;
                  int var14 = var13 ? Integer.parseInt(var11.group(1)) : 1;
                  boolean var15 = var11.group(2) != null;
                  boolean var16 = var11.group(3).equals("^");
                  int var17 = var11.group(4) != null ? Integer.parseInt(var11.group(4)) : 1;
                  RuinTemplateRule var18 = new RuinTemplateRule(this, var11.group(5), this.debugging);
                  var9 = RuinTemplate.ParserState.RULE_PHASE;
                  if (var16) {
                     if (var12) {
                        RuinsMod.LOGGER.error("template [{}] line [{}]: first rule must start a new variant group (i.e., use = instead of ^)", this.name, var3);
                        throw new Exception("Template file problem: First rule cannot join nonexistent variant group!");
                     }

                     if (var13) {
                        RuinsMod.LOGGER.error("template [{}] line [{}]: only first rule variant in a group can have repeat count", this.name, var3);
                        throw new Exception("Template file problem: Unexpected repeat count before variant rule group member!");
                     }

                     if (var15) {
                        var4++;
                        var8 = 1;
                        if (this.debugging) {
                           RuinsMod.LOGGER.info("template [{}] line [{}]: adding new rule #{} to variant group with rule #{}", this.name, var3, var4, var5);
                        }

                        this.variantRuleset.addVariantRule(var17, var18);
                     } else {
                        if (var4 == var5) {
                           var6++;
                        } else if (var8 == var6 && this.debugging) {
                           RuinsMod.LOGGER
                              .info(
                                 "template [{}] line [{}]: rule #{} has more variants than first rule in group (rule #{} with {} variants); excess will be ignored",
                                 this.name,
                                 var3,
                                 var4,
                                 var5,
                                 var6
                              );
                        }

                        var8++;
                        if (this.debugging) {
                           RuinsMod.LOGGER.info("template [{}] line [{}]: adding variant #{} to rule #{}", this.name, var3, var8, var4);
                        }

                        this.variantRuleset.addVariant(var17, var18);
                     }
                  } else {
                     if (var7 > 1) {
                        int var19 = var4;
                        var4 += (var7 - 1) * (var4 - var5 + 1);
                        if (this.debugging) {
                           RuinsMod.LOGGER
                              .info(
                                 "template [{}] line [{}]: duplicating variant group from rules #{}-#{} ({} times) to create rules #{}-#{}",
                                 this.name,
                                 var3,
                                 var5,
                                 var19,
                                 var7,
                                 var19 + 1,
                                 var4
                              );
                        }
                     }

                     var5 = ++var4;
                     var6 = 1;
                     var7 = var14;
                     var8 = 1;
                     if (var12) {
                        if (!var15) {
                           if (var13) {
                              RuinsMod.LOGGER.error("template [{}] line [{}]: unnamed rule (alternate rule0) cannot have repeat count", this.name, var3);
                              throw new Exception("Template file problem: Unexpected repeat count before unnamed rule!");
                           }

                           var4 = 0;
                           var5 = 0;
                           if (this.debugging) {
                              RuinsMod.LOGGER.info("template [{}] line [{}]: alternate rule #0 specified", this.name, var3);
                           }
                        } else {
                           if (this.debugging) {
                              RuinsMod.LOGGER.info("template [{}] line [{}]: creating default (ruins:null) rule #0", this.name, var3);
                           }

                           this.variantRuleset.addVariantGroup(1, 1, new RuinTemplateRule(this, "{Name:\"ruins:null\"}"));
                        }
                     } else if (!var15) {
                        RuinsMod.LOGGER.error("template [{}] line [{}]: unnamed rule (alternate rule0) must appear before all other rules", this.name, var3);
                        throw new Exception("Template file problem: Rule name missing!");
                     }

                     if (this.debugging) {
                        RuinsMod.LOGGER.info("template [{}] line [{}]: creating new rule #{}", this.name, var3, var4);
                     }

                     this.variantRuleset.addVariantGroup(var14, var17, var18);
                  }
               } else if (patternRuleRaw.matcher(var10).lookingAt()) {
                  RuinsMod.LOGGER.error("template [{}] line [{}]: invalid rule syntax", this.name, var3);
                  throw new Exception("Template file problem: Cannot parse rule!");
               }
            }
         }
      }
   }

   private void parseVariables(ArrayList<String> var1) throws Exception {
      if (installed_mods_ == null) {
         installed_mods_ = new HashSet<>();
         ModList.get().getMods().forEach(var0 -> installed_mods_.add(var0.getModId()));
      }

      HashSet var2 = new HashSet();
      HashSet var3 = new HashSet();

      for (String var5 : var1) {
         if (!var5.startsWith("#")) {
            if (var5.startsWith("acceptable_target_blocks")) {
               String[] var33 = var5.split("=");
               if (var33.length > 1) {
                  this.acceptedSurfaces = this.fromString(var33[1]);
               }
            } else if (var5.startsWith("unacceptable_target_blocks")) {
               String[] var32 = var5.split("=");
               if (var32.length > 1) {
                  this.deniedSurfaces = this.fromString(var32[1]);
               }
            } else if (var5.startsWith("dimensionsToSpawnIn")) {
               String[] var31 = var5.split("=");
               if (var31.length > 1) {
                  Collections.addAll(this.acceptedDimensions, var31[1].split(","));
               }
            } else if (var5.startsWith("dimensions")) {
               String[] var29 = var5.split("=");
               var29 = var29[1].split(",");
               this.height = Integer.parseInt(var29[0]);
               this.width = Integer.parseInt(var29[1]);
               this.length = Integer.parseInt(var29[2]);
            } else if (var5.startsWith("biomesToSpawnIn")) {
               String[] var28 = var5.split("=");
               if (var28.length > 1) {
                  Collections.addAll(var2, var28[1].split(","));
               }
            } else if (var5.startsWith("biomesToNotSpawnIn")) {
               String[] var27 = var5.split("=");
               if (var27.length > 1) {
                  Collections.addAll(var3, var27[1].split(","));
               }
            } else if (var5.startsWith("weight")) {
               String[] var26 = var5.split("=");
               this.weight = Math.max(Double.parseDouble(var26[1]), 0.0);
            } else if (var5.startsWith("embed_into_distance")) {
               String[] var25 = var5.split("=");
               this.embed = Integer.parseInt(var25[1]);
            } else if (var5.startsWith("allowable_overhang")) {
               String[] var24 = var5.split("=");
               this.overhang = Integer.parseInt(var24[1]);
            } else if (var5.startsWith("max_leveling")) {
               String[] var23 = var5.split("=");
               this.leveling = Integer.parseInt(var23[1]);
            } else if (var5.startsWith("leveling_buffer")) {
               String[] var22 = var5.split("=");
               this.lbuffer = Integer.parseInt(var22[1]);
               if (this.lbuffer > 5) {
                  this.lbuffer = 5;
               }
            } else if (var5.startsWith("preserve_water")) {
               String[] var21 = var5.split("=");
               if (Integer.parseInt(var21[1]) == 1) {
                  this.preserveWater = true;
               }
            } else if (var5.startsWith("preserve_lava")) {
               String[] var20 = var5.split("=");
               if (Integer.parseInt(var20[1]) == 1) {
                  this.preserveLava = true;
               }
            } else if (var5.startsWith("random_height_offset")) {
               String[] var19 = var5.split("=");
               String[] var36 = var19[1].split(",");
               this.randomOffMin = Integer.parseInt(var36[0]);
               this.randomOffMax = Math.max(this.randomOffMin, Integer.parseInt(var36[1]));
            } else if (var5.startsWith("uniqueMinDistance")) {
               String[] var18 = var5.split("=");
               this.uniqueMinDistance = Integer.parseInt(var18[1]);
            } else if (var5.startsWith("spawnMinDistance")) {
               int var17 = Integer.parseInt(var5.split("=")[1]);
               this.spawnMinDistance = var17 > 0 ? var17 : 0;
            } else if (var5.startsWith("spawnMaxDistance")) {
               int var16 = Integer.parseInt(var5.split("=")[1]);
               this.spawnMaxDistance = var16 > 0 ? var16 : Integer.MAX_VALUE;
            } else if (var5.startsWith("preventRotation")) {
               this.preventRotation = Integer.parseInt(var5.split("=")[1]) == 1;
            } else if (var5.startsWith("requiredMods")) {
               String[] var15 = var5.split("=");
               if (var15.length > 1) {
                  if (this.debugging) {
                     RuinsMod.LOGGER.info("checking requiredMods criterion for template \"{}\": specs=\"{}\"", this.name, var15[1]);
                  }

                  RuinVennCriterion var35 = null;

                  try {
                     var35 = RuinVennCriterion.parseExpression(var15[1]);
                  } catch (RuntimeException var11) {
                     RuinsMod.LOGGER.error("template [{}]: invalid requiredMods expression [{}]", this.name, var15[1], var11);
                  }

                  if (var35 != null && !var35.isEmpty() && !var35.isSatisfiedBy(installed_mods_)) {
                     throw new RuinTemplate.IncompatibleModException(this.name);
                  }
               }
            } else if (var5.startsWith("adjoining_template")) {
               String[] var6 = var5.split("=");
               if (var6.length > 1) {
                  String[] var7 = var6[1].split(";");
                  File var8 = new File(RuinsMod.getMinecraftBaseDir(), "config/ruins_config/" + var7[0] + ".tml");
                  if (var8.exists() && var8.canRead()) {
                     RuinTemplate var9 = null;

                     try {
                        var9 = new RuinTemplate(var8.getCanonicalPath(), var8.getName(), false);
                     } catch (RuinTemplate.IncompatibleModException var12) {
                        if (this.debugging) {
                           RuinsMod.LOGGER.info("template \"" + this.name + "\" cannot install adjoining template", var12);
                        }
                     }

                     if (var9 != null) {
                        RuinTemplate.AdjoiningTemplateData var10 = new RuinTemplate.AdjoiningTemplateData();
                        var10.adjoiningTemplate = var9;
                        var10.relativeX = Integer.parseInt(var7[1]);
                        var10.acceptableY = Integer.parseInt(var7[2]);
                        var10.relativeZ = Integer.parseInt(var7[3]);
                        var10.spawnchance = var7.length > 4 ? Float.parseFloat(var7[4]) : 100.0F;
                        this.adjoiningTemplates.add(var10);
                     }
                  }
               }
            }
         }
      }

      for (Entry var14 : ForgeRegistries.BIOMES.getEntries()) {
         Biome var34 = (Biome)var14.getValue();
         String var37 = ((ResourceKey)var14.getKey()).m_135782_().m_135815_();
         if (!this.biomes.contains(var37) && var2.contains(var37)) {
            this.biomes.add(var37);
         }
      }

      if (this.debugging) {
         RuinsMod.LOGGER.info("final biomesToSpawnIn list for template \"{}\":", this.name);
         this.biomes.forEach(var0 -> RuinsMod.LOGGER.info(" {}", var0));
         RuinsMod.LOGGER.info("");
      }

      if (this.acceptedSurfaces == null) {
         this.acceptedSurfaces = new BlockState[0];
      }

      if (this.deniedSurfaces == null) {
         this.deniedSurfaces = new BlockState[0];
      }

      if (this.width % 2 == 1) {
         this.w_off = 0 - (this.width - 1) / 2;
      } else {
         this.w_off = 0 - this.width / 2;
      }

      if (this.length % 2 == 1) {
         this.l_off = 0 - (this.length - 1) / 2;
      } else {
         this.l_off = 0 - this.length / 2;
      }
   }

   public void markBlockForBonemeal(BlockPos var1, int var2) {
      this.bonemealMarkers.add(new RuinTemplate.BonemealMarker(var1, var2));
   }

   private BlockState[] fromString(String var1) {
      HashSet<BlockState> var2 = new HashSet<>();
      List<CompoundTag> var3 = RuleStringNbtHelper.splitRuleByBrackets(var1);
      if (var3 != null) {
         for (CompoundTag var5 : var3) {
            BlockState var6 = RuleStringNbtHelper.blockStateFromCompound(var5);
            if (var6.m_60734_() != Blocks.f_50016_) {
               var2.add(var6);
            }
         }
      }

      return var2.toArray(new BlockState[0]);
   }

   public boolean acceptsDimension(String var1) {
      return this.acceptedDimensions.isEmpty() || var1 != null && !var1.isEmpty() && this.acceptedDimensions.contains(var1);
   }

   @Override
   public String toString() {
      return "RuinTemplate " + this.getName();
   }

   private class AdjoiningTemplateData {
      RuinTemplate adjoiningTemplate;
      int relativeX;
      int acceptableY;
      int relativeZ;
      float spawnchance;
   }

   private static class BonemealMarker {
      private final BlockPos position_;
      private final int count_;

      public BonemealMarker(BlockPos var1, int var2) {
         this.position_ = new BlockPos(var1);
         this.count_ = var2;
      }

      public BlockPos getPosition() {
         return new BlockPos(this.position_);
      }

      public int getCount() {
         return this.count_;
      }
   }

   public static class IncompatibleModException extends RuntimeException {
      private static final long serialVersionUID = -6208915606622752271L;

      public IncompatibleModException(String var1) {
         super("template \"" + var1 + "\" not installed due to incompatibility with other mods");
      }
   }

   private static enum ParserState {
      PRE_RULE_PHASE,
      RULE_PHASE,
      POST_RULE_PHASE;
   }

   private class VariantRuleset {
      private final ArrayList<RuinTemplate.VariantRuleset.VariantGroup> variantGroups = new ArrayList<>();

      VariantRuleset() {
      }

      public void addVariant(int var1, RuinTemplateRule var2) {
         this.variantGroups.get(this.variantGroups.size() - 1).addVariant(var1, var2);
      }

      public void addVariantRule(int var1, RuinTemplateRule var2) {
         this.variantGroups.get(this.variantGroups.size() - 1).addVariantRule(var1, var2);
      }

      public void addVariantGroup(int var1, int var2, RuinTemplateRule var3) {
         this.variantGroups.add(new RuinTemplate.VariantRuleset.VariantGroup(var1, var2, var3));
      }

      public ArrayList<RuinTemplateRule> getVariants(RandomSource var1) {
         ArrayList var2 = new ArrayList();

         for (RuinTemplate.VariantRuleset.VariantGroup var4 : this.variantGroups) {
            var2.addAll(var4.getVariants(var1, var2.size()));
         }

         return var2;
      }

      public int size() {
         int var1 = 0;

         for (RuinTemplate.VariantRuleset.VariantGroup var3 : this.variantGroups) {
            var1 += var3.size();
         }

         return var1;
      }

      private class VariantGroup {
         private final int repeatCount;
         private final ArrayList<RuinTemplate.VariantRuleset.VariantGroup.VariantRule> variantRules;

         VariantGroup(int nullx, int nullxx, RuinTemplateRule nullxxx) {
            this.repeatCount = nullx;
            this.variantRules = new ArrayList<>();
            this.addVariantRule(nullxx, nullxxx);
         }

         public void addVariant(int var1, RuinTemplateRule var2) {
            this.variantRules.get(this.variantRules.size() - 1).addVariant(var1, var2);
         }

         public void addVariantRule(int var1, RuinTemplateRule var2) {
            this.variantRules.add(new RuinTemplate.VariantRuleset.VariantGroup.VariantRule(var1, var2));
         }

         public ArrayList<RuinTemplateRule> getVariants(RandomSource var1, int var2) {
            ArrayList var3 = new ArrayList();

            for (int var4 = 0; var4 < this.repeatCount; var4++) {
               int var5 = this.variantRules.get(0).getRandomSelector(var1, var2 + var3.size());

               for (RuinTemplate.VariantRuleset.VariantGroup.VariantRule var7 : this.variantRules) {
                  var3.add(var7.getVariant(var5, var2 + var3.size()));
               }
            }

            return var3;
         }

         public int size() {
            return this.repeatCount * this.variantRules.size();
         }

         private class VariantRule {
            private final ArrayList<Integer> weights = new ArrayList<>();
            private final ArrayList<RuinTemplateRule> variants;
            private int weightsTotal = 0;

            public VariantRule(int nullx, RuinTemplateRule nullxx) {
               this.variants = new ArrayList<>();
               this.addVariant(nullx, nullxx);
            }

            public void addVariant(int var1, RuinTemplateRule var2) {
               this.weights.add(var1);
               this.weightsTotal += var1;
               this.variants.add(var2);
            }

            public int getRandomSelector(RandomSource var1, int var2) {
               int var3 = var1.m_188503_(this.weightsTotal);
               if (RuinTemplate.this.debugging && this.weightsTotal > 1) {
                  RuinsMod.LOGGER
                     .info("template [{}] rule [{}]: group selector drawn (from 1-{}) = {}", RuinTemplate.this.name, var2, this.weightsTotal, var3 + 1);
               }

               return var3;
            }

            public RuinTemplateRule getVariant(int var1, int var2) {
               int var3 = this.variants.size() - 1;
               if (var1 < this.weightsTotal) {
                  var3 = 0;
                  int var4 = var1;

                  while ((var4 -= this.weights.get(var3)) >= 0) {
                     var3++;
                  }
               }

               if (RuinTemplate.this.debugging && this.weightsTotal > 1) {
                  if (var1 < this.weightsTotal) {
                     RuinsMod.LOGGER
                        .info(
                           "template [{}] rule [{}]: variant #{} with weight {} chosen by selector = {}",
                           RuinTemplate.this.name,
                           var2,
                           var3 + 1,
                           this.weights.get(var3),
                           var1 + 1
                        );
                  } else {
                     RuinsMod.LOGGER
                        .info("template [{}] rule [{}]: last variant #{} chosen by selector = {}", RuinTemplate.this.name, var2, var3 + 1, var1 + 1);
                  }
               }

               return this.variants.get(var3);
            }
         }
      }
   }
}
