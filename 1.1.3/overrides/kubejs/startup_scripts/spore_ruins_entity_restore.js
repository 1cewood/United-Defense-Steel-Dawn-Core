// 生物由 TML 内的刷怪笼生成。建造完成后只补盔甲架、展示框和画。
// 坐标以模板中心 X/Z 和建造底层 Y 为基准。两份模板固定朝向，外围缓冲对称。
// 地图改为空地图，避免引用制作存档编号。跳过三件临时掉落物。
const UDSD_SPORE_RUIN_ENTITIES = {
  asylum: [
    [-9.5, 4.0, 19.5, "minecraft:armor_stand", "Rotation:[-180.0f,0.0f]"],
    [-11.5, 4.0, 19.5, "minecraft:armor_stand", "Rotation:[-180.0f,0.0f]"],
    [-10.5, 4.0, 19.5, "minecraft:armor_stand", "Rotation:[-180.0f,0.0f]"]
  ],
  lodge: [
    [-4.5, 12.5, -4.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-4.5, 12.5, -5.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:7b,Facing:1b"],
    [-4.5, 12.5, -6.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-5.5, 12.5, -6.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-5.5, 12.5, -5.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-5.5, 12.5, -4.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-6.5, 12.5, -4.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-6.5, 12.5, -5.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-6.5, 12.5, -6.5, "minecraft:item_frame", "Item:{id:\"minecraft:map\",Count:1b},ItemRotation:3b,Facing:1b"],
    [-5.5, 13.5, -7.5, "minecraft:painting", "facing:0b,variant:\"minecraft:pool\""],
    [-7.5, 13.5, -4.5, "minecraft:painting", "facing:3b,variant:\"minecraft:courbet\""],
    [-2.5, 14.5, -6.5, "minecraft:painting", "facing:1b,variant:\"minecraft:kebab\""],
    [-0.5, 9.5, -6.5, "minecraft:item_frame", "Item:{id:\"spore:fungal_sauce\",Count:1b},ItemRotation:0b,Facing:1b"],
    [1.5, 9.5, -6.5, "minecraft:item_frame", "Item:{id:\"spore:organoid_soup\",Count:1b},ItemRotation:0b,Facing:1b"]
  ]
}

ForgeEvents.onEvent('atomicstryker.ruins.common.EventRuinTemplateSpawn', event => {
  if (event.isPrePhase || event.testingRuin || event.rotation !== 0) return
  const level = event.getLevel()
  const dimension = 'udsd_sporefield:udsd_sporefield'
  if (level.isClientSide() || String(level.dimension) !== dimension) return
  const match = /^spore_native_(asylum|lodge)(?:\.tml)?$/.exec(String(event.template.getName()))
  if (!match) return

  const rows = UDSD_SPORE_RUIN_ENTITIES[match[1]]
  const origin = 'udsd_sr_' + match[1] + '_' + event.x + '_' + event.y + '_' + event.z + '_'
  // 每个装饰实体独立作用域，避免 Rhino 在循环内重复声明常量。
  rows.forEach((row, i) => {
    const x = event.x + row[0], y = event.y + row[1], z = event.z + row[2]
    const tag = origin + i
    let data = row[4] + ',Tags:["' + tag + '"]'
    if (row[3] === 'minecraft:item_frame' || row[3] === 'minecraft:painting') {
      data += ',TileX:' + Math.floor(x) + ',TileY:' + Math.floor(y) + ',TileZ:' + Math.floor(z)
    }
    const command = 'execute in ' + dimension + ' positioned ' + x + ' ' + y + ' ' + z +
      ' unless entity @e[tag=' + tag + ',distance=..64,limit=1] run summon ' + row[3] + ' ~ ~ ~ {' + data + '}'
    try {
      level.server.runCommandSilent(command)
    } catch (error) {
      console.warn('[SporeRuins] ' + tag + ' ' + error)
    }
  })
})
