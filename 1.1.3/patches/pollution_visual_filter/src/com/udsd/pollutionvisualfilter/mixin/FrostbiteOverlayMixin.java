package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualFilterState;
import net.minecraft.client.gui.Gui;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.entity.LivingEntity;
import net.minecraftforge.registries.ForgeRegistries;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = Gui.class, remap = false)
abstract class FrostbiteOverlayMixin {
    @Shadow @Final protected static ResourceLocation f_168666_; // Powder snow outline
    @Unique private static final ResourceLocation UDSD_FROSTBITE = ResourceLocation.m_135820_("spore:frostbite");

    @Inject(method = "m_280155_", at = @At("HEAD"), cancellable = true)
    private void udsd$skipFrostbiteOutline(GuiGraphics graphics, ResourceLocation texture, float opacity,
                                           CallbackInfo info) {
        if (texture == f_168666_ && VisualFilterState.currentPlayer() instanceof LivingEntity player
                && VisualFilterState.advanced(player)) {
            MobEffect frostbite = ForgeRegistries.MOB_EFFECTS.getValue(UDSD_FROSTBITE);
            if (frostbite != null && player.m_21023_(frostbite)) {
                info.cancel();
            }
        }
    }
}
