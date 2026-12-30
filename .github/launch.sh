P=$1; mkdir -p out; bad=0
adb install app.apk || exit 1
sleep 60   # let the emulator settle
adb shell dumpsys package $P | grep -m1 versionCode
for n in 1 2 3; do
  adb logcat -c; adb shell am force-stop $P
  adb shell monkey -p $P -c android.intent.category.LAUNCHER 1 >/dev/null
  sleep 60
  adb exec-out screencap -p > out/$n.png
  adb logcat -d > out/log$n.txt
  pid=$(adb shell pidof $P)
  echo "LAUNCH $n pid=${pid:-NONE} fatal=$(grep -c 'FATAL EXCEPTION' out/log$n.txt) anr=$(grep -c "ANR in" out/log$n.txt)"
  grep -E -A14 "ANR in" out/log$n.txt | cut -c1-200
  grep -A6 "Process: $P" out/log$n.txt
  grep -E "Displayed $P|Skipped [0-9]+ frames" out/log$n.txt | head -5
  [ -z "$pid" ] && bad=1; grep -q "Process: $P" out/log$n.txt && bad=1
done
adb shell "cat /proc/loadavg"
convert out/3.png -resize 400x -quality 55 out/s.jpg; echo "SHOT:$(base64 -w0 out/s.jpg)"
echo "RESULT $P bad=$bad"; exit $bad
