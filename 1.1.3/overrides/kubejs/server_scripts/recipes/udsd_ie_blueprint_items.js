// IE's cheap paper-and-dye recipes stay disabled. Instead, duplicate blueprints can be
// reworked into the three original utility blueprints by paying suitable materials.
ServerEvents.recipes(event => {
  event.remove({ id: 'immersiveengineering:crafting/blueprint_components' });
  event.remove({ id: 'immersiveengineering:crafting/blueprint_molds' });

  // Every IE blueprint, including KubeJS-added categories, uses this one item id;
  // its category is stored only in NBT. A normal item ingredient deliberately ignores
  // that NBT, so any existing or future IE blueprint can serve as the donor blueprint.
  const anyBlueprint = 'immersiveengineering:blueprint';

  event.shapeless(
    Item.of('immersiveengineering:blueprint', '{blueprint:"components"}'),
    [anyBlueprint, '3x immersiveengineering:component_steel']
  ).id('kubejs:blueprint_rework/components');

  event.shapeless(
    Item.of('immersiveengineering:blueprint', '{blueprint:"electrode"}'),
    [anyBlueprint, '3x immersiveengineering:graphite_electrode']
  ).id('kubejs:blueprint_rework/electrode');

  event.shapeless(
    Item.of('immersiveengineering:blueprint', '{blueprint:"molds"}'),
    [anyBlueprint, '3x #forge:plates']
  ).id('kubejs:blueprint_rework/molds');
});
