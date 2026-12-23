package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualEffectHooks;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Pseudo
@Mixin(targets = "net.irisshaders.iris.uniforms.CommonUniforms", remap = false)
abstract class ShaderEffectsMixin {
    @Inject(method = {"getBlindness", "getDarknessFactor"}, at = @At("HEAD"), cancellable = true, require = 2)
    private static void udsd$skipEffectUniform(CallbackInfoReturnable<Float> result) {
        if (VisualEffectHooks.cameraProtected()) {
            result.setReturnValue(0.0F);
        }
    }
}
