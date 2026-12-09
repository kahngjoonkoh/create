// Only the Create Armorer guns, built with Create machines (Create: Immersive TaCZ Integration), are obtainable.
// TaCZ's own ~50 modern guns and every Gun Smith Table recipe (incl. Create Armorer's bench recipes) are removed.
ServerEvents.recipes(event => {
  const before = event.countRecipes({ type: 'tacz:gun_smith_table_crafting' })
  event.remove({ type: 'tacz:gun_smith_table_crafting' })
  console.info(`guns.js: removed ${before} Gun Smith Table recipes`)

  // The addon fills shotgun shells into TaCZ's generic 12g, but the Create shotguns take create_armorer:shotgun.
  event.remove({ id: 'createimmersivetacz:ammo/twelve_gauge_shell_fill' })
  event.custom({"type": "create:sequenced_assembly", "ingredient": {"item": "createimmersivetacz:twelve_gauge_shell"}, "loops": 1, "results": [{"id": "tacz:ammo", "count": 1, "components": {"minecraft:custom_data": {"AmmoId": "create_armorer:shotgun"}}}], "sequence": [{"type": "create:deploying", "ingredients": [{"item": "createimmersivetacz:twelve_gauge_shell"}, {"item": "createimmersivetacz:primer"}], "results": [{"id": "createimmersivetacz:twelve_gauge_shell"}]}, {"type": "create:filling", "ingredients": [{"item": "createimmersivetacz:twelve_gauge_shell"}, {"fluid": "createimmersivetacz:gunpowder_fluid", "type": "fluid_stack", "amount": 25}], "results": [{"id": "createimmersivetacz:twelve_gauge_shell"}]}], "transitional_item": {"id": "createimmersivetacz:twelve_gauge_shell"}}).id('kubejs:create_armorer_shotgun_shell_fill')
})

// Hide TaCZ's advancement tab: no display = invisible, impossible trigger = never granted (and no coin reward).
const TACZ_ADVANCEMENTS = ['ammo_reserve', 'ammo_workbench', 'arms_exhibition', 'attachment_workbench', 'bigger_ammo_reserve',
  'craft_first_attachment', 'craft_first_gun', 'display_case_place_gun', 'dodge_this', 'faith_into_chamber', 'full_assault',
  'gunship', 'gun_smith_table', 'hunt_showdown', 'invisible', 'pegboard_place_gun', 'range_time', 'root', 'sniper_showdown',
  'target_hit', 'timeless_zero', 'times_changed', 'wings_of_theve']
ServerEvents.generateData('last', event => {
  TACZ_ADVANCEMENTS.forEach(a => event.json(`tacz:advancement/${a}`,
    { criteria: { never: { trigger: 'minecraft:impossible' } } }))
})

// Gun advancements in Create's tab; economy.js pays for them by frame (task 16, goal 64, challenge 512).
const GUNS = ['cannon_40mm_salamander', 'gl_revolver_devastator', 'mg_platemag_flywheel', 'pistol_auto_stress',
  'pistol_revolver_torque', 'rifle_assult_crane', 'rifle_assult_roller', 'shotgun_db_stone', 'shotgun_pump_bearing',
  'smg_auto_crank', 'sniper_semi_clockwork', 'sniper_semi_m1', 'special_melee_wrench']
const has = (items, data) => ({ trigger: 'minecraft:inventory_changed',
  conditions: { items: [data ? { items: items, predicates: { 'minecraft:custom_data': data } } : { items: items }] } })
const gunItem = id => ({ id: 'tacz:modern_kinetic_gun', components: { 'minecraft:custom_data': { GunId: `create_armorer:${id}` } } })
const adv = (parent, icon, title, description, frame, criteria) => ({ parent: parent,
  display: { icon: icon, title: { text: title }, description: { text: description }, frame: frame },
  criteria: criteria })
ServerEvents.generateData('last', event => {
  event.json('kubejs:advancement/guns/gun_part', adv('create:root', { id: 'createimmersivetacz:gun_barrel' },
    'Machined Metal', 'Make a gun barrel, trigger mechanism or firing mechanism', 'task',
    { part: has(['createimmersivetacz:gun_barrel', 'createimmersivetacz:gun_trigger', 'createimmersivetacz:firing_mechanism']) }))
  event.json('kubejs:advancement/guns/ammo', adv('kubejs:guns/gun_part', { id: 'createimmersivetacz:primer' },
    'Ammo Line', 'Fill your first round of ammunition', 'task', { ammo: has(['tacz:ammo']) }))
  event.json('kubejs:advancement/guns/armorer', adv('kubejs:guns/gun_part', gunItem('pistol_revolver_torque'),
    'Armorer', 'Assemble your first Create gun', 'goal', { gun: has(['tacz:modern_kinetic_gun']) }))
  const all = {}
  GUNS.forEach(g => all[g] = has(['tacz:modern_kinetic_gun'], `{GunId:"create_armorer:${g}"}`))
  event.json('kubejs:advancement/guns/arsenal', adv('kubejs:guns/armorer', gunItem('mg_platemag_flywheel'),
    'Arsenal', 'Own all 13 Create guns', 'challenge', all))
})
