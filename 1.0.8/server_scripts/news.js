// priority: 0

// [局部定义] 引入 BlockPos 防止冲突
const BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
const AABB = Java.loadClass('net.minecraft.world.phys.AABB'); // 新增 AABB 用于范围扫描

// ==========================================
//             配置：战利品与怪物
// ==========================================

const MILITARY_LOOT = [
    ['alexscaves:uranium', 24], ['alexscaves:sulfur_dust', 24], 
    ['alexscaves:toxic_paste', 24], ['alexscaves:marine_snow', 24], ['alexscaves:bioluminesscence', 24],
    ['alexscaves:pearl', 12], ['alexscaves:sea_glass_shards', 24], ['alexscaves:floater', 24],
    ['alexscaves:depth_charge', 24], ['alexscaves:guano', 24], ['alexscaves:moth_dust', 24],
    ['alexscaves:dark_tatters', 4], ['alexscaves:occult_gem', 4], ['alexscaves:pure_darkness', 4],
    ['alexscaves:peppermint_powder', 24], ['alexscaves:sweet_tooth', 4], ['fluxnetworks:flux_core', 2],
    ['minecraft:diamond', 12], ['alexscaves:tesla_bulb', 4], ['alexscaves:notor_gizmo', 8],
    ['alexscaves:holocoder', 1], ['alexscaves:telecore', 12], ['alexscaves:pewen_sap', 24],
    ['alexscaves:pine_nuts', 12], ['alexscaves:tree_star', 12], ['alexscaves:ancient_sapling', 12],
    ['alexscaves:pewen_sapling', 12], ['alexscaves:raw_scarlet_neodymium', 24], ['alexscaves:raw_azure_neodymium', 24],
    ['minecraft:blaze_rod', 24], ['minecraft:ender_pearl', 24], ['createbigcannons:powder_charge', 12],
    ['createbigcannons:he_shell', 4], ['createbigcannons:ap_shell', 4], ['createbigcannons:shrapnel_shell', 4], 
    ['createbigcannons:drop_mortar_shell', 4], ['createbigcannons:ap_shot', 4], ['createbigcannons:congealed_nitro', 24], 
    ['minecraft:netherite_scrap', 2], ['minecraft:golden_apple', 2], ['mekanism:alloy_infused', 24],
    ['mekanism:alloy_reinforced', 12], ['mekanism:alloy_atomic', 8], ['mekanism:ingot_refined_obsidian', 4],
    ['immersiveengineering:ingot_steel', 16], ['immersiveengineering:component_steel', 8], 
    ['superbwarfare:common_material_pack', 2], ['superbwarfare:rare_material_pack', 1], ['superbwarfare:epic_material_pack', 1],
    ['superbwarfare:medium_armament_module', 1], ['superbwarfare:light_armament_module', 1], ['create:brass_ingot', 16],
    ['create:polished_rose_quartz', 8], ['create:precision_mechanism', 4], 
    ['create:electron_tube', 8], ['alexscaves:azure_neodymium_ingot', 8], ['alexscaves:scarlet_neodymium_ingot', 8],
    ['alexscaves:polymer_plate', 8], ['alexscaves:green_soylent', 8], ['alexscaves:radon_bottle', 8],
    ['alexscaves:fissile_core', 1], ['alexscaves:slam', 8], ['create:andesite_alloy', 24],
    ['createadditionallogistics:lazy_shaft', 24], ['createadditionallogistics:lazy_cogwheel', 24], ['createadditionallogistics:lazy_large_cogwheel', 24],
    ['alexscaves:hazmat_block', 24], ['spore:container', 1], ['spore:scanner', 1], ['spore:gas_mask', 1]
    
    // 清理了重复项，并限制为 24
    ['alexscaves:cinder_brick', 24],
    ['createbigcannons:machine_gun_round', 24],
    ['minecraft:gunpowder', 24],

    ['alexscaves:charred_remnant', 16], ['alexscaves:uranium_rod', 4], ['alexscaves:sundae', 4], 
    ['alexscaves:corrodent_teeth', 8], ['alexscaves:totem_of_possession', 1], ['alexscaves:darkened_apple', 4], 
    ['alexscaves:magic_conch', 1], ['alexscaves:sea_staff', 1], ['alexscaves:immortal_embryo', 1], 
    ['alexscaves:amber_curiosity', 1], ['alexscaves:ominous_catalyst', 1], ['alexscaves:tectonic_shard', 8], 
    ['alexscaves:extinction_spear', 1], ['create_connected:empty_fan_catalyst', 1],

    ['immersiveengineering:duroplast', 24], ['immersiveengineering:insulating_glass', 24],
    
    ['create:andesite_casing', 24], ['create:copper_casing', 24], ['create:railway_casing', 24],
    ['immersiveengineering:coil_lv', 24], ['immersiveengineering:light_engineering', 24], ['immersiveengineering:radiator', 24],

    ['create:brass_casing', 16],
    ['immersiveengineering:coil_mv', 16], ['immersiveengineering:rs_engineering', 16], ['immersiveengineering:generator', 16],

    ['mekanism:steel_casing', 8],
    ['immersiveengineering:coil_hv', 8], ['immersiveengineering:heavy_engineering', 8],

    ['create:blaze_cake', 8], ['create:honeyed_apple', 16], ['create:builders_tea', 16], 
    ['create:bar_of_chocolate', 16], ['alexscaves:dinosaur_chop', 16],
    
    ['immersiveengineering:component_iron', 16], ['immersiveengineering:component_electronic', 16], 
    ['immersiveengineering:component_electronic_adv', 8],
    ['mekanism:basic_control_circuit', 16], ['mekanism:advanced_control_circuit', 8], 
    ['mekanism:elite_control_circuit', 4], ['mekanism:ultimate_control_circuit', 2],
    ['mekanism:enriched_tin', 24], ['mekanism:enriched_carbon', 24], ['mekanism:enriched_redstone', 24], 
    ['mekanism:enriched_gold', 24], ['mekanism:enriched_diamond', 16], ['mekanism:enriched_refined_obsidian', 8],

    ['superbwarfare:handgun_ammo_box', 8], ['superbwarfare:rifle_ammo_box', 8], 
    ['superbwarfare:sniper_ammo_box', 8], ['superbwarfare:shotgun_ammo_box', 8],
    ['superbwarfare:heavy_ammo', 24],

    ['superbwarfare:hand_grenade', 3], ['superbwarfare:rgo_grenade', 3], 
    ['superbwarfare:m18_smoke_grenade', 5],

    ['superbwarfare:grenade_40mm', 6], ['superbwarfare:mortar_shell', 6],
    ['superbwarfare:small_shell', 24],
    ['superbwarfare:he_5_inches', 5], ['superbwarfare:ap_5_inches', 5], 
    ['superbwarfare:cm_5_inches', 5], ['superbwarfare:gs_5_inches', 5],

    ['superbwarfare:rpg_rocket_standard', 3], ['superbwarfare:rpg_rocket_tbg', 3],
    ['superbwarfare:small_rocket', 16],
    ['superbwarfare:medium_rocket_ap', 4], ['superbwarfare:medium_rocket_he', 4], ['superbwarfare:medium_rocket_cm', 4],
    ['superbwarfare:javelin_missile', 4],
    ['superbwarfare:medium_anti_air_missile', 4], ['superbwarfare:medium_anti_ground_missile', 4],

    ['superbwarfare:claymore_mine', 3], ['superbwarfare:tm_62', 2], 
    ['superbwarfare:ptkm_1r', 2], ['superbwarfare:blu_43_mine', 4],
    ['superbwarfare:swarm_drone', 3], ['superbwarfare:medium_aerial_bomb', 2]
];

const HORDE_MOBS = [
    'spore:inf_human',
    'spore:inf_villager',
    'spore:slasher',
    'spore:volatiles',
    'spore:knight'
];

// ==========================================
//             文案配置
// ==========================================

const GREETINGS = [
    "早上好，探索者们。联合指挥部向你们致意。",
    "醒醒，幸存者们。新的一天开始了，请检查你们的氧气过滤器。",
    "全体注意，这里是联合广播频道。太阳照常升起，我们依然活着。",
    "早安，幸存者。指挥部今日为您带来最新简报。",
    "致所有定居点：这是每日例行广播。保持警惕，保持理智。",
    "日安，前线人员。愿今日的阳光能穿透孢子云层。"
];

const NEWS_PAPER = {
    positive: [
        "【燃烧室改造】后勤部大发现：给‘烈焰人燃烧室’插上‘吸管’后，它竟然学会了喝油！现在你可以直接喂食液态燃料了。",
        "【物资回收】后勤部大喜讯：别把‘富铁史莱姆球’当垃圾扔了！把它扔进工业设备里提炼，那里面蕴含的金属含量比原矿还高，简直是行走的矿脉！",
        "【防御升级】防卫部新玩具：‘FuMO25火控雷达’已上线。开启‘制导模式’后，它能指引你的防御塔自动集火那些原本打不到的敌人。",
        "【单兵机动】特种战术教学：踩上‘弹射台’时按住SHIFT键，它不会把你射向高空，而是会向你视线方向进行一段极速突进（二段跳）。",
        "【骑兵训练】训兽师提示：想要驾驭‘口香糖蠕虫’？必须双持两把钩索同时命中！只挂一根绳子你就是个被拖着跑的行李。",
        "【重工奇迹】矿业部震撼发布：‘斗轮式挖掘机’是工业皇冠上的明珠！全速运转时每18秒就能旋转一圈，从地底榨取数以万计的矿石。",
        "【资源循环】回收中心提示：别把战场上捡来的破烂铠甲扔了！把它们扔进‘电弧炉’，你能重新提炼出铁锭和钢锭。这是变废为宝的终极手段。",
        "【冶炼提速】钢铁厂秘籍：觉得炼钢太慢？给你的‘改良高炉’两侧装上‘高炉预热器’吧！每台预热器能让冶炼速度翻倍，而耗电仅需32RF/t。",
        "【寻物专家】侦察队新装备：找不到家里那个该死的机器藏哪了？试试‘共振侦测器’。喂它一张纸，它能扫描并加载周围5x5个区块，并用粒子特效把目标标出来。",
        "【能源革新】电力部通告：‘无线充电站’现已投入使用。它能为半径8格内的所有载具和炮塔供电，甚至兼容机械动力的FE能源。",
        "【武器强化】还在用白板枪？去古城寻找‘古代处理器’吧！配合‘枪械重塑台’，你可以给爱枪加装伤害、功能和子弹模组。",
        "【外交成果】深海联络处确认：与深潜者保持高‘好感度’是值得的。只要交易足够多的珍珠，它们就会从敌人变成协助你战斗的盟友。",
        "【后勤优化】‘卓越物品接口’是自动化防线的救星。配合H/PJ-11近防炮，它能以惊人的速度瞬间填满弹药箱。",
        "【冶金前沿】实验室重大突破：不要满足于简单的水洗！将‘磁化金属沙’先进行高温烧结，再使用酸液清洗，可以析出比普通水洗更珍贵的稀有矿物颗粒！这是产量翻倍的秘密！",
        "【意外之财】勘探队报告：磁场洞穴简直是宝库。只要带够了武器去猎杀富铁史莱姆与各类机兵，我们甚至不需要挖矿就能维持基地的钢铁与电路设备消耗。",
        "【骑兵训练】糖果层侦察队发现：单手用钩索钩住‘口香糖蠕虫’只能被它拖着跑，但如果你‘双持钩索’，就能像骑马一样完全控制它的方向！",
        "【外交突破】深海联络站报告：通过向‘深潜者’投喂珍珠，我们成功建立了贸易关系。保持良好的声誉，它们甚至会协助我们战斗。",
        "【铸造工艺】为了节省昂贵的焊枪燃料，总工程师建议：在浇筑火炮时，请务必将炮闩、复进簧和炮管模具连在一起，进行‘一体成型’浇筑！",
        "【机炮维护】如果你的基地断电了，别慌。用扳手右键机炮的‘炮闩’，可以呼出手动摇把。虽然摇起来很累，但总比被怪物吃掉好。",
        "【战术机动】口香糖蠕虫骑士团提示：骑乘蠕虫时按下空格跳跃，它张开的大嘴能对撞到的敌人造成巨额伤害。这是最好的生物载具。",
        "【隐秘行动】特种部队技巧：用扳手右键机炮的炮口，可以安装或拆除‘消焰器’。在夜间突袭时，这一步至关重要。",
        "【能源革新】农业部捷报：发酵出的‘生物乙醇’是烈焰人的最爱！一桶乙醇能提供整整4分钟的超级加热，比种子油持久四倍！",
        "【火炮工艺】重工部提示：组装多层炮管其实有迹可循。就像套娃一样，你需要按照‘加小->小->中->大->加大’的顺序一层层叠加管层。",
        "【精密加工】钻孔车间以此为荣：经过大量计算，我们发现钻孔时间遵循 y=164/x 的函数关系。简单来说，把炮管转得越快，钻孔就越快完工！",
        "【铸造指南】铸造厂老工人的经验：虽然配方表上写着精确数值，但实际浇筑‘青铜’或‘铸铁’时，请务必多准备一点点金属液，否则模具填不满。",
        "【军事简报】昨日夜间行动大获全胜！第3机动队成功摧毁了一个位于北部的巨型孵化囊，区域威胁等级大幅下降。",
        "【科研突破】实验室传出好消息：首席生物学家发现了一种抑制真菌活性的声波频率，虽然尚未量产，但这极大地鼓舞了士气。",
        "【资源通报】我们新研发远程无人机在废弃工业区发现了未受污染的战前储备库，同类无人机在标定炮击时也表现出色。",
        "【农业报告】地下水培农场的改良园艺玻璃罩喜获丰收，配给标准今日临时上调，请各位尽情享用。",
        "【定居点指南】工程部提示：只有包含超过 10 台工业机器的区域才会被卫星认定为“有效定居点”。并获取物资空投。",
        "【生存策略】指挥部建议：尽量将机器集中放置。这样能减少防御半径，定居点侦测卫星也能更准确的记录坐标并投放补给。",
        "【空投情报】后勤部确认：最近的物资空投箱内含有高价值的“疫苗”和“电路板”，请收到信号的幸存者务必回收。",
        "【生物研究】解剖报告显示：使用火焰类武器（如打火石、火焰附加剑）对付部分孢子生物有奇效，高温能有效破坏真菌细胞壁。",
        "【生物研究】实验室表明，低温仍然是对抗孢子生物的最佳途径。CDU（急冻分配装置）可以清除大范围的感染，但是可能会导致区域冰河世纪。",
        "【防护建议】医疗部重申：普通的铁甲无法阻挡空气传播的孢子毒素。请务必制作全封闭的面罩再进入高感染区。",
        "【战斗技巧】遭遇‘Slasher’时请保持距离，它们的利爪能造成流血效果且将你拉到近处。盾牌是你在巷战中存活的关键。",
        "【感染处理】如果你不幸被感染且无法幸存，请找到合适的位置后自行了断，以防止你的感染体对他人造成麻烦。",
        "【防御构筑】沙袋和各类水泥砖就可以构建简单的防爆防线，钢制装甲则可以提供足以抵抗灾难级生物的抗性。",
        "【Mekanism向导】初期电力不足？‘风力发电机’是你的救星。将它放得越高，发电效率就越高，记得接好通用线缆。",
        "【冶金技术】不要直接烧矿！制造一台‘富集仓（Enrichment Chamber）’可以将矿石产出翻倍。这是资源利用率的第一次飞跃。",
        "【高级材料】我们需要更强的装甲。请尽快搭建‘冶金灌注机’，利用红石、钻石粉末来强化你的铁锭和黑曜石。",
        "【数字采矿】地质勘探部推荐：‘数字采矿机’是获取稀有矿物的终极手段。记得设置过滤器，只挖你需要的，别把石头都挖回来了。",
        "【地质勘探】地质勘探部情报：部分磁力异常的区域产生了新的特殊矿物，可用于增产高质量合金与高级电气装备。",
        "【前线侦察】海洋侦察部发现使用神奇海螺可以尝试与深潜者建立联系。左手持有海螺，右手持有深海寿司时可以消耗食物与深潜者换取前人遗留在海底的机械设备。",
        "【前线侦察】洞穴侦察部情报，使用控心图腾可以联系地底异教徒。虽然他们不很友善，但是却允许你在持有控心图腾和午餐肉的时候用午餐肉换取战斗装备。",
        "【IE入门】一切的起点是‘焦炉’。你需要大量的杂酚油来制作防腐木，而防腐木是搭建大型多方块结构的基础。",
        "【电力规划】高压线缆（HV）虽然传输量大，但触之即死。请务必将其架设在空中，或者……",
        "【资源获取】还在手动挖矿？制造一台‘斗轮挖掘机’吧！它能从地壳深处挖掘出肉眼不可见的巨型矿脉。",
        "【武器研发】‘化学喷射器’是对付成群感染者的利器。装填除草剂或易燃液体，让那些真菌尝尝工业革命的怒火。",
        "【防御设备】各种炮塔是抑制感染的最佳帮手，配合CDU与静态防御设备能让你的定居点高枕无忧。",
        "【能源霸主】电力部重磅消息：‘柴油发电机’正式并网。经过对比测试，这台工业巨兽的产能远远凌驾于Mekanism（通用机械）的常规风力与热力发电机之上！这就是重工业的力量。",
        "【净化行动】前线捷报：‘急冻分配单元 (CDU)’ 是对抗感染的终极武器！只要填入冰罐，它能瞬间冻结半径39格内的一切真菌，将恐怖的感染地转化为纯净的雪原。",
        "【食品安全】后勤部推广：别让你的食物变质成菌囊！请立刻制造‘污染隔离单元 (BCU)’。这是废土上唯一能完全防止食物被真菌卷须转化的安全冰箱。",
        "【性能优化】服务器维护组：为了减少卡顿（MSPT），请将老式的传动轴换成‘懒轴’（Lazy Shaft）。特别是‘柔性懒轴’，它能直接弯曲连接，从此告别繁琐的齿轮箱！",
        "【生物科研】实验室突破：通过‘扫描仪’，我们现在能精准读取怪物的进化点数和威胁等级。扫描过的目标会带有发光效果，让它们在黑暗中无所遁形。",
        "【防御设备】机械动力的特斯拉线圈与铁丝网可以有效拦截成群的小型生物，动力锯甚至压路机也能参与据点防守。",
        "【防御设备】联合指挥部为愿意找寻并重建已被摧毁的据点的战士提供额外的报酬，且允许任何成功夺回哨站的人自由使用内部的设备与火炮。",
        "【Create讲堂】齿轮转不动了？检查你的‘应力（Stress）’。你需要使用锅炉提供动力，而不是更多的水车或风车。",
        "【Create讲堂】工程师部门表明在当前情况下建造大量水车形成大坝不是合理选择，感染体会很快损坏旋转结构且旋转结构本身会导致噪音污染（卡顿）。",
        "【自动化农业】利用‘机械收割机’，你可以建造全自动的农场。那是食物与生物质燃料的来源。",
        "【Create讲堂】将矿石扔进‘粉碎轮’可以获得额外产出。虽然噪音很大，但为了资源增产，这点耳鸣是值得的。",
        "【Create讲堂】‘烈焰人燃烧室’是蒸汽时代的引擎核心。不论是喂给她液态燃料还是固体燃料，它都会回报你超高等级的热量输出。",
        "【Create讲堂】实验性研究表明核能熔炉可以替代烈焰人燃烧室对锅炉进行供热，其每个上表面的效率等同于九个超级加热的烈焰人燃烧室。",
        "【Mekanism 能源组】警惕电磁过载！为设备加装锚定升级可防止意外断电，确保你的数字采矿机稳定运行。",
        "【Mekanism 化学部】“化学灌注机”已解锁。将钻石与氢氯酸结合，制取可持续使用的聚变燃料前驱物。",
        "【物流通告】MEK科学部门不建议使用“物流分拣器”与物流管道进行自动化，实验表明RS系统是更好的选择。",
        "【Mekanism 工业升级】“抗爆玻璃”配方已公开。此材料为聚变反应堆控制室的法定建材，可抵御极端压力冲击。",
        "【Mekanism 电力紧急通知】遭遇电力短缺？在搭建反应堆前，使用生物燃料转化乙烯会是很优秀的过渡方案。",
        "【Mekanism 科学部】科学部证明部分核裂变材料可用野外的遗迹物品代替，裂变反应堆现在不再是定居点优先事项。",
        "【Mekanism 矿物处理】科学部报告：将下界岩溶解可获得大量硫磺，此为制造火药与硫酸的关键替代途径。",
        "【安全设施】建筑部强力推广：受够了在基地里插满如繁星般的火把？一支‘巨型火把 (Mega Torch)’足以压制大范围内所有敌对生物的生成！这是大型工厂的安保基石。",
        "【环境优化】噪音管制组建议：如果你不想让蝙蝠卡在你的传送带上，或者不想让鱿鱼堵塞进水口，请安装‘恐惧之灯’。它能有效阻止中立生物的生成。",
        "【环境优化】安保小组建议：如果你不想让昨天的小猫小狗变成今天的真菌猛兽，请安装‘恐惧之灯’。它能有效阻止中立生物的生成。",
        "【战术阻断】针对‘审抚者’的斩首行动已生效。只要能在它完成7次击杀前将其消灭，就能切断通往‘菌主’和‘蜂巢思维’的进化路线。先下手为强！",
        "【Mekanism 勘探发现】地质扫描显示，主世界Y=-59层存在“氟石”矿脉，该矿物为制造抗辐射涂料的核心原料。",
        "【Mekanism 研发简报】“模块化护甲”定制系统上线。通过安装喷射包、辐射屏蔽等单元，实现单兵装备多功能化。",
        "【Mekanism 防务公告】基地外围建议部署“激光增幅器”。充能后可持续照射敌对生物，是替代火药武器的清洁防御方案。",
        "【施工神器】工程部强推：别再对着手册数格子了！‘多方块结构投影仪’能直接把蓝图投射到现实中。红色代表放错了，白色代表正确，绿色代表完工。",
        "【产能榨取】石化部捷报：一座全速运转的‘精馏塔’能将原油同时分离为柴油、汽油、润滑油和沥青。这是工业血液的心脏，虽然耗电量高达1024RF/t，但这绝对物超所值。",
        "【变废为宝】资源回收组提示：别把精馏剩下的‘沥青’当垃圾扔了！把它和水一起送进‘焦炭塔’，你能得到极高热值的石油焦，甚至还能榨出额外的含硫柴油。",
        "【勘探技巧】想要石油？先造‘震波探测器’。记得带上‘鹿弹’（Buckshot）作为发射药。对着地面开一枪，如果不显示地图，恭喜你，这块地下面有油！",
        "【Mekanism 聚变特刊】第一级聚变燃料：氘。通过电解重水获得，需在“同位素离心机”中分离提纯。",
        "【Mekanism 聚变特刊】第二级聚变燃料：氚。在聚变反应堆内通过锂中子轰击生成，分离后可直接注入燃料循环。",
        "【Create讲堂】“离合器”使用指南：接收红石信号可切断动力传输，是建造安全维修通道的必要部件。",
        "【铸造工艺】老兵的忠告：不想浪费昂贵的焊枪燃料？那就把‘炮闩’、‘复进簧’和‘炮管’摆在一起同时浇筑！一体成型才是工业美学。",
        "【机炮维护】前线急报：如果你没有庞大的应力网络，用扳手右键机炮的炮闩可以加装‘手动摇把’。虽然费手，但在停电时能救你一命。",
        "【工程技巧】钻孔机操作指南：永远从‘炮口’方向向‘炮尾’方向进刀。这样钻出来的炮管，其内部结构会自动对齐正确的射击方向。",
        "【机炮强化】隐秘情报：用扳手敲击机炮的炮口，可以打开或关闭‘消焰器’。虽然这不能增加威力，但能让你在夜战中更难被发现。",
        "【生物兵器】前线战报：穿戴全套‘活体装备’或‘血肉装备’会让你进入‘孢子共生’状态。这不仅能大幅强化你的力量与速度，还能让你在维型蜂巢思维眼中‘隐身’，大摇大摆地穿过菌群。",
        "【精神防护】心理干预组提示：维型蜂巢思维发出的灵能波会导致‘疯狂’。如果你不想被幻觉折磨，请务必佩戴‘活体头盔[重构]’，它能有效抵抗一阶段的精神污染。",
        "【废物利用】科研部发现：击杀蜂巢思维掉落的‘大脑残块’并非毫无用处。虽然它免疫爆炸，但如果你用打火石点燃它，就能激活‘Arena Tendril’并开启一场可控的实战训练。",
        "【战术优势】在‘孢子共生’状态下，你可以自由穿过那些原本坚不可摧的真菌隔膜。利用这一点，突击队可以轻松渗透进感染区的核心地带。",
        "【神兵出世】蓝冰矿场的深处藏着‘手持式低温注射器 (PCI)’。这把武器是孢子生物的噩梦，不仅能造成最高75点的真实伤害，还能切断它们与蜂巢思维的链接，让它们喊不出援兵！",
        "【医疗秘方】还在喝牛奶？‘乳袋 (Milky Sacks)’ 才是废土神药！它不仅能治愈致命的‘菌丝感染’，更是唯一能清除‘菌群凝视’标记的解药。囤积它，它是你的第二条命。",
        "【生存策略】好消息：感染者的代谢系统崩坏了。最新观察发现，现在的感染生物如果在 **30秒** 内没有尝到鲜血（获得杀戮点），就会陷入‘极度饥饿’并迅速死亡。只要你能拖住它们，它们自己就会饿死！",
        "【坚固收纳】虽然‘实验室储柜’容量不大，但它完全免疫真菌生物的破坏。当你的基地被菌毯吞没时，至少存在里面的物资是安全的。",
        "【防御部门】你可以建造机炮、榴弹炮或是迫击炮并将它们提前对准真菌出现的区域。当进攻开始时，一轮校准后的齐射能毁灭大部分敌人。"
    ],
    neutral: [
        "【模具构建】铸造厂入门：一个合格的机炮模具需要 3x3 的铸造沙围挡。先放模具，再用沙填压，最后空手右键定型。这是基本功。",
        "【生物习性】请勿在‘幽深空谷’随意插火把。光亮会吸引‘幽暗蛾’，而异教徒会抓捕这些飞蛾来召唤可怕的‘黑暗（The Dark）’。",
        "【变异观察】前线报告：感染体并非一成不变。一只普通的感染者如果存活超过5分钟并尝到鲜血，就会突变为‘进化体’。放任不管，它最终会成长为无法阻挡的怪物。",
        "【设施调试】想知道你的家是否安全？空手右键（或Shift+右键）‘巨型火把’，可以看到可视化的保护范围框。你甚至可以用染料右键它来给框换个顺眼的颜色。",
        "【历史解密】解密后的黑匣子数据显示：这场瘟疫并非自然灾害，而是古代失控的生物武器。当它闻到新鲜血液时，那个古老的集体意志便苏醒了。",
        "【饮食风险】后勤部提示：虽然用真菌材料合成的食物能提供诱人的增益Buff，但它们有极高概率导致‘菌丝感染’。除非你备好了乳袋，否则别乱吃。",
        "【副作用警告】‘孢子共生’虽然强大，但它是有代价的。寄生的盔甲每30秒就会抽取宿主的一次饥饿值。穿上这身盔甲前，请确保留够了高热量的军粮。",
        "【幻觉识别】如果你看到屏幕下方出现“你感到被监视...”的字样，或者听到不存在的恐怖音效，说明你的‘疯狂’等级已达II级。请保持冷静，那些都是假的。",
        "【挑战机制】点燃‘大脑残块’后生成的突袭挑战（Arena Tendril）没有上限。波次越往后，怪物的强度就越高。这不是过家家，请量力而行。",
        "【医疗常识】再次强调：‘疯狂’效果属于精神层面的诅咒，喝普通的牛奶桶是**无效**的！你必须食用‘乳袋 (Milky Sacks)’ 才能把理智拉回来。",
        "【铸造规范】CBC重工手册：再次强调‘一体成型’！炮闩、复进簧和炮管模具必须连在一起浇筑。分段浇筑只会逼你用昂贵的焊枪去补救。",
        "【召唤禁忌】严重警告！异教徒视力极差，如果你把‘夜行蝠’引到他们附近，他们会误以为是祭品进行仪式，从而召唤出极度危险的‘遗弃者’！",
        "【环境灾难】千万不要把‘灾厄触媒’扔进‘火山核心’！监测显示这会召唤出一头能把水变成石头的‘暝煌龙’，并让整个天空被火山灰覆盖。",
        "【工程事故】第9车间因为贪图省事堆叠了过多的模具试图一次性铸造巨炮，导致了严重的维度崩溃（崩服风险）。请务必分批作业！",
        "【钻孔悲剧】一名学徒把钻头从炮闩方向伸了进去，导致整门炮的内部结构反转。记住：钻头必须从‘炮口’往里钻！",
        "【战场标记】如果你突然发现所有怪物都疯了一样冲向你，说明你中了‘菌群凝视 (Marker)’。这不仅会让怪物对你发起集群冲锋，就连墙后的怪物都能透视看到你。",
        "【废墟探秘】侦察兵发现了传说中的‘起源实验室 (Ground Zero)’。那座蘑菇岛上的设施里虽然满是刷怪笼，但也藏着珍贵的‘生物质囊泡’和现成的BCU容器。",
        "【武器机制】PCI 注射器强归强，但它是吃‘冰罐’的。每罐燃料只够它全功率开火几次。没有燃料时，它连普通的铁剑都不如。",
        "【物流提速】工厂车间提示：嫌打包机动作太慢？给它加装一个‘打包机加速器’吧。注意，你需要提供至少 30 RPM 的转速它才会启动。",
        "【装备维护】生物装备虽然强大但极其脆弱。请在基地常备‘孵化器’，并确保存储了足够的‘生物质’。这是修复你那把‘菌染斩骨刀’的唯一途径。",
        "【侦测网络】‘异常检测仪 (Zoaholic)’ 启动需要特殊的生物燃料：大脑、变异心脏和内脏。一旦激活，它会打印出附近‘维型蜂巢思维’或灾厄生物的坐标纸条。",
        "【手术指南】想让你的生物装备更强？在‘手术台’上加入硬化剂（加耐久）、尖锐催化剂（加伤害）或整合催化剂。别忘了用注射器提取血液样本来赋予装备突变属性。",
        "【CDU操作】急冻分配单元每分钟消耗一个冰罐（12000 tick）。如果要进行大范围净化作业，请确保你的冰库储备充足。",
        "【钻井新规】钻井队通告：现在的技术变了。发现油田后，必须先建造‘井架’并灌入‘液态混凝土’来铺设管道。等管道直通基岩，井架才能开始工作。",
        "【选址规范】地形勘测局提醒：‘井架’内部有高程限制，它无法在海平面以下（Y<64）工作。请把你的钻井平台建高一点。",
        "【设备更替】当井架把油田储量抽到一半以下时，它就会停止工作。这时候你才能拆掉它，在原位建造‘采油机’来榨干剩下的资源。",
        "【建造指南】‘采油机’是个大家伙。搭建完成后，记得用工程师锤敲击第二层的‘重型工程块’来让它成型。",
        "【物流提示】‘焦炭塔’的固体出口（石油焦）位于机器的‘正下方’。请在搭建时预留空间放置传送带或漏斗，别把出口堵死了。",
        "【深海仇恨】如果你在该地区滥杀深潜者，它们不仅会拒绝交易，还会向你投掷致盲墨水炸弹。现在的深海对你来说是禁区。",
        "【辐射警报】火控雷达的‘警戒模式’会强制让扫描范围内的生物‘发光’。如果你突然发现自己浑身发光，说明你已经被敌对势力的炮塔锁定了。",
        "【雷达操作】启动‘FuMO25雷达’需要至少60kFE的能量储备。想开启‘广域模式’扫描全图？请确保你的发电机能撑住1024FE/t的消耗。",
        "【机炮操作】把机炮装上炮架后没反应？请看侧面那个‘锤子’图标。只有给那个位置通入红石信号，供弹系统才会运作。",
        "【生物图鉴】‘幽暗蛾’是地底异教徒的圣物。它们会破坏火把来制造黑暗吸引飞蛾。如果不想惹麻烦，就别在他们的领地乱插火把。",
        "【电力平衡】能源调度中心：一台‘斗轮挖掘机’的能耗是4096RF/t，这恰好等于一台满载‘柴油发电机’的发电量。建议专机专供，别抢了家里的电。",
        "【仓储规范】物流部建议：对于单一的大宗物资（如圆石或杂酚油），请建造‘储物筒仓’或‘液体储罐’。别为了存一种东西放一排箱子，那样不体面。",
        "【耗材维护】电弧炉操作员请注意：必须插入三根‘石墨电极’机器才会启动。电极在运行时会以每秒1‰的速度磨损，请时刻储备备件。",
        "【货架管理】如果你嫌箱子太乱，‘储物箱收纳架’是个好东西。它能直观展示架子上的木箱或潜影盒，拿取东西再也不用一个个翻GUI了。",
        "【结构对接】安装‘高炉预热器’时请看仔细：预热器侧面凸出的管口必须对准改良高炉侧面的洞口，否则热风吹不进去。",
        "【物流装置】‘飞行器弹射装置’的弹射速度取决于红石信号强度。信号越强，你的飞机（或掉落物）飞得越快。",
        "【机炮配件】别以为铸造完就结束了。你得手动把‘弹簧’塞进复进簧里，把‘弹壳抽筒’塞进炮闩里。少一个零件它都响不了。",
        "【战术切换】觉得机炮火光太大？用扳手敲一下炮口就能开关‘消焰器’。想省力气？用扳手敲一下炮闩就能呼出手摇曲柄。",
        "【地质警告】检测到‘原始洞穴’深处有超高热能反应。任何靠近那头巨型‘暝煌龙’的水源都会瞬间凝固成石头。",
        "【选矿小贴士】如果你缺乏强酸或耐酸设备，直接用鼓风机配合水流‘水洗’磁化金属沙也是个办法。虽然只能得到普通矿物颗粒，但胜在安全无污染。",
        "【资源百科】那种蓝色的‘富铁史莱姆’其实是磁性金属流体构成的。普通的熔炉就能把它的粘液球还原成金属锭，别浪费了。",
        "【工艺流程】处理磁化沙时请注意区分：水洗只能得到基础矿粒；想要高级货？你得准备好熔炉和酸洗池，走‘先烧后洗’的高端路线。",
        "【钻孔规范】无论你的火炮是怎么摆的，钻孔机必须从‘炮口’往‘炮尾’方向钻。这样内部的复进簧和炮闩结构会自动对齐。",
        "【装弹指南】机炮并不像大炮那样直观。你需要向炮架侧面的‘锤子图标’通入红石信号，供弹系统才会开始工作。",
        "【模具搭建】机炮模具对此非常敏感：它们不能被非铸造沙方块完全包裹。给它们留点呼吸空间，否则无法成型。",
        "【深海协议】不要试图攻击深潜者。一旦你的声望跌入谷底，它们不仅会拒绝交易，还会向你投掷致盲的墨水炸弹。",
        "【安全运输】组装好的钢制机炮重达数吨。请不要试图用手撸下来，使用黏性活塞或机械动力轴承来移动它们。",
        "【配件检查】机炮铸造完成后只是第一步。别忘了把‘弹簧’塞进复进簧位置，把‘退弹器’塞进炮闩位置，否则它只是一堆废铁。",
        "【机炮组装】流水线规范：组装机炮模具时，请务必记住顺序是‘炮闩-复进簧-炮管’。复进簧必须在中间，否则你的炮就是一根废铁棒。",
        "【重型搬运】安全条例：铸造成型的火炮部件极其沉重且脆弱，请勿尝试徒手搬运。使用‘黏性活塞’或‘机械手’将其移动到炮架上才是正道。",
        "【机炮装填】火控雷达提示：想要把机炮装进炮架？你需要给炮架侧面的‘锤子’图标处通入红石信号。别接错线了。",
        "【铸模须知】机炮的模具比较“娇气”，它需要单独的铸造沙，且不能被非沙类方块完全包裹，否则它会因为“幽闭恐惧症”而无法成型。",
        "【配件安装】后勤部提醒：机炮铸造好后只是个空壳。别忘了把‘弹簧’和‘退弹器’分别塞进复进簧和炮闩里，否则它无法工作。",
        "【操作规范】在此重申：‘吸管’不仅能让你用桶给烈焰人喂油，也能连接液体管道。请不要再试图把头伸进燃烧室里倒油了。",
        "【车间传闻】听说有个新来的把钻孔机转速调得比炮胚还快，结果钻头直接滑开了。记住：炮胚的转速必须小于钻孔机的转速（建议固定钻孔机256转）。",
        "【烧结工艺】热处理车间提示：无论你的鼓风机转多快，下界钢的烧结都需要5-6分钟。别盯着看了，去喝杯茶吧。",
        "【施工纠错】质检部发现很多人把热源放在了炮管侧面。再次强调：热气流必须位于炮管的‘正上方’一格才能生效！",
        "【图纸纠错】虽然图纸上说钢和青铜的消耗量不同，但在实际铸造模具时，它们的消耗量几乎是一致的。别被纸面数据骗了。",
        "【奇怪的知识】不知道为什么，不同材质的炮管钻孔时间居然是一样的。看来物理法则在这个世界通过某种常数达成了统一。",
        "【日常维护】中央广播塔将在今日下午14:00至16:00进行固件升级，届时信号可能会出现间歇性杂音。",
        "【天气预报】今日局部地区有酸雨降落，建议外出作业人员检查防护服涂层，避免金属设备锈蚀。",
        "【平淡的一天】侦测雷达显示周围没有大型生物活动，除了风声，今天什么都没有。",
        "【系统说明】联合基地的卫星扫描周期为 5 分钟（游戏时间）。如果你刚搬了家，请耐心等待下一次卫星过顶以更新你的坐标记录。",
        "【额外补给】请注意：每 10 分钟，附近的前线基地会尝试对一个或多个定居点进行补给空投。望各位积极面对困难，希望会在你需要的时候显现。",
        "【危机预警】当广播播报红色负面新闻时，请幸存者们注意附近情况，所有定居点都有概率遭到攻击。",
        "【挂机警告】安全部提醒：即使你不在家，只要你家所在的区块被加载，真菌生物依然会对你的结构产生威胁。",
        "【生物图鉴】遇到‘肉囊（Mound）’请立即摧毁！它们是感染的温床，会源源不断地孵化出新的变异体。",
        "【变异观察】小心那些身上长满菌丝的‘骑士’。它们保留了生前的盔甲，普通弓箭对它们几乎无效，请使用破甲武器。",
        "【环境警告】如果你发现周围的草地开始变紫，树叶开始凋零，说明该区域的孢子浓度已达临界值。请立即撤离或使用低温分配装置。",
        "【辐射安全】切记：打破运行中的‘裂变反应堆’或‘核废料桶’会导致严重的辐射泄漏。那片土地将在此后的很长时间里寸草不生。",
        "【辐射安全】携带带有辐射的物品会导致身体受到不可逆损伤，这和核泄漏造成的辐射病属于两种辐射病。",
        "【噪音管制】设备产生的噪音会引起怪物的注意，尤其是会吸引自爆类生物对你的工厂进行破坏。",
        "【生化危机】医疗部发布红色警报：‘菌丝感染’病毒极其致命！它会像强酸一样迅速腐蚀你的**护甲耐久**。最恐怖的是，如果你死于感染，你的尸体不会消失，而是会站起来变成一只新的感染者！",
        "【安全规范】沉浸工程部再次强调：严禁在传送带上奔跑、睡觉或运送宠物，违者将被扣除三天的消费品配额。",
        "【低温烫伤】虽然寒冷能加速感染者的饥饿死亡，但PCI造成的‘冰霜效果’也会误伤队友。在混战中请看准了再滋，别把队长给冻住了。",
        "【设备维护】如果你的‘电弧炉’电极消耗过快，请检查是否使用了配套的石墨电极蓝图，并确保供电稳定。",
        "【防腐木材】虽然防腐木有毒，但它是最耐用的建筑材料。别拿它当柴火烧，那烟雾能毒死一头牛。",
        "【末日倒计时】最高级警报！如果你侦测到‘腐建心智’正在吞噬生物质。一旦它吃饱，就会蜕变为‘雏型蜂巢思维’并召唤‘灾厄重建者’！那是移动的天灾，必须在其成型前摧毁！",
        "【护目镜检查】工程师护目镜不仅是装饰，戴上它，你才能看到管道里的流体流速和机器的应力消耗。",
        "【垂直物流】工程部警告使用机械动力的漏斗与置物台进行垂直物品传输时，意外掉落的垃圾可能会导致产线卡死。",
        "【胶水事故】一名实习工程师在使用强力胶时操作失误，导致餐厅与旋转门一起旋转了半个小时。请大家使用胶水时务必小心。",
        "【Create讲堂】不要小看‘安山合金’。它是构建精密机械的基础。由于基地库存短缺，现只向部分补给箱中加入相关设备。",
        "【传动安全】请勿站在高速旋转的‘动力轴’上。虽然这看起来很酷，但一旦衣服被卷进去，你就变成了旋转木马。",
        "【建筑提示】使用矿渣制成的石灰砖是一种廉价的坚固建材。若你没有足够的能力建造钢制墙体，他会是一个很合适的选择。"
    ],
    negative: [
        "【紧急警报】监测站侦测到地壳深处传来异常震动，大规模的菌丝网络正在地下苏醒，请各定居点严加防范！",
        "【井喷事故】特大安全事故！第3钻井队在井架钻通油层时引发了‘井喷’，由于没有提前连接储油罐，宝贵的原油白白喷洒在地上，导致储量永久性损耗！",
        "【操作失误】一名新手工程师试图在没有‘震波探测器’数据的地方盲目搭建井架，结果浪费了大量混凝土也没钻出一滴油。请先确认脚下有油！",
        "【停产事故】第7矿区报告：挖掘机突然停转，检查发现地下的矿脉已经被挖空了。再次提醒：在部署这台吞金兽之前，先用‘岩芯钻井’确认矿脉储量！",
        "【设备损毁】一名粗心的工人忘记更换电弧炉的电极，导致在熔炼高价值矿物时作业中断。记住：只要有一根电极耗尽，整台炉子就会罢工。",
        "【纸张浪费】共振侦测器虽然好用，但它每分钟就要消耗一张纸和128RF。如果你不需要定位，请用红石信号关闭它，否则你的甘蔗田会遭殃。",
        "【环境污染】电弧炉虽然能把铁锭和焦煤粉快速炼成钢，但会产生大量的‘矿渣’。请及时清理输出口，否则堵塞会让整条产线瘫痪。",
        "【能源危机】警报：精馏塔和采油机都是吃电怪兽（1024RF/t）。某工厂因电力负载不足导致精馏塔频繁启停，最终造成内部管道堵塞。",
        "【无效施工】有人试图在没有井架铺设管道的情况下直接建造采油机。那是旧时代的做法了！现在不铺混凝土管道，采油机根本抽不上来东西。",
        "【召唤事故】一群笨拙的异教徒在仪式中抓错了祭品，它们把‘夜行蝠’当成了飞蛾。侦测显示，一只极度危险的‘遗弃者’已被错误召唤！",
        "【末日警报】有人在原始洞穴的火山核心附近投掷了‘灾厄触媒’！天空已变红，火山灰正在飘落，请立即寻找掩体躲避暝煌龙！",
        "【空间坍缩】警告！某工厂试图堆叠大量模具一次性浇筑整门巨炮，导致了严重的生产事故（崩溃）。请务必分段铸造，不要挑战世界的物理底线！",
        "【焊接事故】一名新兵蛋子因为分段浇筑了炮身和炮尾，现在正哭着向后勤部申请昂贵的‘焊枪’来把它们连起来。请各位引以为戒，务必一体成型！",
        "【组装错误】第9小队报告他们的机炮炸膛了，原因是他们把复进簧装到了炮口上。重复一遍：复进簧必须夹在炮闩和炮管中间！",
        "【方向错误】由于钻孔方向错误，一批新出厂的火炮把炮弹打进了自己的弹药库。记住：钻头要从炮口伸进去，而不是屁股！",
        "【防线溃败】噩耗：西部前哨站于昨晚失联，大量感染体可能已经渗透过防御圈，它们正在寻找人类的气息。",
        "【生化警告】今日风向突变，一股高浓度的孢子迷雾正在席卷主大陆，无论你在哪里，拿好你的武器！",
        "【变异预警】前线侦察兵报告了一种新型突变体，它们能感知无线电信号...该死，它们听得到广播！",
        "【临界事故】警告！主基地裂变反应堆的控制棒发生卡死，逸散的辐射信号似乎引起了孢子生物的注意。",
        "【机械叛变】数字采矿机的AI逻辑核心被孢子生物质侵蚀，它正在疯狂向下挖掘，可能会挖通某个休眠的菌巢！",
        "【传送故障】受强磁场干扰，传送网络发生坐标漂移，两名物资运输员被传送到了感染区域。",
        "【激光阵列】核聚变点火激光阵列因过热停机，前线报告有真菌生物突破防线。",
        "【连锁反应】切勿放任‘窜扰者’存活！一旦它的10分钟倒计时结束，或者完成了7次击杀，它就会通过自爆散布‘菌囊’，这是腐化区域扩散的开始。",
        "【防御失效】一名工程师错误地破坏了巨型火把，导致保护范围失效。虽然重新放置可以恢复，但那一瞬间生成的苦力怕已经炸毁了核心能源室。",
        "【工艺事故】第4车间因为搞反了磁化沙的处理顺序——试图先酸洗再烧结，导致酸液飞溅腐蚀了整条产线，且产出归零。请记住：想得珍品，必须先烧后洗！",
        "【贪婪的代价】一名幸存者试图徒手收集富铁史莱姆的粘液，结果被磁力吸附在墙上动弹不得，最后死于饥饿。收集这东西请使用自动化工具。",
        "【电网瘫痪】巨型生物咬断了通往主城区的特高压导线，断裂的线缆引发了森林大火，且自动防御炮台已全部离线！",
        "【柴油短缺】由于生物质发酵罐被真菌堵塞，生物柴油产量归零，附近矿业哨站的重型挖掘机和发电机组将在半小时后彻底停摆。",
        "【弹药库爆炸】一颗错误安装的的电弧炉石墨电极掉落，造成的爆炸引爆了子弹仓库，前线现实行临时弹药配给制度。",
        "【严重事故】警告！一名工程师试图用镐子拆卸未完成的炮管，导致昂贵的部件瞬间碎裂！拆卸火炮必须使用活塞、起重机或绳索！",
        "【现实崩溃】最高级别警报：千万不要往‘蓝图加农炮’里已经成型的火炮模具注入液体！这会导致世界结构不稳定（游戏崩溃/坏档）！",
        "【精神污染】警告！‘异常检测仪’工作时会发出次声波，给予附近玩家严重的‘疯狂’效果。拿到坐标纸条后请立刻远离，除非你想在幻觉中发疯。",
        "【冷冻灾害】一名操作员忘记关闭 CDU，导致整个定居点被积雪覆盖，所有被击杀的生物都变成了‘冰冻遗骸’。虽然不再有感染风险，但我们现在需要铲雪车。",
        "【基因失控】医疗部通报：虽然‘手术台’能强化装备，但耐久度通常极低。一名战士在战斗中装备碎裂，因为他忘记了后续的孵化修复。",
        "【扫描事故】侦察兵注意：扫描仪虽然好用，但需要副手持有‘书与笔’才能记录详细信息。在你把自己玩死之前请务必留下书面遗产。",
        "【违规通报】某定居点试图垂直摆放炮管进行烧结，导致整批次钢材报废。重申：烧结工序必须水平放置炮管。",
        "【资源浪费】一名糊涂的工人因为没有在熔融金属里预留“损耗量”，导致浇筑到99%时原料耗尽，整个铸件前功尽弃。",
        "【钻孔事故】由于炮胚转速过快超过了钻头转速，3号车间的钻头过热报废了。请所有操作员严格遵守“炮慢钻快”的原则。",
        "【精神崩溃】紧急通告：探索废弃医院的第4小队的幸存者因长期暴露在‘精神啸叫机’的辐射下，疯狂等级达到V级，导致长达10秒的失明并最终在幻觉中自尽。远离那些会尖叫的机器！",
        "【过度自信】一名身穿MK2活体胸甲的战士死在了自己的据点里——不是被怪物杀死的，而是因为忘记补充食物，被身上的盔甲活活‘饿’死的。共生是把双刃剑。",
        "【误操作】一名新兵在基地内部出于好奇点燃了‘大脑残块’，结果引发的无尽虫潮摧毁了整个军械库。这种诱杀真菌生物的行为必须在远离核心设施的空旷地带进行！",
        "【误诊惨剧】一名士兵试图用牛奶桶清除身上的‘菌群凝视’标记，结果毫无作用，最终被四面八方涌来的兽群撕碎。再次重申：那个红色的眼睛标记只能用‘乳袋’洗掉！",
        "【应力过载】由于错误操作，防护门主传动轴反转并被破坏，西区防御墙的机械门卡死在开启状态！"
    ]
};

// ==========================================
//                核心逻辑函数
// ==========================================

// [修改] 恢复随机坐标逻辑 (方形范围扫描)，并增加对小范围(<=1)的精准支持
function findNewsSpawnPos(level, centerX, centerZ, minRadius, maxRadius) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    let cx = Math.floor(centerX);
    let cz = Math.floor(centerZ);

    // 尝试寻找20次随机点
    for (let i = 0; i < 20; i++) {
        let x, z;
        if (maxRadius <= 1) {
            // 正负1格的精准投放 (3x3范围)
            x = cx + Math.floor(Math.random() * 3) - 1;
            z = cz + Math.floor(Math.random() * 3) - 1;
        } else {
            let range = maxRadius - minRadius;
            let dirX = Math.random() < 0.5 ? -1 : 1;
            let dirZ = Math.random() < 0.5 ? -1 : 1;
            let dx = dirX * (minRadius + Math.random() * range);
            let dz = dirZ * (minRadius + Math.random() * range);
            x = Math.floor(cx + dx);
            z = Math.floor(cz + dz);
        }

        // 检查列是否加载
        if (!level.isLoaded(new BlockPos(x, 64, z))) continue;

        let maxY = level.getMaxBuildHeight(); 
        let minY = level.getMinBuildHeight();
        
        // 从高空向下扫描
        for (let y = maxY; y > minY; y--) {
            let block = level.getBlock(x, y, z);
            // 找到第一个非空气方块 (地面或已存在的补给箱)
            if (block.id != 'minecraft:air' && block.id != 'minecraft:void_air' && block.id != 'minecraft:cave_air') {
                // 确保其上方是空气 (有空间生成)
                if (level.getBlock(x, y + 1, z).id == 'minecraft:air') {
                    return { x: x, y: y + 1, z: z };
                }
                break; // 找到方块但上方不是空气，就停止向下扫描，换下一列
            }
        }
    }
    return null; // 20次都没找到合适位置
}

function spawnMilitaryDrop(level, x, y, z, baseCount, diff, isPunished) {
    try {
        let block = level.getBlock(x, y, z);
        block.set('minecraft:barrel');

        let nbtItems = [];
        let stackCount = 0;
        
        // 【难度与新闻类型联动逻辑】
        if (diff === 'master') {
            if (baseCount === 5) stackCount = 27;
            else if (baseCount === 3) stackCount = 18;
            else stackCount = 9;
        } else if (diff === 'expert') {
            if (baseCount === 5) stackCount = 18;
            else if (baseCount === 3) stackCount = 12;
            else stackCount = 6;
        } else {
            if (baseCount === 5) stackCount = 12;
            else if (baseCount === 3) stackCount = 8;
            else stackCount = 4;
        }
        
        // 安全限制
        stackCount = Math.min(stackCount, 27);
        
        let usedSlots = [];

        // === 核心修复：如果是受罚状态，奖池全部替换为“大便”和垃圾 ===
        let currentLootPool = isPunished ? [
            ['alexscaves:guano', 64], // 真正的“大便”（蝙蝠粪）
            ['minecraft:dirt', 64],   // 泥土
            ['minecraft:rotten_flesh', 32], // 腐肉
            ['minecraft:bone', 16]    // 骨头
        ] : MILITARY_LOOT;

        for(let i = 0; i < stackCount; i++) {
            let itemData = currentLootPool[Math.floor(Math.random() * currentLootPool.length)];
            let itemId = itemData[0];
            let maxCount = typeof itemData[1] === 'number' ? itemData[1] : 4;
            let count = 1 + Math.floor(Math.random() * maxCount);

            let slot = -1;
            for(let k = 0; k < 20; k++) {
                let s = Math.floor(Math.random() * 27);
                if(!usedSlots.includes(s)) {
                    slot = s;
                    usedSlots.push(s);
                    break;
                }
            }
            
            if (slot === -1) {
                for (let s = 0; s < 27; s++) {
                    if (!usedSlots.includes(s)) {
                        slot = s;
                        usedSlots.push(s);
                        break;
                    }
                }
            }
            
            if(slot === -1) continue; 
            nbtItems.push({ id: itemId, Count: count, Slot: slot });
        }

        // 修改箱子名称以匹配惩罚状态
        let customName = isPunished ? '{"text":"[联合基地] 拒批的物资箱","color":"red"}' : '{"text":"[联合基地] 战术补给","color":"gold"}';

        block.mergeEntityData({Items: nbtItems, CustomName: customName});
        console.info(`[DailyNews] 已生成日常军用补给于 (${x}, ${y}, ${z})，基础: ${baseCount}，难度: ${diff}，最终生成堆数: ${stackCount}，惩罚状态: ${isPunished}`);
        level.spawnParticles('minecraft:dust_color_transition', true, x+0.5, y+1, z+0.5, 0, 1, 0, 1, 0); 
        level.playSound(null, x, y, z, 'minecraft:entity.firework_rocket.large_blast', 'master', 1.0, 0.5);
    } catch (e) {
        console.error(`[DailyNews] 生成物资箱失败: ${e}`);
    }
}

function spawnHorde(level, x, y, z, diff) {
    try {
        let mobsToSpawn = [];
        
        // 基础数量 2 到 4 只
        let count = 2 + Math.floor(Math.random() * 3); 
        for(let i=0; i<count; i++) {
            mobsToSpawn.push(HORDE_MOBS[Math.floor(Math.random() * HORDE_MOBS.length)]);
        }

        // 专家 (Expert) 及以上难度追加：先锋与暴食者
        if (diff === 'expert' || diff === 'master') {
            mobsToSpawn.push('spore:vanguard', 'spore:gastgaber');
        }

        // 大师 (Master) 独有追加：重型压制部队
        if (diff === 'master') {
            mobsToSpawn.push('spore:hvindicator', 'spore:hvindicator'); // 2x 辩护者
            mobsToSpawn.push('spore:vanguard', 'spore:gastgaber');
            for(let i=0; i<4; i++) mobsToSpawn.push('spore:brute');     // 4x 暴徒
            for(let i=0; i<6; i++) mobsToSpawn.push('spore:spitter');   // 6x 喷吐者
        }

        // 统一生成与散布
        mobsToSpawn.forEach(mobType => {
            let mob = level.createEntity(mobType);
            if (mob) {
                let dx = (Math.random() - 0.5) * 8;
                let dz = (Math.random() - 0.5) * 8;
                mob.setPosition(x + dx, y, z + dz);
                mob.spawn();
            }
        });
        
        level.playSound(null, x, y, z, 'minecraft:entity.zombie.ambient', 'hostile', 1.0, 0.5);
    } catch (e) {
        console.error(`[DailyNews] 生成每日新闻尸潮失败: ${e}`);
    }
}

function startDailyBroadcast(server) {
    let BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    
    try {
        let players = server.getPlayers();
        let typeRoll = Math.floor(Math.random() * 3); 
        
        let greeting = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
        let newsContent = "";
        let themeColor = "";
        
        let baseDropCount = 1; 
        if (typeRoll === 0) {
            newsContent = NEWS_PAPER.positive[Math.floor(Math.random() * NEWS_PAPER.positive.length)];
            themeColor = "green";
            baseDropCount = 5; 
            // === 新增：触发好新闻降价机制 ===
            global.triggerGoodNewsDeflation(server);
        } else if (typeRoll === 1) {
            newsContent = NEWS_PAPER.neutral[Math.floor(Math.random() * NEWS_PAPER.neutral.length)];
            themeColor = "aqua";
            baseDropCount = 3; 
        } else {
            newsContent = NEWS_PAPER.negative[Math.floor(Math.random() * NEWS_PAPER.negative.length)];
            themeColor = "darkRed";
            baseDropCount = 1; 
            // === 原有：触发坏新闻涨价机制 ===
            global.triggerBadNewsInflation(server);
        }

        server.tell(Text.of("▃▃▃▃▃▃▃▃▃▃▃▃ [ 联合基地广播 ] ▃▃▃▃▃▃▃▃▃▃▃▃").gold().bold());
        server.tell(Text.of(greeting).yellow().italic());
        server.tell(Text.of("")); 
        server.tell(Text.of(newsContent).color(themeColor));
        server.tell(Text.of(""));
        server.tell(Text.of("⚠ 正在同步在线幸存者定居点数据...").gray());
        
        players.forEach(player => {
            let pData = player.persistentData;
            let diff = pData.difficultyLevel || 'normal';
            
            if (pData.hasSettlement) {
                let pX = Math.floor(pData.settlementX);
                let pZ = Math.floor(pData.settlementZ);
                
                let stageText = Text.white("普通 (Normal)"); 
                if (diff === 'master') {
                    stageText = Text.darkPurple("大师 (Master)").bold();
                } else if (diff === 'expert') {
                    stageText = Text.red("困难 (Expert)").bold();
                }

                server.tell(Text.of(`  ➤ [${player.username}] 登记坐标: X:${pX}, Z:${pZ} | 区域威胁评定: `).gray().append(stageText));
                
                let level = server.getLevel('minecraft:overworld');
                
                if (typeRoll === 2) {
                    if (level.isLoaded(new BlockPos(pX, 64, pZ))) {
                        let pos = findNewsSpawnPos(level, pX, pZ, 75, 95);
                        if (pos) {
                            spawnHorde(level, pos.x, pos.y, pos.z, diff); 
                            player.tell(Text.darkRed("☠ 警报：你的定居点周围出现了高能反应！做好战斗准备！"));
                            console.info(`[NewsMonitor] ⚔ 已为 ${player.username} 生成尸潮于 (${pos.x}, ${pos.y}, ${pos.z})`);
                        }
                    }
                }
            }

            let dropPos = null;
            if (pData.hasSettlement) {
                let sX = Math.floor(pData.settlementX);
                let sZ = Math.floor(pData.settlementZ);
                dropPos = findNewsSpawnPos(player.level, sX, sZ, 0, 1);
            } else {
                let pX = Math.floor(player.getBlockX());
                let pZ = Math.floor(player.getBlockZ());
                dropPos = findNewsSpawnPos(player.level, pX, pZ, 0, 1);
            }
            
            if (dropPos) {
                // === 检查玩家是否处于任务失败的惩罚状态 ===
                let isPunished = (pData.lastMissionSuccess === false);

                // 传入 isPunished 参数
                spawnMilitaryDrop(player.level, dropPos.x, dropPos.y, dropPos.z, baseDropCount, diff, isPunished);
                
                if (isPunished) {
                    // 如果处于惩罚状态，覆盖正常播报文本
                    player.tell(Text.red("⛔ [违约警告] 鉴于你近期的任务失败记录，联合基地驳回了你的高价值物资申请。完成新任务以恢复。"));
                } else {
                    if (typeRoll === 0) {
                        player.tell(Text.gold("★ 幸运：指挥部向你附近的坐标投放了一份高级军用补给！"));
                    } else if (typeRoll === 1) {
                        player.tell(Text.aqua("✔ 日常：指挥部向你附近的坐标投放了一份标准补给。"));
                    } else {
                        player.tell(Text.gray("ℹ 劣势：尽管情况糟糕，指挥部仍为你勉强挤出了一份微薄的慰问品..."));
                    }
                }
                player.tell(Text.yellow(`   落点: X:${dropPos.x}, Y:${dropPos.y}, Z:${dropPos.z}`));

                if (diff !== 'master') {
                    player.tell(Text.gray("ℹ 提示：向联合基地申请提高区域威胁评定（更高难度）可大幅提升每日战备物资的空投配额。"));
                }
            }
            
            // Buff (仅在好新闻且没受惩罚时给力量)
            if (typeRoll === 0 && pData.lastMissionSuccess !== false) {
                player.potionEffects.add('minecraft:strength', 1200, 0);
            }
        });
        
        if (typeRoll === 0) {
            server.tell(Text.of("✔ 今天是很好的开始！").green());
        }
        server.tell(Text.of("▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃▃").gold().bold());
        
    } catch (e) {
        console.error(`[DailyNews] 广播错误: ${e}`);
        server.tell(Text.red(`[Error] 广播故障: ${e}`));
    }
}
function spawnVillagerRaid(level, sX, sZ, diff, player) {
    try {
        // 在定居点外 80 - 96 格随机取一个坐标
        let angle = Math.random() * Math.PI * 2;
        let dist = 80 + Math.random() * 16;
        let spawnX = Math.floor(sX + Math.cos(angle) * dist);
        let spawnZ = Math.floor(sZ + Math.sin(angle) * dist);

        // 获取有效的地面 Y 坐标
        let spawnPos = findNewsSpawnPos(level, spawnX, spawnZ, 0, 1);
        if (!spawnPos) return; // 如果找不到合适的生成点则取消本次袭击

        let mobsToSpawn = [];

        // 难度分类配置
        if (diff === 'normal') {
            mobsToSpawn.push({type: 'spore:vanguard', count: 1});
            mobsToSpawn.push({type: 'spore:inf_villager', count: 4});
            mobsToSpawn.push({type: 'spore:inf_witch', count: 2});
            mobsToSpawn.push({type: 'spore:inf_pillager', count: 6});
            mobsToSpawn.push({type: 'spore:inf_vindicator', count: 2});
        } else if (diff === 'expert') {
            mobsToSpawn.push({type: 'spore:vanguard', count: 1});
            mobsToSpawn.push({type: 'spore:reaper', count: 3});
            mobsToSpawn.push({type: 'spore:inf_pillager', count: 12});
            mobsToSpawn.push({type: 'spore:inf_vindicator', count: 6});
            mobsToSpawn.push({type: 'spore:grober', count: 2});
            mobsToSpawn.push({type: 'spore:hvindicator', count: 2});
        } else if (diff === 'master') {
            mobsToSpawn.push({type: 'spore:vanguard', count: 1});
            mobsToSpawn.push({type: 'spore:reaper', count: 3});
            mobsToSpawn.push({type: 'spore:inf_pillager', count: 12});
            mobsToSpawn.push({type: 'spore:inf_vindicator', count: 6});
            mobsToSpawn.push({type: 'spore:grober', count: 2});
            mobsToSpawn.push({type: 'spore:hvindicator', count: 6}); // 原有 2 个追加 4 个 = 6
            mobsToSpawn.push({type: 'spore:gazenbreacher', count: 1});
        }

        // 生成实体
        mobsToSpawn.forEach(def => {
            for (let i = 0; i < def.count; i++) {
                let mob = level.createEntity(def.type);
                if (mob) {
                    let dx = (Math.random() - 0.5) * 8;
                    let dz = (Math.random() - 0.5) * 8;
                    mob.setPosition(spawnPos.x + dx, spawnPos.y, spawnPos.z + dz);
                    mob.spawn();
                }
            }
        });

        // 发送警告提示与音效
        player.tell(Text.darkRed("⚠ 警告：高浓度的真菌孢子正在向你的定居点聚集，它们似乎是被村民的气息吸引而来的！"));
        level.playSound(null, spawnPos.x, spawnPos.y, spawnPos.z, 'minecraft:entity.zombie.ambient', 'hostile', 1.0, 0.5);
        console.info(`[NewsMonitor] ⚔ 触发针对 ${player.username} 村民聚落的真菌袭击，坐标: (${spawnPos.x}, ${spawnPos.y}, ${spawnPos.z})`);

    } catch (e) {
        console.error(`[DailyNews] 生成村民聚落袭击失败: ${e}`);
    }
}
// ==========================================
//              事件监听与命令
// ==========================================

LevelEvents.tick(event => {
    if (event.level.dimension != 'minecraft:overworld') return;
    
    // 获取时间
    let rawTime = event.level.dayTime;
    let dayTime = -1;
    try {
        if (typeof rawTime === 'number') dayTime = rawTime;
        else if (typeof rawTime === 'function') dayTime = rawTime.call(event.level);
        else if (event.level.getDayTime) dayTime = event.level.getDayTime();
    } catch(e) {}

    let safeDayTime = dayTime % 24000;
    let isDawn = (safeDayTime >= 0 && safeDayTime < 60);
    
    // 原有的 10秒(200 tick) 计时器，保留作他用或打日志
    if (event.level.time % 200 === 0) {
        // console.info(`[NewsMonitor] 时间检测 -> raw:${dayTime}, modulo:${safeDayTime}`);
    }

    // ==========================================
    // 新增：每 10 分钟 (12000 tick) 触发一次的扫描逻辑
    // ==========================================
    if (event.level.time % 12000 === 0) {
        let players = event.server.getPlayers();
        players.forEach(player => {
            let pData = player.persistentData;
            // 如果玩家没有定居点坐标则跳过
            if (!pData.hasSettlement) return;

            let pX = player.getX();
            let pZ = player.getZ();
            let pY = player.getY();
            let sX = pData.settlementX;
            let sZ = pData.settlementZ;

            // 条件1: 判断玩家是否在定居点 64 格内 (方形范围)
            if (Math.abs(pX - sX) <= 64 && Math.abs(pZ - sZ) <= 64) {
                // 构建玩家半径 32 格的检测箱体
                let box = new AABB(pX - 32, pY - 32, pZ - 32, pX + 32, pY + 32, pZ + 32);
                // 筛选范围内的村民
                let villagers = event.level.getEntitiesWithin(box).filter(e => e.type === 'minecraft:villager');

                // 条件2: 村民数量大于 8
                if (villagers.length > 8) {
                    // 条件3: 每次 10 分钟扫描时，有 20% 概率触发袭击
                    if (Math.random() < 0.2) {
                        let diff = pData.difficultyLevel || 'normal';
                        spawnVillagerRaid(event.level, sX, sZ, diff, player);
                    }
                }
            }
        });
    }

    // 黎明广播逻辑
    if (isDawn) {
        if (!event.server.persistentData.newsBroadcastedToday) {
            console.info("[NewsMonitor] 黎明已至，开始广播...");
            startDailyBroadcast(event.server);
            event.server.persistentData.newsBroadcastedToday = true;
        }
    } else if (safeDayTime > 1000) {
        if (event.server.persistentData.newsBroadcastedToday) {
            event.server.persistentData.newsBroadcastedToday = false;
        }
    }
});

ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal("news_debug")
        .requires(src => src.hasPermission(2))
        .then(Commands.literal("pre_dawn").executes(ctx => {
            // 设置为 23900，取模后是 23900，等待 100 tick 后进入 0 (24000%24000)
            ctx.source.server.runCommandSilent('/time set 23900');
            ctx.source.server.persistentData.newsBroadcastedToday = false;
            ctx.source.sendSuccess(Text.of("⏳ 时间已设为23900，已重置播报状态，请等待...").gold(), false);
            return 1;
        }))
        .then(Commands.literal("run_now").executes(ctx => {
            ctx.source.sendSuccess(Text.of("▶ 强制触发今日新闻广播...").aqua(), false);
            startDailyBroadcast(ctx.source.server);
            return 1;
        }))
    );
});