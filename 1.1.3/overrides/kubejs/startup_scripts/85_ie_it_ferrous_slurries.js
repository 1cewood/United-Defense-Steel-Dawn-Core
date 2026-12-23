// priority: 85
// IE/IT 铸铁、钢批量冶炼仅使用这两种中间流体。
// 新增流体注册需要完整重启客户端/服务器，不能仅执行 /reload。
StartupEvents.registry('fluid', event => {
    event.create('cast_iron_smelting_slurry')
        .displayName('铸铁冶炼料浆')
        .thickTexture(0x69574D)
        .bucketColor(0x69574D);

    event.create('steel_smelting_slurry')
        .displayName('钢冶炼料浆')
        .thickTexture(0x667680)
        .bucketColor(0x667680);
});
