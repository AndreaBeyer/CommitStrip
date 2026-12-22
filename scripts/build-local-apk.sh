#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
project="$PWD"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
export ANDROID_HOME="$sdk"
export TMPDIR="$HOME/.cache/commitstrip-reader-tmp"
mkdir -p "$TMPDIR"
export JAVA_TOOL_OPTIONS="${JAVA_TOOL_OPTIONS:-} -Djava.io.tmpdir=$TMPDIR"
signer="$(find "$sdk/build-tools" -mindepth 2 -maxdepth 2 -name apksigner -executable -print | sort -V | tail -1)"
test -x "$signer"
if [[ ! -x android/gradlew ]]; then npx --no-install expo prebuild --platform android --no-install; fi
(cd android && ./gradlew --no-daemon --max-workers=2 -PreactNativeArchitectures=arm64-v8a :app:assembleRelease)
apk="$project/android/app/build/outputs/apk/release/app-release.apk"
test -f "$apk"
state="${XDG_STATE_HOME:-$HOME/.local/state}/commitstrip-reader/android-signing"
mkdir -p "$state"
chmod 700 "$state"
if [[ ! -f "$state/reader.jks" ]]; then
    (umask 077; openssl rand -hex 24 > "$state/password")
    keytool -genkeypair -keystore "$state/reader.jks" -storepass:file "$state/password" -keypass:file "$state/password" -alias commitstrip-reader -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=CommitStrip Reader Local"
    chmod 600 "$state/reader.jks" "$state/password"
fi
mkdir -p dist
"$signer" sign --ks "$state/reader.jks" --ks-key-alias commitstrip-reader --ks-pass "file:$state/password" --key-pass "file:$state/password" --v4-signing-enabled false --out dist/commitstrip-reader-arm64.apk "$apk"
"$signer" verify dist/commitstrip-reader-arm64.apk
printf 'APK prêt : %s\n' "$project/dist/commitstrip-reader-arm64.apk"
