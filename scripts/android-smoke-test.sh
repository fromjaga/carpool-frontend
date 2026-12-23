#!/usr/bin/env bash
# Эмулятор дээр APK суулгаж асаагаад 25 сек хүлээнэ. Апп унавал logcat-аас шалтгааныг гаргаж, алдаатай дуусна.
# Хэрэглээ: scripts/android-smoke-test.sh <apk> <package>
set -u
APK="$1"
PKG="$2"
OUT=smoke
mkdir -p "$OUT"

adb wait-for-device
adb install -r "$APK" | tee "$OUT/install.txt"
if ! grep -q Success "$OUT/install.txt"; then
  echo "::error title=APK install failed::$(tr '\n' ' ' < "$OUT/install.txt")"
  exit 1
fi

adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 > /dev/null
sleep 25
adb logcat -d -v brief > "$OUT/logcat.txt"
adb exec-out screencap -p > "$OUT/screen.png" || true
PID=$(adb shell pidof "$PKG" | tr -d '\r')

grep -nE "FATAL|AndroidRuntime|ReactNativeJS|ReactNative|MapLibre|Mbgl|libc  |DEBUG   |Error|Exception" "$OUT/logcat.txt" \
  | grep -vE "GoogleApiManager|chatty" | head -300 > "$OUT/crash.txt" || true

if [ -z "$PID" ] || grep -qE "FATAL EXCEPTION|Fatal signal" "$OUT/logcat.txt"; then
  echo "App crashed or is not running (pid='$PID')"
  # Алдааны мөрүүдийг annotation болгон гаргана (API-аар уншигдана).
  grep -E "FATAL|AndroidRuntime|ReactNativeJS|Fatal signal|Exception|Error" "$OUT/logcat.txt" \
    | head -120 | split -l 12 - "$OUT/part_"
  for f in "$OUT"/part_*; do
    msg=$(sed 's/%/%25/g' "$f" | awk 'BEGIN{ORS="%0A"} {print}')
    echo "::error title=App crash $(basename "$f")::${msg}"
  done
  exit 1
fi
echo "OK: $PKG is running (pid $PID)"
echo "::notice title=Smoke test::App launched and running after 25s (pid $PID)"
