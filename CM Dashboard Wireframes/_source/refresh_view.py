# refresh view/ from prev/ by overwriting only: nothing is deleted
import re, glob, os, shutil
for f in glob.glob('prev/*.html'):
    s = open(f).read()
    s = re.sub(r'\.dc\.html(?=["#\'])', '.html', s)
    s = re.sub(r'<script>onload[\s\S]*?</script>\s*(?=</body>|$)', '', s)
    open('view/' + os.path.basename(f), 'w').write(s)
shutil.copy('view/Main.html', 'view/index.html')
for f in glob.glob('prev/ds/*'):
    shutil.copy(f, 'view/ds/')
print(len(glob.glob('view/*.html')), 'pages; not in prev:', sorted({os.path.basename(x) for x in glob.glob('view/*.html')} - {os.path.basename(x) for x in glob.glob('prev/*.html')}))
