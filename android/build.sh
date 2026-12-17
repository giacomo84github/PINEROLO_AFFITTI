#!/usr/bin/env bash
# Usa solo il JDK e gli strumenti ufficiali dell'SDK Android.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_HOME:?Imposta la cartella dell’SDK Android}"
: "${PINEROLO_KEYSTORE:?Indica il file privato di firma}"
: "${PINEROLO_PASSWORD_FILE:?Indica il file della password}"
tools="${ANDROID_BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
out=android/build
mkdir -p "$out"
build=$(mktemp -d "$out/tmp.XXXXXXXX")
trap 'find "$build" -depth -delete' EXIT
mkdir -p "$build"/{classes,dex,assets}
apk="$out/Pinerolo-Affitti.apk"
manifest=android/AndroidManifest.xml
if [[ "${PINEROLO_VARIANT:-}" == preview ]]; then
  # Una seconda identità Android mantiene isolati app, cache e pratiche.
  apk="$out/Pinerolo-Affitti-F06.apk"
  manifest="$build/AndroidManifest.xml"
  sed -e 's/package="io.github.giacomo84github.pineroloaffitti"/package="io.github.giacomo84github.pineroloaffitti.anteprima"/' \
      -e 's/android:name=".MainActivity"/android:name="io.github.giacomo84github.pineroloaffitti.MainActivity"/' \
      -e 's/android:label="Pinerolo Affitti"/android:label="Affitti · F06"/' \
      -e 's/android:versionCode="1"/android:versionCode="10"/' \
      -e 's/android:versionName="1.0.0"/android:versionName="1.2.2-f06"/' \
      android/AndroidManifest.xml > "$manifest"
fi
npm run build:android
cp -R "$out/www" "$build/assets/"
"$tools/aapt2" compile --dir android/res -o "$build/resources.zip"
"$tools/aapt2" link -I "$platform" --manifest "$manifest" \
  -A "$build/assets" -o "$build/bundle.apk" "$build/resources.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 \
  -bootclasspath "$tools/core-lambda-stubs.jar:$platform" -d "$build/classes" android/src/*.java
"$tools/d8" --release --min-api 26 --lib "$platform" --output "$build/dex" \
  "$build"/classes/io/github/giacomo84github/pineroloaffitti/*.class
zip -j -q "$build/bundle.apk" "$build/dex/classes.dex"
"$tools/zipalign" -f -P 16 4 "$build/bundle.apk" "$build/aligned.apk"
"$tools/apksigner" sign --ks "$PINEROLO_KEYSTORE" --ks-key-alias pinerolo \
  --ks-pass "file:$PINEROLO_PASSWORD_FILE" --v4-signing-enabled false \
  --out "$build/app.apk" "$build/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$build/app.apk"
"$tools/zipalign" -c -P 16 4 "$build/app.apk"
mv "$build/app.apk" "$apk"
sha256sum "$apk"
