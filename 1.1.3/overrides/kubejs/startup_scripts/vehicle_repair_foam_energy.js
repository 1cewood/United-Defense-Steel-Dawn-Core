const UDSD_FOAM_BLOCK_ENTITY = Java.loadClass('dev.latvian.mods.kubejs.block.entity.BlockEntityJS');
const UDSD_FOAM_ENERGY_STORAGE = Java.loadClass('net.minecraftforge.energy.EnergyStorage');
const UDSD_FOAM_ENERGY_INTERFACE = Java.loadClass('net.minecraftforge.energy.IEnergyStorage');
const UDSD_FOAM_CAP_PROVIDER = Java.loadClass('net.minecraftforge.common.capabilities.ICapabilitySerializable');
const UDSD_FOAM_FORGE_CAPS = Java.loadClass('net.minecraftforge.common.capabilities.ForgeCapabilities');
const UDSD_FOAM_LAZY_OPTIONAL = Java.loadClass('net.minecraftforge.common.util.LazyOptional');
const UDSD_FOAM_RESOURCE_LOCATION = Java.loadClass('net.minecraft.resources.ResourceLocation');
const UDSD_FOAM_COLLECTIONS = Java.loadClass('java.util.Collections');
const UDSD_FOAM_WEAK_MAP = Java.loadClass('java.util.WeakHashMap');

const UDSD_FOAM_ENERGY_KEY = new UDSD_FOAM_RESOURCE_LOCATION('kubejs', 'vehicle_repair_foam_energy');
const UDSD_FOAM_BUFFERS = UDSD_FOAM_COLLECTIONS.synchronizedMap(new UDSD_FOAM_WEAK_MAP());
const UDSD_FOAM_CAPACITY = 12800;
const UDSD_FOAM_INPUT = 512;
const UDSD_FOAM_TICK_COST = 128;

function udsdMarkFoamEnergyChanged(blockEntity) {
    const level = blockEntity.getLevel();
    if (level !== null) level.blockEntityChanged(blockEntity.getBlockPos());
}

ForgeEvents.onGenericEvent(
    'net.minecraftforge.event.AttachCapabilitiesEvent',
    'net.minecraft.world.level.block.entity.BlockEntity',
    event => {
        const blockEntity = event.getObject();
        if (!(blockEntity instanceof UDSD_FOAM_BLOCK_ENTITY)) return;
        if (String(blockEntity.getBlockState().getBlock().id) !== 'kubejs:vehicle_repair_foam_generator') return;

        const buffer = new UDSD_FOAM_ENERGY_STORAGE(UDSD_FOAM_CAPACITY, UDSD_FOAM_INPUT, UDSD_FOAM_TICK_COST);
        UDSD_FOAM_BUFFERS.put(blockEntity, buffer);

        // 线缆只能输入，发生器自己从同一个缓冲区扣电。
        const input = new UDSD_FOAM_ENERGY_INTERFACE({
            receiveEnergy: (amount, simulate) => {
                if (amount <= 0) return 0;
                const received = buffer.receiveEnergy(amount, simulate);
                if (!simulate && received > 0) udsdMarkFoamEnergyChanged(blockEntity);
                return received;
            },
            extractEnergy: () => 0,
            getEnergyStored: () => buffer.getEnergyStored(),
            getMaxEnergyStored: () => buffer.getMaxEnergyStored(),
            canExtract: () => false,
            canReceive: () => true
        });

        let capability = null;
        const provider = new UDSD_FOAM_CAP_PROVIDER({
            getCapability: requested => {
                if (requested !== UDSD_FOAM_FORGE_CAPS.ENERGY) return UDSD_FOAM_LAZY_OPTIONAL.empty();
                if (capability === null) capability = UDSD_FOAM_LAZY_OPTIONAL.of(() => input);
                return capability;
            },
            serializeNBT: () => buffer.serializeNBT(),
            deserializeNBT: tag => buffer.deserializeNBT(tag)
        });

        event.addCapability(UDSD_FOAM_ENERGY_KEY, provider);
        event.addListener(() => {
            if (capability === null) return;
            const previous = capability;
            capability = null;
            previous.invalidate();
        });
    }
);

global.udsdDrainVehicleRepairFoamTick = blockEntity => {
    const buffer = UDSD_FOAM_BUFFERS.get(blockEntity);
    if (buffer === null) return false;

    // 先判定是否超过 128 FE，再扣本 tick 的运行电量。
    const enoughForPulse = buffer.getEnergyStored() > UDSD_FOAM_TICK_COST;
    if (buffer.extractEnergy(UDSD_FOAM_TICK_COST, false) > 0) udsdMarkFoamEnergyChanged(blockEntity);
    return enoughForPulse;
};

global.udsdGetVehicleRepairFoamEnergy = blockEntity => {
    const buffer = UDSD_FOAM_BUFFERS.get(blockEntity);
    return buffer === null ? 0 : buffer.getEnergyStored();
};
