mkdir -p out; ID=$1; adb install -r app.apk; adb logcat -G 8M; adb logcat -c
go(){ adb shell am force-stop $ID; sleep 2; adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -p $ID | grep -E "Status|Error|TotalTime" | tr '\n' ' '; sleep $2; adb exec-out screencap -p > out/$1.png; adb shell pidof $ID >/dev/null && echo "ALIVE $1" || { echo "NOT RUNNING $1"; touch out/dead; }; }
go 0-online 45; go 1-online 15
adb shell svc wifi disable; adb shell svc data disable; sleep 4
for i in 2 3 4 5 6 7; do go $i-offline 18; done
adb logcat -d > out/log.txt; grep -E "FATAL|Force finishing|has died|Process .*$ID|am_crash|am_kill|lowmemory|tombstone|Fatal signal|START u0.*$ID|Killing .*$ID" out/log.txt | tail -50
test ! -f out/dead
