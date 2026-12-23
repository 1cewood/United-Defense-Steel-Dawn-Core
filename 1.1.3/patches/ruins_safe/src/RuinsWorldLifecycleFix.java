package atomicstryker.ruins.common;

import net.minecraftforge.event.server.*;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod.EventBusSubscriber;

@EventBusSubscriber(modid = "ruins", bus = EventBusSubscriber.Bus.FORGE)
public final class RuinsWorldLifecycleFix {
    private RuinsWorldLifecycleFix() {}

    @SubscribeEvent public static void onServerAboutToStart(ServerAboutToStartEvent e) {
        RuinsMod.getInstance().startSession();
    }
    @SubscribeEvent public static void onServerStopping(ServerStoppingEvent e) {
        RuinsMod.getInstance().stopSession(false);
    }
    @SubscribeEvent public static void onServerStopped(ServerStoppedEvent e) {
        RuinsMod.getInstance().stopSession(true);
    }
}
