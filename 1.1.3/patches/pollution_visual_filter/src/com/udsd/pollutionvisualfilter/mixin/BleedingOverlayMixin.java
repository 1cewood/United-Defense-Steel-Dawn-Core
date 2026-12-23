package com.udsd.pollutionvisualfilter.mixin;

import com.udsd.pollutionvisualfilter.VisualFilterState;
import net.minecraft.client.gui.GuiGraphics;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Pseudo;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Pseudo
@Mixin(targets = "com.majruszsdifficulty.effects.bleeding.BleedingGui", remap = false)
abstract class BleedingOverlayMixin {
    @Inject(method = "render", at = @At("HEAD"), cancellable = true)
    private static void udsd$skipBloodOverlay(GuiGraphics graphics, float tick, int width, int height, CallbackInfo info) {
        if (VisualFilterState.advanced(VisualFilterState.currentPlayer())) {
            info.cancel();
        }
    }
}
