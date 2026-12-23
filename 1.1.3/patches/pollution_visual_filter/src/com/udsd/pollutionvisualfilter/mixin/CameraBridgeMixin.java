package com.udsd.pollutionvisualfilter.mixin;

import net.minecraft.client.Camera;
import org.spongepowered.asm.mixin.Mixin;

// Gives the config plugin access to the completed Camera class.
@Mixin(value = Camera.class, remap = false)
abstract class CameraBridgeMixin {}
