package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualEffectHooks;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Pseudo
@Mixin(targets = "com.github.alexmodguy.alexscaves.client.event.ClientEvents", remap = false)
abstract class AlexCavesStunMixin {
    @Redirect(method = "computeCameraAngles", at = @At(value = "INVOKE",
            target = "Lnet/minecraft/world/entity/LivingEntity;m_21023_(Lnet/minecraft/world/effect/MobEffect;)Z"))
    private boolean udsd$skipStunnedCameraRoll(LivingEntity camera, MobEffect stun) {
        return VisualEffectHooks.renderHasEffect(camera, stun);
    }
}
