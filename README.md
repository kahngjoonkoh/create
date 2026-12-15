# Create Aero Pack

Create + Create Aeronautics on Minecraft **1.21.1**, **NeoForge 21.1.268**, Java 21.
Server: `create.kahngjoonkoh.dev` (whitelisted; ask to be added).

## Install

Download the latest `.mrpack` from this repo's Releases and import it in any launcher that reads Modrinth packs
(Modrinth App, Prism Launcher, FoldCraftLauncher). The launcher downloads NeoForge and every mod itself;
server-only mods are skipped on clients.

## Android (FoldCraftLauncher)

Tested on a Galaxy S25 (Snapdragon 8 Elite / Adreno 830), FCL 1.3.5, with the MobileGlues renderer.

1. Get FCL only from <https://github.com/FCL-Team/FoldCraftLauncher/releases>.
2. FCL → install → **Modpack** → **Import from local file** (or **Download from the Internet** with the release link) → pick the `.mrpack`.
3. Before the first launch, open the instance's **version settings**:
   - **OpenGL Implementation: MobileGlues (OpenGL 4.0)**. If it crashes, try **Kopper Zink (OpenGL 4.6)**.
     **Do not use Krypton Wrapper** (FCL's default): it only offers OpenGL 3.1, Sable's renderer (Veil) cannot
     compile its shaders on it, and the game crashes with `SIGSEGV in libng_gl4es.so`.
   - **Java: jre21**
   - **Memory: 4–6 GB**
4. Log in with your Microsoft account, launch, then Multiplayer → Add Server → `create.kahngjoonkoh.dev`.

Why the pack has **SableBridge** (phone only): Sable ships its physics library (Rapier) only for Windows, macOS
and desktop Linux, and its developers don't plan mobile builds. SableBridge supplies an Android build of the same
library. It is marked client-only, so the server never gets it, and it does nothing on desktop.

**Updating:** use FCL's **Update Modpack** on the existing instance instead of importing a new one. That keeps your
keybinds and video settings. Put renderer,
Java and memory in FCL's **Global Game Settings** so every instance uses them.

Phone tips: render distance 6–8, simulation distance 5–6, graphics Fast, resolution scale ~75%.
No Distant Horizons on the phone.

**Shaders (optional):** each release has two extra packs; import one as a *second* instance and keep the plain
pack for normal play. Both add Sodium 0.8.13 and Iris 1.8.14-beta.1.
- `create-aero-pack-shaders-<version>.mrpack`: PC, with Bliss on. Bliss does not work on MobileGlues.
- `create-aero-pack-shaders-lite-<version>.mrpack`: phone, with MakeUp – Ultra Fast on, shadowless low settings.
  Use MobileGlues, render distance ~6, resolution scale ~70%.

## Mods

| Mod | Side |
|---|---|
| Create 6.0.10, Create Aeronautics 1.3.3 (bundled: Aeronautics, Simulated, Offroad), Sable 2.0.6 | both |
| Create: Numismatics, Create: Copycats+ | both |
| Create Big Cannons (+ Ritchie's Projectile Library), Create: Loconautics (beta: trains as Sable physics bodies) | both |
| Create Propulsion: Simulated (thrusters, wings, platinum ore), Create: Diesel Generators (engines, oil, fuels) | both |
| Create Crafts & Additions (electricity: alternators, motors, wires; rolling mill, liquid blaze burner), Create: Oxidation (Create copper ages like vanilla) | both |
| Sable: Ragdolls, Ragdoll Reactions, Sable: Ragdoll Corpse | both |
| FerriteCore, ModernFix | both |
| SableBridge | client (Android) |
| JEI (recipe viewer) | client |
| Antique Atlas 4 (hand-drawn map, key M) + Antique Transport (railways, trains, stations, marked ships on the map), McQoy, YACL | client |
| Sinytra Connector + Forgified Fabric API (run the Fabric mods), Surveyor (map data). The server keeps each player's explored map and sends it to whichever device they join from. Maps are private: no sharing unless both players run `/surveyor share`, and no player positions. | both |
| TaCZ + Create: Immersive TaCZ Integration + Create Armorer gun pack (only the 13 Create guns are craftable, via Create machines) | both |
| Lithosphere + Lithostitched, 1:1 Nether, Chunky, spark, Lithium, GriefLogger + rollback addon | server |
| KubeJS (+ Rhino, Better Advanced Tooltips): runs the economy script; clients need it too (it adds registry entries) | both |

PC players can add, on their own: Sodium 0.8.13 (not 0.8.14 betas: they crash with Sable's Veil),
Iris 1.8.14-beta.1, a shaderpack (Bliss, MakeUp Ultra Fast), ImmediatelyFast, Entity Culling, Distant Horizons.

## Building

The pack is a [packwiz](https://packwiz.infra.link) project. `variants/` holds the extra files of the two
shader packs.

```sh
packwiz modrinth add <slug>     # add a mod
./build.sh                      # writes all three .mrpack files to dist/
```

## Server economy

One KubeJS script (it runs on the server), `server/kubejs/server_scripts/economy.js` (copy to the server's `kubejs/server_scripts/`),
all event driven: coins into the inventory for advancements (16¤ / 64¤ / 512¤ in coins, with a message), 1 bevel on the
first join of each KST day (with a message), 1 bevel per 30 minutes played (with a message). Players check their bank balance at a Bank Terminal. Undeposited coins can be lost on death.

## Credits

`tacz/Create-Armorer-v1.2.0.2-for120.zip`: Create Armorer gun pack by Koei (https://space.bilibili.com/407541278),
licensed CC BY-NC-ND 4.0 (https://creativecommons.org/licenses/by-nc-nd/4.0/). Included unmodified, non-commercially.

## Spawn protection

`server/kubejs/server_scripts/spawn.js` (server-side, no client change): a 48-block square around world spawn, plus the train station east of it (x 26..92, z -42..42), where
non-ops can't break or place blocks, pour buckets or light fires, and explosions don't break blocks. Doors, chests,
Bank Terminals and vendors stay usable, and PvP is unchanged. Vanilla `spawn-protection` is set to 0 because it also
blocks using doors and shops. Anywhere in the world, Create drills and saws can't break Numismatics blocks
(vendors, bank terminals, depositors); breaking by hand is already limited to the owner and trusted players.

## Player commands

`server/kubejs/server_scripts/commands.js` (server-side, no client change): every player can use `/spawn` (world spawn)
and `/home` (on top of the bed or respawn anchor they last slept in, any dimension). PvP combat tag: hitting or being
hit by a player tags both for 15 s; while tagged, `/spawn` and `/home` are refused and logging out kills you.
