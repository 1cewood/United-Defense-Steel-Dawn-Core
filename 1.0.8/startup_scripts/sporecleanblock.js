StartupEvents.registry('block', event => {
    event.create('spore_purifier') 
        .displayName('脉冲净化舱') 
        .material('metal')       
        .hardness(2.0)           
        .soundType('netherite_block') 
        .lightLevel(1.0)         
        .textureAll('kubejs:block/sporecleanblock'); // 继续使用你现在的紫色贴图

});