package com.udsd.pollutionvisualfilter;

import java.util.List;
import java.util.Set;
import org.objectweb.asm.Opcodes;
import org.objectweb.asm.tree.ClassNode;
import org.objectweb.asm.tree.MethodInsnNode;
import org.objectweb.asm.tree.MethodNode;
import org.spongepowered.asm.mixin.extensibility.IMixinConfigPlugin;
import org.spongepowered.asm.mixin.extensibility.IMixinInfo;
import org.spongepowered.asm.mixin.transformer.meta.MixinMerged;
import org.spongepowered.asm.util.Annotations;

public final class RenderHandlerPlugin implements IMixinConfigPlugin {
    private static final String ALEX_MIXINS = "com.github.alexmodguy.alexscaves.mixin.client.";
    private static final String SBW_MIXIN = "com.atsuishio.superbwarfare.mixins.GameRendererMixin";
    private static final String HAS_EFFECT = "(Lnet/minecraft/world/effect/MobEffect;)Z";
    private static final String RENDER_HAS_EFFECT =
            "(Lnet/minecraft/world/entity/LivingEntity;Lnet/minecraft/world/effect/MobEffect;)Z";

    @Override
    public void postApply(String targetName, ClassNode target, String mixinName, IMixinInfo mixin) {
        // These effects are read inside other mods' injected render handlers. Mixin
        // renames those methods, so identify them by their original name and source.
        if (mixinName.endsWith(".CameraBridgeMixin")) {
            filterRenderCheck(target, ALEX_MIXINS + "CameraMixin", "ac_getFluidInCamera");
        } else if (mixinName.endsWith(".VanillaWorldRenderMixin")) {
            filterRenderCheck(target, ALEX_MIXINS + "GameRendererMixin", "ac_renderLevelAfterHand");
            filterRenderCheck(target, SBW_MIXIN, "superbWarfare$renderWorld");
        }
    }

    private static void filterRenderCheck(ClassNode target, String source, String handler) {
        for (MethodNode method : target.methods) {
            var merged = Annotations.getVisible(method, MixinMerged.class);
            if (!method.name.contains(handler) || !source.equals(Annotations.getValue(merged, "mixin"))) {
                continue;
            }
            for (var instruction : method.instructions) {
                if (instruction instanceof MethodInsnNode call && call.getOpcode() == Opcodes.INVOKEVIRTUAL
                        && call.name.equals("m_21023_") && call.desc.equals(HAS_EFFECT)) {
                    method.instructions.set(call, new MethodInsnNode(Opcodes.INVOKESTATIC,
                            "com/udsd/pollutionvisualfilter/VisualEffectHooks", "renderHasEffect",
                            RENDER_HAS_EFFECT, false));
                }
            }
        }
    }

    @Override public void onLoad(String mixinPackage) {}
    @Override public String getRefMapperConfig() { return null; }
    @Override public boolean shouldApplyMixin(String targetName, String mixinName) { return true; }
    @Override public void acceptTargets(Set<String> ownTargets, Set<String> otherTargets) {}
    @Override public List<String> getMixins() { return List.of(); }
    @Override public void preApply(String targetName, ClassNode target, String mixinName, IMixinInfo mixin) {}
}
