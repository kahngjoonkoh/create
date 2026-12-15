// Protected zones: a square of RADIUS blocks around world spawn plus the boxes in EXTRA, overworld, all heights.
// Non-ops can't break/place blocks, pour buckets or light fires there; explosions hurt but don't break blocks.
// Everything else (doors, buttons, chests, Numismatics terminals and vendors) stays usable; PvP unchanged.
// ponytail: Create contraptions/ships pushed in from outside and fire spreading in aren't covered; GriefLogger + rollback are the fallback.
const RADIUS = 48
const EXTRA = [
  [26, -42, 92, 42], // [x1, z1, x2, z2]: winter train station east of spawn, track behind it at x 74
]
const NO_USE = /(^minecraft:flint_and_steel$|^minecraft:fire_charge$|_bucket$)/
const SAFE_BUCKETS = ['minecraft:bucket', 'minecraft:milk_bucket']

function inZone(level, x, z) {
  if (String(level.dimension) !== 'minecraft:overworld') return false
  const s = level.getSharedSpawnPos()
  if (Math.abs(x - s.x) <= RADIUS && Math.abs(z - s.z) <= RADIUS) return true
  return EXTRA.some(e => x >= e[0] && x <= e[2] && z >= e[1] && z <= e[3])
}

function deny(event, player) {
  if (player) player.setStatusMessage(Text.red('This area is protected'))
  event.cancel()
}

BlockEvents.broken(event => {
  const p = event.player, b = event.block
  if (p && p.op) return
  if (inZone(b.level, b.x, b.z)) deny(event, p)
})

BlockEvents.placed(event => {
  const p = event.player, b = event.block
  if (p && p.op) return
  if (inZone(b.level, b.x, b.z)) deny(event, p) // also stops deployers/fake players reaching in
})

BlockEvents.rightClicked(event => {
  const p = event.player, b = event.block, id = String(event.item.id)
  if (p.op || !NO_USE.test(id) || SAFE_BUCKETS.includes(id)) return
  if (inZone(b.level, b.x, b.z)) deny(event, p)
})

ItemEvents.rightClicked(event => {
  const p = event.player, id = String(event.item.id)
  if (p.op || !NO_USE.test(id) || SAFE_BUCKETS.includes(id)) return
  if (inZone(p.level, p.x, p.z)) deny(event, p)
})

LevelEvents.afterExplosion(event => {
  // Creepers anywhere: still damage and knock back, never break blocks.
  const src = event.exploder
  if (src && String(src.type) === 'minecraft:creeper') { event.removeAllAffectedBlocks(); return }
  const keep = []
  event.affectedBlocks.forEach(b => { if (inZone(event.level, b.x, b.z)) keep.push(b) })
  keep.forEach(b => event.removeAffectedBlock(b))
})

// Shops anywhere: Create drills and saws can't break Numismatics blocks (hand-breaking is already owner/trusted only).
ServerEvents.tags('block', event => {
  event.add('create:non_breakable', '#numismatics:numismatics_blocks')
})
