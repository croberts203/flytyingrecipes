mkdir -p out; ID=$1; adb install -r app.apk
up(){ adb shell pidof $ID >/dev/null && echo "ALIVE after $1" || { echo "NOT RUNNING after $1"; touch out/dead; }; }
adb logcat -c; adb shell monkey -p $ID -c android.intent.category.LAUNCHER 1 >/dev/null; sleep 45; adb exec-out screencap -p > out/1-first.png; up first
adb shell am force-stop $ID; adb shell monkey -p $ID -c android.intent.category.LAUNCHER 1 >/dev/null; sleep 25; adb exec-out screencap -p > out/2-second.png; up second
adb shell am force-stop $ID; adb shell svc wifi disable; adb shell svc data disable; sleep 4
adb shell monkey -p $ID -c android.intent.category.LAUNCHER 1 >/dev/null; sleep 25; adb exec-out screencap -p > out/3-offline.png; up offline
adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime" | head -20 || true
test ! -f out/dead
