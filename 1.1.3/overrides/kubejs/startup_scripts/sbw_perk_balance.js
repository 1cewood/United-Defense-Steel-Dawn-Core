// 文件名: sbw_perk_balance.js
// 功能: 无额外JAR方式调整 SBW 的磷火伤害、one_two_punch、riot_bullet 与 poisonous_bullet。
// 说明: 这些 Perk 的核心数值在 SBW 0.8.9 Java 类中硬编码，无法由 sbw/guns JSON 直接修改。
// 性能: 仅响应实际 LivingHurtEvent，不进行玩家/实体 tick 扫描。

const $ForgeRegistries_SBWPerk = Java.loadClass('net.minecraftforge.registries.ForgeRegistries')
const $MobEffectInstance_SBWPerk = Java.loadClass('net.minecraft.world.effect.MobEffectInstance')
const $MobEffects_SBWPerk = Java.loadClass('net.minecraft.world.effect.MobEffects')
const $Player_SBWPerk = Java.loadClass('net.minecraft.world.entity.player.Player')
const $ResourceKey_SBWPerk = Java.loadClass('net.minecraft.resources.ResourceKey')
const $ResourceLocation_SBWPerk = Java.loadClass('net.minecraft.resources.ResourceLocation')
const $Registries_SBWPerk = Java.loadClass('net.minecraft.core.registries.Registries')

const SBW_PHOSPHORUS_FIRE_DAMAGE = $ResourceKey_SBWPerk.create(
    $Registries_SBWPerk.DAMAGE_TYPE,
    new $ResourceLocation_SBWPerk('superbwarfare', 'phosphorus_fire')
)

// 磷火每 10 tick 结算一次。百分比上限用于照顾普通生物，绝对上限用于防止
// Arena/KJS 等超高血量 Boss 反过来把百分比公式放大成巨额持续伤害。
const SBW_PHOSPHORUS_HEALTH_RATE = 0.005
const SBW_PHOSPHORUS_DAMAGE_FLOOR = 2
const SBW_PHOSPHORUS_ABSOLUTE_CAP = 20

function sbwPerkEntry(stack, typeName, perkName) {
    if (stack == null || stack.isEmpty()) return null

    let root = stack.getTag()
    if (root == null || !root.contains('Perks', 10)) return null

    let perks = root.getCompound('Perks')
    if (!perks.contains(typeName, 9)) return null

    let list = perks.getList(typeName, 10)
    for (let i = 0; i < list.size(); i++) {
        let entry = list.getCompound(i)
        if (entry.getString('Name') === perkName) return entry
    }
    return null
}

function isSbwGunStack(stack) {
    if (stack == null || stack.isEmpty()) return false
    let id = $ForgeRegistries_SBWPerk.ITEMS.getKey(stack.getItem())
    return id != null && id.getNamespace() === 'superbwarfare'
}

// LivingHurtEvent 使用 Forge 原生 setAmount / addEffect；不制造周期扫描。
ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingHurtEvent', event => {
    try {
        let source = event.getSource()
        if (source == null) return

        // 磷火每次结算上限：min(20, max(2, ceil(目标最大生命值 * 0.5%)))。
        // 例如 19,200 最大生命值的 Boss：旧上限 96 -> 新上限 20。
        // 使用 DamageType ResourceKey 精确识别，不依赖攻击者或投射物是否存在。
        if (source.is(SBW_PHOSPHORUS_FIRE_DAMAGE)) {
            let healthBasedCap = Math.max(
                SBW_PHOSPHORUS_DAMAGE_FLOOR,
                Math.ceil(event.getEntity().getMaxHealth() * SBW_PHOSPHORUS_HEALTH_RATE)
            )
            let phosphorusCap = Math.min(SBW_PHOSPHORUS_ABSOLUTE_CAP, healthBasedCap)
            if (event.getAmount() > phosphorusCap) {
                event.setAmount(phosphorusCap)
            }
        }

        // KubeJS 6 的 DamageSource 包装对象不暴露 getEntity()；使用其 entity 属性获取责任实体。
        let attacker = source.entity
        if (!(attacker instanceof $Player_SBWPerk)) return

        let stack = attacker.getMainHandItem()
        if (!isSbwGunStack(stack)) return

        let direct = source.getDirectEntity()

        // ------------------------------------------------------------
        // 1) 事不过二拳 / One-Two Punch
        // 原版触发后的倍率：1.5 + 0.75 * (等级-1)
        // 新版目标倍率：    2.0 + 1.00 * (等级-1)
        // ------------------------------------------------------------
        if (direct != null && direct.equals(attacker)) {
            let entry = sbwPerkEntry(stack, 'Damage', 'one_two_punch')
            if (entry != null && entry.getInt('OneTwoPunchTime') > 0) {
                let level = Math.max(1, entry.getShort('Level'))
                let vanillaMultiplier = 1.5 + 0.75 * (level - 1)
                let targetMultiplier = 2.0 + 1.0 * (level - 1)
                if (vanillaMultiplier > 0) {
                    event.setAmount(event.getAmount() * targetMultiplier / vanillaMultiplier)
                }
            }
            return
        }

        // 后续两项只处理 SBW 投射物命中。
        if (direct == null) return
        let directId = $ForgeRegistries_SBWPerk.ENTITY_TYPES.getKey(direct.getType())
        if (directId == null || directId.getNamespace() !== 'superbwarfare') return

        // ------------------------------------------------------------
        // 2) 镇暴弹 / Riot Bullet
        // 新版缓慢：Lv1~2=缓慢II，Lv3~4=缓慢III，Lv5~6=缓慢IV……
        // 持续时间沿用原版 20 + 10*level tick。
        // ------------------------------------------------------------
        let riot = sbwPerkEntry(stack, 'Ammo', 'riot_bullet')
        if (riot != null) {
            let level = Math.max(1, riot.getShort('Level'))
            let amplifier = Math.floor((level + 1) / 2) // amplifier 1 = 缓慢II
            let duration = 20 + 10 * level

            event.getEntity().addEffect(new $MobEffectInstance_SBWPerk(
                $MobEffects_SBWPerk.MOVEMENT_SLOWDOWN,
                duration,
                amplifier,
                false,
                true,
                true
            ))
        }

        // ------------------------------------------------------------
        // 3) 毒弹 / Poisonous Bullet
        // SBW原版通用 AmmoPerk：
        //   效果等级 = perk level
        //   amplifier = level - 1  => Lv1中毒I、Lv2中毒II……
        //   duration  = 70 + 30*level tick
        // 新版：毒药效果等级 = ceil(perk level * 1.5)
        //   Lv1 -> 中毒II
        //   Lv2 -> 中毒III
        //   Lv3 -> 中毒V
        //   Lv4 -> 中毒VI
        // 持续时间完全保持原值。
        // ------------------------------------------------------------
        let poison = sbwPerkEntry(stack, 'Ammo', 'poisonous_bullet')
        if (poison != null) {
            let level = Math.max(1, poison.getShort('Level'))
            let poisonLevel = Math.ceil(level * 1.5)
            let amplifier = Math.max(0, poisonLevel - 1)
            let duration = 70 + 30 * level

            event.getEntity().addEffect(new $MobEffectInstance_SBWPerk(
                $MobEffects_SBWPerk.POISON,
                duration,
                amplifier,
                false,
                true,
                true
            ))
        }
    } catch (err) {
        console.error('[SBWPerkBalance] LivingHurtEvent error: ' + err)
    }
})
