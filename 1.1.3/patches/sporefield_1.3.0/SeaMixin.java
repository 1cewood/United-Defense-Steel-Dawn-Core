package com.icewood.udsd.sporefield.seamixin;

import com.icewood.udsd.sporefield.SporeSea;
import java.util.function.Supplier;
import net.minecraft.core.Holder;
import net.minecraft.world.level.biome.BiomeSource;
import net.minecraft.world.level.levelgen.Aquifer;
import net.minecraft.world.level.levelgen.NoiseBasedChunkGenerator;
import net.minecraft.world.level.levelgen.NoiseGeneratorSettings;
import org.spongepowered.asm.mixin.*;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = NoiseBasedChunkGenerator.class, remap = false)
abstract class SeaMixin {
    @Shadow @Final @Mutable private Supplier<Aquifer.FluidPicker> f_188607_;

    @Inject(method = "<init>", at = @At("RETURN"), require = 1)
    private void udsd$sea(BiomeSource biomes, Holder<NoiseGeneratorSettings> settings, CallbackInfo ci) {
        if (settings.m_203373_(SporeSea.SETTINGS)) {
            f_188607_ = SporeSea.wrap(settings, f_188607_);
        }
    }
}
