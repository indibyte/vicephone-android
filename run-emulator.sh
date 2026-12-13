#!/usr/bin/env bash
# Vice Phone — local Android emulator helper (API 34, Pixel 6 profile).
# Everything lives rootless under ~/gta6phone-build + ~/.android/avd.
set -euo pipefail
SDK="$HOME/gta6phone-build/android-sdk"
export JAVA_HOME="$(cat "$HOME/gta6phone-build/toolchain/.javahome")"
export PATH="$JAVA_HOME/bin:$SDK/platform-tools:$SDK/emulator:$PATH"
export ANDROID_SDK_ROOT="$SDK" ANDROID_AVD_HOME="$HOME/.android/avd"
APK="${APK:-$HOME/VicePhone.apk}"
PKG="com.vicephone.app/.MainActivity"

cmd="${1:-start}"
case "$cmd" in
  start)
    if adb devices 2>/dev/null | grep -q $'\tdevice'; then
      echo "Emulator already running (adb device present). Stop it first if you want a window:";
      echo "  $0 stop   then   $0 start          # GUI window"
      echo "  $0 start-headless                  # like now, no window"
      exit 0
    fi
    if [ "${2:-}" = "--headless" ]; then
      nohup emulator @vicephone34 -no-window -no-audio -no-boot-anim -no-snapshot \
        -gpu swiftshader_indirect -memory 3072 -cores 4 > /tmp/opencode/emulator.log 2>&1 &
      echo "Headless emulator starting (pid $!), log: /tmp/opencode/emulator.log"
    else
      emulator @vicephone34 &
      echo "Emulator window starting (pid $!)"
    fi
    adb wait-for-device
    for i in $(seq 1 90); do
      [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ] && break
      sleep 3
    done
    echo "Booted: Android $(adb shell getprop ro.build.version.release | tr -d '\r') (API $(adb shell getprop ro.build.version.sdk | tr -d '\r'))"
    ;;
  start-headless) "$0" start --headless ;;
  stop)
    adb emu kill 2>/dev/null || true
    pkill -f "emulator.*vicephone34" 2>/dev/null || true
    echo "Emulator stopped."
    ;;
  install) adb install -r "$APK" ;;
  launch)  adb shell am start -W -n "$PKG" ;;
  rebuild-install)
    "$HOME/gta6phone/build-apk.sh"
    adb install -r "$APK"
    adb shell am force-stop com.vicephone.app
    adb shell am start -W -n "$PKG"
    ;;
  shot)
    out="${2:-$HOME/VicePhone-emu.png}"
    adb shell screencap -p /sdcard/vice-shot.png
    adb pull /sdcard/vice-shot.png "$out" >/dev/null 2>&1
    echo "$out"
    ;;
  log)
    echo "--- recent crashes ---"
    adb logcat -d 2>/dev/null | grep -E "FATAL EXCEPTION|ViceBack|AndroidRuntime: Process: com.vicephone" | head -30 || true
    echo "--- follow (Ctrl-C to stop) ---"
    adb logcat | grep -E "FATAL|ViceBack|vicephone|chromium" || true
    ;;
  devices) adb devices; emulator -list-avds ;;
  *) echo "Usage: $0 {start [--headless]|start-headless|stop|install|launch|rebuild-install|shot [out.png]|log|devices}" >&2; exit 2 ;;
esac
