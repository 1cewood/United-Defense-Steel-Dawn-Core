// priority: -100
// 文件名: ie_excavator_alexscaves_minerals.js
// 功能: 为 Immersive Engineering 斗轮挖掘机新增矿床（mineral_mix）
// Minecraft / Forge: 1.20.1
//
// 本文件添加自定义矿床，并统一提高 IE mineral_mix 的石料产出率；
// 不修改机器速度、功耗、矿脉世界生成概率或世界小矿石生成。
// 设计：
// 1) 每个现有龙蛋矿机矿池，对应一个 IE 嬗变矿床；同时补充以嬗变用岩石本身为主产物的“未嬗变矿床”。
// 2) 新增 Create 彩色岩石普通/富集矿床，以及古城残骸矿床。
// 3) 保留 Alex's Caves / Spore 主题矿床，以及主世界末地侵入式矿床与紫水晶萤石洞矿脉。
// 4) 所有 ores / spoils 概率在各自列表内归一化到 1.0。
// 5) 所有本文件自定义矿脉统一使用 IE 1.20.1 本体的 dimensions 字段并锁定 minecraft:overworld。

ServerEvents.recipes(event => {
    const UDSD_IE_OVERWORLD_DIMENSIONS = ['minecraft:overworld'];
    const JsonParser = Java.loadClass('com.google.gson.JsonParser');

    // 1.1.3 斗轮平衡：普通矿脉为 45% 矿物、55% spoils（石料）。
    // 原本出矿率低于 45% 的稀有矿脉保留更低出矿率，但最低不得低于 25%。
    // 即把所有 mineral_mix 的 fail_chance 限制在 0.55~0.75；这不改变矿脉世界生成概率或矿种权重。
    const UDSD_IE_MINERAL_SPOIL_CHANCE_FLOOR = 0.55;
    const UDSD_IE_MINERAL_SPOIL_CHANCE_CEILING = 0.75;

    /**
     * 注册 IE mineral_mix。
     * 与 IE 1.20.1 本体主世界矿脉保持一致：统一写入 dimensions: ['minecraft:overworld']。
     * @param {string} id
     * @param {number} weight
     * @param {number} failChance
     * @param {{chance:number,item:string}[]} ores
     * @param {{chance:number,item:string}[]} spoils
     */
    function addMineralMix(id, weight, failChance, ores, spoils) {
        event.custom({
            type: 'immersiveengineering:mineral_mix',
            dimensions: UDSD_IE_OVERWORLD_DIMENSIONS,
            fail_chance: Math.min(
                Math.max(failChance, UDSD_IE_MINERAL_SPOIL_CHANCE_FLOOR),
                UDSD_IE_MINERAL_SPOIL_CHANCE_CEILING
            ),
            ores: ores.map(entry => ({
                chance: entry.chance,
                output: { item: entry.item }
            })),
            spoils: spoils.map(entry => ({
                chance: entry.chance,
                output: { item: entry.item }
            })),
            weight: weight
        }).id(`kubejs:ie_mineral/${id}`);
    }

    // =========================================================================
    // A. 嬗变矿床（对应龙蛋矿机矿池）
    // =========================================================================

    // 1. 沙砾矿床：沙砾占矿物池 40%；铁 / 铜 / 金按原比例分配剩余 60%。
    addMineralMix(
        'transmutation_gravel_deposit',
        18,
        0.08,
        [
            { chance: 0.40, item: 'minecraft:gravel' },
            { chance: 0.24, item: 'minecraft:raw_iron' },
            { chance: 0.18, item: 'minecraft:raw_copper' },
            { chance: 0.18, item: 'minecraft:raw_gold' }
        ],
        [
            { chance: 1.00, item: 'minecraft:gravel' }
        ]
    );

    // 2. 鸟粪石矿床：鸟粪石占矿物池 40%；铁 / 铜 / 锌按原比例分配剩余 60%。
    addMineralMix(
        'transmutation_guanostone_deposit',
        16,
        0.08,
        [
            { chance: 0.40, item: 'alexscaves:guanostone' },
            { chance: 0.24, item: 'minecraft:raw_iron' },
            { chance: 0.18, item: 'minecraft:raw_copper' },
            { chance: 0.18, item: 'create:raw_zinc' }
        ],
        [
            { chance: 1.00, item: 'alexscaves:guanostone' }
        ]
    );

    // 3. 方铅岩矿床：方铅岩占矿物池 40%；铅 / 银 / 镍按原比例分配剩余 60%。
    addMineralMix(
        'transmutation_galena_deposit',
        12,
        0.07,
        [
            { chance: 0.40, item: 'alexscaves:galena' },
            { chance: 0.24, item: 'immersiveengineering:raw_lead' },
            { chance: 0.18, item: 'immersiveengineering:raw_silver' },
            { chance: 0.18, item: 'immersiveengineering:raw_nickel' }
        ],
        [
            { chance: 1.00, item: 'alexscaves:galena' }
        ]
    );

    // 4. 辐射石矿床：辐射石占矿物池 40%；铀 / 铅 / 镍按原比例分配剩余 60%。
    addMineralMix(
        'transmutation_radrock_deposit',
        8,
        0.10,
        [
            { chance: 0.40, item: 'alexscaves:radrock' },
            { chance: 0.24, item: 'immersiveengineering:raw_uranium' },
            { chance: 0.18, item: 'immersiveengineering:raw_lead' },
            { chance: 0.18, item: 'immersiveengineering:raw_nickel' }
        ],
        [
            { chance: 1.00, item: 'alexscaves:radrock' }
        ]
    );

    // 5. 粪化石矿床：粪化石占矿物池 40%；银 / 镍 / 铝按原比例分配剩余 60%。
    addMineralMix(
        'transmutation_coprolith_deposit',
        10,
        0.08,
        [
            { chance: 0.40, item: 'alexscaves:coprolith' },
            { chance: 0.24, item: 'immersiveengineering:raw_silver' },
            { chance: 0.18, item: 'immersiveengineering:raw_nickel' },
            { chance: 0.18, item: 'immersiveengineering:raw_aluminum' }
        ],
        [
            { chance: 1.00, item: 'alexscaves:coprolith' }
        ]
    );

    // 6. 石灰岩矿床：石灰岩占矿物池 40%；锌 / 铝 / 钛按原比例分配剩余 60%。
    addMineralMix(
        'transmutation_limestone_deposit',
        9,
        0.08,
        [
            { chance: 0.40, item: 'alexscaves:limestone' },
            { chance: 0.24, item: 'create:raw_zinc' },
            { chance: 0.18, item: 'create_tank_defenses:raw_aluminum' },
            { chance: 0.18, item: 'create_tank_defenses:raw_titanium' }
        ],
        [
            { chance: 1.00, item: 'alexscaves:limestone' }
        ]
    );

    // 7. 渊海石矿床：渊海石占矿物池 40%；锇 / 锡 / 白钨矿按原比例分配剩余 60%。
    addMineralMix(
        'transmutation_abyssmarine_deposit',
        8,
        0.10,
        [
            { chance: 0.40, item: 'alexscaves:abyssmarine' },
            { chance: 0.24, item: 'mekanism:raw_osmium' },
            { chance: 0.18, item: 'mekanism:raw_tin' },
            { chance: 0.18, item: 'superbwarfare:scheelite' }
        ],
        [
            { chance: 1.00, item: 'alexscaves:abyssmarine' }
        ]
    );

    // 8. 充能方铅岩矿床：中性充能方铅岩占矿物池 40%；赤钕 / 青钕 / 白钨矿分配剩余 60%。
    // 当前龙蛋矿机比例为 12% / 12% / 18%，这里继续按 2 : 2 : 3 保留相对比例。
    addMineralMix(
        'transmutation_energized_galena_deposit',
        8,
        0.12,
        [
            { chance: 0.40, item: 'alexscaves:energized_galena_neutral' },
            { chance: 0.171429, item: 'alexscaves:raw_scarlet_neodymium' },
            { chance: 0.171429, item: 'alexscaves:raw_azure_neodymium' },
            { chance: 0.257142, item: 'superbwarfare:scheelite' }
        ],
        [
            { chance: 0.40, item: 'alexscaves:packed_galena' },
            { chance: 0.05, item: 'alexscaves:energized_galena_azure' },
            { chance: 0.05, item: 'alexscaves:energized_galena_scarlet' },
            { chance: 0.40, item: 'alexscaves:galena' },
            { chance: 0.10, item: 'alexscaves:energized_galena_neutral' }
        ]
    );

    // 9. 末地侵入式矿床：主世界中的末地物质侵入层。
    // 矿物：末影珍珠 / 末影粉 / 赛特斯石英 / 福鲁伊克斯水晶 / 两类硅。
    // 岩石：感染末地石 5% / 脆弱末地石 45% / 普通末地石 49.9% / 末影碎片矿石 0.1%。
    addMineralMix(
        'end_intrusion_deposit',
        8,
        0.10,
        [
            { chance: 0.24, item: 'minecraft:ender_pearl' },
            { chance: 0.18, item: 'ae2:ender_dust' },
            { chance: 0.18, item: 'ae2:certus_quartz_crystal' },
            { chance: 0.14, item: 'ae2:fluix_crystal' },
            { chance: 0.13, item: 'refinedstorage:silicon' },
            { chance: 0.13, item: 'ae2:silicon' }
        ],
        [
            { chance: 0.05, item: 'majruszsdifficulty:infested_end_stone' },
            { chance: 0.45, item: 'majruszsdifficulty:fragile_end_stone' },
            { chance: 0.499, item: 'minecraft:end_stone' },
            { chance: 0.001, item: 'majruszsdifficulty:enderium_shard_ore' }
        ]
    );

    // 10. 冰霜姜饼块矿床：糖霜姜饼块占矿物池 40%；萤石晶体 / 凝固硝化物 / 青金石分配剩余 60%。
    addMineralMix(
        'transmutation_frosted_gingerbread_deposit',
        8,
        0.10,
        [
            { chance: 0.40, item: 'alexscaves:frosted_gingerbread_block' },
            { chance: 0.24, item: 'mekanism:fluorite_gem' },
            { chance: 0.18, item: 'createbigcannons:congealed_nitro' },
            { chance: 0.18, item: 'minecraft:lapis_lazuli' }
        ],
        [
            { chance: 0.10, item: 'alexscaves:frosted_gingerbread_block' },
            { chance: 0.20, item: 'alexscaves:gingerbread_block' },
            { chance: 0.50, item: 'alexscaves:dough_block' },
            { chance: 0.20, item: 'alexscaves:block_of_vanilla_frosting' }
        ]
    );


    // =========================================================================
    // A2. 未嬗变矿床
    //
    // 设计原则：把对应嬗变矿床使用的“岩石/基底”本身改为主产物，
    // 不再产出原嬗变矿床中的金属/矿物材料。
    // 如果原矿床没有其它同主题岩石可作为尾岩，则以主世界石材补足；
    // 有明确洞穴主题的矿床优先使用对应主题方块，避免所有矿床都变成深板岩换皮。
    // =========================================================================


    // 2. 未嬗变鸟粪石矿床
    addMineralMix(
        'untransmuted_guanostone_deposit',
        16,
        0.08,
        [
            { chance: 1.00, item: 'alexscaves:guanostone' }
        ],
        [
            { chance: 0.85, item: 'minecraft:deepslate' },
            { chance: 0.10, item: 'minecraft:andesite' },
            { chance: 0.05, item: 'minecraft:tuff' }
        ]
    );

    // 3. 未嬗变方铅岩矿床
    addMineralMix(
        'untransmuted_galena_deposit',
        12,
        0.07,
        [
            { chance: 1.00, item: 'alexscaves:galena' }
        ],
        [
            { chance: 0.80, item: 'minecraft:deepslate' },
            { chance: 0.10, item: 'minecraft:granite' },
            { chance: 0.05, item: 'create:limestone' },
            { chance: 0.05, item: 'alexscaves:metal_swarf' }
        ]
    );

    // 4. 未嬗变辐射石矿床
    addMineralMix(
        'untransmuted_radrock_deposit',
        8,
        0.10,
        [
            { chance: 1.00, item: 'alexscaves:radrock' }
        ],
        [
            { chance: 0.80, item: 'minecraft:deepslate' },
            { chance: 0.05, item: 'minecraft:tuff' },
            { chance: 0.05, item: 'minecraft:andesite' },
            { chance: 0.05, item: 'alexscaves:unrefined_waste' },
            { chance: 0.05, item: 'alexscaves:acidic_radrock' }
        ]
    );

    // 5. 未嬗变粪化石矿床
    addMineralMix(
        'untransmuted_coprolith_deposit',
        10,
        0.08,
        [
            { chance: 1.00, item: 'alexscaves:coprolith' }
        ],
        [
            { chance: 0.80, item: 'minecraft:deepslate' },
            { chance: 0.10, item: 'minecraft:diorite' },
            { chance: 0.10, item: 'create:limestone' }
        ]
    );

    // 6. 未嬗变石灰岩矿床
    addMineralMix(
        'untransmuted_limestone_deposit',
        9,
        0.08,
        [
            { chance: 1.00, item: 'alexscaves:limestone' }
        ],
        [
            { chance: 0.40, item: 'minecraft:packed_mud' },
            { chance: 0.40, item: 'minecraft:coarse_dirt' },
            { chance: 0.066667, item: 'alexscaves:flood_basalt' },
            { chance: 0.066667, item: 'create:limestone' },
            { chance: 0.066666, item: 'minecraft:tuff' }
        ]
    );

    // 7. 未嬗变渊海石矿床
    addMineralMix(
        'untransmuted_abyssmarine_deposit',
        8,
        0.10,
        [
            { chance: 1.00, item: 'alexscaves:abyssmarine' }
        ],
        [
            { chance: 0.70, item: 'minecraft:deepslate' },
            { chance: 0.05, item: 'alexscaves:smooth_bone' },
            { chance: 0.20, item: 'alexscaves:muck' },
            { chance: 0.05, item: 'minecraft:bone_block' }
        ]
    );

    // 8. 未嬗变充能方铅岩矿床（特例）
    // 三种充能方铅岩作为主产物；紧实方铅岩和普通方铅岩作为尾岩。
    addMineralMix(
        'untransmuted_energized_galena_deposit',
        8,
        0.12,
        [
            { chance: 0.34, item: 'alexscaves:energized_galena_neutral' },
            { chance: 0.33, item: 'alexscaves:energized_galena_azure' },
            { chance: 0.33, item: 'alexscaves:energized_galena_scarlet' }
        ],
        [
            { chance: 0.60, item: 'alexscaves:packed_galena' },
            { chance: 0.40, item: 'alexscaves:galena' }
        ]
    );


    // 10. 未嬗变冰霜姜饼矿床
    // 恢复原有姜饼块 / 面团块 / 香草糖霜，同时加入巧克力块、蛋糕层和威化饼干块。
    // 原 2:5:2 的糖果洞穴基底比例缩放至 70%，新增三类各占 10%。
    addMineralMix(
        'untransmuted_frosted_gingerbread_deposit',
        8,
        0.10,
        [
            { chance: 1.00, item: 'alexscaves:frosted_gingerbread_block' }
        ],
        [
            { chance: 0.155556, item: 'alexscaves:gingerbread_block' },
            { chance: 0.388888, item: 'alexscaves:dough_block' },
            { chance: 0.155556, item: 'alexscaves:block_of_vanilla_frosting' },
            { chance: 0.10, item: 'alexscaves:block_of_chocolate' },
            { chance: 0.10, item: 'alexscaves:cake_layer' },
            { chance: 0.10, item: 'alexscaves:wafer_cookie_block' }
        ]
    );

    // =========================================================================
    // B. Alex's Caves 主题矿床
    // =========================================================================

    // 11. 蛋糕矿脉
    // 矿物：五色明胶 + 三种冰淇淋球。
    // 岩石：面团块占 60%，其余巧克力块 / 蛋糕层 / 两种糖霜块各占 10%。
    addMineralMix(
        'alexscaves_cake_deposit',
        8,
        0.08,
        [
            { chance: 0.125, item: 'alexscaves:gelatin_green' },
            { chance: 0.125, item: 'alexscaves:gelatin_yellow' },
            { chance: 0.125, item: 'alexscaves:gelatin_blue' },
            { chance: 0.125, item: 'alexscaves:gelatin_pink' },
            { chance: 0.125, item: 'alexscaves:gelatin_red' },
            { chance: 0.125, item: 'alexscaves:vanilla_ice_cream_scoop' },
            { chance: 0.125, item: 'alexscaves:chocolate_ice_cream_scoop' },
            { chance: 0.125, item: 'alexscaves:sweetberry_ice_cream_scoop' }
        ],
        [
            { chance: 0.60, item: 'alexscaves:dough_block' },
            { chance: 0.10, item: 'alexscaves:block_of_chocolate' },
            { chance: 0.10, item: 'alexscaves:cake_layer' },
            { chance: 0.10, item: 'alexscaves:block_of_frosting' },
            { chance: 0.10, item: 'alexscaves:block_of_vanilla_frosting' }
        ]
    );

    // 12. 饼干矿脉
    // 矿物：焦糖 / 姜饼碎屑 / 薄荷粉 / 巨型甜浆果。
    // 岩石：面团块占 60%，其余甘草根 / 饼干块 / 威化饼干块 / 两种糖霜块各占 8%。
    addMineralMix(
        'alexscaves_cookie_deposit',
        8,
        0.08,
        [
            { chance: 0.25, item: 'alexscaves:caramel' },
            { chance: 0.25, item: 'alexscaves:gingerbread_crumbs' },
            { chance: 0.25, item: 'alexscaves:peppermint_powder' },
            { chance: 0.25, item: 'alexscaves:giant_sweetberry' }
        ],
        [
            { chance: 0.08, item: 'alexscaves:licoroot' },
            { chance: 0.60, item: 'alexscaves:dough_block' },
            { chance: 0.08, item: 'alexscaves:cookie_block' },
            { chance: 0.08, item: 'alexscaves:wafer_cookie_block' },
            { chance: 0.08, item: 'alexscaves:block_of_frosting' },
            { chance: 0.08, item: 'alexscaves:block_of_vanilla_frosting' }
        ]
    );

    // 13. 异寂空谷矿脉
    // 矿物：鸟粪 / 飞蛾粉 / 鸟粪石红石矿 / 粪化石煤矿，并有 5% 腐蚀兽牙齿。
    // 岩石：鸟粪石 / 粪化石各占 40%，鸟粪块 / 荆木各占 10%。
    addMineralMix(
        'alexscaves_forlorn_hollows_deposit',
        8,
        0.08,
        [
            { chance: 0.2375, item: 'alexscaves:guano' },
            { chance: 0.2375, item: 'alexscaves:moth_dust' },
            { chance: 0.2375, item: 'alexscaves:guanostone_redstone_ore' },
            { chance: 0.2375, item: 'alexscaves:coprolith_coal_ore' },
            { chance: 0.05, item: 'alexscaves:corrodent_teeth' }
        ],
        [
            { chance: 0.10, item: 'alexscaves:guano_block' },
            { chance: 0.10, item: 'alexscaves:thornwood_wood' },
            { chance: 0.40, item: 'alexscaves:guanostone' },
            { chance: 0.40, item: 'alexscaves:coprolith' }
        ]
    );

    // 14. 渊海陷窟矿脉
    // 矿物：海洋雪 60% / 海玻璃碎片 25% / 贻贝 10%，珍珠与生物荧光物各 2%，深水炸弹 1%。
    // 岩石：淤泥 / 渊海石各 40%，骨块 / 光滑骨块各 10%。
    addMineralMix(
        'alexscaves_abyssal_chasm_deposit',
        8,
        0.10,
        [
            { chance: 0.60, item: 'alexscaves:marine_snow' },
            { chance: 0.25, item: 'alexscaves:sea_glass_shards' },
            { chance: 0.02, item: 'alexscaves:pearl' },
            { chance: 0.02, item: 'alexscaves:bioluminesscence' },
            { chance: 0.10, item: 'alexscaves:mussel' },
            { chance: 0.01, item: 'alexscaves:depth_charge' }
        ],
        [
            { chance: 0.40, item: 'alexscaves:muck' },
            { chance: 0.40, item: 'alexscaves:abyssmarine' },
            { chance: 0.10, item: 'minecraft:bone_block' },
            { chance: 0.10, item: 'alexscaves:smooth_bone' }
        ]
    );


    // 15. 毒化洞穴矿床
    // 矿物：铀碎片 / 铀 / 硫磺粉 / 毒性糊状物 / 辐射石铀矿 / 硫磺。
    // 岩石：辐射石 / 金属屑 / 未精炼废料 / 酸性辐射石。
    // 铀与硫相关产物占主要份额，毒性糊状物作为较低概率的高价值副产物。
    addMineralMix(
        'alexscaves_toxic_caves_deposit',
        8,
        0.10,
        [
            { chance: 0.22, item: 'alexscaves:uranium_shard' },
            { chance: 0.10, item: 'alexscaves:uranium' },
            { chance: 0.20, item: 'alexscaves:sulfur_dust' },
            { chance: 0.12, item: 'alexscaves:toxic_paste' },
            { chance: 0.16, item: 'alexscaves:radrock_uranium_ore' },
            { chance: 0.20, item: 'alexscaves:sulfur' }
        ],
        [
            { chance: 0.25, item: 'alexscaves:radrock' },
            { chance: 0.25, item: 'alexscaves:metal_swarf' },
            { chance: 0.25, item: 'alexscaves:unrefined_waste' },
            { chance: 0.25, item: 'alexscaves:acidic_radrock' }
        ]
    );

    // 16. 破败遗迹矿床
    // 矿物：废金属 / 废金属板 / 钢筋 / 金属脚手架，以及极低概率的远古残骸。
    // 岩石：深板岩圆石占 80%，其余四种锈蚀金属构件按原比例平分剩余 20%。
    addMineralMix(
        'alexscaves_ruined_relics_deposit',
        8,
        0.12,
        [
            { chance: 0.32, item: 'alexscaves:scrap_metal' },
            { chance: 0.22, item: 'alexscaves:scrap_metal_plate' },
            { chance: 0.25, item: 'alexscaves:metal_rebar' },
            { chance: 0.20, item: 'alexscaves:metal_scaffolding' },
            { chance: 0.01, item: 'minecraft:ancient_debris' }
        ],
        [
            { chance: 0.80, item: 'minecraft:cobbled_deepslate' },
            { chance: 0.05, item: 'alexscaves:rusty_scrap_metal' },
            { chance: 0.05, item: 'alexscaves:rusty_scrap_metal_plate' },
            { chance: 0.05, item: 'alexscaves:rusty_rebar' },
            { chance: 0.05, item: 'alexscaves:rusty_scaffolding' }
        ]
    );

    // 17. 远古洞穴矿脉
    // 矿物：皮温树液 / 琥珀 / 琥珀奇珍 / 琥珀溶液 / 恐龙肉排。
    // 岩石：石灰岩 65%，煤炭块 5%，皮温木 / 洪流玄武岩各 15%。
    // amber_curiosity 作为稀有产物，概率明显低于其它主产物。
    addMineralMix(
        'alexscaves_primordial_caves_deposit',
        8,
        0.10,
        [
            { chance: 0.22, item: 'alexscaves:pewen_sap' },
            { chance: 0.28, item: 'alexscaves:amber' },
            { chance: 0.08, item: 'alexscaves:amber_curiosity' },
            { chance: 0.22, item: 'alexscaves:ambersol' },
            { chance: 0.20, item: 'alexscaves:dinosaur_chop' }
        ],
        [
            { chance: 0.05, item: 'minecraft:coal_block' },
            { chance: 0.15, item: 'alexscaves:pewen_wood' },
            { chance: 0.15, item: 'alexscaves:flood_basalt' },
            { chance: 0.65, item: 'alexscaves:limestone' }
        ]
    );

    // 18. 磁场洞穴矿脉
    // 矿物：方铅岩铁矿 / 中性充能方铅岩 / 赤色钕柱 / 青色钕柱。
    // 设计要求：energized_galena_neutral 与 galena_iron_ore 为高概率主产物。
    // 岩石：方铅岩 60%，金属屑 20%，致密方铅岩 10%，青/赤充能方铅岩各 5%。
    addMineralMix(
        'alexscaves_magnetic_caves_deposit',
        8,
        0.09,
        [
            { chance: 0.35, item: 'alexscaves:galena_iron_ore' },
            { chance: 0.35, item: 'alexscaves:energized_galena_neutral' },
            { chance: 0.15, item: 'alexscaves:scarlet_neodymium_pillar' },
            { chance: 0.15, item: 'alexscaves:azure_neodymium_pillar' }
        ],
        [
            { chance: 0.10, item: 'alexscaves:packed_galena' },
            { chance: 0.20, item: 'alexscaves:metal_swarf' },
            { chance: 0.60, item: 'alexscaves:galena' },
            { chance: 0.05, item: 'alexscaves:energized_galena_azure' },
            { chance: 0.05, item: 'alexscaves:energized_galena_scarlet' }
        ]
    );

    // 19. 磁力采石场废墟矿脉
    // 矿物：Tesla Bulb / Ferrouslime Ball / Telecore / Notor Gizmo / Heart of Iron / Metal Swarf。
    // metal_swarf 占 60%，ferrouslime_ball 占 20%；其余四种稀有磁力科技产物各占 5%。
    // 岩石：致密方铅岩 60%，金属屑 30%，废金属 / 废金属板 / 钢筋 / 金属脚手架各 2.5%。
    addMineralMix(
        'alexscaves_magnetic_quarry_ruins_deposit',
        8,
        0.12,
        [
            { chance: 0.05, item: 'alexscaves:tesla_bulb' },
            { chance: 0.20, item: 'alexscaves:ferrouslime_ball' },
            { chance: 0.05, item: 'alexscaves:telecore' },
            { chance: 0.05, item: 'alexscaves:notor_gizmo' },
            { chance: 0.05, item: 'alexscaves:heart_of_iron' },
            { chance: 0.60, item: 'alexscaves:metal_swarf' }
        ],
        [
            { chance: 0.025, item: 'alexscaves:scrap_metal' },
            { chance: 0.025, item: 'alexscaves:scrap_metal_plate' },
            { chance: 0.025, item: 'alexscaves:metal_rebar' },
            { chance: 0.025, item: 'alexscaves:metal_scaffolding' },
            { chance: 0.30, item: 'alexscaves:metal_swarf' },
            { chance: 0.60, item: 'alexscaves:packed_galena' }
        ]
    );

    // 20. 孢子感染区遗迹矿脉
    // 矿物：大量真菌组织与生物质。
    // fungal_bonemeal 占 40%，biomass 与 biomass_bacon 各占 20%；
    // 其余 20% 由 17 种真菌组织均分。原先重复的 spike 修正为缺失的 shield_fragment。
    // 岩石：infested_deepslate 固定占 90%，其余五种生物质岩各占 2%。
    addMineralMix(
        'spore_infected_ruins_deposit',
        8,
        0.15,
        [
            { chance: 0.0117647, item: 'spore:armor_fragment' },
            { chance: 0.0117647, item: 'spore:claw_fragment' },
            { chance: 0.0117647, item: 'spore:mutated_heart' },
            { chance: 0.0117647, item: 'spore:mutated_fiber' },
            { chance: 0.0117647, item: 'spore:wing_membrane' },
            { chance: 0.0117647, item: 'spore:spine_fragment' },
            { chance: 0.0117647, item: 'spore:nerves' },
            { chance: 0.0117647, item: 'spore:cerebrum' },
            { chance: 0.0117647, item: 'spore:alveolic_sack' },
            { chance: 0.0117647, item: 'spore:altered_spleen' },
            { chance: 0.0117647, item: 'spore:corrosive_sack' },
            { chance: 0.0117647, item: 'spore:organoid_membrane' },
            { chance: 0.0117647, item: 'spore:tendons' },
            { chance: 0.0117647, item: 'spore:innards' },
            { chance: 0.0117647, item: 'spore:fang' },
            { chance: 0.0117647, item: 'spore:spike' },
            { chance: 0.0117648, item: 'spore:shield_fragment' },
            { chance: 0.40, item: 'spore:fungal_bonemeal' },
            { chance: 0.20, item: 'spore:biomass' },
            { chance: 0.20, item: 'spore:biomass_bacon' }
        ],
        [
            { chance: 0.90, item: 'spore:infested_deepslate' },
            { chance: 0.02, item: 'spore:calcified_biomass_block' },
            { chance: 0.02, item: 'spore:sicken_biomass_block' },
            { chance: 0.02, item: 'spore:gastric_biomass_block' },
            { chance: 0.02, item: 'spore:biomass_block' },
            { chance: 0.02, item: 'spore:rooted_biomass' }
        ]
    );


    // 21. 紫水晶萤石洞矿脉
    // 矿物：萤石晶体 / 萤石粉 / 萤石粉尘类发光矿物 / 紫水晶碎片 / 孢子紫水晶粉；
    // budding_amethyst 仅 1%，作为极低概率完整生长母岩产物。
    // 岩石：紫水晶块 5% / 平滑玄武岩 75% / 方解石 20%。
    addMineralMix(
        'amethyst_fluorite_cavern_deposit',
        8,
        0.10,
        [
            { chance: 0.24, item: 'mekanism:fluorite_gem' },
            { chance: 0.20, item: 'mekanism:dust_fluorite' },
            { chance: 0.20, item: 'minecraft:glowstone_dust' },
            { chance: 0.20, item: 'minecraft:amethyst_shard' },
            { chance: 0.15, item: 'spore:amethyst_dust' },
            { chance: 0.01, item: 'minecraft:budding_amethyst' }
        ],
        [
            { chance: 0.05, item: 'minecraft:amethyst_block' },
            { chance: 0.75, item: 'minecraft:smooth_basalt' },
            { chance: 0.20, item: 'minecraft:calcite' }
        ]
    );


    // =========================================================================
    // C. Create 彩色岩层与古城残骸矿床
    // =========================================================================

    // 普通彩色岩层：主体彩岩 60%，Scoria 30%，Scorchia 10%。
    // 四种普通矿床使用相同尾岩：Deepslate 60% / Create Limestone 20% / Tuff 20%。
    const createColorSpoils = [
        { chance: 0.60, item: 'minecraft:deepslate' },
        { chance: 0.20, item: 'create:limestone' },
        { chance: 0.20, item: 'minecraft:tuff' }
    ];

    [
        ['create_crimsite_deposit', 'create:crimsite'],
        ['create_veridium_deposit', 'create:veridium'],
        ['create_asurine_deposit', 'create:asurine'],
        ['create_ochrum_deposit', 'create:ochrum']
    ].forEach(entry => {
        addMineralMix(
            entry[0],
            8,
            0.08,
            [
                { chance: 0.60, item: entry[1] },
                { chance: 0.30, item: 'create:scoria' },
                { chance: 0.10, item: 'create:scorchia' }
            ],
            createColorSpoils
        );
    });

    // 富集彩色岩层：主体彩岩 80%，对应深层矿石 19%，对应粗矿块 1%。
    // 不再出现 Scoria / Scorchia；尾岩仍沿用普通彩岩矿床。
    const enrichedCreateDeposits = [
        {
            id: 'enriched_ochrum_deposit',
            rock: 'create:ochrum',
            ore: 'minecraft:deepslate_gold_ore',
            rawBlock: 'minecraft:raw_gold_block'
        },
        {
            id: 'enriched_asurine_deposit',
            rock: 'create:asurine',
            ore: 'create:deepslate_zinc_ore',
            rawBlock: 'create:raw_zinc_block'
        },
        {
            id: 'enriched_veridium_deposit',
            rock: 'create:veridium',
            ore: 'minecraft:deepslate_copper_ore',
            rawBlock: 'minecraft:raw_copper_block'
        },
        {
            id: 'enriched_crimsite_deposit',
            rock: 'create:crimsite',
            ore: 'alexscaves:galena_iron_ore',
            rawBlock: 'minecraft:raw_iron_block'
        }
    ];

    enrichedCreateDeposits.forEach(entry => {
        addMineralMix(
            entry.id,
            4,
            0.12,
            [
                { chance: 0.80, item: entry.rock },
                { chance: 0.19, item: entry.ore },
                { chance: 0.01, item: entry.rawBlock }
            ],
            createColorSpoils
        );
    });

    // 古城残骸矿床：Sculk 为绝对主体，五种古城/幽匿功能方块各 1%。
    // 尾岩以 Cobbled Deepslate 为主，其余四种深板岩遗迹方块各占 5%。
    addMineralMix(
        'ancient_city_ruins_deposit',
        5,
        0.15,
        [
            { chance: 0.95, item: 'minecraft:sculk' },
            { chance: 0.01, item: 'minecraft:sculk_catalyst' },
            { chance: 0.01, item: 'minecraft:sculk_shrieker' },
            { chance: 0.01, item: 'minecraft:sculk_sensor' },
            { chance: 0.01, item: 'minecraft:reinforced_deepslate' },
            { chance: 0.01, item: 'minecraft:deepslate_bricks' }
        ],
        [
            { chance: 0.05, item: 'minecraft:polished_deepslate' },
            { chance: 0.05, item: 'minecraft:cracked_deepslate_tiles' },
            { chance: 0.05, item: 'minecraft:cracked_deepslate_bricks' },
            { chance: 0.05, item: 'minecraft:infested_deepslate' },
            { chance: 0.80, item: 'minecraft:cobbled_deepslate' }
        ]
    );

    // IE 原版及其它数据包提供的 mineral_mix 也应用同一出矿率区间。
    // save() 会通知 KubeJS 使用修改后的原始 JSON 重新构建配方。
    event.forEachRecipe({ type: 'immersiveengineering:mineral_mix' }, recipe => {
        const failChanceElement = recipe.json.get('fail_chance');
        const currentFailChance = failChanceElement === null ? 0 : failChanceElement.getAsDouble();
        const balancedFailChance = Math.min(
            Math.max(currentFailChance, UDSD_IE_MINERAL_SPOIL_CHANCE_FLOOR),
            UDSD_IE_MINERAL_SPOIL_CHANCE_CEILING
        );
        if (balancedFailChance !== currentFailChance) {
            recipe.json.add(
                'fail_chance',
                JsonParser.parseString(String(balancedFailChance))
            );
            recipe.save();
        }
    });

});
