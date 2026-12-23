package com.udsd.sporethrowguard.mixin;

import com.udsd.sporethrowguard.BlockPickup;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(targets = {
        "com.Harbinger.Spore.Sentities.Hyper.Ogre",
        "com.Harbinger.Spore.Sentities.Utility.InfestedConstruct"
}, remap = false)
public abstract class OgreAndConstructMixin {
    @Inject(method = "getBlock()Lnet/minecraft/world/level/block/state/BlockState;", at = @At("HEAD"), cancellable = true, remap = false)
    private void udsd$selectBlock(CallbackInfoReturnable<BlockState> callback) {
        callback.setReturnValue(BlockPickup.take((Entity) (Object) this, 0.2, false));
    }
}
