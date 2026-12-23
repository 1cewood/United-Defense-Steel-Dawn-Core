// Generated replacement engineering file (industry). Do not edit the live pack by hand.
// Every entry is limited to <=6 distinct inputs and <=6 physical stacks.
const UDSD_BLUEPRINT_RECIPES_INDUSTRY = [
  {
    "result": {
      "item": "superbwarfare:battery",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "createaddition:capacitor"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:cell"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "minecraft:redstone_block"
        }
      }
    ],
    "source": "active workbench recipe",
    "category": "udsd_battery_assembly_1"
  },
  {
    "result": {
      "item": "superbwarfare:cell",
      "count": 3
    },
    "inputs": [
      {
        "count": 6,
        "ingredient": {
          "tag": "forge:plates/copper"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "createaddition:capacitor"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create:electron_tube"
        }
      }
    ],
    "source": "active workbench recipe",
    "category": "udsd_battery_assembly_1"
  },
  {
    "result": {
      "item": "superbwarfare:large_battery_pack",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:medium_battery_pack"
        },
        "count": 4
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/large_battery_pack.json",
    "category": "udsd_battery_assembly_1"
  },
  {
    "result": {
      "item": "superbwarfare:medium_battery_pack",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:small_battery_pack"
        },
        "count": 9
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/medium_battery_pack.json",
    "category": "udsd_battery_assembly_1"
  },
  {
    "result": {
      "item": "superbwarfare:small_battery_pack",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:battery"
        },
        "count": 4
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/small_battery_pack_from_battery.json",
    "category": "udsd_battery_assembly_1"
  },
  {
    "result": {
      "item": "immersiveengineering:capacitor_hv",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "tag": "forge:treated_wood"
        },
        "count": 4
      },
      {
        "ingredient": {
          "tag": "forge:ingots/steel"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:ingots/hop_graphite"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:dusts/redstone"
        },
        "count": 4
      },
      {
        "ingredient": {
          "tag": "forge:plates/aluminum"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [沉浸工程] ImmersiveEngineering-1.20.1-10.2.0-183.jar!/data/immersiveengineering/recipes/crafting/capacitor_hv.json",
    "category": "udsd_battery_assembly_2"
  },
  {
    "result": {
      "item": "immersiveengineering:capacitor_lv",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "tag": "forge:treated_wood"
        },
        "count": 4
      },
      {
        "ingredient": {
          "tag": "forge:ingots/iron"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:plates/lead"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:dusts/redstone"
        },
        "count": 4
      }
    ],
    "source": "installed jar: [沉浸工程] ImmersiveEngineering-1.20.1-10.2.0-183.jar!/data/immersiveengineering/recipes/crafting/capacitor_lv.json",
    "category": "udsd_battery_assembly_2"
  },
  {
    "result": {
      "item": "immersiveengineering:capacitor_mv",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "tag": "forge:treated_wood"
        },
        "count": 4
      },
      {
        "ingredient": {
          "tag": "forge:plates/nickel"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:dusts/redstone"
        },
        "count": 4
      },
      {
        "ingredient": {
          "tag": "forge:ingots/steel"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:plates/iron"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [沉浸工程] ImmersiveEngineering-1.20.1-10.2.0-183.jar!/data/immersiveengineering/recipes/crafting/capacitor_mv.json",
    "category": "udsd_battery_assembly_2"
  },
  {
    "result": {
      "item": "mekanism:advanced_energy_cube",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "mekanism:alloys/infused"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:energy_tablet"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/osmium"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:basic_energy_cube"
        }
      }
    ],
    "source": "Mekanism shaped solid inputs",
    "category": "udsd_battery_assembly_2"
  },
  {
    "result": {
      "item": "mekanism:basic_energy_cube",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "mekanism:alloys/basic"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:energy_tablet"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:steel_casing"
        }
      }
    ],
    "source": "Mekanism shaped solid inputs",
    "category": "udsd_battery_assembly_2"
  },
  {
    "result": {
      "item": "mekanism:elite_energy_cube",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "mekanism:alloys/reinforced"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:energy_tablet"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/gold"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:advanced_energy_cube"
        }
      }
    ],
    "source": "Mekanism shaped solid inputs",
    "category": "udsd_battery_assembly_2"
  },
  {
    "result": {
      "item": "mekanism:ultimate_energy_cube",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "mekanism:alloys/atomic"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:energy_tablet"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:gems/diamond"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:elite_energy_cube"
        }
      }
    ],
    "source": "Mekanism shaped solid inputs",
    "category": "udsd_battery_assembly_2"
  },
  {
    "result": {
      "item": "kubejs:biological_spore_bait",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "spore:biomass_bacon"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "spore:bile_tumor"
        }
      },
      {
        "count": 16,
        "ingredient": {
          "item": "spore:biomass"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_biological_spore_bait"
  },
  {
    "result": {
      "item": "superbwarfare:data_chip_substrate",
      "count": 20
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/copper"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "create:precision_mechanism"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "minecraft:amethyst_shard"
        }
      }
    ],
    "source": "parallel Create precision route",
    "category": "udsd_data_chip_substrate"
  },
  {
    "result": {
      "item": "superbwarfare:data_chip_substrate",
      "count": 16
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/copper"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "immersiveengineering:component_electronic"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "minecraft:amethyst_shard"
        }
      }
    ],
    "source": "parallel IE electronics route",
    "category": "udsd_data_chip_substrate"
  },
  {
    "result": {
      "item": "superbwarfare:common_blueprint_data_chip",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:iron_ingot"
        }
      },
      {
        "count": 4,
        "ingredient": [
          {
            "item": "create:electron_tube"
          },
          {
            "item": "immersiveengineering:component_electronic"
          },
          {
            "item": "mekanism:basic_control_circuit"
          },
          {
            "item": "spore:circuit_board"
          },
          {
            "item": "create:precision_mechanism"
          }
        ]
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:data_chip_substrate"
        }
      }
    ],
    "source": "active workbench recipe with five-way electronics alternative",
    "category": "udsd_data_electronics"
  },
  {
    "result": {
      "item": "superbwarfare:epic_blueprint_data_chip",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:alloy_atomic"
        }
      },
      {
        "count": 4,
        "ingredient": [
          {
            "item": "create:electron_tube"
          },
          {
            "item": "immersiveengineering:component_electronic"
          },
          {
            "item": "mekanism:basic_control_circuit"
          },
          {
            "item": "spore:circuit_board"
          },
          {
            "item": "create:precision_mechanism"
          }
        ]
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:data_chip_substrate"
        }
      }
    ],
    "source": "active workbench recipe with five-way electronics alternative",
    "category": "udsd_data_electronics"
  },
  {
    "result": {
      "item": "superbwarfare:legendary_blueprint_data_chip",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:netherite_ingot"
        }
      },
      {
        "count": 4,
        "ingredient": [
          {
            "item": "create:electron_tube"
          },
          {
            "item": "immersiveengineering:component_electronic"
          },
          {
            "item": "mekanism:basic_control_circuit"
          },
          {
            "item": "spore:circuit_board"
          },
          {
            "item": "create:precision_mechanism"
          }
        ]
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:data_chip_substrate"
        }
      }
    ],
    "source": "active workbench recipe with five-way electronics alternative",
    "category": "udsd_data_electronics"
  },
  {
    "result": {
      "item": "superbwarfare:rare_blueprint_data_chip",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:alloy_reinforced"
        }
      },
      {
        "count": 4,
        "ingredient": [
          {
            "item": "create:electron_tube"
          },
          {
            "item": "immersiveengineering:component_electronic"
          },
          {
            "item": "mekanism:basic_control_circuit"
          },
          {
            "item": "spore:circuit_board"
          },
          {
            "item": "create:precision_mechanism"
          }
        ]
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:data_chip_substrate"
        }
      }
    ],
    "source": "active workbench recipe with five-way electronics alternative",
    "category": "udsd_data_electronics"
  },
  {
    "result": {
      "item": "superbwarfare:superb_blueprint_data_chip",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "kubejs:endgame_token"
        }
      },
      {
        "count": 4,
        "ingredient": [
          {
            "item": "create:electron_tube"
          },
          {
            "item": "immersiveengineering:component_electronic"
          },
          {
            "item": "mekanism:basic_control_circuit"
          },
          {
            "item": "spore:circuit_board"
          },
          {
            "item": "create:precision_mechanism"
          }
        ]
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:data_chip_substrate"
        }
      }
    ],
    "source": "active workbench recipe with five-way electronics alternative",
    "category": "udsd_data_electronics"
  },
  {
    "result": {
      "item": "superbwarfare:virtual_blueprint_data_chip",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:pellet_antimatter"
        }
      },
      {
        "count": 4,
        "ingredient": [
          {
            "item": "create:electron_tube"
          },
          {
            "item": "immersiveengineering:component_electronic"
          },
          {
            "item": "mekanism:basic_control_circuit"
          },
          {
            "item": "spore:circuit_board"
          },
          {
            "item": "create:precision_mechanism"
          }
        ]
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:data_chip_substrate"
        }
      }
    ],
    "source": "active workbench recipe with five-way electronics alternative",
    "category": "udsd_data_electronics"
  },
  {
    "result": {
      "item": "create:electron_tube",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "create:polished_rose_quartz"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:plates/iron"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [机械动力] create-1.20.1-6.0.8.jar!/data/create/recipes/crafting/materials/electron_tube.json",
    "category": "udsd_electrical_assembly"
  },
  {
    "result": {
      "item": "create:transmitter",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "tag": "forge:dusts/redstone"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:lightning_rod"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:plates/copper"
        },
        "count": 3
      }
    ],
    "source": "installed jar: [机械动力] create-1.20.1-6.0.8.jar!/data/create/recipes/crafting/materials/transmitter.json",
    "category": "udsd_electrical_assembly"
  },
  {
    "result": {
      "item": "createaddition:capacitor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:plates/zinc"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:plates/copper"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone_torch"
        }
      }
    ],
    "source": "deduplicated equivalent shaped recipes",
    "category": "udsd_electrical_assembly"
  },
  {
    "result": {
      "item": "superbwarfare:missile_engine",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "minecraft:firework_rocket"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/iron"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:ingots/copper"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/missile_engine.json",
    "category": "udsd_electrical_assembly"
  },
  {
    "result": {
      "item": "superbwarfare:seeker",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "minecraft:comparator"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/iron"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:gems/quartz"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:compass"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:amethyst_shard"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/seeker.json",
    "category": "udsd_electrical_assembly"
  },
  {
    "result": {
      "item": "mffs:focus_matrix",
      "count": 4
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:storage_blocks/steel"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:storage_blocks/lead"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:cemented_carbide_block"
        }
      }
    ],
    "source": "plain workbench route",
    "category": "udsd_focus_matrix"
  },
  {
    "result": {
      "item": "mffs:projector",
      "count": 1
    },
    "inputs": [
      {
        "count": 13,
        "ingredient": {
          "tag": "forge:ingots/steel"
        }
      },
      {
        "count": 3,
        "ingredient": {
          "item": "mffs:battery"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "mffs:focus_matrix"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:diamond"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "kubejs:power_management_core"
        }
      }
    ],
    "source": "parallel battery route",
    "category": "udsd_forcefield_projector"
  },
  {
    "result": {
      "item": "mffs:projector",
      "count": 1
    },
    "inputs": [
      {
        "count": 13,
        "ingredient": {
          "tag": "forge:ingots/steel"
        }
      },
      {
        "count": 3,
        "ingredient": {
          "item": "mekanism:energy_tablet"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "mffs:focus_matrix"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:alloy_reinforced"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "kubejs:power_management_core"
        }
      }
    ],
    "source": "parallel Mekanism route",
    "category": "udsd_forcefield_projector"
  },
  {
    "result": {
      "item": "create_tank_defenses:carbon_plate",
      "count": 1
    },
    "inputs": [
      {
        "count": 3,
        "ingredient": {
          "tag": "minecraft:coals"
        }
      }
    ],
    "source": "user-selected current KJS workbench route",
    "category": "udsd_industrial_plates"
  },
  {
    "result": {
      "item": "create_tank_defenses:ceramic_plate",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "mekanism:colorable/terracotta"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:ingots/brick"
        }
      }
    ],
    "source": "user-selected current KJS Mekanism route",
    "category": "udsd_industrial_plates"
  },
  {
    "result": {
      "item": "create_tank_defenses:electrical_conductive_plate",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:plates/copper"
        }
      },
      {
        "count": 9,
        "ingredient": {
          "tag": "forge:ingots/copper"
        }
      }
    ],
    "source": "user-confirmed blueprint list based on current KJS Mekanism route",
    "category": "udsd_industrial_plates"
  },
  {
    "result": {
      "item": "create_tank_defenses:quartz_plate",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "refinedstorage:quartz_enriched_iron"
        }
      },
      {
        "count": 3,
        "ingredient": {
          "tag": "forge:dusts/quartz"
        }
      }
    ],
    "source": "user-selected current KJS Mekanism route",
    "category": "udsd_industrial_plates"
  },
  {
    "result": {
      "item": "create_tank_defenses:thermal_conductive_plate",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:plates/aluminum"
        }
      },
      {
        "count": 9,
        "ingredient": {
          "tag": "forge:ingots/aluminum"
        }
      }
    ],
    "source": "user-confirmed blueprint list based on current KJS Mekanism route",
    "category": "udsd_industrial_plates"
  },
  {
    "result": {
      "item": "superbwarfare:cannon_core",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:cemented_carbide_action"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create:precision_mechanism"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:alloy_reinforced"
        }
      },
      {
        "count": 3,
        "ingredient": {
          "tag": "forge:ingots/steel"
        }
      }
    ],
    "source": "active fluid-free sequenced assembly",
    "category": "udsd_large_components"
  },
  {
    "result": {
      "item": "superbwarfare:large_motor",
      "count": 4
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:redstone_block"
        }
      },
      {
        "count": 12,
        "ingredient": {
          "item": "minecraft:copper_block"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:wirecoil_electrum"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:batteries"
        }
      }
    ],
    "source": "active mechanical crafting",
    "category": "udsd_large_components"
  },
  {
    "result": {
      "item": "superbwarfare:mortar_barrel",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:dyes/green"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/steel"
        }
      }
    ],
    "source": "user-specified blueprint material list",
    "category": "udsd_large_components"
  },
  {
    "result": {
      "item": "superbwarfare:track",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        },
        "count": 6
      },
      {
        "ingredient": {
          "item": "superbwarfare:wheel"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/track.json",
    "category": "udsd_large_components"
  },
  {
    "result": {
      "item": "superbwarfare:wheel",
      "count": 2
    },
    "inputs": [
      {
        "count": 16,
        "ingredient": {
          "item": "create:andesite_alloy"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      }
    ],
    "source": "active mechanical crafting",
    "category": "udsd_large_components"
  },
  {
    "result": {
      "item": "superbwarfare:laser_unit",
      "count": 2
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:component_steel"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "immersiveengineering:component_electronic_adv"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "parallel industrial route",
    "category": "udsd_laser_unit"
  },
  {
    "result": {
      "item": "superbwarfare:laser_unit",
      "count": 4
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "item": "mekanism:advanced_control_circuit"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:laser"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:basic_induction_cell"
        }
      }
    ],
    "source": "parallel Mekanism route",
    "category": "udsd_laser_unit"
  },
  {
    "result": {
      "item": "superbwarfare:laser_unit",
      "count": 3
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:component_steel"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create:precision_mechanism"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "parallel precision route",
    "category": "udsd_laser_unit"
  },
  {
    "result": {
      "item": "superbwarfare:laser_unit",
      "count": 4
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "item": "create:precision_mechanism"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:laser"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:basic_induction_cell"
        }
      }
    ],
    "source": "parallel precision-Mekanism route",
    "category": "udsd_laser_unit"
  },
  {
    "result": {
      "item": "mekanism:steel_casing",
      "count": 4
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:glass"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:ingots/steel"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:ingots/osmium"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_machine_components"
  },
  {
    "result": {
      "item": "mekanismgenerators:control_rod_assembly",
      "count": 4
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:basic_chemical_tank"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/lead"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_machine_components"
  },
  {
    "result": {
      "item": "mekanismgenerators:fission_fuel_assembly",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:basic_chemical_tank"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/lead"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/steel"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_machine_components"
  },
  {
    "result": {
      "item": "mekanismgenerators:fission_reactor_casing",
      "count": 8
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:steel_casing"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:ingots/lead"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_machine_components"
  },
  {
    "result": {
      "item": "refinedstorage:machine_casing",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:stone"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "refinedstorage:quartz_enriched_iron"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_machine_components"
  },
  {
    "result": {
      "item": "mffs:battery",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:plates/lead"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:wirecoil_copper"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "immersiveengineering:component_steel"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "create:precision_mechanism"
        }
      }
    ],
    "source": "parallel Create-precision workbench route",
    "category": "udsd_mffs_battery"
  },
  {
    "result": {
      "item": "mffs:battery",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "create:electron_tube"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:plates/lead"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "create:copper_sheet"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      }
    ],
    "source": "parallel fluid-free Create sequenced route",
    "category": "udsd_mffs_battery"
  },
  {
    "result": {
      "item": "mffs:battery",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:plates/lead"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:wirecoil_copper"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "immersiveengineering:component_steel"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:component_electronic_adv"
        }
      }
    ],
    "source": "parallel IE-electronics workbench route",
    "category": "udsd_mffs_battery"
  },
  {
    "result": {
      "item": "createaddition:modular_accumulator",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:rods/copper"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create:brass_casing"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "createaddition:capacitor"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:wires/electrum"
        }
      }
    ],
    "source": "parallel electrum-wire route",
    "category": "udsd_modular_accumulator"
  },
  {
    "result": {
      "item": "createaddition:modular_accumulator",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:rods/copper"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create:brass_casing"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "createaddition:capacitor"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:wires/gold"
        }
      }
    ],
    "source": "parallel gold-wire route",
    "category": "udsd_modular_accumulator"
  },
  {
    "result": {
      "item": "kubejs:pollution_visual_filter",
      "count": 1
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "tag": "kubejs:pollution_visual_filter_glass"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:hazmat_mask"
        }
      }
    ],
    "source": "parallel mask route",
    "category": "udsd_pollution_visual_filter"
  },
  {
    "result": {
      "item": "kubejs:pollution_visual_filter",
      "count": 1
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "tag": "kubejs:pollution_visual_filter_glass"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "createbigcannons:gas_mask"
        }
      }
    ],
    "source": "parallel mask route",
    "category": "udsd_pollution_visual_filter"
  },
  {
    "result": {
      "item": "kubejs:pollution_visual_filter",
      "count": 1
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "tag": "kubejs:pollution_visual_filter_glass"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "alexscaves:hazmat_mask"
        }
      }
    ],
    "source": "parallel mask route",
    "category": "udsd_pollution_visual_filter"
  },
  {
    "result": {
      "item": "kubejs:pollution_visual_filter",
      "count": 1
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "tag": "kubejs:pollution_visual_filter_glass"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "spore:gas_mask"
        }
      }
    ],
    "source": "parallel mask route",
    "category": "udsd_pollution_visual_filter"
  },
  {
    "result": {
      "item": "create_tank_defenses:boiling_mechanism",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:plates/copper"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create:andesite_alloy"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create_tank_defenses:thermal_conductive_plate"
        }
      }
    ],
    "source": "user-specified blueprint material list",
    "category": "udsd_precision_assembly"
  },
  {
    "result": {
      "item": "create_tank_defenses:capacitor_mechanism",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:plates/gold"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:ingots/zinc"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create_tank_defenses:electrical_conductive_plate"
        }
      }
    ],
    "source": "user-specified blueprint material list",
    "category": "udsd_precision_assembly"
  },
  {
    "result": {
      "item": "create:precision_mechanism",
      "count": 4
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "create:golden_sheet"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "create:polished_rose_quartz"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "create:brass_sheet"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "create:large_cogwheel"
        }
      }
    ],
    "source": "kubejs:sequenced/precision_mechanism_batch (100% x4) - blueprint form; blueprint uses polished rose quartz in place of the machine route's electron tubes",
    "category": "udsd_precision_mechanism"
  },
  {
    "result": {
      "item": "create:precision_mechanism",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "create:golden_sheet"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "create:cogwheel"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "create:large_cogwheel"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "minecraft:iron_nugget"
        }
      }
    ],
    "source": "installed jar: [机械动力] create-1.20.1-6.0.8.jar!/data/create/recipes/sequenced_assembly/precision_mechanism.json",
    "category": "udsd_precision_mechanism"
  },
  {
    "result": {
      "item": "create:precision_mechanism",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "create:brass_sheet"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "create:cogwheel"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "create:large_cogwheel"
        }
      },
      {
        "count": 5,
        "ingredient": {
          "item": "minecraft:iron_nugget"
        }
      }
    ],
    "source": "kubejs:sequenced/precision_mechanism_brass_sheet - brass sheet substitutes the original recipe's gold sheet; blueprint outputs 1",
    "category": "udsd_precision_mechanism"
  },
  {
    "result": {
      "item": "create:precision_mechanism",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "alexscaves:telecore"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "create:large_cogwheel"
        }
      }
    ],
    "source": "installed jar: [机械动力：原子计划]create_oppenheimered-1.0.5.jar!/data/create_oppenheimered/recipes/deploying/precision_mechanism_from_telecore.json",
    "category": "udsd_precision_mechanism"
  },
  {
    "result": {
      "item": "fluxnetworks:flux_core",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "minecraft:ender_eye"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "fluxnetworks:flux_dust"
        },
        "count": 4
      },
      {
        "ingredient": {
          "item": "minecraft:obsidian"
        },
        "count": 4
      }
    ],
    "source": "installed jar: [通量网络] FluxNetworks-1.20.1-7.2.1.15.jar!/data/fluxnetworks/recipes/fluxcore.json",
    "category": "udsd_precision_assembly"
  },
  {
    "result": {
      "item": "mekanism:energy_tablet",
      "count": 1
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "mekanism:dust_lithium"
        }
      },
      {
        "count": 3,
        "ingredient": {
          "tag": "forge:wires/gold"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "mekanism:alloy_infused"
        }
      }
    ],
    "source": "active workbench recipe",
    "category": "udsd_precision_assembly"
  },
  {
    "result": {
      "item": "ae2:calculation_processor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "ae2:certus_quartz_crystal"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:silicon"
        }
      }
    ],
    "source": "plain processor material list",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "ae2:engineering_processor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:diamond"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:silicon"
        }
      }
    ],
    "source": "plain processor material list",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "ae2:logic_processor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:gold_ingot"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:silicon"
        }
      }
    ],
    "source": "plain processor material list",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "appflux:energy_processor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "ae2:printed_silicon"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "appflux:printed_energy_processor"
        }
      }
    ],
    "source": "AE2 inscriber solid inputs",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "refinedstorage:advanced_processor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:silicon"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:diamond"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "refinedstorage:basic_processor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:silicon"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:iron_ingot"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "refinedstorage:improved_processor",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:silicon"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:gold_ingot"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "superbwarfare:ancient_cpu",
      "count": 5
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:ancient_cpu"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:ancient_debris"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:gold_block"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_processor_etching"
  },
  {
    "result": {
      "item": "kubejs:ai_targeting_core",
      "count": 1
    },
    "inputs": [
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:wires/copper"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/electrum"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "kubejs:vehicle_core/duroplast_plate"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:gems/quartz"
        }
      }
    ],
    "source": "pre-core IE arc furnace",
    "category": "udsd_vehicle_cores"
  },
  {
    "result": {
      "item": "kubejs:avionics_core",
      "count": 1
    },
    "inputs": [
      {
        "count": 10,
        "ingredient": {
          "tag": "forge:plates/aluminum"
        }
      },
      {
        "count": 6,
        "ingredient": {
          "tag": "forge:wires/copper"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:plates/electrum"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "kubejs:vehicle_core/duroplast_plate"
        }
      }
    ],
    "source": "pre-core IE arc furnace",
    "category": "udsd_vehicle_cores"
  },
  {
    "result": {
      "item": "kubejs:fire_control_core",
      "count": 1
    },
    "inputs": [
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:wires/copper"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/electrum"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:plates/brass"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "kubejs:vehicle_core/duroplast_plate"
        }
      }
    ],
    "source": "pre-core IE arc furnace",
    "category": "udsd_vehicle_cores"
  },
  {
    "result": {
      "item": "kubejs:power_management_core",
      "count": 1
    },
    "inputs": [
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:wires/copper"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:plates/constantan"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:plates/electrum"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "kubejs:vehicle_core/duroplast_plate"
        }
      }
    ],
    "source": "pre-core IE arc furnace",
    "category": "udsd_vehicle_cores"
  },
  {
    "result": {
      "item": "kubejs:radar_core",
      "count": 1
    },
    "inputs": [
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:wires/copper"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/electrum"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:gems/quartz"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "kubejs:vehicle_core/duroplast_plate"
        }
      }
    ],
    "source": "pre-core IE arc furnace",
    "category": "udsd_vehicle_cores"
  },
  {
    "result": {
      "item": "kubejs:stabilizer_core",
      "count": 1
    },
    "inputs": [
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/steel"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/brass"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:plates/nickel"
        }
      }
    ],
    "source": "pre-core IE arc furnace",
    "category": "udsd_vehicle_cores"
  },

  // 追加：工业路线的 MEK 控制核心变体。
  // 投料 = 2 钢制部件 + 1 MEK 高级感应元件 + 1 工程塑胶板，产出 2（工作台 1 + 蓝图额外 1）。
  // 刻意放在数组末尾：蓝图 id 由数组下标生成，追加不会改动任何既有条目的下标。
  {
    "result": {
      "item": "superbwarfare:laser_unit",
      "count": 2
    },
    "inputs": [
      {
        "count": 2,
        "ingredient": {
          "item": "immersiveengineering:component_steel"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:advanced_induction_cell"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "parallel industrial-induction route",
    "category": "udsd_laser_unit"
  }
];

ServerEvents.recipes(event => {
  UDSD_BLUEPRINT_RECIPES_INDUSTRY.forEach((rawRecipe, index) => {
    const recipe = global.udsdBalanceWorkbenchBlueprint(rawRecipe);
    if (!recipe) return;
    const result = { item: recipe.result.item };
    if (recipe.result.count && recipe.result.count !== 1) result.count = recipe.result.count;
    if (recipe.result.nbt) result.nbt = recipe.result.nbt;
    event.custom({
      type: 'immersiveengineering:blueprint',
      category: recipe.category,
      inputs: recipe.inputs.map(entry => ({
        base_ingredient: entry.ingredient,
        count: entry.count
      })),
      result: result
    }).id('kubejs:ie_blueprint/' + recipe.category + '/' + recipe.result.item.replace(':', '_') + '_' + index);
  });
});
