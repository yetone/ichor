#!/bin/bash
set -euo pipefail
image=${1:?expected DMG}
version=${2:?expected version}
team='anchor apple generic and certificate leaf[subject.OU] = "LY7MVTUDZG" and certificate leaf[field.1.2.840.113635.100.6.1.13] exists'
codesign --verify --strict -R="$team" "$image"
xcrun stapler validate "$image"
spctl -a -t open --context context:primary-signature "$image"
m=$(mktemp -d "$PWD/.verify.XXXXXXXX")
trap 'rmdir "$m"' EXIT
hdiutil attach -nobrowse -readonly -mountpoint "$m" "$image" >/dev/null
trap 'hdiutil detach "$m" >/dev/null && rmdir "$m"' EXIT
app="$m/IchorCast.app"
[[ ! -L "$app" && -f "$app/Contents/Resources/ext_worker/worker.mjs" ]]
[[ $(plutil -extract CFBundleShortVersionString raw "$app/Contents/Info.plist") == "$version" ]]
lipo "$app/Contents/MacOS/IchorCast" -verify_arch arm64
codesign --verify --deep --strict -R="$team and identifier \"org.ichorlang.ichorcast\"" "$app"
spctl -a -t execute "$app"
hdiutil detach "$m" >/dev/null
trap - EXIT
rmdir "$m"
