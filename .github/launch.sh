P=$1; mkdir -p out; bad=0
adb install app.apk || exit 1
for n in 1 2 3; do
  adb logcat -c; adb shell am force-stop $P
  adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null
  sleep 45
  adb exec-out screencap -p > out/launch$n.png
  adb logcat -d > out/log$n.txt
  pid=$(adb shell pidof $P)
  echo "LAUNCH $n pid=${pid:-NONE} fatal=$(grep -c 'FATAL EXCEPTION' out/log$n.txt)"
  grep -A6 "Process: $P" out/log$n.txt; grep -E "ClassCast|ReactNativeJS" out/log$n.txt | head
  [ -z "$pid" ] && bad=1; grep -q "Process: $P" out/log$n.txt && bad=1
done
adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb shell cat /sdcard/u.xml | grep -oE 'text="[^"]+"' | head -25
echo "RESULT $P bad=$bad"; exit $bad
