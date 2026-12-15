// /spawn and /home for every player (no permission level needed).
// ponytail: no cooldown or combat check; add one if players abuse /home to escape fights.
ServerEvents.commandRegistry(event => {
  const { commands: Commands } = event

  const tp = (player, dim, x, y, z) =>
    player.server.runCommandSilent(`execute in ${dim} run tp ${player.username} ${x} ${y} ${z}`)

  event.register(Commands.literal('spawn').executes(ctx => {
    const player = ctx.source.playerOrException
    const s = player.server.overworld().getSharedSpawnPos()
    tp(player, 'minecraft:overworld', s.x + 0.5, s.y, s.z + 0.5)
    return 1
  }))

  event.register(Commands.literal('home').executes(ctx => {
    const player = ctx.source.playerOrException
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
