// Generated replacement engineering file (ordnance). Do not edit the live pack by hand.
// Every entry is limited to <=6 distinct inputs and <=6 physical stacks.
const UDSD_BLUEPRINT_RECIPES_ORDNANCE = [
  {
    "result": {
      "item": "superbwarfare:javelin_missile",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:seeker"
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
          "item": "superbwarfare:ap_head"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:missile_engine"
        }
      }
    ],
    "source": "direct workbench route; conversion route excluded",
    "category": "udsd_aerial_rockets"
  },
  {
    "result": {
      "item": "superbwarfare:medium_aerial_bomb",
      "count": 1
    },
    "inputs": [
      {
        "count": 16,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      },
      {
        "count": 18,
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        }
      },
      {
        "count": 3,
        "ingredient": {
          "item": "superbwarfare:grain"
        }
      }
    ],
    "source": "active 7x7 mechanical crafting recipe",
    "category": "udsd_aerial_rockets"
  },
  {
    "result": {
      "item": "superbwarfare:medium_rocket_ap",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:small_rocket"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:ap_head"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/medium_rocket_ap.json",
    "category": "udsd_aerial_rockets"
  },
  {
    "result": {
      "item": "superbwarfare:medium_rocket_cm",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:small_rocket"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:cm_head"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/medium_rocket_cm.json",
    "category": "udsd_aerial_rockets"
  },
  {
    "result": {
      "item": "superbwarfare:medium_rocket_he",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:small_rocket"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:he_head"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/medium_rocket_he.json",
    "category": "udsd_aerial_rockets"
  },
  {
    "result": {
      "item": "superbwarfare:small_aerial_bomb",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:medium_aerial_bomb"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/small_aerial_bomb_from_medium_aerial_bomb.json",
    "category": "udsd_aerial_rockets"
  },
  {
    "result": {
      "item": "superbwarfare:c4_bomb",
      "count": 2
    },
    "inputs": [
      {
        "count": 8,
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:clock"
        }
      }
    ],
    "source": "direct workbench route",
    "category": "udsd_c4_bomb"
  },
  {
    "result": {
      "nbt": "{Control:1}",
      "item": "superbwarfare:c4_bomb",
      "count": 2
    },
    "inputs": [
      {
        "count": 8,
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:comparator"
        }
      }
    ],
    "source": "remote-control workbench route",
    "category": "udsd_c4_bomb"
  },
  {
    "result": {
      "item": "superbwarfare:large_anti_ground_missile",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:seeker"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:missile_engine"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:tnt"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:plates/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/large_anti_ground_missile.json",
    "category": "udsd_guided_missiles"
  },
  {
    "result": {
      "item": "superbwarfare:medium_anti_air_missile",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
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
          "item": "minecraft:iron_bars"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:missile_engine"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:seeker"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/medium_anti_air_missile.json",
    "category": "udsd_guided_missiles"
  },
  {
    "result": {
      "item": "superbwarfare:medium_anti_ground_missile",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:javelin_missile"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/medium_anti_ground_missile.json",
    "category": "udsd_guided_missiles"
  },
  {
    "result": {
      "item": "superbwarfare:swarm_drone",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:propeller"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:cell"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:seeker"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:motor"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/swarm_drone.json",
    "category": "udsd_guided_missiles"
  },
  {
    "result": {
      "item": "superbwarfare:large_shell_ap",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:ap_head"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:grain"
        }
      }
    ],
    "source": "plain SBW workbench route",
    "category": "udsd_large_projectiles"
  },
  {
    "result": {
      "item": "superbwarfare:large_shell_cm",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:cm_head"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/large_shell_cm.json",
    "category": "udsd_large_projectiles"
  },
  {
    "result": {
      "item": "superbwarfare:large_shell_gs",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:gs_head"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/large_shell_gs.json",
    "category": "udsd_large_projectiles"
  },
  {
    "result": {
      "item": "superbwarfare:large_shell_he",
      "count": 1
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:he_head"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:grain"
        }
      }
    ],
    "source": "plain SBW workbench route",
    "category": "udsd_large_projectiles"
  },
  {
    "result": {
      "item": "superbwarfare:large_shell_wp",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:wp_head"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/large_shell_wp.json",
    "category": "udsd_large_projectiles"
  },
  {
    "result": {
      "item": "superbwarfare:mortar_shell",
      "count": 8
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:fusee"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/mortar_shell.json",
    "category": "udsd_large_projectiles"
  },
  {
    "result": {
      "item": "superbwarfare:mortar_shell_wp",
      "count": 8
    },
    "inputs": [
      {
        "ingredient": {
          "item": "minecraft:blaze_powder"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:fusee"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:bone_meal"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/mortar_shell_wp.json",
    "category": "udsd_large_projectiles"
  },
  {
    "result": {
      "item": "superbwarfare:handgun_ammo",
      "count": 48
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/copper"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:plates/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/handgun_ammo.json",
    "category": "udsd_light_ammunition"
  },
  {
    "result": {
      "item": "superbwarfare:rifle_ammo",
      "count": 48
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:plates/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/rifle_ammo.json",
    "category": "udsd_light_ammunition"
  },
  {
    "result": {
      "item": "superbwarfare:shotgun_ammo",
      "count": 24
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/lead"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:plates/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/shotgun_ammo.json",
    "category": "udsd_light_ammunition"
  },
  {
    "result": {
      "item": "superbwarfare:sniper_ammo",
      "count": 8
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/tungsten"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:plates/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/sniper_ammo.json",
    "category": "udsd_light_ammunition"
  },
  {
    "result": {
      "item": "superbwarfare:taser_electrode",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "minecraft:string"
        },
        "count": 4
      },
      {
        "ingredient": {
          "item": "minecraft:lightning_rod"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/taser_electrode.json",
    "category": "udsd_light_ammunition"
  },
  {
    "result": {
      "item": "kubejs:primed_small_shell_propellant",
      "count": 8
    },
    "inputs": [
      {
        "count": 16,
        "ingredient": {
          "tag": "forge:ingots/copper"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "minecraft:gunpowder"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "superbwarfare:primer"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_small_projectiles_1"
  },
  {
    "result": {
      "item": "superbwarfare:small_shell_aa",
      "count": 16
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:iron_ingot"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/small_shell_aa.json",
    "category": "udsd_small_projectiles_1"
  },
  {
    "result": {
      "item": "superbwarfare:small_shell_ap",
      "count": 8
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:tungsten_rod"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:ingots/copper"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "minecraft:gunpowder"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:primer"
        }
      }
    ],
    "source": "plain SBW workbench route",
    "category": "udsd_small_projectiles_1"
  },
  {
    "result": {
      "item": "superbwarfare:small_shell_gs",
      "count": 12
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "superbwarfare:ingots/lead"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/small_shell_gs.json",
    "category": "udsd_small_projectiles_1"
  },
  {
    "result": {
      "item": "superbwarfare:small_shell_he",
      "count": 8
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/small_shell_he.json",
    "category": "udsd_small_projectiles_1"
  },
  {
    "result": {
      "item": "superbwarfare:grenade_40mm",
      "count": 30
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:primer"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:fusee"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_small_projectiles_2"
  },
  {
    "result": {
      "item": "superbwarfare:heavy_ammo",
      "count": 6
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:primer"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/copper"
        },
        "count": 2
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/heavy_ammo.json",
    "category": "udsd_small_projectiles_2"
  },
  {
    "result": {
      "item": "superbwarfare:rpg_rocket_standard",
      "count": 2
    },
    "inputs": [
      {
        "ingredient": {
          "item": "minecraft:iron_ingot"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:plates/copper"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:fusee"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/rpg_rocket_standard.json",
    "category": "udsd_small_projectiles_2"
  },
  {
    "result": {
      "item": "superbwarfare:rpg_rocket_tbg",
      "count": 2
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:iron_ingot"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:fusee"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/rpg_rocket_tbg.json",
    "category": "udsd_small_projectiles_2"
  },
  {
    "result": {
      "item": "superbwarfare:small_rocket",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:copper_ingot"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "superbwarfare:fusee"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:grain"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/small_rocket.json",
    "category": "udsd_small_projectiles_2"
  },
  {
    "result": {
      "item": "kubejs:annihilation_arrow",
      "count": 24
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:pellet_antimatter"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "mekanism:pellet_plutonium"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:carbon_reinforced_arrow",
      "count": 4
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "immersiveengineering:ingot_hop_graphite"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:charged_crystal_arrow",
      "count": 8
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "ae2:charged_certus_quartz_crystal"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:charged_redstone_crystal_arrow",
      "count": 8
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "appflux:charged_redstone"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:depleted_uranium_arrow",
      "count": 24
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "mekanism:reprocessed_fissile_fragment"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:lead_heavy_boosted_arrow",
      "count": 8
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:ingots/lead"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/steel"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:grain"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:lightweight_titanium_reinforced_arrow",
      "count": 4
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "create_tank_defenses:alpha_titanium_sheet"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:modern_arrow",
      "count": 8
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "tag": "forge:ingots/steel"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "tag": "forge:rods/aluminum"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "kubejs:tungsten_boosted_arrow",
      "count": 8
    },
    "inputs": [
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:cemented_carbide_ingot"
        }
      },
      {
        "count": 2,
        "ingredient": {
          "item": "superbwarfare:tungsten_rod"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "item": "immersiveengineering:plate_duroplast"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:grain"
        }
      }
    ],
    "source": "historical pre-core arrow arc furnace",
    "category": "udsd_special_arrows"
  },
  {
    "result": {
      "item": "superbwarfare:blu_43_mine",
      "count": 8
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:green_concrete"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:stone_pressure_plate"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/blu_43_mine.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:claymore_mine",
      "count": 2
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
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
          "item": "minecraft:stick"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:tripwire_hook"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/claymore_mine.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:edd",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "tag": "minecraft:planks"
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
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:laser_unit"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/edd.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:hand_grenade",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:ingots/iron"
        },
        "count": 4
      },
      {
        "ingredient": {
          "item": "minecraft:tripwire_hook"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/hand_grenade.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:lunge_mine",
      "count": 2
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:stick"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:tnt"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/lunge_mine.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:ptkm_1r",
      "count": 1
    },
    "inputs": [
      {
        "ingredient": {
          "item": "minecraft:iron_bars"
        },
        "count": 2
      },
      {
        "ingredient": {
          "tag": "forge:ingots/iron"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:calibrated_sculk_sensor"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:gunpowder"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "superbwarfare:large_shell_ap"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/ptkm_1r.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:rgo_grenade",
      "count": 4
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:stone_button"
        },
        "count": 1
      },
      {
        "ingredient": {
          "item": "minecraft:tripwire_hook"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:ingots/iron"
        },
        "count": 4
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/rgo_grenade.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:tm_62",
      "count": 2
    },
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        },
        "count": 6
      },
      {
        "ingredient": {
          "item": "minecraft:green_concrete"
        },
        "count": 2
      },
      {
        "ingredient": {
          "item": "minecraft:stone_pressure_plate"
        },
        "count": 1
      }
    ],
    "source": "installed jar: [[SBW]卓越前线]superbwarfare-0.8.9-final-mc1.20.1-6effe4385-all.jar!/data/superbwarfare/recipes/tm_62.json",
    "category": "udsd_special_demolition"
  },
  {
    "result": {
      "item": "superbwarfare:ap_head",
      "count": 10
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:tungsten_rod"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:fusee"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_warhead_components"
  },
  {
    "result": {
      "item": "superbwarfare:cm_head",
      "count": 10
    },
    "inputs": [
      {
        "count": 16,
        "ingredient": {
          "item": "superbwarfare:grenade_40mm"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:gunpowder"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_warhead_components"
  },
  {
    "result": {
      "item": "superbwarfare:fusee",
      "count": 64
    },
    "inputs": [
      {
        "count": 16,
        "ingredient": {
          "item": "minecraft:stone_button"
        }
      },
      {
        "count": 16,
        "ingredient": {
          "item": "minecraft:redstone"
        }
      },
      {
        "count": 16,
        "ingredient": {
          "item": "minecraft:iron_nugget"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_warhead_components"
  },
  {
    "result": {
      "item": "superbwarfare:gs_head",
      "count": 10
    },
    "inputs": [
      {
        "count": 16,
        "ingredient": {
          "tag": "forge:ingots/lead"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "minecraft:gunpowder"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_warhead_components"
  },
  {
    "result": {
      "item": "superbwarfare:he_head",
      "count": 10
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "forge:ingots/iron"
        }
      },
      {
        "count": 8,
        "ingredient": {
          "tag": "superbwarfare:ingots/steel"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "item": "superbwarfare:fusee"
        }
      }
    ],
    "source": "historical pre-core arc furnace",
    "category": "udsd_warhead_components"
  },
  {
    "result": {
      "item": "superbwarfare:wp_head",
      "count": 2
    },
    "inputs": [
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:plates/iron"
        }
      },
      {
        "count": 4,
        "ingredient": {
          "tag": "forge:dusts/sulfur"
        }
      },
      {
        "count": 1,
        "ingredient": {
          "item": "superbwarfare:high_energy_explosives"
        }
      }
    ],
    "source": "plain industrial workbench alternative",
    "category": "udsd_warhead_components"
  }
];

ServerEvents.recipes(event => {
  UDSD_BLUEPRINT_RECIPES_ORDNANCE.forEach((rawRecipe, index) => {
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
  // 独立新增四种整盒弹药蓝图，保留上面的全部散装条目及其原有配方 ID。
  UDSD_BLUEPRINT_RECIPES_ORDNANCE.forEach(rawRecipe => {
    const recipe = global.udsdBoxedAmmunitionBlueprint(rawRecipe);
    if (!recipe) return;
    event.custom({
      type: 'immersiveengineering:blueprint',
      category: recipe.category,
      inputs: recipe.inputs.map(entry => ({ base_ingredient: entry.ingredient, count: entry.count })),
      result: recipe.result
    }).id('kubejs:ie_blueprint/' + recipe.category + '/' + recipe.result.item.replace(':', '_') + '_boxed');
  });
});
