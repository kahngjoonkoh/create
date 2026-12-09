#!/bin/bash
# Build the three .mrpack files into dist/: the main pack, "shaders" (PC: Sodium + Iris + Bliss)
# and "shaders-lite" (phone: Sodium + Iris + MakeUp Ultra Fast, shadowless). Each variant is the main
# pack with variants/<name>/ copied on top.
set -e; cd "$(dirname "$0")"; mkdir -p dist
v=$(sed -n 's/^version = "\(.*\)"/\1/p' pack.toml)
packwiz refresh >/dev/null && packwiz modrinth export -o "dist/create-aero-pack-$v.mrpack" >/dev/null
for name in shaders shaders-lite; do
  t=$(mktemp -d); cp -r pack.toml index.toml mods config tacz .packwizignore "$t"; cp -r "variants/$name/." "$t"
  title=$([ $name = shaders ] && echo "Create Aero Pack + Shaders (Bliss)" || echo "Create Aero Pack + Shaders Lite")
  sed -i "s/^name = .*/name = \"$title\"/" "$t/pack.toml"
  (cd "$t" && packwiz refresh >/dev/null && packwiz modrinth export -o out.mrpack >/dev/null)
  mv "$t/out.mrpack" "dist/create-aero-pack-$name-$v.mrpack"; rm -rf "$t"
done
ls -l dist/*-"$v".mrpack
