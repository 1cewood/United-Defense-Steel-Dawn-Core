package com.udsd.pollutionvisualfilter;

import net.minecraft.client.Minecraft;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.entity.LivingEntity;

public final class VisualEffectHooks {
    private VisualEffectHooks() {}

    public static boolean cameraProtected() {
        return VisualFilterState.advanced(Minecraft.m_91087_().m_91288_());
    }

    public static boolean renderHasEffect(LivingEntity entity, MobEffect effect) {
        return entity.m_21023_(effect) && !VisualFilterState.advanced(entity);
    }
}
