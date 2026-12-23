package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualFilterState;
import net.minecraft.client.renderer.FogRenderer;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(value = FogRenderer.class, remap = false)
abstract class VanillaFogMixin {
    // getPriorityFogFunction. Let Minecraft select its ordinary terrain or fluid fog.
    @Inject(method = "m_234165_", at = @At("HEAD"), cancellable = true)
    private static void udsd$skipEffectFog(Entity camera, float partialTick, CallbackInfoReturnable<?> result) {
        if (VisualFilterState.advanced(camera)) {
            result.setReturnValue(null);
        }
    }

    // setupColor separately checks darkness before applying night vision.
    @Redirect(method = "m_109018_", at = @At(value = "INVOKE",
            target = "Lnet/minecraft/world/entity/LivingEntity;m_21023_(Lnet/minecraft/world/effect/MobEffect;)Z"))
    private static boolean udsd$keepNightVision(LivingEntity entity, MobEffect effect) {
        return entity.m_21023_(effect)
                && (effect != MobEffects.f_216964_ || !VisualFilterState.advanced(entity));
    }
}
