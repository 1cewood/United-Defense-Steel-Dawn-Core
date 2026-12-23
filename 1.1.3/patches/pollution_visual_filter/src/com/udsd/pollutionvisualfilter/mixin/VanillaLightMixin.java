package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualFilterState;
import net.minecraft.client.renderer.LightTexture;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(value = LightTexture.class, remap = false)
abstract class VanillaLightMixin {
    // getDarknessGamma supplies both the brightness reduction and the pulsing shadow.
    @Inject(method = "m_234319_(F)F", at = @At("HEAD"), cancellable = true)
    private void udsd$skipDarknessLight(float partialTick, CallbackInfoReturnable<Float> result) {
        if (VisualFilterState.advanced(VisualFilterState.currentPlayer())) {
            result.setReturnValue(0.0F);
        }
    }
}
