#!/usr/bin/env python3
"""Safe edits to the shared index.html (file-locked, so parallel chats never overwrite each other).
  edit.py layer <style|script> <id> <file>   add the layer before the first </body>, or replace it if the id exists
  edit.py drop  <style|script> <id>          remove your own layer
  edit.py swap  <old-file> <new-file>        exact replacement; old text must occur exactly once
"""
import sys,fcntl,os,re
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','Partnr Sales (App)','index.html')
rd=lambda f:open(f,encoding='utf-8',newline='').read()
a=sys.argv[1:]
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'.lock'),'w') as lk:
    fcntl.flock(lk,fcntl.LOCK_EX); s=rd(P)
    if a[0] in('layer','drop'):
        tag,i=a[1],a[2]; assert tag in('style','script')
        pat=re.compile(r'<%s id="%s">.*?</%s>\n?'%(tag,re.escape(i),tag),re.S); n=len(pat.findall(s)); assert n<2,'id occurs %d times'%n
        if a[0]=='drop': assert n==1,'no such layer'; new=pat.sub('',s)
        else:
            body=rd(a[3]).strip('\n'); assert '</%s'%tag not in body
            blk='<%s id="%s">\n%s\n</%s>\n'%(tag,i,body,tag)
            if n: new=pat.sub(lambda m:blk,s)
            else: k=s.index('</body>'); new=s[:k]+blk+s[k:]
    elif a[0]=='swap':
        o,nw=rd(a[1]),rd(a[2])
        if o.endswith('\n') and s.count(o)!=1: o,nw=o[:-1],nw[:-1] if nw.endswith('\n') else nw
        c=s.count(o); assert c==1,'old text occurs %d times'%c; new=s.replace(o,nw)
    else: sys.exit(__doc__)
    t=P+'.tmp%d'%os.getpid(); open(t,'w',encoding='utf-8',newline='').write(new); os.chmod(t,os.stat(P).st_mode); os.replace(t,P)
print('ok',len(s),'->',len(new))
