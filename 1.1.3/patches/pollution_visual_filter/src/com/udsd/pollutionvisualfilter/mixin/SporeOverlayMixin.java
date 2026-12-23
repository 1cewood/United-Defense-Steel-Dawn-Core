package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualFilterState;
import net.minecraft.client.player.LocalPlayer;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.effect.MobEffectInstance;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Pseudo
@Mixin(targets = "com.Harbinger.Spore.Client.SpecificClientEvents", remap = false)
abstract class SporeOverlayMixin {
    // Only the five effect lookups in this render handler are filtered. The scope can still render.
    @Redirect(method = "onRenderOverlay", at = @At(value = "INVOKE",
            target = "Lnet/minecraft/client/player/LocalPlayer;m_21124_(Lnet/minecraft/world/effect/MobEffect;)Lnet/minecraft/world/effect/MobEffectInstance;"),
            require = 5)
    private static MobEffectInstance udsd$skipStatusOverlay(LocalPlayer player, MobEffect effect) {
        return VisualFilterState.advanced(player) ? null : player.m_21124_(effect);
    }
}
