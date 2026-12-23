package com.icewood.udsd.sporefield;

import com.google.common.base.Suppliers;
import java.util.function.Supplier;
import net.minecraft.core.Holder;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.level.levelgen.Aquifer.FluidPicker;
import net.minecraft.world.level.levelgen.Aquifer.FluidStatus;
import net.minecraft.world.level.levelgen.NoiseGeneratorSettings;

public final class SporeSea {
    public static final ResourceLocation SETTINGS = new ResourceLocation("udsd_sporefield", "sporefield");
    private static final ResourceLocation POLLUTED = new ResourceLocation("adpother", "polluted_water");
    private static final int DEPTH = 5;

    public static Supplier<FluidPicker> wrap(Holder<NoiseGeneratorSettings> holder, Supplier<FluidPicker> original) {
        // Resolve after registry binding. Never serialize an optional block into the dimension.
        return Suppliers.memoize(() -> {
            var settings = holder.m_203334_();
            var vanilla = original.get();
            int top = settings.f_64444_();
            int bottom = top - DEPTH;
            var state = BuiltInRegistries.f_256975_.m_6612_(POLLUTED)
                .map(block -> block.m_49966_()).orElse(settings.f_64441_());
            var sea = new FluidStatus(top, state);
            // With aquifers disabled, cave and canyon carvers also use this picker.
            // Seal cuts immediately below the five source layers, keep the old cave water table.
            var floor = new FluidStatus(bottom, settings.f_64440_());
            var underground = new FluidStatus(32, settings.f_64441_());
            return (x, y, z) -> {
                if (y >= bottom) return sea;
                if (y == bottom - 1) return floor;
                return y < 32 ? vanilla.m_183538_(x, y, z) : underground;
            };
        });
    }
}
