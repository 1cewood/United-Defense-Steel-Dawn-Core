package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualFilterState;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.client.renderer.GameRenderer;
import net.minecraft.util.Mth;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.Entity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.Slice;

@Mixin(value = GameRenderer.class, remap = false)
abstract class VanillaWorldRenderMixin {
    // renderLevel interpolates the spinning intensity before transforming the projection.
    @Redirect(method = "m_109089_", slice = @Slice(from = @At(value = "FIELD",
            target = "Lnet/minecraft/client/player/LocalPlayer;f_108590_:F")),
            at = @At(value = "INVOKE", target = "Lnet/minecraft/util/Mth;m_14179_(FFF)F", ordinal = 0))
    private float udsd$skipNauseaDistortion(float partialTick, float previous, float current) {
        Entity viewer = VisualFilterState.currentPlayer();
        if (viewer instanceof LocalPlayer player
                && player.m_21023_(MobEffects.f_19604_) && VisualFilterState.advanced(player)) {
            return 0.0F;
        }
        return Mth.m_14179_(partialTick, previous, current);
    }
}
