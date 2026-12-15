// /spawn and /home for every player (no permission level needed), plus a PvP combat tag:
// hitting or being hit by a player (melee or projectile) tags both for COMBAT_SECONDS. While tagged,
// /spawn and /home are refused, and logging out kills you (items drop as usual).
// ponytail: tags live in memory, so a server restart clears them; mob damage never tags.
const COMBAT_SECONDS = 15
const combatUntil = {} // player UUID string -> ms timestamp

function combatLeft(player) {
  return Math.ceil(((combatUntil[String(player.uuid)] || 0) - Date.now()) / 1000)
}

function tag(player) {
  if (combatLeft(player) <= 0) player.tell(Text.red(`In combat: logging out in the next ${COMBAT_SECONDS}s kills you`))
  combatUntil[String(player.uuid)] = Date.now() + COMBAT_SECONDS * 1000
}

EntityEvents.afterHurt('minecraft:player', event => {
  const victim = event.entity, attacker = event.source.entity // projectile owner for arrows etc.
  if (!attacker || !attacker.isPlayer() || String(attacker.uuid) === String(victim.uuid)) return
  tag(victim)
  tag(attacker)
})

PlayerEvents.loggedOut(event => {
  const p = event.player
  if (combatLeft(p) > 0 && p.alive) {
    p.server.tell(Text.red(`${p.username} logged out in combat and died`))
    p.kill()
  }
  delete combatUntil[String(p.uuid)]
})

ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event

  const tp = (player, dim, x, y, z) =>
    player.server.runCommandSilent(`execute in ${dim} run tp ${player.username} ${x} ${y} ${z}`)

  const inCombat = player => {
    const left = combatLeft(player)
    if (left > 0) player.tell(Text.red(`You're in combat. Wait ${left}s.`))
    return left > 0
  }

  event.register(Commands.literal('spawn').executes(ctx => {
    const player = ctx.source.playerOrException
    if (inCombat(player)) return 0
    const s = player.server.overworld().getSharedSpawnPos()
    tp(player, 'minecraft:overworld', s.x + 0.5, s.y, s.z + 0.5)
    return 1
  }))

  event.register(Commands.literal('home').executes(ctx => {
    const player = ctx.source.playerOrException
    if (inCombat(player)) return 0
    const pos = player.getRespawnPosition()
    if (!pos) { player.tell(Text.red('No bed set. Sleep in a bed first.')); return 0 }
    const dim = player.getRespawnDimension()
    const level = player.server.getLevel(dim)
    const block = level.getBlock(pos.x, pos.y, pos.z)
    if (!block.hasTag('minecraft:beds') && String(block.id) !== 'minecraft:respawn_anchor') {
      player.tell(Text.red('Your bed is gone. Sleep in a new bed first.'))
      return 0
    }
    tp(player, dim.location(), pos.x + 0.5, pos.y + 0.6, pos.z + 0.5) // on top of the bed
    return 1
  }))
})
