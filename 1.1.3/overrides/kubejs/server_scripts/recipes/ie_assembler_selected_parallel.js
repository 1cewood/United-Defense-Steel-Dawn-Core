// 2026-10-22：已暂停，等待仅用 KJS 实现且验证装配机专属限制。
// 原生 shapeless_fluid 同时开放普通工作台；不满足用户要求，禁止注册下面 12 条。
// 数据保留便于后续继续；原灌装机配方和其他配方不动。不得通过新增 jar/数据包启用。
// Assembler（三套模板/储液槽），不是蓝图自动装配台。
// 保留所有原灌装配方；逐条复制固体、流体标签、精确 mB 与产出，不额外倍增。
// 下面是暂停前的历史注册逻辑，目前不执行。
// 原始配方 ID 留在 source，便于核验；装配机工时/耗电使用自身配置。
const UDSD_IE_ASSEMBLER_PARALLEL_ENABLED = false;
const UDSD_IE_ASSEMBLER_PARALLEL_ROUTES = [
  {
    "id": "kubejs:ie/assembler_parallel/wp_head_napalm",
    "source": "kubejs:ie/bottling_machine/wp_head_napalm",
    "inputs": [
      {
        "ingredient": {
          "item": "superbwarfare:he_head"
        },
        "count": 1
      },
      {
        "ingredient": {
          "tag": "forge:dusts/sulfur"
        },
        "count": 2
      }
    ],
    "fluid": {
      "tag": "forge:napalm",
      "amount": 250
    },
    "result": {
      "item": "superbwarfare:wp_head",
      "count": 2
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/high_energy_explosives_nitropowder_napalm",
    "source": "kubejs:ie/bottling_machine/high_energy_explosives_nitropowder_napalm",
    "inputs": [
      {
        "ingredient": {
          "item": "createbigcannons:nitropowder"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "forge:napalm",
      "amount": 100
    },
    "result": {
      "item": "superbwarfare:high_energy_explosives",
      "count": 8
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/high_energy_explosives_nitropowder_diesel",
    "source": "kubejs:ie/bottling_machine/high_energy_explosives_nitropowder_diesel",
    "inputs": [
      {
        "ingredient": {
          "item": "createbigcannons:nitropowder"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "forge:diesel",
      "amount": 100
    },
    "result": {
      "item": "superbwarfare:high_energy_explosives",
      "count": 3
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/high_energy_explosives_petcoke_napalm",
    "source": "kubejs:ie/bottling_machine/high_energy_explosives_petcoke_napalm",
    "inputs": [
      {
        "ingredient": {
          "item": "immersivepetroleum:petcoke_dust"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "forge:napalm",
      "amount": 10
    },
    "result": {
      "item": "superbwarfare:high_energy_explosives",
      "count": 1
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/guncotton_fiberboard_diesel",
    "source": "kubejs:ie/bottling_machine/guncotton_from_fiberboard_diesel",
    "inputs": [
      {
        "ingredient": {
          "item": "immersiveengineering:fiberboard"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "forge:diesel",
      "amount": 50
    },
    "result": {
      "item": "createbigcannons:guncotton",
      "count": 1
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/guncotton_fiberboard_gasoline",
    "source": "kubejs:ie/bottling_machine/guncotton_from_fiberboard_gasoline",
    "inputs": [
      {
        "ingredient": {
          "item": "immersiveengineering:fiberboard"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "forge:gasoline",
      "amount": 50
    },
    "result": {
      "item": "createbigcannons:guncotton",
      "count": 1
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/guncotton_fiberboard_napalm",
    "source": "kubejs:ie/bottling_machine/guncotton_from_fiberboard_napalm",
    "inputs": [
      {
        "ingredient": {
          "item": "immersiveengineering:fiberboard"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "forge:napalm",
      "amount": 25
    },
    "result": {
      "item": "createbigcannons:guncotton",
      "count": 1
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/fiberboard_wood_dust",
    "source": "kubejs:fiberboard/ie/bottling_wood_dust",
    "inputs": [
      {
        "ingredient": {
          "tag": "forge:dusts/wood"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "kubejs:fiberboard/phenolic_resin",
      "amount": 125
    },
    "result": {
      "item": "immersiveengineering:fiberboard",
      "count": 1
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/fiberboard_hemp_fiber",
    "source": "kubejs:fiberboard/ie/bottling_hemp_fiber",
    "inputs": [
      {
        "ingredient": {
          "tag": "forge:fiber_hemp"
        },
        "count": 3
      }
    ],
    "fluid": {
      "tag": "kubejs:fiberboard/phenolic_resin",
      "amount": 125
    },
    "result": {
      "item": "immersiveengineering:fiberboard",
      "count": 2
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/fiberboard_string",
    "source": "kubejs:fiberboard/ie/bottling_string",
    "inputs": [
      {
        "ingredient": {
          "tag": "forge:string"
        },
        "count": 3
      }
    ],
    "fluid": {
      "tag": "kubejs:fiberboard/phenolic_resin",
      "amount": 125
    },
    "result": {
      "item": "immersiveengineering:fiberboard",
      "count": 2
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/concrete",
    "source": "kubejs:concrete/ie/bottling",
    "inputs": [
      {
        "ingredient": {
          "tag": "kubejs:concrete/fiber_scaffolds"
        },
        "count": 1
      }
    ],
    "fluid": {
      "tag": "kubejs:concrete/wet_concrete",
      "amount": 1000
    },
    "result": {
      "item": "immersiveengineering:concrete",
      "count": 1
    }
  },
  {
    "id": "kubejs:ie/assembler_parallel/cardboard_pulp_hot_water",
    "source": "kubejs:1_1_3/hot_water/ie/cardboard_pulp",
    "inputs": [
      {
        "ingredient": {
          "tag": "create:pulpifiable"
        },
        "count": 4
      }
    ],
    "fluid": {
      "tag": "kubejs:it_hot_water",
      "amount": 125
    },
    "result": {
      "item": "create:pulp",
      "count": 2
    }
  }
];

ServerEvents.recipes(event => {
    // 不注册任何普通工作台/装配机共享配方；对应灌装机路线继续保留。
    if (!UDSD_IE_ASSEMBLER_PARALLEL_ENABLED) return;
    UDSD_IE_ASSEMBLER_PARALLEL_ROUTES.forEach(route => {
        const ingredients = [];
        route.inputs.forEach(input => {
            // 普通合成 Ingredient 不支持 count；每份材料展开成一个真实模板格。
            for (let i = 0; i < input.count; i++) ingredients.push(input.ingredient);
        });
        ingredients.push({
            type: 'immersiveengineering:fluid',
            tag: route.fluid.tag,
            amount: route.fluid.amount
        });
        if (ingredients.length > 9) throw new Error('Assembler template exceeds nine slots: ' + route.id);
        event.custom({
            type: 'immersiveengineering:shapeless_fluid',
            category: 'misc',
            ingredients: ingredients,
            result: route.result
        }).id(route.id);
    });
});
