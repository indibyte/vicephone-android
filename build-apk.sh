#!/usr/bin/env bash
set -euo pipefail
PROJ="$HOME/gta6phone"
OUT="$PROJ/build"
SDK="$HOME/gta6phone-build/android-sdk"
BT="$SDK/build-tools/34.0.0"
PLATFORM="$SDK/platforms/android-34/android.jar"
# Windows build-tools ship d8/apksigner as .bat only (no bare/.exe name)
D8="$BT/d8"; [ -f "$BT/d8.bat" ] && D8="$BT/d8.bat"
APKSIGNER="$BT/apksigner"; [ -f "$BT/apksigner.bat" ] && APKSIGNER="$BT/apksigner.bat"
export JAVA_HOME="$(cat "$HOME/gta6phone-build/toolchain/.javahome")"
# Windows/Git Bash: PATH entries must be MSYS paths (/c/...), while JAVA_HOME
# itself stays a C:/... path so the build-tools .bat wrappers can use it.
MSYS_JAVA_HOME="$(command -v cygpath >/dev/null && cygpath -u "$JAVA_HOME" || echo "$JAVA_HOME")"
export PATH="$MSYS_JAVA_HOME/bin:$BT:$SDK/platform-tools:$PATH"

mkdir -p "$OUT/classes" "$OUT/dex"

echo ">> compiling resources"
"$BT/aapt2" compile --dir "$PROJ/res" -o "$OUT/res.zip"

echo ">> linking"
"$BT/aapt2" link \
  -o "$OUT/unsigned.apk" \
  -I "$PLATFORM" \
  --manifest "$PROJ/AndroidManifest.xml" \
  --min-sdk-version 26 \
  --target-sdk-version 34 \
  --version-code 2 --version-name 1.1 \
  -A "$PROJ/assets" \
  "$OUT/res.zip"

echo ">> compiling Java (clean dir; failures abort the build)"
rm -rf "$OUT/classes"; mkdir -p "$OUT/classes"
javac -source 8 -target 8 -classpath "$PLATFORM" \
  -d "$OUT/classes" \
  "$PROJ/java/com/vicephone/app/MainActivity.java"

echo ">> dexing (d8) — ALL classes incl. anonymous inner classes (\$1, \$2, \$Bridge\$1…)"
# BUG FIX: dexing only MainActivity.class + $Bridge caused
# NoClassDefFoundError: MainActivity$1 on launch. Always dex every .class.
rm -rf "$OUT/dex"; mkdir -p "$OUT/dex"
# shellcheck disable=SC2046
"$D8" --lib "$PLATFORM" --min-api 26 \
  --output "$OUT/dex" $(find "$OUT/classes" -name '*.class' | sort)
echo ">> classes in dex:"
"$BT/dexdump" -f "$OUT/dex/classes.dex" 2>/dev/null | grep -E "^Class descriptor" | sort || true

echo ">> packaging dex"
(cd "$OUT/dex" && zip -qr "$OUT/unsigned.apk" classes.dex)

echo ">> zipalign"
"$BT/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo ">> keystore"
KS="$OUT/vicephone.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -storepass vicephone -keypass vicephone \
    -alias vicephone -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Vice Phone, OU=Fan Concept, O=Vice Phone, L=Vice City, ST=Leonida, C=US" >/dev/null 2>&1
fi

echo ">> signing"
"$APKSIGNER" sign --ks "$KS" --ks-pass pass:vicephone --key-pass pass:vicephone \
  --out "$OUT/VicePhone.apk" "$OUT/aligned.apk"
"$APKSIGNER" verify --verbose "$OUT/VicePhone.apk" | head -20

cp "$OUT/VicePhone.apk" "$HOME/VicePhone.apk"
echo "DONE: $HOME/VicePhone.apk"
ls -lh "$HOME/VicePhone.apk" "$OUT/VicePhone.apk"
