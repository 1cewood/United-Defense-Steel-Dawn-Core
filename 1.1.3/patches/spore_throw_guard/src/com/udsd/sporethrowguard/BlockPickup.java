package com.udsd.sporethrowguard;

import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.util.Mth;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.AABB;
import net.minecraftforge.registries.ForgeRegistries;

public final class BlockPickup {
    private static final TagKey<Block> BLACKLIST = TagKey.m_203882_(Registries.f_256747_,
            new ResourceLocation("udsd_spore_throw_guard", "throw_block_blacklist"));
    private static final ResourceLocation FALLBACK_BLOCK = new ResourceLocation("spore", "biomass_block");

    private BlockPickup() {
    }

    public static BlockState take(Entity mob, double verticalReach, boolean requireSolidRender) {
        Level level = mob.m_9236_();
        if (level.f_46443_) {
            return null;
        }

        // Match Spore's search bounds, iteration order and original hardness limits.
        AABB bounds = mob.m_20191_().m_82377_(0.2, verticalReach, 0.2);
        for (BlockPos pos : BlockPos.m_121976_(
                Mth.m_14107_(bounds.f_82288_), Mth.m_14107_(bounds.f_82289_), Mth.m_14107_(bounds.f_82290_),
                Mth.m_14107_(bounds.f_82291_), Mth.m_14107_(bounds.f_82292_), Mth.m_14107_(bounds.f_82293_))) {
            BlockState state = level.m_8055_(pos);
            if (state.m_60795_()) {
                continue;
            }

            float hardness = state.m_60800_(level, pos);
            if (!(hardness >= 0 && hardness < 5) || (requireSolidRender && !state.m_60804_(level, pos))) {
                continue;
            }

            // A synchronous block callback can replace the source even when destroyBlock reports success.
            if (canTake(level, pos, state) && level.m_46961_(pos, false) && level.m_8055_(pos).m_60795_()) {
                return state;
            }
            return ForgeRegistries.BLOCKS.getValue(FALLBACK_BLOCK).m_49966_();
        }
        return null;
    }

    private static boolean canTake(Level level, BlockPos pos, BlockState state) {
        if (!state.m_60819_().m_76178_() || state.m_155947_() || state.m_204336_(BLACKLIST)) {
            return false;
        }
        ResourceLocation id = ForgeRegistries.BLOCKS.getKey(state.m_60734_());
        return (id == null || !"silence_s_defense_tower".equals(id.m_135827_())) && level.m_7702_(pos) == null;
    }
}
