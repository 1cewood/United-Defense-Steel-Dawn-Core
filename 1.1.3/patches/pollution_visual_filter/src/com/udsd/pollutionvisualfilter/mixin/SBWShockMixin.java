package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualFilterState;
import net.minecraft.world.entity.LivingEntity;
import net.minecraftforge.client.event.ViewportEvent;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Pseudo
@Mixin(targets = "com.atsuishio.superbwarfare.event.ClientEventHandler", remap = false)
abstract class SBWShockMixin {
    @Inject(method = "handleShockCamera", at = @At("HEAD"), cancellable = true)
    private void udsd$skipShockCamera(ViewportEvent.ComputeCameraAngles event, LivingEntity camera, CallbackInfo info) {
        if (VisualFilterState.advanced(camera)) {
            info.cancel();
        }
    }
}
