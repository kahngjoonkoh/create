// Server economy, all event driven (no polling):
//  - advancement earned  -> coins into the inventory + message (sprocket / cog / crown)
//  - first join of a KST day -> 1 bevel + message (checked on join and on the playtime timer)
//  - every 30 played minutes -> 1 bevel + message (per-player timer started on join, progress kept in player NBT)
const REWARD = { task: ['sprocket', 16], goal: ['cog', 64], challenge: ['crown', 512] }
const PLAY_MINUTES = 30
const KST_DAY = () => Math.floor((Date.now() + 9 * 3600000) / 86400000)
const sessions = {} // username -> token; stops an old timer after a relog

// Coin "ding" for the player only (Numismatics has no sounds of its own).
function coinSound(player) {
  const n = player.username
  player.server.runCommandSilent(`execute at ${n} run playsound minecraft:entity.experience_orb.pickup player ${n} ~ ~ ~ 1 1.4`)
  player.server.runCommandSilent(`execute at ${n} run playsound minecraft:block.chain.place player ${n} ~ ~ ~ 0.8 1.6`)
}

function daily(player) {
  const d = player.persistentData
  if (d.getLong('dailyDay') == KST_DAY()) return
  d.putLong('dailyDay', KST_DAY())
  player.give(Item.of('numismatics:bevel'))
  coinSound(player)
  player.tell(Text.gold('Daily reward: +8¤. Resets at 00:00 KST.'))
}

function playMinute(server, name, token) {
  server.scheduleInTicks(1200, () => {
    const p = server.getPlayer(name)
    if (!p || sessions[name] !== token) return
    const d = p.persistentData
    const m = d.getInt('playMinutes') + 1
    if (m >= PLAY_MINUTES) {
      d.putInt('playMinutes', 0)
      p.give(Item.of('numismatics:bevel'))
      coinSound(p)
      p.tell(Text.gold('+8¤ for 30 minutes played'))
    } else {
      d.putInt('playMinutes', m)
    }
    daily(p) // online across midnight
    playMinute(server, name, token)
  })
}

PlayerEvents.loggedIn(event => {
  const p = event.player
  const name = p.username
  sessions[name] = Math.random()
  playMinute(event.server, name, sessions[name])
  daily(p)
})

PlayerEvents.advancement(event => {
  const adv = event.advancement
  if (!adv.hasDisplay()) return // recipe unlocks and other hidden bookkeeping
  const reward = REWARD[String(adv.display.type).toLowerCase()]
  if (!reward) return
  event.player.give(Item.of('numismatics:' + reward[0]))
  coinSound(event.player)
  event.player.tell(Text.gold(`+${reward[1]}¤ for `).append(adv.title))
})
