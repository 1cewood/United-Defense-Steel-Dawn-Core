package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualEffectHooks;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.entity.LivingEntity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Pseudo
@Mixin(targets = "blusunrize.immersiveengineering.client.ClientEventHandler", remap = false)
abstract class ImmersiveEngineeringFlashMixin {
    @Redirect(method = {"onFogUpdate", "onFogColourUpdate"}, at = @At(value = "INVOKE",
            target = "Lnet/minecraft/world/entity/LivingEntity;m_21023_(Lnet/minecraft/world/effect/MobEffect;)Z"),
            require = 2)
    private boolean udsd$skipFlash(LivingEntity camera, MobEffect flash) {
        return VisualEffectHooks.renderHasEffect(camera, flash);
    }
}
