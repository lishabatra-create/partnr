cd "$(dirname "$0")"; C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
one(){ f=$1; "$C" --headless=new --disable-gpu --user-data-dir=$PWD/u_$f --window-size=1440,900 --virtual-time-budget=4000 --dump-dom file://$PWD/prev/$f.html 2>/dev/null | grep -oE '<title>H[0-9]+W[0-9]+' | sed "s/<title>/$f /" >> m.txt; h=$(grep "^$f " m.txt | sed 's/.*H\([0-9]*\)W.*/\1/'); "$C" --headless=new --disable-gpu --user-data-dir=$PWD/u_$f --window-size=1440,$((h+90)) --virtual-time-budget=4000 --screenshot=$PWD/prev/$f.png file://$PWD/prev/$f.html >/dev/null 2>&1; }
rm -f m.txt; n=0; for p in ${@:-prev/*.html}; do one $(basename $p .html) & n=$((n+1)); [ $((n%5)) = 0 ] && wait; done; wait
python3 -c "
import re,json
H=json.load(open('h.json'));H.update({l.split()[0]:int(re.search(r'H(\d+)',l.split()[1])[1]) for l in open('m.txt')});json.dump(H,open('h.json','w'))"; cat m.txt
