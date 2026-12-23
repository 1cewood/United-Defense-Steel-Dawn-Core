// Alex's Caves：16 色冰糖块仅作为方块与工业原料使用，不再具有食物属性。

ItemEvents.modification(event => {
    const colors = [
        'white',
        'orange',
        'magenta',
        'light_blue',
        'yellow',
        'lime',
        'pink',
        'gray',
        'light_gray',
        'cyan',
        'purple',
        'blue',
        'brown',
        'green',
        'red',
        'black'
    ];

    colors.forEach(color => {
        event.modify(`alexscaves:rock_candy_${color}`, item => {
            // KubeJS 2001.6.5 会把底层 kjs$setFoodProperties 方法
            // 以 setFoodProperties 名称暴露给 Rhino 脚本。
            item.setFoodProperties(null);
        });
    });
});
