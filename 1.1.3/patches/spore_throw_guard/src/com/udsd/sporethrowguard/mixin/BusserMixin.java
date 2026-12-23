package com.udsd.sporethrowguard.mixin;

import com.udsd.sporethrowguard.BlockPickup;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(targets = "com.Harbinger.Spore.Sentities.EvolvedInfected.Busser", remap = false)
public abstract class BusserMixin {
    @Inject(method = "selectBlock()Lnet/minecraft/world/level/block/state/BlockState;", at = @At("HEAD"), cancellable = true, remap = false)
    private void udsd$selectBlock(CallbackInfoReturnable<BlockState> callback) {
        callback.setReturnValue(BlockPickup.take((Entity) (Object) this, 1.5, true));
    }
}
