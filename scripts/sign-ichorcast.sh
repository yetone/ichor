#!/bin/bash
# Run locally with a trusted IchorCast release DMG and its published SHA-256.
set -euo pipefail
umask 077
src=${1:?expected release DMG}
digest=${2:?expected trusted SHA-256}
[[ $(shasum -a 256 "$src" | cut -d' ' -f1) == "$digest" ]] || exit 2
version=${3:?expected version}
out=${src%.dmg}-notarized.dmg
[[ ! -e "$out" ]] || exit 3
id=$(security find-identity -v -p codesigning | awk '/Developer ID Application/ && /\(LY7MVTUDZG\)/ {print $2}')
[[ $id =~ ^[A-F0-9]{40}$ ]] || { echo 'Expected one trusted Developer ID Application identity' >&2; exit 4; }
d=$(mktemp -d "$PWD/.ichorcast.XXXXXXXX")
mounted=0
cleanup() {
  if [[ $mounted == 1 ]]; then hdiutil detach "$d/mount" >/dev/null || return; fi
  rm -rf "$d"
}
trap cleanup EXIT
attach() { hdiutil attach -nobrowse -readonly -mountpoint "$d/mount" "$1" >/dev/null; mounted=1; }
detach() { hdiutil detach "$d/mount" >/dev/null; mounted=0; }
mkdir "$d/mount" "$d/stage"
attach "$src"
app="$d/stage/IchorCast.app"
[[ ! -L "$d/mount/IchorCast.app" && -d "$d/mount/IchorCast.app" ]]
ditto "$d/mount/IchorCast.app" "$app"
detach
[[ $(plutil -extract CFBundleIdentifier raw "$app/Contents/Info.plist") == org.ichorlang.ichorcast ]]
[[ $(find "$app" -type l | wc -l) -eq 0 ]]
[[ $(plutil -extract CFBundleShortVersionString raw "$app/Contents/Info.plist") == "$version" ]]
[[ -f "$app/Contents/Resources/ext_worker/worker.mjs" ]]
lipo "$app/Contents/MacOS/IchorCast" -verify_arch arm64
ln -s /Applications "$d/stage/Applications"
codesign --force --timestamp --options runtime --sign "$id" "$app"
codesign --verify --deep --strict "$app"
hdiutil create -quiet -volname IchorCast -srcfolder "$d/stage" -format UDZO "$d/dist.dmg"
codesign --timestamp --sign "$id" "$d/dist.dmg"
codesign --verify --strict "$d/dist.dmg"
echo 'App and disk image signed'
asc notarization submit --file "$d/dist.dmg" --wait --timeout 30m --output json | python3 -c 'import json,sys; data=json.load(sys.stdin); status=data.get("data",data).get("attributes",data).get("status");print(status);sys.exit(status!="Accepted")'
xcrun stapler staple "$d/dist.dmg"
bash "$(dirname "$0")/verify-ichorcast.sh" "$d/dist.dmg" "$version"
mv -n "$d/dist.dmg" "$out"
shasum -a 256 "$out"
