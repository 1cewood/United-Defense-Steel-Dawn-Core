// Create Additional Logistics 1.4.5 exposes this integration recipe even when
// CC:Tweaked is absent. Remove only the unusable recipe whose missing ingredient
// otherwise makes KubeJS report one failed recipe during every resource reload.
ServerEvents.recipes(event => {
    event.remove({ id: 'createadditionallogistics:crafting/trains/network_monitor' });
});
