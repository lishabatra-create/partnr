import json,os,sys,re,shutil,random,html
from urllib.parse import quote
R=os.path.dirname(os.path.abspath(__file__))
# Every screen follows the design-system folder exactly. It sits beside this folder (handoff copy) or at the top of the repo.
# Only its classes (ds-*) and tokens (var(--...)) are used. ds/wf.css holds layout helpers only.
DS=next((p for p in (os.path.join(R,x,'design-system') for x in ('..','../..')) if os.path.isdir(p)),'/Users/user/.t3/projects/partnr/design-system')

# ---------- icons (Lucide style, stroke 1.9) ----------
I={'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>','image':'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>','expand':'<path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7"/>','play':'<path d="m6 3 14 9-14 9z"/>','pause':'<path d="M9 5v14M15 5v14"/>',
'down':'<path d="m6 9 6 6 6-6"/>','right':'<path d="m9 18 6-6-6-6"/>','left':'<path d="m15 18-6-6 6-6"/>','x':'<path d="M18 6 6 18M6 6l12 12"/>','filter':'<path d="M4 6h16M7 12h10M10 18h4"/>','send':'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>','arrow':'<path d="M5 12h14M12 5l7 7-7 7"/>',
'phone':'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
'chat':'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>','search':'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
'zap':'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>','bell':'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
'refresh':'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>','menu':'<path d="M4 6h16M4 12h16M4 18h16"/>','panel':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
'updown':'<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>','alert':'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
'plus':'<path d="M12 5v14M5 12h14"/>','minus':'<path d="M5 12h14"/>',
'home':'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
'users':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
'route':'<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
'store':'<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>','trend':'<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
'package':'<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
'tag':'<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r=".5"/>',
'target':'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
'gear':'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
'rupee':'<path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10"/>','userplus':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
'cart':'<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
'back':'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>','pin':'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
'check':'<path d="M20 6 9 17l-5-5"/>','user':'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>','logout':'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>','info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
'calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'}
def ic(n,cls=''):return f'<svg{" class="+chr(34)+cls+chr(34) if cls else ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{I[n]}</svg>'

# ---------- text ----------
def mu(t):return f'<span class="t-small">{t}</span>'
def cap(t):return f'<span class="t-caption">{t}</span>'
def two(a,b):return f'<div class="ds-cell-2"><b>{a}</b><small>{b}</small></div>'
ST_={'r':'danger','y':'warning','g':'success','n':'neutral','b':'info'}
def num(t,k=''):return f'<span class="n-table"'+(f' style="color:var(--color-{ST_[k]}-text)"' if k else '')+f'>{t}</span>'
def tag(t,k='n',dot=1):return f'<span class="ds-tag{" ds-tag--dot" if dot else ""} ds-tag--{ST_[k]}">{t}</span>'
def li(items):return '<ul class="wf-list">'+''.join(f'<li>{x}</li>' for x in items)+'</ul>'
def badge(n):return f'<span class="ds-badge">{n}</span>'
def note(t,warn=0):return f'<div class="ds-note{" ds-note--warning" if warn else ""}">{t}</div>'

# ---------- controls ----------
def btn(t,p=0,href='',sm=1,aria=''):
    c='ds-btn'+(' ds-btn--sm' if sm else '')+(' ds-btn--primary' if p else '')
    a=f' aria-label="{aria}"' if aria else ''
    return f'<a class="{c}" href="{href}"{a}>{t}</a>' if href else f'<button type="button" class="{c}"{a}>{t}</button>'
def bigbtn(t,p=0,href=''):return btn(t,p,href,0)
def icb(n,l,href='',sm=1):
    c='ds-icon-btn'+(' ds-icon-btn--sm' if sm else '')
    return f'<a class="{c}" href="{href}" aria-label="{l}">{ic(n)}</a>' if href else f'<button type="button" class="{c}" aria-label="{l}">{ic(n)}</button>'
CK_={'City':'city','Dark store':'store','Cohort':'cohort','Needs attention':'issues','Status':'status','Placed':'placed','Flag':'flag','Checklist':'pattern','SE':'se','Outcome':'outcome','Time left':'due','Type':'type','Requested by':'from','Response':'resp','Sent by':'by','SEs':'grp','Type of nudge':'topic'}  # what each filter chip filters (pages/wf.js)
def chip(t,sm=0,on=0):
    l=t.split(':')[0];return f'<button type="button" class="ds-chip{" ds-chip--sm" if sm else ""}{" is-applied" if on else ""}" data-chip="{CK_[l]}" data-l="{l}">{t}{ic("down")}</button>'
def go(h):return f' onclick="location.href=\'{h}\'"' if h else ''
def seg(items):  # (label, on, href)
    if items[0][0] in ('Today','This week') and not any(x[2] for x in items):return '<div class="ds-seg" role="group" aria-label="Period">'+''.join(f'<button type="button" data-period="{t}" aria-pressed="{"true" if on else "false"}">{t}</button>' for t,on,_ in items)+'</div>'
    return '<div class="ds-seg" role="group">'+''.join(f'<button type="button" aria-pressed="{"true" if on else "false"}"{go(h if not on else "")}>{t}</button>' for t,on,h in items)+'</div>'
def tabs(items,i):  # (label, href)
    return '<nav class="ds-tabs" role="tablist">'+''.join((f'<a role="tab" href="{h}" aria-selected="{"true" if k==i else "false"}">{t}</a>' if h else f'<button type="button" role="tab" aria-selected="{"true" if k==i else "false"}">{t}</button>') for k,(t,h) in enumerate(items))+'</nav>'
def row(*x,gap=8,j='',extra=''):return f'<div class="wf-row" style="gap:var(--space-{gap});'+(f'justify-content:{j};' if j else '')+f'{extra}">'+''.join(x)+'</div>'
def field(l,v,opt=0):return f'<label class="ds-field"><span class="ds-label">{l}{"<span class=opt>Optional</span>" if opt else ""}</span><button type="button" class="ds-select"><span>{v}</span>{ic("down")}</button></label>'
def inp(l,v,opt=0):return f'<label class="ds-field"><span class="ds-label">{l}{"<span class=opt>Optional</span>" if opt else ""}</span><input class="ds-input" value="{v}"></label>'
def area(l,v,opt=1):return f'<label class="ds-field"><span class="ds-label">{l}{"<span class=opt>Optional</span>" if opt else ""}</span><textarea class="ds-textarea">{v}</textarea></label>'
CW=lambda:f'<span class="ds-acts">{icb("phone","Call")}{icb("chat","WhatsApp")}</span>'
ICW=CW()
ICN=f'<span class="ds-acts">{icb("phone","Call")}{icb("chat","WhatsApp")}{icb("send","Nudge")}</span>'  # Live has Nudge too, as on My Team (user, 29 Dec 2026)

# ---------- blocks ----------
def card(title,body,side='',sub='',cnt='',id='',sw=''):  # sw: a switch, always on its own line under the title (user, 28 Dec 2026)
    h=''
    if title:h=f'<div class="ds-card__head"><div><h2 class="ds-card__title">{title}{" "+badge(cnt) if cnt!="" else ""}</h2>'+(f'<p class="wf-sub">{sub}</p>' if sub else '')+'</div>'+(f'<div class="ds-card__actions">{side}</div>' if side else '')+'</div>'+(row(sw) if sw else '')
    return '<section class="ds-card"'+(f' id="{id}"' if id else '')+f'>{h}{body}</section>'
vp_pic=lambda z:f'<span class="ds-avatar ds-avatar--{z}"><img src="ds/face-f16.jpg" alt=""></span>'  # Meera Kapoor, the VP: no SE or known customer has this portrait
def grid(cells,mn=180):return f'<div class="wf-grid" style="--wf-min:{mn}px">'+''.join(cells)+'</div>'
def quad(cells):return '<div class="wf-quad">'+''.join(cells)+'</div>'  # four small number cards in one row
def cols(a,b,sa=8):return f'<div class="ds-grid-12"><div class="wf-stack wf-s{sa}">{a}</div><div class="wf-stack wf-s{12-sa}">{b}</div></div>'
KC={'r':'bad','y':'warn','g':'good','n':''};KW={'r':('bad','Behind'),'y':('warn','Slightly behind'),'g':('good','On pace')}
def bar(p,k='n',m=None):return f'<span class="ds-bar"><i class="{KC[k]}" style="width:{p}%"></i>'+(f'<u style="left:{m}%"></u>' if m else '')+'</span>'
def kpi(l,v,t,p,k='n',note_='',m=None,icon='rupee',main=0):
    st=f'<span class="ds-kpi__status {KW[k][0]}">{KW[k][1]}</span>' if k in KW else ''
    foot=f'<div class="ds-kpi__foot">{st}<span class="ds-kpi__vs">{note_ or "At "+str(p)+"% of target"}</span></div>'
    num=f'<div class="ds-kpi__value"><span class="ds-kpi__num">{v}</span>'+(f'<span class="ds-kpi__of">/ {t}</span>' if t else '')+'</div>';b=bar(p,k,m) if p is not None else ''
    return f'<div class="ds-kpi{" ds-kpi--main" if main else ""}"><div class="ds-kpi__head"><div class="ds-kpi__text"><span class="ds-kpi__label">{l}</span>{num}</div><span class="ds-kpi__icon">{ic(icon)}</span></div>'+(f'<div class="ds-kpi__body">{b}{foot}</div>' if main else (f'<div class="ds-kpi__body">{b}</div>' if b else '')+foot)+'</div>'
def stat(l,v,n,icon='users',of=''):return kpi(l,v,of,None,'n',n,icon=icon)
def kpis(cells):return '<div class="ds-kpis">'+''.join(cells)+'</div>'
NUMX=re.compile(r'^[₹+−-]?\d[\d,.]*(?: ?(?:K|L|Cr|%))?$')
VT=re.compile(r'^([₹]?\d[\d,.]*(?: ?(?:K|L|Cr))?) / ([₹]?\d[\d,.]*(?: ?(?:K|L|Cr))?)$')
def cell(c):
    if not isinstance(c,str):return c
    s=c.strip()
    m=VT.match(s)
    if m:return f'<span class="ds-vt"><b>{m[1]}</b><small>/ {m[2]}</small></span>'
    if NUMX.match(s):return f'<span class="n-table">{s}</span>'
    return c
def grp(t,k,cnt,note_='',op=1):return ('GROUP',f'<div class="ds-group">{ic("down" if op else "right")}<i style="--group-dot:var(--color-{ST_[k]}-dot)"></i><b>{t}</b><span>{cnt}</span>'+(f'<span>{note_}</span>' if note_ else '')+'</div>')
def table(heads,rows,mw=0,hi=None,ra=None):  # ra: one attribute string per row
    o=f'<div class="ds-table-wrap"><table class="ds-table"'+(f' style="min-width:{mw}px"' if mw else '')+'><thead><tr>'
    for h,w in heads:o+=f'<th style="width:{w}%">{h}</th>'
    o+='</tr></thead><tbody>'
    for i,r in enumerate(rows):
        at=' '+ra[i] if ra else ''
        if isinstance(r,tuple) and r and r[0]=='SCHED':o+='%%SCHED%%';continue  # the SEs on pace, filled in once their numbers are known
        if isinstance(r,tuple) and r and r[0]=='GROUP':o+=f'<tr class="ds-group-row"{at}><td colspan="{len(heads)}">{r[1]}</td></tr>';continue
        o+='<tr'+at+(' aria-selected="true"' if i==hi else '')+'>'+''.join(f'<td>{cell(c)}</td>' for c in r)+'</tr>'
    return o+'</tbody></table></div>'
ROSTER=json.load(open(R+'/roster.json'))  # the 48 SEs, shared by every screen
RS={x['name']:x for x in ROSTER}
# demo portraits in people/, the same on every page (user, 30 Dec 2026). wf.js gets both lists: FACES (each SE) and SHOPS (customers whose owner is known, Neha's on Customers).
# A shop that is not in SHOPS gets a portrait from its name: jshash and shop_face are the same rule as hash and shopFace in pages/wf.js
FEM=re.compile(r'(aarti|kavita|neha|pooja|priya|ritu|shalini|sonia|meena|nisha|deepa|geeta|kiran|renu|sana)$',re.I)
gen_=lambda n:'f' if FEM.match(n.split()[0]) else 'm'
def faces():
    u={'m':0,'f':0};o={}
    for x in ROSTER:g=gen_(x['name']);o[x['name']]=g+str(u[g]%(20 if g=='f' else 30));u[g]+=1
    o['Varun Arora']='m30';return o  # the same person as in his check-in photo
def shops():  # the number and the owner of each of Neha's customers, as put() in customers.js gives them
    h=open(R+'/pages/customers.js').read();own=re.findall(r"'([^']+)'",re.search(r'const OWN=\[(.*?)\]',h)[1]);first=sum(map(int,re.search(r"'Vikas Kapoor':\['Rohini',(\d+),(\d+),(\d+),(\d+)",h).groups()))
    nv=h[h.index('const NV=['):h.index('const PROD=')];at=list(re.finditer(r"\['([^']+)','[iarn]',",nv));o={}
    for i,m in enumerate(at):
        w=re.search(r",'([A-Z][a-z]+ [A-Z][a-z]+)'\],?\s*(?:\];.*)?$",nv[m.start():at[i+1].start() if i+1<len(at) else len(nv)].split('//')[0].strip(),re.S);n=w[1] if w else own[i%12];g=gen_(n);o[m[1]]=g+str((first+i)*7%(20 if g=='f' else 30))
    return o
FACES,SHOPS=faces(),shops()
def jshash(t):
    a=2166136261
    for c in t:a=(a^ord(c))*16777619&0xffffffff
    a^=a>>13;a=a*1274126177&0xffffffff;return (a^a>>16)/4294967296
def pic(f,ring=''):return f'<span class="ds-avatar ds-avatar--sm"{ring}><img src="ds/face-{f}.jpg" alt=""></span>'
def se_face(n):return pic(FACES[n],f' style="--ring:var(--color-cohort-{RS[n]["cohort"].lower()})"')
def shop_face(s):return pic(SHOPS.get(s) or f'm{int(jshash(s)*30)}')
def cust(s,sub=''):return f'<div class="ds-person">{shop_face(s)}'+(two(s,sub) if sub else f'<span>{s}</span>')+'</div>'
def sein(n):return f'<div class="ds-person">{se_face(n)}<span>{n}</span></div>'
def seh(n):return 'SE.dc.html#'+n.replace(' ','%20')
def se(n,s,link=1):  # every SE opens their own detail page; link=0 inside side sheets and day plans
    p=re.sub('<[^>]+>','',n);assert p in RS and RS[p]['store']==s,(p,s)
    nm=f'<a class="nm" href="{seh(p)}">{n}</a>' if link else n
    return f'<div class="ds-person">{se_face(p)}<div class="ds-cell-2"><b>{nm}</b><small>{s}</small></div></div>'

# ---------- shell ----------
# counts beside Needs attention and Decisions are filled in by pages/wf.js (user, 29 Dec 2026)
NAV=[('',[('Home','Main','home'),('Needs attention','Needs','alert'),('Decisions','Decisions','check'),('Nudges','Nudges','send')]),('Team &amp; field',[('My Team','MyTeam','users'),('Beat Plans','BeatLive','route'),('Customers','Customers','store')]),('Business',[('Sales','Sales','trend'),('Products','Products','package'),('Offers','Offers','tag'),('Targets &amp; incentives','Targets','target')])]
NCNT={f:f'<span class="ds-side__count" data-count="{f}" hidden></span>' for f in ('Needs','Decisions')}
def nav(on):
    o=f'<aside class="ds-side"><div class="ds-side__brand"><img class="logo" src="ds/partnr-wordmark.png" alt="Partnr"><button type="button" class="ds-side__collapse" aria-label="Collapse menu">{ic("panel")}</button><button type="button" class="ds-close ds-side__close" aria-label="Close menu">{ic("x")}</button></div>'
    for g,it in NAV:
        if g:o+=f'<div class="ds-side__group">{g}</div>'
        o+='<nav class="ds-side__list">'+''.join(f'<a class="ds-side__item" href="{f}.dc.html"'+(' aria-current="page"' if n==on else '')+f'>{ic(i)}<span class="label">{n}</span>{NCNT.get(f,"")}</a>' for n,f,i in it)+'</nav>'
    return o+f'<nav class="ds-side__list ds-side__list--settings"><a class="ds-side__item" href="Settings.dc.html"{" aria-current=page" if on=="Settings" else ""}>{ic("gear")}<span class="label">Settings</span></a></nav><div class="ds-side__bottom"><div class="ds-side__profile" role="button" tabindex="0" aria-haspopup="menu" aria-label="Amit Joshi, account menu"><span class="ds-avatar ds-avatar--md">AJ</span><div><b>Amit Joshi</b><span>Cluster Manager</span></div>{ic("updown")}</div></div></aside>'
def top(tm='16:00'):return f'<header class="ds-top"><button type="button" class="ds-icon-btn ds-top__menu" aria-label="Open menu" aria-expanded="false">{ic("menu")}</button><label class="ds-search">{ic("search")}<input class="ds-input" placeholder="Search SEs, customers, orders"><kbd>/</kbd></label><div class="ds-top__right"><button type="button" class="ds-btn ds-btn--sm" aria-label="Quick actions">{ic("zap")}<span>Quick actions</span></button><span class="ds-top__fresh"><span class="ds-top__updated">Updated at {tm}</span><button type="button" class="ds-top__refresh" aria-label="Refresh">{ic("refresh")}</button></span><button type="button" class="ds-icon-btn" aria-label="Alerts">{ic("bell")}</button></div></header>'
# no line under a page's title (user, 30 Dec 2026)
def head(t,sub,chips=(),sg='',btns=()):
    c=''.join(chips)+sg+('<span class="ds-pipe"></span>' if btns and (chips or sg) else '')+''.join(btns)
    return f'<div class="ds-head"><div class="ds-head__text"><h1>{t}</h1>'+(f'<p>{sub}</p>' if sub else '')+'</div>'+(f'<div class="ds-head__controls">{c}</div>' if c else '')+'</div>'
def crumb(*parts):return '<nav class="ds-crumb">'+'<span>/</span>'.join(f'<a href="{h}">{t}</a>' if h else f'<span aria-current="page">{t}</span>' for t,h in parts)+'</nav>'
FLC=[chip('City: All'),chip('Dark store: All')]
def sheet(t,sub,body,foot='',close='BeatCalendar',back='',who=''):  # who: the SE it is about, with their photo beside the title
    bk=icb('left','Back',back+'.dc.html') if back else ''
    return f'<div class="ds-scrim ds-scrim--sheet"></div><section class="ds-sheet" aria-label="{t}"><div class="ds-ov-head">{bk}'+(f'<div class="ds-person">{se_face(who).replace("--sm","--lg")}' if who else '')+f'<div><h2>{t}</h2>'+(f'<p class="sub">{sub}</p>' if sub else '')+'</div>'+('</div>' if who else '')+f'<a class="ds-close" href="{close}.dc.html" aria-label="Close">{ic("x")}</a></div><div class="ds-ov-body">{body}</div>'+(f'<div class="ds-ov-foot">{foot}</div>' if foot else '')+'</section>'
def sec(t,body):return f'<div class="ds-sec"><span class="ds-sec__title">{t}</span><div class="ds-sec__card">{body}</div></div>'
def fsec(t,body):return f'<section class="ds-card" data-sec><div class="ds-card__head"><div><h2 class="ds-card__title">{t}</h2></div></div>{body}</section>'
# Call mix, Change calls and Set focus are pages of their own, not side sheets (user, 30 Dec 2026). Breadcrumb: Beat Plans / Calendar / the page, with no day (user, 30 Dec 2026)
def form(t,sub,bk,left,right,foot,tab=('Calendar','BeatCalendar')):
    return [crumb(('Beat Plans','BeatLive.dc.html'),(tab[0],tab[1]+'.dc.html'),(t,'')),head(t,sub),f'<div class="wf-form" data-back="{bk}.dc.html">'+cols(left,right,7)+f'<div class="ds-ov-foot">{foot}</div></div>']
def ffoot(rm,go_,bk):return '<span class="note">No approval needed; the VP is notified.</span>'+(bigbtn(rm,0,bk+'.dc.html') if rm else '')+bigbtn('Cancel',0,bk+'.dc.html')+bigbtn(go_,1,bk+'.dc.html')
# One card for each thing, never merged: Day, SEs, Customers, and Name last (user, 30 Dec 2026). A card with one field shows its title only; the field's label stays for screen readers
def solo(t,h):return fsec(t,h.replace('class="ds-label"','class="ds-label wf-solo"',1))
def kv(*pairs):return ''.join(f'<div class="ds-kv"><span>{a}</span><b>{b}</b></div>' for a,b in pairs)
def choices(items):  # (title, line, on, disabled-tag)
    return '<div class="ds-choices" role="radiogroup">'+''.join(f'<label class="ds-choice"><input type="radio" name="r"{" checked" if on else ""}{" disabled" if dis else ""}><span class="ds-choice__text"><b>{t}</b><span>{l}</span></span>{tag(dis,"y") if dis else ""}</label>' for t,l,on,dis in items)+'</div>'
B={}
def page(f,title,on,body):B[f]=(title,on,''.join(body))

# ---------- HOME
def home_kpi(*args,**kwargs):return kpi(*args,**kwargs,note_=f'{args[3]}% of target')
# five targets, 3 + 2 (user, 29 Dec 2026). Reactivated and Total customers came off Home that day
K=kpis([home_kpi('Retail GMV','₹4.1 L','₹6.0 L',68,'y',main=1),home_kpi('Partnr GMV','₹70 K','₹1.1 L',64,'y',main=1),home_kpi('Qualifying orders','257','384',67,'y',icon='cart',main=1),home_kpi('New customers','9','28',32,'r',icon='userplus',main=1),home_kpi('Unique customers','98','144',68,'y',icon='users',main=1)])
P=seh('Neha Verma')
def shr(n):return f'Retail {round(RS[n]["retail"][0]/RS[n]["retail"][1]*100)}% today'
ISS={}  # the issues of the ten SEs behind target: written once here, reused on My Team and the SE page
HKIND={}  # each SE's group on Home
HCHIP={}  # the chips on each Home row; My Team shows the same ones (user, 28 Dec 2026)
HCALLS={}  # the calls chip on each Home row, checked against the day's figures below
def item(n,place,red,amb,calls=''):  # the issues of one SE on Home; pages/wf.js draws the rows
    low=lambda x:(m:=re.match(r'calls (\d+) of (\d+)$',x,re.I)) and int(m[1])/int(m[2])<.3  # the same rule as for the other 38
    ISS[n]=[(x[0].upper()+x[1:],'r' if low(x) else k) for l,k in ((red,'r'),(amb,'a')) for x in l if not x.startswith('Retail ')]  # today's retail is a chip on Home only
    ISS[n].sort(key=lambda x:x[1]!='r')
    why=', '.join(red+amb)
    # Home: one chip per issue (user, 24 Dec 2026). Visits today and November are in the side sheet a row opens (user, 28 Dec 2026)
    C=[(x,'r') for x in red if x.startswith('Retail ')]+[i for i in ISS[n] if not i[0].startswith('November')]
    # under 30% of today's calls always shows, once they have checked in (user, 28 Dec 2026). Home and My Team; the SE page is unchanged
    if calls: C.insert(sum(k=='r' for _,k in C),(calls,'r'))
    HCHIP[n]=C
    HCALLS[n]=next((t for t,_ in C if t.startswith('Calls')),'')
    assert RS[n]['store']==place,(n,place)
    kd='in' if re.search('Not checked in|Absent',why) else 'act' if 'No activity' in why else 'susp' if re.search(' in 5 minutes| under 5 minutes',red[0]) else 'low'
    HKIND[n]=kd
for a_ in [('Ravi Chauhan','Noida Sector 63',['calls 1 of 10'],['7 visits open']),
('Neha Verma','Okhla',['No activity since 11:25','calls 0 of 11'],['Partnr GMV ₹0 today']),
('Aarti Rana','Noida Sector 18',['Not checked in'],['calls 0 of 8']),
('Ritu Khan','Okhla',['No activity for 2 h 10 min','November 57% of target'],['4 visits under 5 minutes'],'Calls 0 of 9'),
('Rakesh Yadav','Dwarka',['Absent 3 days, no leave'],['Partnr GMV ₹8 K this month']),
('Shalini Sehrawat','Ballabgarh',['Not checked in'],[]),
('Prateek Jain','Okhla',[shr('Prateek Jain')],['calls 2 of 11','ASK disc pads down 59%']),
('Aakash Jain','Noida Sector 63',['Calls 3 of 11'],['4 visits under 5 minutes','offer told to 4 of 22']),
('Sunil Chauhan','Noida Sector 18',[shr('Sunil Chauhan')],['4 visits under 5 minutes','weekly incentive locked']),
('Vikas Kapoor','Rohini',[shr('Vikas Kapoor')],['Partnr GMV ₹7 K this month']),
# suspicious activity (user, 29 Dec 2026): the same cases as in Sales, Orders and in Beat Plans, Visit & call results
('Amit Dagar','Dwarka',['11 orders in 5 minutes','calls 3 of 11'],[]),
('Faisal Malik','Sahibabad',['12 orders in 5 minutes'],[]),
('Prateek Kaushik','Manesar',['4 visits under 5 minutes'],[]),
('Vivek Rana','Palam Vihar',['4 visits under 5 minutes'],[])]:item(*a_)
# when each case was raised, in minutes from midnight today (Tue 10 Nov); yesterday is below zero. The CM has 24 hours from then (to confirm with Sparsh)
at_=lambda h,d=0:d*1440+int(h[:2])*60+int(h[3:])
# the tab each issue belongs to. An SE shows under every tab one of their issues belongs to (user, 29 Dec 2026)
def tab_(t):return 'in' if re.search('Not checked in|Absent',t) else 'act' if 'No activity' in t else 'susp' if re.search('(in|under) 5 minutes',t) else 'low'
RAISED={'Ravi Chauhan':at_('14:45'),'Rakesh Yadav':at_('10:30',-1),'Aarti Rana':at_('10:30'),'Shalini Sehrawat':at_('10:30'),'Neha Verma':at_('13:25'),'Ritu Khan':at_('15:50'),'Sunil Chauhan':at_('18:00',-1),'Prateek Jain':at_('14:45'),'Aakash Jain':at_('14:45'),'Vikas Kapoor':at_('14:45'),
 'Faisal Malik':at_('10:09'),'Amit Dagar':at_('10:46'),'Prateek Kaushik':at_('11:00'),'Vivek Rana':at_('11:00')}  # Monday's short visits are checked at 11:00 today
assert set(RAISED)==set(HKIND)
# the nearest deadline first (user, 29 Dec 2026). My Team and Beat Plans, Live use the same order
HORD=sorted(HKIND,key=RAISED.get)
KDS='<div class="ds-tabs" id="kinds" role="tablist" aria-label="Show"></div>'
# header of every Needs attention card (user, 29 Dec 2026)
def attn_head(sub,n=None): return f'<div class="ds-attn__head"><span class="ds-attn__box">{ic("alert")}</span><div><h2 class="ds-attn__title">Needs attention'+(f'<span class="ds-badge ds-badge--critical">{n}</span>' if n is not None else '')+'</h2>'+(f'<p class="ds-attn__sub">{sub}</p>' if sub else '')+'</div></div>'
more_=lambda f,k:f'<a class="ds-link ds-link--lg" href="{f}.dc.html" data-to="{k}"><span>View all</span>{ic("arrow")}</a>'  # View all opens a page (user, 29 Dec 2026; it was a side sheet)
LS=f'<section class="ds-attn" id="needs"><div class="ds-card__head">{attn_head("")}<div class="ds-card__actions">{more_("Needs","Needs")}</div></div>'+row(KDS)+'<div class="ds-attn__list"></div></section>'
# filled in by P.Main in pages/wf.js from DROPS (user, 28 Dec 2026)
DROP=card('Products that dropped','<div id="drops"></div>','<a class="ds-link ds-link--lg" href="Products.dc.html"><span>View all</span>'+ic("arrow")+'</a>')
DEC=card('Decisions','<div data-l></div>',more_('Decisions','Decisions'),cnt=0)
nml=lambda n:f'<a class="nm" href="{seh(n)}">{n}</a>'
# Home is drawn at 16:00. Before noon the page button is Morning briefing (user, 28 Dec 2026)
page('Main','Home','Home',[head('Good afternoon, Amit','',FLC,seg([('Today',1,''),('This month',0,'')]),[bigbtn('Evening review',0,'EveningNow.dc.html')]),K,
 cols(LS,f'<div id="decisions">{DEC}</div>{DROP}',7)])
# the full lists behind Home (user, 29 Dec 2026): a page each, as tables. P.Needs, P.Decisions and P.Nudges in pages/wf.js fill them
# pages with one table (user, 29 Dec 2026): the page header, then the tabs, then the table, with no card, no title and no line above the table.
# Search and filters are one row in the page header, search first. Up to three filters each have their own button; more than three go in one Filters button
def find(ph):return f'<label class="ds-search wf-find">{ic("search")}<input class="ds-input" id="fq" type="search" placeholder="{ph}" aria-label="{ph}"></label>'
def flt(*ls):
    c=[chip(l+': All') for l in ls]
    return c if len(c)<=3 else ['<button type="button" class="ds-chip" data-filters><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg><span>Filters</span></button>']+[x.replace('<button ','<button hidden ',1) for x in c]
def full(name,tb=1,tools=''):  # tools: search and filters that are only for the table (user, 30 Dec 2026)
    return f'<section class="wf-bare" id="full" aria-label="{name}">'+('<div class="ds-tabs" id="kinds" role="tablist" aria-label="Show"></div>' if tb else '')+(f'<div class="wf-tools">{tools}</div>' if tools else '')+'<div class="ds-table-wrap" id="tb"></div><div class="ds-tfoot" id="ft"></div></section>'
page('Needs','Needs attention','Needs attention',[head('Needs attention','',[find('Search SE'),*flt('City','Dark store','SE','Time left')]),full('SEs')])
# one SE who needs the CM: only what matters for this problem (user, 29 Dec 2026). P.Case fills it; Case.html#Name
page('Case','Needs attention, one SE','Needs attention',[crumb(('Needs attention','Needs.dc.html'),('<span id="cn"></span>','')),'<div class="ds-head" id="cp"></div><div class="ds-grid-12"><div class="wf-stack wf-s8" id="cl"></div><div class="wf-stack wf-s4" id="cr"></div></div>'])
page('Decisions','Decisions','Decisions',[head('Decisions','',[find('Search requests'),*flt('City','Dark store','SE','Requested by','Type','Time left')]),full('Requests')])
# one decision: a page for each kind of request, and the only place to decide it (user, 29 Dec 2026). P.Decision fills it; Decision.html#key
page('Decision','Decisions, one request','Decisions',[crumb(('Decisions','Decisions.dc.html'),('<span id="cn"></span>','')),'<div class="ds-head" id="cp"></div><div class="ds-grid-12"><div class="wf-stack wf-s8" id="cl"></div><div class="wf-stack wf-s4" id="cr"></div></div>'])
# the four KPIs of the old dashboard's Nudges page; the last two are buttons that filter the list (user, 29 Dec 2026)
def nk(l,i,of='',g=0):
    h=re.sub(r'<div class="ds-kpi__foot">.*?</div>','',stat(l,'0','',icon=i,of=of))
    return '<button type="button" data-grp="'+l+'"'+h[len('<div'):-len('</div>')]+'</button>' if g else h
NK='<div class="wf-quad" id="nk">'+nk('Nudges sent today','send')+nk('SEs nudged','users','0')+nk('Nudged 3+ times','refresh','SEs',1)+nk('Waiting for you','alert','SEs',1)+'</div>'
page('Nudges','Nudges','Nudges',[head('Nudges','',btns=['<button type="button" class="ds-btn ds-btn--primary" id="nudge-ses">Nudge SEs</button>']),NK,card('From your VP','<div class="wf-vp" data-l></div>','','Meera Kapoor, VP of Sales',0,id='vp').replace('<div class="ds-card__head"><div>','<div class="ds-card__head"><div class="ds-person">'+vp_pic('md')+'<div>',1).replace('</p></div></div>','</p></div></div></div>',1),
 full('Nudges sent today',tools=find('Search SE')+''.join(flt('City','Dark store','SE','Type of nudge','Sent by'))+'<span class="t-small wf-tools__note" id="re-note" hidden>SEs can reply only to the nudges you send</span>')])
BT=lambda i:tabs([('Morning briefing','Briefing.dc.html'),('Evening review','Evening.dc.html')],i)
# the day the number cards are for, in one heading above them (user, 28 Dec 2026)
RES={'Briefing':'Yesterday’s results','EveningNow':'Results so far','Evening':'Today’s results'}
# everything above the tabs is the same on both tabs: only the date (user, 28 Dec 2026)
DAY='Tuesday, 10 Nov 2026'
def brief(f,title,kp,cardt,hdr,rows,cardsub,side):
    page(f,title,'Home',[crumb(('Home','Main.dc.html'),(DAY,'')),head(DAY,''),BT(0 if f=='Briefing' else 1),f'<section class="wf-stack"><h2 class="t-heading-m">{RES[f]}</h2>{kp}</section>',
     cols(card(cardt,table([('SE',26),(hdr,34),('Talking point',40)],[[se(n,p),two(y,d),t] for n,p,y,d,t in rows]),'',cardsub),side,8)])
brief('Briefing','Morning briefing',
 kpis([kpi('Retail GMV','₹4.2 L','₹6.0 L',70,'y',main=1),kpi('Partnr GMV','₹69 K','₹1.1 L',63,'y',main=1),kpi('Qualifying orders','259','384',67,'y',icon='cart',main=1),kpi('New customers','20','28',71,'y',icon='userplus',main=1),kpi('Unique customers','92','144',64,'y',icon='users',main=1)]),
 'Speak to these 8 SEs','Issue',[
 ('Neha Verma','Okhla','No Partnr sales','Yesterday: 3 orders, none Partnr','Get <b>₹1.9 K in Partnr sales</b> today. Start your calls before noon.'),
 ('Prateek Jain','Okhla','Visits behind plan','Yesterday: 48% of visits done','Finish <b>all 13 visits</b> today. Start with your key customers.'),
 ('Sunil Chauhan','Noida Sector 18','No new customers','None added yesterday','Get <b>2 new customers</b> today. That unlocks your weekly incentive.'),
 ('Ritu Khan','Okhla','Not asking for the order','Yesterday: 9 visits, 1 order. Didn’t ask in 7.','Get <b>8 orders</b> today. Ask for the order in every visit.'),
 ('Vikas Kapoor','Rohini','2 key customers not ordering','None for 30 days. ₹4.2 K of ₹11 K yesterday.','Reach <b>₹11 K in retail sales</b> today. Visit your 2 key customers first.'),
 ('Karan Verma','Gurgaon Sector 14','Hero chain kit down 54%','Against last month','Sell <b>3 Hero chain kits</b> today. Show it in every visit.'),
 ('Aarti Rana','Noida Sector 18','Calls behind plan','Yesterday: 3 of 8 calls done','Finish <b>all 8 calls</b> today. Start before your first visit.'),
 ('Aakash Jain','Noida Sector 63','Not sharing the offer','Told about Welcome back: 4 of 22 customers','Tell <b>10 more customers</b> about the Welcome back offer today.')],'Most urgent first',
 card('Agenda',f'<span class="ds-sec__title">For everyone</span>'+li(['Partnr drive today, for the Orange cohort','Welcome back offer is live until 15 Nov','Weekly incentive closes on Sunday','Okhla: pitch ASK disc pads. Sales are down 59%.'])+f'<div class="wf-hr"><span class="ds-sec__title">This morning</span></div>'+li(['SEs on leave: 2','Check-in opens at 09:30'])))
# before 18:00: the day is still open, so nothing is "missed" yet (user, 28 Dec 2026). Figures are Home's, at 16:00
brief('EveningNow','Evening review',
 kpis([kpi('Retail GMV','₹4.1 L','₹6.0 L',68,'y',main=1),kpi('Partnr GMV','₹70 K','₹1.1 L',64,'y',main=1),kpi('Qualifying orders','257','384',67,'y',icon='cart',main=1),kpi('New customers','9','28',32,'r',icon='userplus',main=1),kpi('Unique customers','98','144',68,'y',icon='users',main=1)]),
 'Speak to these 8 SEs','Issue',[
 ('Aarti Rana','Noida Sector 18','Not checked in yet','Still open: 13 visits and 8 calls','Are you <b>working today</b>? If you are, check in and start with the nearest shop.'),
 ('Shalini Sehrawat','Ballabgarh','Not checked in yet','Still open: 11 visits and 8 calls','Are you <b>working today</b>? If you are, check in and start with the nearest shop.'),
 ('Neha Verma','Okhla','No activity since 11:25','Still open: 11 visits and 11 calls','What happened after <b>Singh Bike Point</b>? Start your calls now.'),
 ('Ritu Khan','Okhla','0 of 9 calls','Visits: 6 of 12. Didn’t ask for the order in 3.','Start <b>your 9 calls</b> now. Ask for the order in every one.'),
 ('Prateek Jain','Okhla','2 of 11 calls','Still open: 9 visits and 9 calls','Do your <b>key customers</b> first, then finish the calls.'),
 ('Aakash Jain','Noida Sector 63','3 of 11 calls','Offer told to 4 of 22 customers','Tell <b>every customer you call</b> about the Welcome back offer.'),
 ('Sunil Chauhan','Noida Sector 18','₹2.8 K of ₹9 K retail sales','No new customers yet. Still open: 5 visits.','Try <b>one new shop</b> before you finish today.'),
 ('Vikas Kapoor','Rohini','₹4.2 K of ₹11 K retail sales','No Partnr sales yet. Still open: 6 visits.','Pitch <b>a Partnr product</b> in each visit you have left.')],'Same order as on Home',
 card('Team today',f'<span class="ds-sec__title">Going well</span>'+li(['SEs on pace: 23 of 48','SEs who reached today’s orders: 24 of 48'])+f'<div class="wf-hr"><span class="ds-sec__title">Still possible today</span></div>'+li(['Visits still open: 285','Calls still open: 238','Partnr GMV: ₹40 K to go','New customers: 19 to go'])))
brief('Evening','Evening review',
 kpis([kpi('Retail GMV','₹5.2 L','₹6.0 L',87,'g',main=1),kpi('Partnr GMV','₹88 K','₹1.1 L',80,'y',main=1),kpi('Qualifying orders','323','384',84,'y',icon='cart',main=1),kpi('New customers','12','28',43,'r',icon='userplus',main=1),kpi('Unique customers','121','144',84,'y',icon='users',main=1)]),
 'Speak to these 8 SEs','Issue',[
 ('Neha Verma','Okhla','₹0 of ₹1.9 K Partnr sales','Visits: 5 of 13. No activity from 11:25 to 16:30.','What happened after <b>Singh Bike Point</b>? There was no visit or call for 5 hours.'),
 ('Aarti Rana','Noida Sector 18','Never checked in','No visits or calls today','Why was there <b>no check-in and no leave request</b>? Check in by 10:30 tomorrow.'),
 ('Shalini Sehrawat','Ballabgarh','Checked in at 16:20','Visits done: 2 of 11','Why the <b>late start</b>? Check in by 10:30 tomorrow.'),
 ('Prateek Jain','Okhla','5 of 13 visits still open','Not checked out yet','What is holding up <b>those 5 visits</b>? You can check out once they are done.'),
 ('Sunil Chauhan','Noida Sector 18','0 of 2 new customers','Visits: 10 of 12, all to existing customers','Did you try any <b>new shops</b>? You need 2 by Sunday for the weekly incentive.'),
 ('Ritu Khan','Okhla','3 of 8 orders','Visits: 10. Didn’t ask for the order in 6.','Why didn’t you ask in <b>those 6 visits</b>? Ask in every visit tomorrow.'),
 ('Vikas Kapoor','Rohini','₹5.1 K of ₹11 K retail sales','Key customers visited: 1 of 2, no order','What did the <b>key customer</b> say? Visit the other one before you check out.'),
 ('Aakash Jain','Noida Sector 63','Offer told to 2 of 10 customers','App closed after 1 second in 3 visits','What did you show in <b>those 3 visits</b>? Open the offer with the customer tomorrow.')],'Furthest behind first',
 card('Wrap-up',f'<span class="ds-sec__title">Went well</span>'+li(['Karan Verma met this morning’s goal: 3 Hero chain kits sold','SEs on target: 24'])+f'<div class="wf-hr"><span class="ds-sec__title">Carries over to tomorrow</span></div>'+li(['Partnr GMV is ₹22 K short today','Okhla: keep pitching ASK disc pads','Weekly incentive closes on Sunday'])))

# ---------- MY TEAM
# '!' red (under 40% at 16:00), '~' yellow (40 to 50%), rest plain; SEs not at work stay plain, and so do targets of 1
def r7(n,s,iss,*v):
    more=iss[-1] if isinstance(iss[-1],int) else 0
    ch=[tag(c.lstrip('~'),'y' if c[0]=='~' else 'r') for c in iss if isinstance(c,str)]
    if more:ch.append(f'<span class="t-small">+{more} more</span>')
    def vv(x):
        k='r' if x[0]=='!' else 'y' if x[0]=='~' else ''
        x=x.lstrip('!~');m=VT.match(x)
        if m:return f'<span class="ds-vt"><b'+(f' style="color:var(--color-{ST_[k]}-text)"' if k else '')+f'>{m[1]}</b><small>/ {m[2]}</small></span>'
        return f'<span class="t-small">{x}</span>'
    return [se(n,s),'<div class="wf-stack" style="gap:var(--space-4);align-items:flex-start">'+''.join(ch)+'</div>']+[vv(x) for x in v]+[ICW]
# The page itself is pages/MyTeam.html (interactive); its data is built after the Beat Plans numbers below.

# ---------- BEAT
def bt(i):return tabs([('Live','BeatLive.dc.html'),('Calendar','BeatCalendar.dc.html'),('Visit &amp; call results','BeatResults.dc.html')],i)
def bl(n,s,iss,*v):
    c=r7(n,s,iss)[1] if iss else '<span class="t-small">None</span>'
    return [se(n,s),c]+list(v)+[ICN]
def pace(r,k):return [r[0],*r[2:-1],tag(KW[k][1],k),r[1],r[-1]]  # a row on Live with its Status, in My Team's words
def nk(t,k):return num(t,k) if k else cell(t)
def ofc(a,b,lo=.3,hi=.59):return nk(f'{a} / {b}','r' if a/b<lo else 'y' if a/b<hi else '')
def oc(o):return nk(f'{o} / 8','r' if o<4 else 'y' if o==4 else '')
FARD=[('Aarti Rana','Noida Sector 18',['Not checked in'],0,13,0,8,0,0,'None today'),
 ('Rakesh Yadav','Dwarka',['Absent 3 days, no leave'],0,12,0,9,0,0,'None today'),
 ('Shalini Sehrawat','Ballabgarh',['Not checked in'],0,11,0,8,0,0,'None today'),
 ('Neha Verma','Okhla',['No activity since 11:25'],2,13,0,11,1,2,'11:25'),
 ('Vikas Gupta','Sahibabad',['Visits 3 of 12','Calls 2 of 10'],3,12,2,10,2,3,'15:20'),
 ('Prateek Jain','Okhla',['Calls 2 of 11'],4,13,2,11,1,1,'15:45'),
 ('Ravi Chauhan','Noida Sector 63',['Calls 1 of 10','7 visits open'],5,12,1,10,2,5,'15:05'),
 ('Ritu Khan','Okhla',['No activity for 2 h 10 min','Calls 0 of 9'],6,12,0,9,2,2,'13:50')]
FAR=[bl(n,p,i,num(f'{v} / {a}','r' if v/a<.3 else 'y'),ofc(c,q),(oc(o) if v else cell('0 / 8')),t) for n,p,i,v,a,c,q,r,o,t in FARD]
SLID=[('Amit Dagar','Dwarka',7,13,3,11,3,5,'15:40'),('Aakash Jain','Noida Sector 63',7,12,3,11,2,5,'15:52'),('Faisal Malik','Sahibabad',7,13,5,13,3,6,'15:35'),('Sunil Chauhan','Noida Sector 18',7,12,3,9,2,3,'15:48'),('Vikas Kapoor','Rohini',6,12,3,9,2,4,'15:30'),
 ('Karan Verma','Gurgaon Sector 14',4,12,3,8,2,5,'15:41'),('Himanshu Yadav','Mayapuri',5,12,2,8,3,5,'15:26'),('Mohit Lamba','Gurgaon Sector 14',5,12,4,8,2,6,'15:55'),('Arif Kaushik','Rohini',4,12,4,9,3,6,'15:50'),('Sachin Tomar','Udyog Vihar',3,12,4,9,2,4,'15:12'),('Kiran Bhatt','Okhla',5,12,3,8,3,5,'15:44'),('Rohan Mehra','Okhla',4,11,3,8,2,6,'15:37'),('Pankaj Negi','Okhla',5,12,5,9,3,6,'15:57'),
 ('Varun Arora','Palam Vihar',4,12,2,8,2,4,'15:18'),('Sonu Kumar','Ballabgarh',5,13,3,9,2,5,'15:33'),('Mukesh Singh','Mayapuri',4,11,3,8,3,5,'15:46'),('Harpreet Rawat','Sonipat',5,12,2,9,2,5,'15:29'),('Jitender Arora','Noida Sector 63',4,12,4,8,2,6,'15:51'),('Pooja Bisht','Dwarka',4,11,2,8,2,4,'15:22'),('Renu Yadav','Gurgaon Sector 14',5,12,3,9,3,5,'15:49'),('Meena Joshi','Noida Sector 18',4,12,3,8,2,5,'15:38')]
assert len(FARD)==8 and len(SLID)==21
for x in SLID:assert .3<=(x[2]+x[4])/(x[3]+x[5])<.59 and (x[2]/x[3]<.604 or x[4]/x[5]<.592),x
for x in FARD:assert (x[3]+x[5])/(x[4]+x[6])<.3,x
def sli(x):
    n,p,v,a,c,q,r,o,t=x;vi=v/a;ci=c/q;ch=[f'{w} {d} of {g}' for w,d,g,z in (('Visits',v,a,vi),('Calls',c,q,ci)) if z<.3]
    if not ch:ch=['~'+(f'Visits {v} of {a}' if vi<ci else f'Calls {c} of {q}')]
    return bl(n,p,ch,ofc(v,a),ofc(c,q),oc(o),t)
SLIS=sorted(SLID,key=lambda x:(x[2]+x[4])/(x[3]+x[5]));SLI=[sli(x) for x in SLIS]
def acts(*b):return f'<span class="ds-acts">{"".join(b)}</span>'
# extra calls sent today: SE, how many, called, orders. One line on Live; it opens a side sheet with each list (extra_ in pages/wf.js; user, 29 Dec 2026)
XTR=[('Yogesh Sehrawat',5,4,2),('Geeta Rawat',5,3,1),('Faisal Malik',5,1,0),('Amit Dagar',5,0,0)]
XTRA=card('',f'<div class="ds-group"><b>Extra calls today</b><span>{sum(x[2] for x in XTR)} of {sum(x[1] for x in XTR)} called, {sum(x[3] for x in XTR)} orders</span>'+ic('right')+'</div>',id='xtra')
LIVEB=[head('Beat Plans','',FLC),bt(0),
 grid([kpi('Visits done','248','533',47,'y','Due by now: 322',m=60.4,icon='pin'),kpi('Calls done','164','402',41,'y','Due by now: 238',m=59.2,icon='phone'),stat('SEs not on pace','29','Behind 8, slightly behind 21',of='46')],240),
 XTRA,
 # tabs with My Team's names, a search, and List / Map left of the button (user, 29 Dec 2026; it was three groups that open and close). P.BeatLive in pages/wf.js fills the tabs and shows Status only under All
 card('SE progress','<div class="ds-tabs pg-bands" id="lt" role="tablist" aria-label="Pace"></div>'+table([('SE',19),('Visits',9),('Calls',9),('Orders',8),('Last activity',10),('Status',12),('Needs attention',21),('',12)],
 [pace(x,'r') for x in FAR]+[pace(x,'y') for x in SLI]+[('SCHED','')],1040,ra=[f'data-se="{x[0]}" data-b="r"' for x in FARD]+[f'data-se="{x[0]}" data-b="y"' for x in SLIS]+['']),
 f'<label class="ds-search wf-find">{ic("search")}<input class="ds-input" id="lq" type="search" placeholder="Search SE" aria-label="Search SE"></label>'+chip('Cohort: All',1)+chip('Needs attention: All',1)+'<div class="ds-seg" id="view" role="group" aria-label="View"><button type="button" aria-pressed="true">List</button><button type="button" aria-pressed="false">Map</button></div>'+btn('Add extra calls',0,'BeatExtra.dc.html'),'',id='live')]
page('BeatLive','Beat Plans, live','Beat Plans',LIVEB)
# ---- calendar data: store -> [(SE, visits, calls)] for Wed 11 Nov
# (SE, dark store, visits, calls) for all 48 SEs, from the shared list in roster.json
AL=[('Neha Verma', 'Okhla', 13, 10),
('Prateek Jain', 'Okhla', 13, 10),
('Ritu Khan', 'Okhla', 12, 10),
('Kiran Bhatt', 'Okhla', 12, 8),
('Deepa Nair', 'Okhla', 10, 8),
('Rohan Mehra', 'Okhla', 11, 8),
('Sana Ansari', 'Okhla', 11, 8),
('Gaurav Saxena', 'Okhla', 11, 8),
('Pankaj Negi', 'Okhla', 12, 9),
('Rakesh Yadav', 'Dwarka', 12, 9),
('Amit Dagar', 'Dwarka', 13, 10),
('Pooja Bisht', 'Dwarka', 11, 8),
('Karan Verma', 'Gurgaon Sector 14', 12, 10),
('Mohit Lamba', 'Gurgaon Sector 14', 12, 8),
('Renu Yadav', 'Gurgaon Sector 14', 12, 9),
('Sunil Chauhan', 'Noida Sector 18', 12, 10),
('Aarti Rana', 'Noida Sector 18', 13, 8),
('Meena Joshi', 'Noida Sector 18', 12, 8),
('Aakash Jain', 'Noida Sector 63', 12, 10),
('Ravi Chauhan', 'Noida Sector 63', 12, 10),
('Jitender Arora', 'Noida Sector 63', 12, 8),
('Vikas Kapoor', 'Rohini', 12, 10),
('Arif Kaushik', 'Rohini', 12, 9),
('Naveen Rathi', 'Rohini', 10, 7),
('Tarun Gill', 'Rohini', 10, 7),
('Vikas Gupta', 'Sahibabad', 13, 10),
('Faisal Malik', 'Sahibabad', 13, 13),
('Harpreet Rawat', 'Sonipat', 12, 10),
('Geeta Rawat', 'Sonipat', 11, 8),
('Dinesh Saini', 'Sonipat', 12, 9),
('Shalini Sehrawat', 'Ballabgarh', 11, 8),
('Sonu Kumar', 'Ballabgarh', 13, 10),
('Anil Bhati', 'Ballabgarh', 10, 8),
('Himanshu Yadav', 'Mayapuri', 12, 8),
('Mukesh Singh', 'Mayapuri', 11, 8),
('Irfan Ali', 'Mayapuri', 10, 8),
('Yogesh Sehrawat', 'Greater Noida', 12, 10),
('Imran Sheikh', 'Greater Noida', 10, 7),
('Varun Bansal', 'Raj Nagar', 10, 7),
('Kapil Sharma', 'Raj Nagar', 10, 8),
('Manoj Rathi', 'Udyog Vihar', 11, 8),
('Sachin Tomar', 'Udyog Vihar', 12, 8),
('Ankit Chauhan', 'Sohna Road', 10, 8),
('Nisha Hooda', 'Sohna Road', 10, 7),
('Prateek Kaushik', 'Manesar', 10, 7),
('Ajay Pal', 'Manesar', 11, 8),
('Varun Arora', 'Palam Vihar', 12, 10),
('Vivek Rana', 'Palam Vihar', 11, 7)]
# weekly offs are spread over the week from Wed 11 Nov (user, 29 Dec 2026): roster.json has each SE's day. Past Sundays stay off for everyone
WOFF={x['name']:x['weekoff'] for x in ROSTER};A11=[a for a in AL if WOFF[a[0]]!='Wed']
TV=sum(x[2] for x in A11);TC=sum(x[3] for x in A11)
MIX=[('Reactivation','No order in the last 60 days',40,30),('Due to reorder','Usually orders by now, but has not',30,35),('First order','Never ordered',15,20),('Partnr','Orders, but no Partnr products this month',15,15)]
assert sum(m[2] for m in MIX)==100==sum(m[3] for m in MIX)
def mixsheet(day,mix,tot,who_,bk,nm):
    rc=[round(tot*m[2]/100) for m in mix];rc[0]+=tot-sum(rc)
    mixr=''.join(f'<div class="wf-stack" style="gap:var(--space-8);padding:var(--space-12) 0;border-bottom:1px solid var(--color-border-subtle)"><div class="wf-row" style="flex-wrap:nowrap"><div style="flex:1">{two(a,b)}</div>{icb("minus","Less "+a,"",0)}<input class="ds-input" style="width:calc(2 * var(--size-control));text-align:center" value="{p}%" aria-label="{a} share">{icb("plus","More "+a,"",0)}</div>{bar(p)}<span class="t-small">About {c} calls. The system suggests {q}%.</span></div>' for (a,b,p,q),c in zip(mix,rc))
    left=solo('Day',field('Day',day))+fsec('SEs',f'<div class="wf-row">{field("Applies to",who_)}</div>')+fsec('Split of calls',f'<div class="wf-mix">{mixr}<div class="wf-row wf-sb"><span class="t-body-strong">Total</span><span class="n-row">100%</span></div></div>')+solo('Name',inp('Name',nm or 'Call mix, 12 Nov'))
    right=fsec('What changes','<div data-mixnow></div>'+note('For this day and these SEs only. Everyone else keeps the system mix. Follow-ups promised on calls go in first, then call changes and focus, then this mix. Visits do not change.'))
    return form('Edit call mix' if nm else 'Call mix','How the system divides each SE’s calls',bk,left,right,ffoot('Remove call mix' if nm else '','Save' if nm else 'Apply to calls',bk))
SYS=[(a,c,q,q) for a,c,p,q in MIX]
MIX2=[(a,c,n,q) for (a,c,p,q),n in zip(MIX,(20,30,40,10))];assert sum(m[2] for m in MIX2)==100
MIX3=[(a,c,n,q) for (a,c,p,q),n in zip(MIX,(20,50,15,15))];M3=['Neha Verma','Karan Verma','Sunil Chauhan','Ritu Khan','Meena Joshi','Kiran Bhatt','Ajay Pal','Vikas Kapoor']
mxt=lambda m:'Call mix: '+', '.join(f'{a} {p}%' for a,_,p,_ in m)
NV=[('10:00','Raja Auto Service',1),('10:35','Bajrang Motor Garage',0),('11:10','Lucky Bike Care',0),('11:45','Gupta Auto Works',0),('12:15','Singh Bike Point',0),('12:50','Hanuman Garage',0),('14:00','Classic Bike Point',0),('14:30','Yadav Bike Point',0),('15:05','Shiv Auto Parts',0),('15:40','Metro Two Wheeler',0),('16:15','Jain Motors',0),('16:50','Om Sai Garage',0),('17:25','New Delhi Bikes',0)]
NC=['City Two Wheeler','New India Motors','Khan Auto','Star Bike Repair','Balaji Spares','Friends Garage','Royal Motors','Ganesh Auto','Sharma Two Wheeler','Verma Cycles']
assert len(NV)==13 and len(NC)==10
assert len({a[0] for a in AL})==48 and not {x[0] for x in FARD+SLID}-{a[0] for a in AL}
RN=random.Random(11)
def fit(vals,total,lo,hi):
    vals=list(vals)
    while sum(vals)!=total:
        i=RN.randrange(len(vals));d=1 if sum(vals)<total else -1
        if lo<=vals[i]+d<=hi:vals[i]+=d
    return vals
WB=['Neha Verma','Prateek Jain','Sunil Chauhan','Ritu Khan','Aakash Jain','Amit Dagar','Karan Verma','Sachin Tomar','Vikas Kapoor','Pankaj Negi']
FO=[x['name'] for x in ROSTER if x['cohort']=='Green']
assert len(set(WB)&set(FO))==2 and not (set(WB)|set(FO))-{a[0] for a in AL}
M1=['Aarti Rana','Vikas Gupta','Faisal Malik','Kiran Bhatt','Sonu Kumar','Rakesh Yadav','Mohit Lamba','Renu Yadav']
M2=['Meena Joshi','Jitender Arora','Naveen Rathi','Himanshu Yadav','Varun Arora']
assert len(set(M1+M2))==13 and not set(M1+M2)-{a[0] for a in AL} and not set(M1+M2)&set(WB)
mtot=lambda g:sum(a[3] for a in AL if a[0] in g)
def kt(n,v):
    a=(RN.randint(0,3),RN.randint(0,2),RN.randint(0,3),RN.randint(1,4))
    if v and n=='Neha Verma':a=(2,2,3,4)
    elif v and n in FO:a=(a[0]%2,3+a[1]%2,a[2]%3,a[3])
    return f'<span class="ds-tags">'+''.join(tag(f'{t}: {x}',k,0) for x,t,k in zip(a,['Reactivation','First order','Partnr switch'],'nnn') if x)+'</span>'
def arr(l,s,h):return icb(s,l,h+'.dc.html' if h else '',0)
def sw(i):return seg([('Day',i==0,'BeatCalToday.dc.html'),('Week',i==1,'BeatCalWeek.dc.html'),('Month',i==2,'BeatCalendar.dc.html')])
def two_b(a,b,c,h=""):return [bigbtn('Call mix',0,c+'.dc.html'+h),bigbtn('Change calls',0,b+'.dc.html'+h),bigbtn('Set focus',1,a+'.dc.html'+h)]
CPB=two_b('BeatFocus','BeatChange','BeatConfigNext')
def cal(i,t,p,n,body,side=None,k=0):  # the Calendar tab
    side=CPB if side is None else side
    return [head('Beat Plans','',FLC),bt(1),row(row(arr('Previous','left',p),f'<h2 class="t-heading-l" style="min-width:calc(4 * var(--size-control));text-align:center">{t}</h2>',arr('Next','right',n),extra='flex-wrap:nowrap;'),row(sw(i),*([('<span class="ds-pipe"></span>')] if side else []),*side),j='space-between',gap=12)]+body
# day -> what the CM changed
CHG={3:[('Call mix','Calls, 8 SEs')],4:[('Top customers','Extra calls, 5 SEs')],5:[('Welcome back offer','Calls, 8 SEs')],6:[('Brake shoe clearance','Focus, all SEs')],9:[('30-day reminder','Calls, 12 SEs')],10:[('Partnr push','Focus, 11 SEs'),('No Partnr this month','Extra calls, 4 SEs')],11:[('First orders day','Focus, 7 SEs'),('60-day win-back','Calls, 10 SEs'),('Call mix','Calls, 13 SEs')]}
def chl(c,edit=1):  # "Your changes" on a day
    if not c:return card('Your changes','',id='ch').replace('<section','<section hidden',1)  # nothing changed: no card; it appears with the first change (user, 30 Dec 2026)
    return card('Your changes',table([('Change',36),('What it changes',17),('For',20),('' if edit else 'What came of it',27)],c),id='ch')
CS='The system plans the next 14 days. Days you changed show what you changed, in blue.'
LK={9:'BeatCalDone',10:'BeatCalToday',11:'BeatCalDay',12:'BeatCalNext'}
def mc(d):
    if not d:return '<div class="ds-cal__empty"></div>'
    off=d%7==1 and d<10;unpl=d>24
    st=mu('Weekly off') if off else tag('Done','g') if d<10 else tag('Today','b') if d==10 else tag('Upcoming') if not unpl else mu('Not planned yet')
    cls='ds-cal__day'+(' is-today' if d==10 else '')+(' is-off' if off or unpl else '')
    e=f'a class="{cls}" href="{LK[d]}.dc.html"' if d in LK else f'div class="{cls}"'
    return f'<{e}><div class="ds-cal__top"><span class="ds-cal__num">{d}</span>{st}</div>'+''.join(f'<span class="ds-tag ds-tag--line ds-tag--info">{a}: {b}</span>' for a,b in CHG.get(d,[]))+f'</{e.split()[0]}>'
MON='<div class="ds-cal">'+''.join(f'<div class="ds-cal__dow">{x}</div>' for x in ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])+''.join(mc(d) for d in [0]*6+list(range(1,31)))+'</div>'
WK=[(9,'Mon','Completed plan',tag('Done','g')),(10,'Tue','533 visits, 402 calls, 46 SEs',tag('Today','b')),(11,'Wed',f'{TV} visits, {TC} calls, {len(A11)} SEs',tag('Upcoming')),(12,'Thu','458 visits, 343 calls, 41 SEs',tag('Upcoming')),(13,'Fri','475 visits, 344 calls, 41 SEs',tag('Upcoming')),(14,'Sat','470 visits, 339 calls, 41 SEs',tag('Upcoming')),(15,'Sun','271 visits, 196 calls, 24 SEs',tag('Upcoming'))]
def wr(d,n,t,g):
    nm=f'<a class="t-body-strong" href="{LK[d]}.dc.html">{n}, {d} Nov</a>' if d in LK else f'<span class="t-body-strong">{n}, {d} Nov</span>'
    return [nm,t,'<span class="ds-tags" style="flex-wrap:wrap">'+''.join(tag(f'{a}: {b}','b',0) for a,b in CHG.get(d,[]))+'</span>' if d in CHG else '<span class="t-small">None</span>',g]
page('BeatCalWeek','Beat Plans, calendar, week','Beat Plans',cal(1,'9 to 15 Nov','','',[card('Week plan',table([('Day',16),('Plan',30),('You changed',38),('Status',16)],[wr(*x) for x in WK]),'',CS)]))
# day views
def yc(n):return '<span class="ds-tags">'+''.join(f'<span data-c="{k}">{tag(t,"b",0)}</span>' for t,k,g in (('Focus','Focus',FO),('Calls','Calls',WB),('Mix','Mix1',M1),('Mix','Mix2',M2)) if n in g)+'</span>' if n in WB+FO+M1+M2 else '<span class="t-small">None</span>'
def dt(rows,last,link=0,ch=0):return table([('SE',28),('Visits',8),('Calls',8)]+([('You changed',16)] if ch else [])+[(last,40)],[[se(n,s,0) if not (link and n=='Neha Verma') else se(f'<a href="BeatCalSE.dc.html">{n}</a>',s,0),f'{v}',f'{c}']+([yc(n)] if ch else [])+[k] for n,s,v,c,k in rows])
srt=lambda r:sorted(r,key=lambda x:-x[2])
D11=[x for x in srt([(n,s,v,c,kt(n,v)) for n,s,v,c in AL]) if WOFF[x[0]]!='Wed']
assert not {n for n,d in WOFF.items() if d=='Wed'}&set(WB+FO+M1+M2)  # nobody in a change on 11 Nov is off that day
C11=[[two('First orders day','Focus, daily incentive: 2 first orders, earn ₹200'),'Visits and calls','Green cohort, 7 SEs',acts(btn('Edit',0,'BeatEdit.dc.html'),btn('Remove'))],[two('60-day win-back','Call change: no order in 60 days, 2 or more orders'),'80% of calls','10 SEs',acts(btn('Edit',0,'BeatChangeEdit.dc.html'),btn('Remove'))],
 [two('More reactivation',mxt(MIX)),'Split of calls','8 SEs',acts(btn('Edit',0,'BeatConfig.dc.html'),btn('Remove'))],[two('More first orders',mxt(MIX2)),'Split of calls','5 SEs',acts(btn('Edit',0,'BeatConfigSet2.dc.html'),btn('Remove'))]]
# the four changes on Wed 11 Nov with their SEs, so each SE's own day can name them (pages/wf.js; user, 29 Dec 2026)
WED=[{'kind':k,'t':t,'s':s,'w':w,'n':n} for k,t,s,w,n in [('Focus','First orders day','Focus, daily incentive: 2 first orders, earn ₹200','Visits and calls',FO),('Calls','60-day win-back','Call change: no order in 60 days, 2 or more orders','80% of calls',WB),('Calls','More reactivation',mxt(MIX),'Split of calls',M1),('Calls','More first orders',mxt(MIX2),'Split of calls',M2)]]
def day11(rows):return cal(0,'Wed, 11 Nov','BeatCalToday','BeatCalNext',[chl(C11),card('Plans by SE',dt(rows,'Key targets',1,1),'',f'Visits {TV} and calls {TC}, for {len(A11)} SEs. Weekly off: {48-len(A11)}.',id='ses')],two_b('BeatFocus','BeatChange','BeatConfigNext','#d=2026-11-11'))  # the buttons at the top always start a new change; Edit in the table opens an existing one (user, 29 Dec 2026)
page('BeatCalDay','Beat Plans, calendar, a day with changes','Beat Plans',day11(D11))
BACK11=day11(D11[:13])
def cp(f,t,s):page(f,t,'Beat Plans',BACK11+[s])
KN={x[0]:(x[4],x[6]) for x in FARD};KN.update({x[0]:(x[3],x[5]) for x in SLID})
LV=('Ankit Chauhan','Anil Bhati');OT=[a for a in AL if a[0] not in KN and a[0] not in LV];assert len(OT)==17
ov=fit([12]*17,533-sum(v for v,_ in KN.values()),10,14);oc2=fit([8]*17,402-sum(c for _,c in KN.values()),6,13)
KN.update({a[0]:(v,c) for a,v,c in zip(OT,ov,oc2)})
D10=srt([(n,s,*KN[n],kt(n,0)) for n,s,_,_ in AL if n not in LV])
assert sum(x[2] for x in D10)==533 and sum(x[3] for x in D10)==402
page('BeatCalToday','Beat Plans, calendar, today','Beat Plans',cal(0,'Tue, 10 Nov','BeatCalDone','BeatCalDay',[chl([[two('Partnr push','Focus, daily incentive'),'Visits and calls','Orange cohort, 11 SEs','<b class="t-body-strong">3 of 11</b> SEs reached it so far'],[two('No Partnr this month','Extra calls: ordered in the last 30 days'),'20 extra calls','4 SEs','<b class="t-body-strong">8 of 20</b> called, 3 orders']],0),card('Plans by SE',dt(D10,'Key targets'),'','Visits 533 and calls 402, for 46 SEs. On leave: 2.',id='ses')],[mu('Today’s plan is locked'),bigbtn('Add extra calls',0,'BeatExtra.dc.html')]))
AM=[a for a in AL if a[0]!='Rakesh Yadav']
dv=fit([RN.randint(8,12) for _ in AM],461,6,13);dc=fit([RN.randint(5,10) for _ in AM],352,4,11);do=[RN.randint(3,9) for _ in AM]
D9=srt([(n,s,v,c,f'{o}') for (n,s,_,_),v,c,o in zip(AM,dv,dc,do)])
page('BeatCalDone','Beat Plans, calendar, a past day','Beat Plans',cal(0,'Mon, 9 Nov','','BeatCalToday',[chl([[two('30-day reminder','Call change: last order 30 to 60 days ago'),'80% of calls','12 SEs','<b class="t-body-strong">71 of 96</b> called, 14 orders']],0),card('What each SE did',dt(D9,'Orders'),'','SEs who worked: 47. Absent: 1.',id='ses')],[mu('Completed, read only')]))
AN=[a for a in AL if a[0]!='Nisha Hooda']
nv=fit([a[2] for a in AN],526,9,14);nc=fit([a[3] for a in AN],398,6,13)
D12=[x for x in srt([(n,s,v,c,kt(n,0)) for (n,s,_,_),v,c in zip(AN,nv,nc)]) if WOFF[x[0]]!='Thu']
T12=(sum(x[2] for x in D12),sum(x[3] for x in D12),len(D12));assert T12==(458,343,41)  # the week view shows the same
def day12(rows):return cal(0,'Thu, 12 Nov','BeatCalDay','',[chl([]),card('Plans by SE',dt(rows,'Key targets'),'',f'Visits {T12[0]} and calls {T12[1]}, for {T12[2]} SEs. Weekly off: {47-T12[2]}. On leave: 1.',id='ses')])
page('BeatCalNext','Beat Plans, calendar, a day with no changes','Beat Plans',day12(D12))
BACK12=day12(D12[:15])
# any other day: pages/wf.js fills it in from the date in the address (BeatCalAny.html#2026-11-13)
page('BeatCalAny','Beat Plans, calendar, any other day','Beat Plans',cal(0,'Fri, 13 Nov','BeatCalNext','',['<section class="ds-card" id="ch"><div class="ds-card__head"><div><h2 class="ds-card__title">Your changes</h2></div></div></section>','<section class="ds-card" id="ses"></section>'],['<span class="wf-row" id="acts">'+''.join(CPB)+'</span>']))
# one SE's day: visits and calls as tables
GO=['Repeat order','Partnr brand switch','Reactivation','Repeat order','First order','Partnr brand switch','Repeat order','New product line','Reactivation','Partnr brand switch','Repeat order','First order','Introduction']
TO=['2,170','2,730','3,170','2,690','1,540','3,600','2,090','2,100','2,670','3,430','2,100','1,610','1,500']
LA=['6 days ago','12 days ago','68 days ago','5 days ago','Never','9 days ago','27 days ago','4 days ago','74 days ago','20 days ago','3 days ago','Never','Never']
assert GO.count('Reactivation')==2==GO.count('First order') and GO.count('Partnr brand switch')==3
VR=table([('Time',12),('Place',48),('Target order',18),('Goal',22)],[[t,'<div class="ds-person">'+shop_face(x)+'<div class="ds-cell-2"><span class="ds-tags"><b class="t-body-strong">'+x+'</b>'+(tag('Promised','b') if pm else '')+'</span><small>'+('Never visited' if LA[i]=='Never' else 'Last visited '+LA[i])+'</small></div></div>','₹'+TO[i],tag(GO[i],'n',0)] for i,(t,x,pm) in enumerate(NV)])
CT=['10:20','10:55','11:30','12:35','13:30','14:50','15:25','16:00','17:10','17:45']
CD=['64','71','62','80','66','93','75','69','24','19'];CO=['1,850','2,200','1,640','2,480','1,900','2,750','1,720','2,060','2,300','1,980']
CA=table([('Time',12),('Place',48),('Purpose',20),('Typical order',20)],[[t,cust(NC[i],'Last called '+CD[i]+' days ago'),tag('Win-back' if i<8 else 'Reorder','n',0),'₹'+CO[i]] for i,t in enumerate(CT)])
def seday(f,t,k,txt,tb):
    cp(f,t,sheet('Neha Verma, Wed 11 Nov','Okhla',row(seg([('Visits',k==0,'BeatCalSE.dc.html'),('Calls',k==1,'BeatCalCalls.dc.html')]),bigbtn('Change calls',0,'BeatChangeSE.dc.html'),j='space-between')+note(txt)+f'<div class="ds-card">{tb}</div>','','BeatCalDay',who='Neha Verma'))
seday('BeatCalSE','Beat Plans, one SE’s visits',0,'You have not changed these visits. The system planned them.',VR)
seday('BeatCalCalls','Beat Plans, one SE’s calls',1,'<b>Your call change: 60-day win-back.</b> It chose 8 of these 10 calls. The system chose the other 2.',CA)
# set focus
def foc(f,t,k,body,side,m=0):  # m: 0 new change on Thu 12, 2 edit on Wed 11. side: who it is for and what it does
    p='BeatEdit' if m==2 else 'BeatFocus';bk='BeatCalDay' if m==2 else 'BeatCalNext';day='Wednesday, 11 November' if m==2 else 'Thursday, 12 November'
    tb='<div>'+seg([(n,k==i,p+x+'.dc.html') for i,(n,x) in enumerate([('Incentives',''),('Offers','Offer'),('Custom','Custom')])])+'</div>'
    page(f,t,'Beat Plans',form('Edit focus' if m==2 else 'Set focus','A wider direction for the day’s visits and calls',bk,fsec('Type of focus',tb)+solo('Day',field('Day',day))+body,fsec('What changes',side),ffoot('Remove focus' if m==2 else '','Save' if m==2 else 'Apply to plan',bk)))
def lab(t):return f'<span class="ds-label">{t}</span>'
def forwho(w):return '<div>'+kv(('Who',w),('Set by','The incentive'),('Affects','Visits and calls'))+'</div>'
foc('BeatFocus','Set focus, incentives',0,fsec('Daily incentives',choices([('Chain kit day','Sell 5 chain kits, earn ₹250',1,'')])+row(btn('Create a daily incentive',0,'Targets.dc.html'))),forwho('Orange cohort, 10 SEs')+note('Customers who buy chain kits go first, in both visits and calls, for these 10 SEs.'))
OFL=[('Welcome back','₹50 off ₹1,000. For customers with no order in 30 days. Ends 15 Nov.',0,''),('First order','₹100 off the first order. For customers who never ordered. Ends 30 Nov.',0,''),('Brake shoe clearance','20% off, while stock lasts. For all active customers. Ends 20 Nov.',1,'')]
OFB=lambda k:(solo('SEs',field('For',f'All {k} SEs with a plan'))+fsec('Live offers',choices(OFL)),'<div data-fnow></div>'+note('Active customers who buy brake parts go first, in both visits and calls. SEs see the offer on each customer.'))
foc('BeatFocusOffer','Set focus, offers',1,*OFB(T12[2]))
CUB=(solo('SEs',field('For','Okhla dark store, 9 SEs'))+fsec('Customers',f'<div class="wf-row" style="gap:var(--space-16)">{field("Product or category","Brake parts")}{field("Customer type","Regular customers")}</div>')+solo('Note for SEs (optional)',area('Note for SEs','Ask what they need for winter servicing')),'<div data-fnow></div>'+note('Customers who match both choices go first, in both visits and calls, for these 9 SEs.'))
foc('BeatFocusCustom','Set focus, custom',2,*CUB)
# editing shows the same three tabs, so an incentive can become an offer or a custom focus (user, 29 Dec 2026)
foc('BeatEditOffer','Edit a change, offer',1,*OFB(len(A11)),2)
foc('BeatEditCustom','Edit a change, custom',2,*CUB,2)
foc('BeatEdit','Edit a change, incentive',0,fsec('Daily incentives',choices([('First orders day','2 first orders, earn ₹200',1,''),('Chain kit day','Sell 5 chain kits, earn ₹250',0,''),('Spare parts day','₹8,000 of spare parts, earn ₹250',0,'Pending approval')])),forwho('Green cohort, 7 SEs')+note('Customers who never ordered go first, in both visits and calls, for these 7 SEs.'),2)
def who(a):return [[se(n,p,0),x,y] for n,p,x,y in a]
P12=[(n,p,str(c),f'{round(c*.8)} of {round(c*.8)+q} matching') for (n,p,v,c,_),q in zip([x for x in D12 if x[1]=='Okhla'][:6],[5,3,7,4,6,2])]
M12=sum(int(x[3].split()[2]) for x in P12)
page('BeatConfig','Edit a call mix, first set','Beat Plans',mixsheet('Wednesday, 11 November',MIX,mtot(M1),'8 SEs selected','BeatCalDay','More reactivation'))
page('BeatConfigSet2','Edit a call mix, second set','Beat Plans',mixsheet('Wednesday, 11 November',MIX2,mtot(M2),'5 SEs selected','BeatCalDay','More first orders'))
page('BeatConfigNext','Call mix','Beat Plans',mixsheet('Thursday, 12 November',SYS,T12[1],f'All {T12[2]} SEs','BeatCalNext',''))
# "Duplicate" opens the page with that change's own values, in the address (P.panel in pages/wf.js reads them; user, 29 Dec 2026)
def again(pg,nm,lo,of,ses,**k):return btn('Duplicate',0,pg+'.dc.html#'+quote('&'.join(f'{a}={b}' for a,b in dict(nm=nm,lo=lo,of=of,bu='Anything',ses=','.join(ses),**k).items()),safe='=,').replace('%26','&amp;'))
def custsec(last,n,cust,match,sec=sec):return sec('Customers' if sec is fsec else 'Which customers?',f'<div class="wf-row" style="gap:var(--space-16)">{field("Last order",last)}{field("Orders so far",n)}{field("Buys",cust)}</div>'+row(btn('Add another filter'),tag(f'Customers who match: {match}','b',0),gap=12))
# Change calls has two types, on one page (user, 30 Dec 2026; adding extra calls was a page of its own). add: opens on Add extra calls. P.panel in pages/wf.js switches between them
def how(k,h):return h.replace('class="ds-field"',f'class="ds-field" data-how="{k}"',1) if 'ds-field' in h else f'<span class="t-small" data-how="{k}">{h}</span>'
def chc(f,t,edit,day,last,n,cust,ses,match,name,warn,ppl,bk,add=0,tab=('Calendar','BeatCalendar')):
    k=sum(int(x[2]) for x in ppl);got=sum(int(x[3].split()[0]) for x in ppl)
    typ='' if edit else fsec('Type of change',choices([('Replace planned calls','The number of calls stays the same',not add,''),('Add extra calls','On top of the day’s plan',add,'')])+'<span class="t-small" id="lock" hidden>Today’s plan is locked, so you can only add calls.</span>').replace('data-sec','data-sec id="how"',1)
    left=typ+solo('Day',field('Day',day))+fsec('SEs',f'<div class="wf-row" style="gap:var(--space-16)">{field("Applies to",ses)}{how("swap",field("Share of each SE’s calls","80%"))}{"" if edit else how("add",field("Calls for each SE","5"))}</div>'+how('swap','The rest stays with the system’s own plan.')+('' if edit else how('add','Each SE gets only their own customers, and none already in that day’s plan.'))+warn)+custsec(last,n,cust,match,fsec)+solo('Name',inp('Name',name))
    right=fsec(f'What changes: {got} extra calls' if add else f'What changes: {got} of {k} calls',table([('SE',48),('Calls',16),('From your list',36)],who(ppl)))
    page(f,t,'Beat Plans',form('Edit call change' if edit else 'Change calls','A specific change for one or more SEs. Visits stay as planned.',bk,left,right,ffoot('Remove call change' if edit else '','Save' if edit else f'Add {got} extra calls' if add else 'Apply to calls',bk),tab))
chc('BeatChange','Change calls',0,'Thursday, 12 November','Over 45 days ago','Any','Brake parts','6 SEs selected',M12,'Brake parts push','',P12,'BeatCalNext')
CN={x[0]:x[3] for x in AL}
P11=[(n,p,str(CN[n]),f'{round(CN[n]*.8)} of {m} matching') for n,p,m in [('Neha Verma','Okhla',24),('Prateek Jain','Okhla',19),('Vikas Kapoor','Rohini',27),('Sunil Chauhan','Noida Sector 18',22),('Ritu Khan','Okhla',21),('Aakash Jain','Noida Sector 63',18),('Amit Dagar','Dwarka',23),('Karan Verma','Gurgaon Sector 14',20),('Sachin Tomar','Udyog Vihar',22),('Pankaj Negi','Okhla',18)]]
assert {x[0] for x in P11}==set(WB)
chc('BeatChangeEdit','Edit a call change',1,'Wednesday, 11 November','Over 60 days ago','2 or more','Anything','10 SEs selected',214,'60-day win-back',note('<b>2 of these 10 SEs have a focus on this day: First orders day.</b> This change decides 80% of their calls. The focus still shapes their visits and other calls. <a href="BeatEdit.dc.html" class="t-body-strong" style="color:var(--color-text-brand)">See focus</a>',1),P11,'BeatCalDay')
chc('BeatChangeSE','Change calls for one SE',0,'Wednesday, 11 November','Over 45 days ago','Any','Brake parts','Neha Verma',11,'Brake parts for Neha',note('<b>Neha is already in a call change on this day: 60-day win-back.</b> Applying this replaces it for Neha only.',1),[('Neha Verma','Okhla','10','8 of 11 matching')],'BeatCalDay')
# Change calls as it opens from Live: today, with Add extra calls picked (user, 30 Dec 2026)
XS=[(n,p,'5',f'5 of {m} matching') for n,p,m in [('Sachin Tomar','Udyog Vihar',17),('Mohit Lamba','Gurgaon Sector 14',15),('Karan Verma','Gurgaon Sector 14',18),('Kiran Bhatt','Okhla',14),('Pankaj Negi','Okhla',16),('Rohan Mehra','Okhla',16)]]
chc('BeatExtra','Change calls, extra calls today',0,'Tuesday, 10 November','Under 30 days ago','2 or more','Partnr: not this month','6 SEs selected',96,'No Partnr this month','',XS,'BeatLive',1,('Live','BeatLive'))
# The numbers and rows here are filled in by P.BeatResults in pages/wf.js, from each SE's own figures (se-periods.json).
VFIND=f'<label class="ds-search">{ic("search")}<input class="ds-input" type="search" placeholder="Search by name" aria-label="Search customers or SEs"></label>'
VPG=lambda t,i:f'<button type="button" class="ds-btn ds-btn--sm" style="width:var(--size-control-sm);padding:0" aria-label="{t}">{ic(i)}</button>'
VFT=f'<div class="ds-tfoot"><span class="ds-tfoot__ipp">Items per page <button type="button" class="ds-chip ds-chip--ipp">10{ic("down")}</button></span><span class="ds-tfoot__sum"></span><span class="ds-tfoot__pg">{VPG("Previous page","left")}<b>Page 1</b>{VPG("Next page","right")}</span></div>'
VSEG='<div class="ds-seg" role="group" aria-label="Visits or calls"><button type="button" data-kind="v" aria-pressed="true">Visits</button><button type="button" data-kind="c" aria-pressed="false">Calls</button></div>'
page('BeatResults','Beat Plans, results','Beat Plans',[head('Beat Plans','',FLC,seg([('Today',0,''),('This week',1,''),('This month',0,'')])),bt(2),
 grid([stat('Plan followed','–','',icon='calendar'),stat('Product pitched','66%','Of visits and calls',icon='package'),stat('Customer app opened','50%','Of visits',icon='phone'),stat('Order placed','37%','Asked for on 60%',icon='cart')],220),
 # the SE picked on the left opens on the right, in the same card and the same colour (user, 30 Dec 2026)
 card('Checklist by SE','<div class="wf-split"><div class="wf-split__main">'+table([('SE',28),('Plan followed',14),('Pitched',12),('Asked',12),('App opened',13),('Weakest step',17),('',4)],[])+'<div class="ds-tfoot" id="coachft"></div></div><div class="wf-split__side" id="behind" aria-live="polite"><div data-who></div><div class="ds-sec"><h3 class="ds-sec__title"></h3><div class="ds-sec__card">'+table([('Customer',50),('What was missed',50)],[])+'</div></div>'+row(btn('Play recording'),btn('Send note'))+'</div></div>','','SEs who missed the most steps this week',id='coach',sw='<div class="ds-seg" id="cmode" role="group" aria-label="Which SEs"><button type="button" aria-pressed="true">Most missed</button><button type="button" aria-pressed="false">Most done</button></div>'),
 card('All visits and calls',table([('Customer',20),('SE',22),('When',15),('Outcome',18),('Steps done',10),('Flagged',15)],[],860)+VFT,VFIND,'Newest first. Open a row for the photo, checklist and recording.',id='logs',sw=VSEG+row(*[chip(x+': All') for x in ('SE','Checklist','Outcome','Flag')]))])

# Past plan changes sit under the month they were made in (user, 30 Dec 2026; they were on Visit & call results)
page('BeatCalendar','Beat Plans, calendar, month','Beat Plans',cal(2,'November 2026','','',[card('Month plan',MON,'',CS),
 card('Past plan changes',table([('Change',30),('What it changed',14),('Day',12),('For',10),('What came of it',22),('',12)],[
  [two('<a href="BeatCalDone.dc.html">30-day reminder</a>','Call change: last order 30 to 60 days ago'),'80% of calls','Mon 9 Nov','12 SEs','<b class="t-body-strong">71 of 96</b> called, 14 orders',again('BeatChange','30-day reminder','30 to 60 days ago','Any',[x[0] for x in D12][::3][:12],sh='80%')],
  [two('Brake shoe clearance','Focus, offer'),'Visits and calls','Fri 6 Nov','All SEs','Orders with the offer: 31',btn('Duplicate',0,'BeatFocusOffer.dc.html')],
  [two('Welcome back offer','Call change: inactive, 2 or more orders'),'50% of calls','Thu 5 Nov','8 SEs','<b class="t-body-strong">33 of 40</b> called, 6 orders',again('BeatChange','Welcome back offer','Over 60 days ago','2 or more',[x[0] for x in D12][1::5][:8],sh='50%')],
  [two('Top customers','Extra calls: 10 or more orders, none this week'),'25 extra calls','Wed 4 Nov','5 SEs','<b class="t-body-strong">19 of 25</b> called, 8 orders',again('BeatExtra','Top customers','Over 7 days ago','10 or more',['Mohit Lamba','Karan Verma','Kiran Bhatt','Rohan Mehra','Meena Joshi'],ea='5')],
  [two('More reorders',mxt(MIX3)),'Split of calls','Tue 3 Nov','8 SEs','<b class="t-body-strong">21 of 24</b> reorder calls made, 6 orders',btn('Duplicate',0,'BeatConfigNext.dc.html#'+quote('nm=More reorders&mx=20,50,15,15&ses='+','.join(M3),safe='=,').replace('%26','&amp;'))]]),'','What you changed and what came of it. Open a change to see its day.',id='past')]))

# ---------- SALES
def chg(v,good):return f'<span class="ds-change ds-change--{"good" if good else "bad"}"><svg viewBox="0 0 12 12"><path d="{"M3 9 9 3M4.5 3H9v4.5" if v[0]=="+" else "M3 3l6 6M9 4.5V9H4.5"}"/></svg>{v}</span> <span class="ds-kpi__vs">vs Oct</span>'
# Sales is only how much was sold, who sold it and how. The five targets, pace and what is still needed are on Targets & incentives; brands and products are on Products (user, 29 Dec 2026).
# The numbers are the SEs' own added up: se-periods.json, and se-sales.json for last month and how orders were placed. P.Sales in pages/wf.js fills the page in.
# One row per working day, Sundays and holidays off: day, retail GMV, Partnr GMV (lakh), orders, then the same working day last month. Today is until 16:00 on both sides
days=[('2',4.96,.83,290,5.02,.85,308),('3',4.51,.786,282,4.71,.80,289),('4',4.76,.80,310,4.88,.83,300),('5',4.5,.78,300,4.79,.81,294),('6',5.09,.88,335,5.02,.86,309),('7',5.44,.954,355,5.18,.90,319),('9',4.17,.69,259,5.06,.87,311),('Today',4.1,.703,257,3.87,.661,237)]
SALE=json.load(open(R+'/se-sales.json'))
ST=lambda i:tabs([('Sales','Sales.dc.html'),('Orders','SalesOrders.dc.html')],i)
sw=lambda k,l,L:f'<div class="ds-seg" role="group" aria-label="{l}">'+''.join(f'<button type="button" data-{k}="{v}" aria-pressed="{"true" if not i else "false"}">{t}</button>' for i,(v,t) in enumerate(L))+'</div>'
kbtn=lambda h,k:'<button type="button" data-low="'+k+'"'+h[len('<div'):-len('</div>')]+'</button>'  # a number card that opens its list
page('Sales','Sales','Sales',[head('Sales','',FLC,seg([('This week',0,''),('This month',1,'')])),ST(0),
 # every card is about sales money: the CM's own number first, then who and where it is slipping. Orders are on the Orders tab (user, 29 Dec 2026)
 '<div id="sk">'+quad([stat('Retail GMV','₹37.5 L','',icon='rupee',of='₹1.50 Cr'),stat('Partnr GMV','₹6.4 L','',icon='rupee',of='₹27.5 L'),kbtn(stat('SEs selling less','28','',icon='users',of='48'),'ch'),kbtn(stat('SEs selling less Partnr','0','',icon='package',of='48'),'cq')])+'</div>',
 f'<div class="ds-pair">{card("Sales by day","<div data-chart></div>",sw("m","Sales by day",[("0","Retail GMV"),("1","Partnr GMV")]),"Expected from the target. Today until 16:00",id="days")}{card("GMV trend","<div data-trend></div>",sw("g","GMV trend",[("0","Retail GMV"),("1","Partnr GMV")]),"First 10 days of each month",id="trend")}</div>',
 card('Sales by SE','<div data-t></div><div class="ds-tfoot" id="byp"></div>',sw('by','Show sales by',[('se','SE'),('store','Dark store'),('city','City')]),'Change is vs Oct. Biggest retail drop first',id='by')])

# ---- Orders tab. Orders this month: 2,388, the same as on the Sales tab. The problems listed are the client's own order alerts.
SRC=[('On a visit',1110,2),('On a call',573,3),('In the app',705,4)];OUT=[('Out of stock',42),('Not needed',29),('Price',16),('By mistake',11),('Other',7)]
assert sum(x[1] for x in SRC)==2388 and sum(x[1] for x in OUT)==105
# One row per kind of problem, however many cases there are. Follows the old Orders & Service module.
CASES=[('SalesBurst','2 SEs placed 11 or more orders in 5 minutes','May be large orders split to earn incentives. Worth ₹38,690. Amit Dagar, Faisal Malik.'),
 ('SalesProblem','3 customer problems open for over 24 hours','Longest wait: 31 hours. Worth ₹6,480. Rohini, Noida Sector 18, Okhla.'),
 ('SalesWarranty','7 warranty claims to review','In warranty: 5. Out of warranty: 2. Longest wait: 7 hours.'),
 ('SalesLarge','2 large orders cancelled','Each worth ₹10,000 or more. Total ₹31,050. Karan Verma, Vikas Kapoor.'),
 ('SalesRepeat','1 SE with many cancelled orders','Vikas Kapoor, Rohini. Cancelled 6 of 39 orders this month, over three times the team’s rate.')]
OATT=f'<section class="ds-attn">{attn_head("Orders that need you",len(CASES))}<div class="ds-attn__list">'+''.join(f'<div class="ds-attn__item" data-case="{f}"><div class="ds-attn__text"><b>{t}</b><span>{l}</span></div>{btn("Review",0,f+".dc.html")}</div>' for f,t,l in CASES)+'</div></section>'
SRCB='<div class="ds-split">'+''.join(f'<i style="flex:{n};background:var(--color-chart-{c})'+(';color:var(--color-text-inverse)' if c<3 else '')+f'">{round(n/23.88)}%</i>' for t,n,c in SRC)+'</div><div class="ds-legend">'+''.join(f'<span><i style="background:var(--color-chart-{c})"></i>{t}</span>' for t,n,c in SRC)+'</div>'+table([('Placed',28),('Orders',22),('Average order',28),('Cancelled',22)],[['On a visit','1,110','₹1,715','34'],['On a call','573','₹1,440','36'],['In the app','705','₹1,451','35']])
WHY='<div class="ds-ranked">'+''.join(f'<div class="ds-rrow"><span class="n">{t}</span><span class="b"><i style="width:{n/42*100:.0f}%"></i></span><span class="v">{n}</span></div>' for t,n in OUT)+'</div>'
OL=[('48217','15:52','Mahadev Motors','Okhla','Prateek Jain','In the app','₹1,480','Order placed','b'),('48209','15:31','Tyagi Bike Works','Noida Sector 63','Aakash Jain','On a visit','₹2,260','Order placed','b'),('48196','15:04','Gill Auto Point','Ballabgarh','Sonu Kumar','On a call','₹960','Out for delivery','b'),
 ('48180','14:37','Krishna Auto Care','Rohini','Vikas Kapoor','On a visit','₹1,890','Out for delivery','b'),('48171','14:12','Highway Auto Care','Gurgaon Sector 14','Karan Verma','On a call','₹18,400','Cancelled','r'),('48158','13:15','Sharma Two Wheeler','Okhla','Neha Verma','In the app','₹2,100','Delivered','g'),
 ('48133','12:55','Pawan Auto Parts','Sahibabad','Faisal Malik','On a visit','₹1,350','Delivered','g'),('48120','12:18','Royal Motors','Rohini','Vikas Kapoor','In the app','₹1,720','Cancelled','r'),('48104','11:49','Nand Auto Works','Dwarka','Amit Dagar','On a visit','₹3,040','Delivered','g'),('48092','11:22','Singh Bike Point','Okhla','Neha Verma','On a visit','₹1,800','Delivered','g')]
FIND=f'<label class="ds-search">{ic("search")}<input class="ds-input" type="search" placeholder="Search orders" aria-label="Search orders"></label>'
PG=lambda t,d=0:f'<button type="button" class="ds-btn ds-btn--sm" style="width:var(--size-control-sm);padding:0"{" disabled" if d else ""} aria-label="{t}">{ic("left" if d else "right")}</button>'
OFT=f'<div class="ds-tfoot"><span class="ds-tfoot__ipp">Items per page <button type="button" class="ds-chip ds-chip--ipp">10{ic("down")}</button></span><span class="ds-tfoot__sum">1 to 10 of 2,388</span><span class="ds-tfoot__pg">{PG("Previous page",1)}<b>Page 1 of 239</b>{PG("Next page")}</span></div>'
# Visits and calls that led to an order. Orders are the ones in "How orders were placed".
def led(t,n,of,l=''):
    p=round(n/of*100);a=row('<span class="t-body-strong">'+t+'</span>',f'<b class="n-table">{p}%</b>',j='space-between')
    return '<div class="wf-stack" style="gap:var(--space-8)">'+a+bar(p)+mu(l or f'Orders: {n:,}. {t}: {of:,}.')+'</div>'
LED=led('Visits',1110,2917)+led('Calls',573,2031)+'<div class="wf-hr" style="gap:var(--space-16)">'+led('Visited 3 or more times without ordering',304,1640,'Customers: 304 of the 1,640 visited in the last 14 days.')+led('Called 3 or more times without ordering',165,1180,'Customers: 165 of the 1,180 called in the last 14 days.')+'</div>'
# Orders by SE, dark store or city: filled in by P.SalesOrders in pages/wf.js from the SEs' own orders (se-sales.json), the same ones as on the Sales tab. SE comes first (user, 29 Dec 2026)
b_=lambda t:f'<b class="t-body-strong">{t}</b>'
PLACE=card('Orders by SE','<div data-p></div><div class="ds-tfoot" id="plp"></div>',sw('show','Show orders by',[('se','SE'),('store','Dark store'),('city','City')]),'Highest share cancelled first',id='place')
# the orders behind the alerts, so All orders can flag them: SE, dark store, customer, day, time, amount, how, status, why cancelled, flags
CASEO=[['Amit Dagar','Dwarka',c,7,f'10:{42+k*4//11}',1690,'On a visit','Delivered','',['burst']] for k,c in enumerate(['City Bike Hub']*6+['Nand Auto Works']*3+['Dwarka Bike Point']*2)]\
 +[['Faisal Malik','Sahibabad',c,7,f'10:{5+k*4//12:02d}',1675,'On a visit','Delivered','',['burst']] for k,c in enumerate(['Pawan Auto Parts']*8+['Gupta Bike Care']*4)]\
 +[['Vikas Kapoor','Rohini','Verma Auto Point',7,'12:20',2050,'On a visit','Delivered','',['problem']],['Sunil Chauhan','Noida Sector 18','Balaji Motors',7,'13:35',2120,'On a visit','Delivered','',['problem']],['Neha Verma','Okhla','Speed Bike Garage',7,'15:10',2310,'On a visit','Delivered','',['problem']],
 ['Vikas Kapoor','Rohini','Royal Motors',10,'09:40',1350,'In the app','Cancelled','Price',['repeat']],['Vikas Kapoor','Rohini','Metro Bike House',9,'16:45',12650,'On a call','Cancelled','Price',['large','repeat']],['Vikas Kapoor','Rohini','Royal Motors',9,'16:10',2120,'In the app','Cancelled','Price',['repeat']],
 ['Vikas Kapoor','Rohini','Jai Auto Care',6,'12:50',1480,'On a visit','Cancelled','By mistake',['repeat']],['Vikas Kapoor','Rohini','Sai Bike Works',5,'10:55',1860,'On a visit','Cancelled','Not needed',['repeat']]]
ORDB=[head('Sales','',FLC,seg([('This week',0,''),('This month',1,'')])),ST(1),
 '<div id="ostat">'+grid([stat('Orders','2,388',chg('+0.9%',1),icon='cart'),stat('Average order','₹1,571',chg('−3.5%',0),icon='rupee'),stat('Cancelled','105',chg('+12%',0),icon='x'),stat('Returned','28',chg('−6%',1),icon='back')],260)+'</div>',
 f'<div class="ds-pair">{card("How orders were placed",SRCB,"","Orders placed this month, by where they came from",id="src")}{card("Visits and calls that led to an order",LED,"","Share of this month’s visits and calls",id="led")}</div>',
 PLACE,card('Why orders were cancelled',WHY,'','Cancelled orders this month, by reason',id='why'),
 card('All orders',table([('Order',12),('Customer',20),('SE',15),('Placed',10),('Amount',10),('Status',15),('Flag',18)],[[two(f'<span class="ds-num">{i}</span>','Today '+t),cust(c,p_),sein(n),h_,a,tag(st,k),''] for i,t,c,p_,n,h_,a,st,k in OL],940)+OFT,FIND+chip('Status: All')+chip('Placed: All')+chip('Flag: All'),'Newest first, cancelled and returned ones included',id='all')]
page('SalesOrders','Sales, orders','Sales',ORDB)

# One panel per kind of problem. Mark done and Escalate to VP are the same two actions as on Home.
CT={f:t for f,t,l in CASES}
def acts(n):return f'<span class="ds-acts">{icb("phone","Call "+n)}{icb("chat","WhatsApp "+n)}</span>'
def oid(i):return f'<span class="ds-num">{i}</span>'
def osheet(f,sub,body,wide=0,done=1):
    sh=sheet(CT[f],sub,body,btn('Escalate to VP',0,f+'Vp.dc.html',0)+(btn('Mark done',1,f'SalesOrders.dc.html#done-{f}',0) if done else ''),'SalesOrders')
    if wide:sh=sh.replace('class="ds-sheet"','class="ds-sheet ds-sheet--wide"')
    page(f,'Sales, '+CT[f][0].lower()+CT[f][1:],'Sales',ORDB+[sh])
    page(f+'Vp','Sales, escalate to VP','Sales',ORDB+[sh]) # wf.js opens the Escalate to VP pop-up over it, the same as on Home
BU=[('Amit Dagar','Dwarka','10:42 to 10:46',1690,[('City Bike Hub',6),('Nand Auto Works',3),('Dwarka Bike Point',2)]),('Faisal Malik','Sahibabad','10:05 to 10:09',1675,[('Pawan Auto Parts',8),('Gupta Bike Care',4)])]
assert sum(a*sum(n for _,n in c) for _,_,_,a,c in BU)==38690
osheet('SalesBurst','May be large orders split to earn incentives',
 sec('Why they were flagged',kv(('What happened','Each SE placed 11 or more orders in under 5 minutes'),('What to check','Every order is just above ₹1,500, the amount that counts for incentives')))
 +sec('SEs',table([('SE',36),('Orders',26),('Amount',18),('',20)],[[se(n,p,0),two(str(sum(k for _,k in c)),'Sat 7 Nov, '+t),f'₹{a*sum(k for _,k in c):,}',acts(n)] for n,p,t,a,c in BU]))
 +sec('Who the orders were for',table([('Customer',46),('Orders',18),('Each order',18),('Amount',18)],[x for n,p,t,a,c in BU for x in [grp(n,'y',sum(k for _,k in c))]+[[cust(m),str(k),f'₹{a:,}',f'₹{a*k:,}'] for m,k in c]])))
PR=[('Verma Auto Point','47160','₹2,050','Damaged clutch plates','31 hours','Vikas Kapoor','Rohini'),('Balaji Motors','47214','₹2,120','Chain kit missing','28 hours','Sunil Chauhan','Noida Sector 18'),('Speed Bike Garage','47281','₹2,310','Wrong brake shoes','26 hours','Neha Verma','Okhla')]
osheet('SalesProblem','A problem comes to you after 24 hours',
 sec('Longest wait first',table([('SE',29),('Customer',24),('Problem',29),('',18)],[[se(n,p,0),cust(c,'Order '+oid(i)),two(w,f'Open for {h}, {a}'),acts(n)] for c,i,a,w,h,n,p in PR]))
 +note('The dark store fixes these problems. Call the SE to check that the customer has been told what happens next.'),1)
WC=[('Shiva Auto Service','Kiran Bhatt','Does not hold charge','8 months old',1,'7 h'),('Raja Auto Service','Neha Verma','Swollen case','14 months old',1,'6 h'),('Om Auto Garage','Vikas Kapoor','Leaking','27 months old',0,'5 h'),('Yadav Bike Point','Neha Verma','Dead on arrival','1 month old',1,'3 h'),('Metro Two Wheelers','Mohit Lamba','Does not hold charge','19 months old',1,'2 h'),('Jai Bike Works','Karan Verma','Terminal broken','31 months old',0,'2 h'),('Gill Auto Point','Sonu Kumar','Does not hold charge','11 months old',1,'40 min')]
def cbtn(t,v,c):return f'<button type="button" class="ds-btn ds-btn--sm" data-claim="{v}" aria-label="{t} the claim from {c}">{t}</button>'
WCB=sec('Longest wait first',table([('Customer',24),('Fault',23),('Warranty',20),('Waiting',11),('',22)],[[cust(c,'SE: '+n),two(w,'Battery, '+g),tag('In warranty','g') if ok else tag('Out of warranty','r'),h,row(cbtn('Approve','Approved',c),cbtn('Reject','Rejected',c),extra='flex-wrap:nowrap;')] for c,n,w,g,ok,h in WC]))
osheet('SalesWarranty','Battery claims waiting for your decision',WCB,1,0)
osheet('SalesLarge','Orders of ₹10,000 or more',
 sec('Cancelled orders',table([('SE',29),('Customer',26),('Why',27),('',18)],[[se(n,p,0),cust(c,'Order '+oid(i)+', '+a),two(w,d),acts(n)] for n,p,c,i,a,w,d in [('Karan Verma','Gurgaon Sector 14','Highway Auto Care','48171','₹18,400','Out of stock','Hero chain kits. Today 14:40'),('Vikas Kapoor','Rohini','Metro Bike House','47706','₹12,650','Price','Mon 9 Nov, 17:10')]])),1)
RP=[('Royal Motors','48120',1720,'Price','Today 12:30'),('Royal Motors','47862',1350,'Price','Today 09:50'),('Metro Bike House','47706',12650,'Price','Mon 9 Nov, 17:10'),('Royal Motors','47684',2120,'Price','Mon 9 Nov, 16:35'),('Jai Auto Care','46734',1480,'By mistake','Fri 6 Nov, 13:05'),('Sai Bike Works','46262',1860,'Not needed','Thu 5 Nov, 11:20')]
osheet('SalesRepeat','Vikas Kapoor, Rohini',
 row(se('Vikas Kapoor','Rohini',0),acts('Vikas Kapoor'),j='space-between')
 +sec('What stands out',kv(('Cancelled','6 of 39 orders this month'),('Team average','4% of orders, against 15% here'),('Amount',f'₹{sum(x[2] for x in RP):,}'),('Main reason','Price, 4 of 6 orders'),('Same customer','Royal Motors cancelled 3 of the 6')))
 +sec('Cancelled orders',table([('Customer',34),('Amount',18),('Why',20),('Cancelled',28)],[[cust(c,'Order '+oid(i)),f'₹{a:,}',w,d] for c,i,a,w,d in RP])))

# ---------- MY TEAM AND SE DETAIL: one record per SE, shared by both pages
# Progress is the average of the five targets (reactivated customers has none), each capped at 100%. At 16:00, 60% of the day should be done:
# behind is under 40%, slightly behind 40 to 59%, on pace 60% and up.
DONE={x[0]:(x[3],x[5],x[9]) for x in FARD};DONE.update({x[0]:(x[2],x[4],x[8]) for x in SLID})
dv_=fit([8]*17,248-sum(v[0] for v in DONE.values()),5,10);dc_=fit([5]*17,164-sum(v[1] for v in DONE.values()),2,6)
for i_,(a_,v_,c_) in enumerate(zip(OT,dv_,dc_)):
    assert v_<=KN[a_[0]][0] and c_<=KN[a_[0]][1];DONE[a_[0]]=(v_,c_,f'15:{38+i_*7%21}')
assert sum(v[0] for v in DONE.values())==248 and sum(v[1] for v in DONE.values())==164
def rec(i,x):
    n=x['name'];v,c,t=DONE.get(n,(0,0,''));pv,pc=KN.get(n,(0,0));iss=ISS.get(n)
    if iss is None:iss=[(f'{w} {d} of {q}','r') for w,d,q in (('Visits',v,pv),('Calls',c,pc)) if q and d/q<.3]
    st='leave' if n in LV else 'absent' if n=='Rakesh Yadav' else 'out' if n in ('Aarti Rana','Shalini Sehrawat') else 'in'
    if st=='leave':iss=[('On leave today','n')]
    ci='' if st!='in' else '09:47' if n=='Neha Verma' else f'09:{31+i*11%28}'
    return dict(x,visits=[v,pv],calls=[c,pc],last=t if st=='in' else '',status=st,checkin=ci,issues=iss)
SES=[rec(i,x) for i,x in enumerate(ROSTER)]
# the SEs on Home: their group, their place in the list and their chips, so My Team shows the same (user, 28 Dec 2026)
for x in SES:
    if x['name'] in HKIND:x['home']={'k':HKIND[x['name']],'i':HORD.index(x['name']),'c':HCHIP[x['name']],'at':RAISED[x['name']],'ks':[k for k in ('in','act','low','susp') if any(tab_(t)==k for t,_ in HCHIP[x['name']])]};assert x['home']['k'] in x['home']['ks'],x['name']
for x in SES:
    if x['name'] in HCALLS:
        c_=HCALLS[x['name']];assert c_ in ('',f"Calls {x['calls'][0]} of {x['calls'][1]}") and (c_ or not x['checkin'] or x['calls'][0]/x['calls'][1]>=.3),x['name']
assert [sum(x['status']==k for x in SES) for k in ('in','out','absent','leave')]==[43,2,1,2]
assert [sum(x['band']==k for x in SES) for k in 'ryg']==[7,18,23]
CITIES={'Delhi':['Dwarka','Mayapuri','Okhla','Rohini'],'Faridabad':['Ballabgarh'],'Ghaziabad':['Raj Nagar','Sahibabad'],'Gurgaon':['Gurgaon Sector 14','Manesar','Palam Vihar','Sohna Road','Udyog Vihar'],'Noida':['Greater Noida','Noida Sector 18','Noida Sector 63'],'Sonipat':['Sonipat']}
assert {x['store'] for x in SES}=={s for l in CITIES.values() for s in l}
SEJS='const SES='+json.dumps(SES,ensure_ascii=False)+',CITIES='+json.dumps(CITIES)+';'

# the SEs on pace, the last rows on Beat Plans, Live
R3=random.Random(5)
def sched(a):
    n,p=a[:2];v,c,t=DONE[n];pv,pc=KN[n];iss=[i[0] for i in RSES[n]['issues']]
    return bl(n,p,iss,ofc(v,pv),ofc(c,pc),oc((R3.choice((2,3,3)),R3.choice((5,6,6,7)))[1]),t)
RSES={x['name']:x for x in SES}
SCHED=re.search('<tbody>(.*)</tbody>',table([('',1)]*8,[pace(sched(a),'g') for a in OT],ra=[f'data-se="{a[0]}" data-b="g"' for a in OT]),re.S)[1]

# ---------- SETTINGS AND PROFILE (from the live dashboard)
SETT=lambda i:tabs([('Preferences','Settings.dc.html'),('Rules &amp; alerts','SettingsRules.dc.html'),('Health score','SettingsHealth.dc.html'),('Approvals','SettingsApprovals.dc.html')],i)
SETH=head('Settings','')
def dsel(k,name,v,opts):return f'<button type="button" class="ds-select wf-short" data-f="{k}" data-name="{name}" data-v="{v}" data-opts="{html.escape(json.dumps(opts))}" aria-haspopup="listbox" aria-label="{name}"><span>{v}</span>{ic("down")}</button>'
def setrow(t,s_,c,id=''):return '<div class="wf-row wf-sb wf-set">'+(two(t,s_) if not id else f'<div class="ds-cell-2"><b>{t}</b><small id="{id}">{s_}</small></div>')+c+'</div>'
page('Settings','Settings, preferences','Settings',[SETH,SETT(0),
 card('Language',setrow('Dashboard language','Names and numbers stay the same',dsel('lang','Language','English',['English','Hindi']))),
 card('Notifications',setrow('Quiet hours','Paused between these times','<span class="wf-row"><span class="wf-row" id="quiet-t">'+dsel('qf','Quiet hours','20:00',['19:00','20:00','21:00','22:00'])+dsel('qt','Quiet hours','08:00',['07:00','08:00','09:00'])+'</span><button type="button" class="ds-switch" id="quiet" role="switch" aria-checked="true" aria-label="Quiet hours"><i></i></button></span>','quiet-d')+setrow('Morning summary','Before the stand-up',dsel('am','Morning summary','08:15',['07:45','08:00','08:15','08:30']))+setrow('End of day summary','After the evening call',dsel('pm','End of day summary','19:00',['18:30','19:00','19:30','20:00'])))])
RULES=[('Field discipline',[('Idle time','Nudged after 2 hours without a visit. If they are still idle after 4 hours, they show in Needs attention.','After the SE is nudged'),('Late or no check-in','Late after 10:30. Missing 60 minutes after that.','At the trigger time'),('Late check-ins','Late on 3 of the last 7 working days','In Needs attention'),('Fair workday missed','6 of the last 7 working days','In Needs attention'),('Beat plan not finished','Under 50% done on 3 of the last 7 working days','In Needs attention'),('Check-in checks','The SE’s location is checked 3 times a day','When a check fails'),('Late first visit','No visit by 12:00','At the trigger time'),('Short visits','Under 5 minutes, or over 100 m from the shop. Alert at 20% of visits.','When the share is crossed')]),
 ('Sales and targets',[('Behind pace','Far behind is below 70% of where they should be. On track is 100% or more.','When an SE turns red'),('No orders','No orders by 14:00','At the trigger time'),('Behind target for weeks','Below 80% two weeks in a row','Monday morning'),('Incentive at risk','Below 70% with 7 days left','At the trigger date')]),
 ('Customers',[('Inactive customer','No order for 60 days','In the SE’s customer list'),('Key customer dropping','Orders down 40%, or none for 21 days','As soon as it is flagged'),('Open complaint','Not solved after 48 hours','When the time passes')]),
 ('Orders',[('Cancelled orders','Over 10% of orders, or 5 in 7 days','As soon as it is crossed'),('Returns','Dark store above 5% of GMV, or SE above 10%','As soon as it is crossed')]),
 ('Nudges',[('No response','Nothing done 60 minutes after a nudge','In Needs attention'),('Automatic nudges','The system writes and sends them','In Nudges')])]
RR=[];RA=[]
for g_,L_ in RULES:
    RR.append(('GROUP',f'<div class="ds-group">{ic("down")}<b>{g_}</b><span>{len(L_)}</span></div>'));RA.append('data-g="1"')
    for a,b,c in L_:RR.append([b_(a),b,c]);RA.append('')
page('SettingsRules','Settings, rules and alerts','Settings',[SETH,SETT(1),card('What triggers an alert',table([('Rule',24),('Trigger',48),('When you see it',28)],RR,ra=RA),'','Set centrally for all clusters. You can view them here.')])
page('SettingsHealth','Settings, health score','Settings',[SETH,SETT(2),card('Parts of the health score','<div id="hw"></div><div class="ds-tfoot wf-hwf" id="hwf"><span class="wf-row"><span class="t-body-strong">Total <span data-total></span></span><span class="t-small" data-left role="status"></span></span><span class="wf-row"><button type="button" class="ds-btn" data-reset>Reset to default</button><button type="button" class="ds-btn ds-btn--primary" data-save>Save</button></span></div>','','For every SE in your cluster. The weights must add up to 100%.')])
page('SettingsApprovals','Settings, approvals','Settings',[SETH,SETT(3),card('While you are away','<div id="away"></div>','','Another CM can decide for you'),
 card('What needs approval from the VP',table([('Request',26),('What it covers',50),('Approved by',24)],[[b_(a),b,'Meera Kapoor, VP of Sales'] for a,b in [('Local incentive drive','A daily incentive you create for your SEs'),('Target change','Moving target between dark stores, or changing one store'),('Rule change','A different limit for one of the rules above'),('Discount or budget','Anything over your monthly limit')]]),'','Everything else you can decide yourself')])
def cov(k,t,n,s_,i):return f'<button type="button" class="ds-kpi" data-cov="{k}"><span class="ds-kpi__head"><span class="ds-kpi__text"><span class="ds-kpi__label">{t}</span><span class="ds-kpi__value"><span class="ds-kpi__num">{n}</span></span></span><span class="ds-kpi__icon">{ic(i)}</span></span><span class="ds-kpi__foot"><span class="ds-kpi__vs">{s_}</span></span></button>'
page('Profile','My profile','',[head('My profile','',btns=['<button type="button" class="ds-btn" id="me-edit">Edit</button>']),
 '<div class="ds-pair">'+card("Your details",'<div class="ds-person"><span class="ds-avatar ds-avatar--lg">AJ</span><div class="ds-cell-2"><b id="me-n">Amit Joshi</b><small>Cluster Manager, North (NC1)</small></div></div><div>'+kv(("Employee ID","MGR-014"),("Phone",'<span id="me-p"></span>'),("Email",'<span id="me-e"></span>'))+"</div>")+card("Reports to",'<div class="ds-person">'+vp_pic('lg')+'<div class="ds-cell-2"><b>Meera Kapoor</b><small>VP of Sales</small></div></div><div>'+kv(("Region","All India"),("Decides","Targets, incentives and budget"))+"</div>")+'</div>',
 grid([cov('cities','Cities',len(CITIES),'See the dark stores in each','pin'),cov('stores','Dark stores',sum(map(len,CITIES.values())),'See SEs in each','store'),cov('ses','SEs',48,'See everyone in your team','users')],240),
 card('Activity log','<div data-l></div><div class="ds-tfoot" id="logf"></div>',dsel('ty','Activity','All',['All','Nudges','Decisions','Requests','Settings']),'What you did, newest first',id='log')])

# ---------- HAND-BUILT PAGES
# Customers, Offers, Products, Targets & incentives and SE detail come from the newer
# "Partnr CM dashboard wireframes" folder (merged 25 Dec 2026), re-skinned to the design system.
_h=open(R+'/pages/Products.html').read();PROD_={}
for _p in json.JSONDecoder().raw_decode(_h,_h.index('RAW=')+4)[0]: PROD_.setdefault(_p[3],[]).append([_p[2],_p[1]])
PROD_=json.dumps(PROD_,ensure_ascii=False)
# the same products for one SE's page: name, brand, type, the team's sales this month, dark stores where it is out of stock
_o=json.JSONDecoder().raw_decode(_h,_h.index('OOS=')+4)[0];_raw=json.JSONDecoder().raw_decode(_h,_h.index('RAW=')+4)[0]
SKUS_=json.dumps([[p[1],p[2],p[3],sum(d[1][1] for d in p[7]),_o.get(p[0],[[]])[0]] for p in _raw],ensure_ascii=False)
# what each SE sold of each product, this month and on the same days of October (made up). It adds up both ways: to the SE's own retail and Partnr GMV (se-periods.json, se-sales.json) and to each product's sales on Products
def se_products():
    rnd=random.Random(30);XD=json.load(open(R+'/se-periods.json'));N=[n for n,_ in XD];out={n:[[0,0] for _ in _raw] for n in N}
    now={n:(d['m'][0][0],d['m'][1][0]) for n,d in XD};was={n:SALE[n]['pm'][:2] for n in N}
    for own in (0,1):
        C=[i for i,p in enumerate(_raw) if bool(p[5])==bool(own)];row=lambda T:[T[n][1] if own else T[n][0]-T[n][1] for n in N]
        col=lambda k:[sum(d[1][k] for d in _raw[i][7]) for i in C]
        A,B=row(now),row(was);W=[]
        for i in C:  # how many SEs sold it: from its number of customers, as in the SEs column on Products
            c=sum(d[1][3] for d in _raw[i][7]);k=round(len(N)*(1-(1-1/len(N))**c))
            L=sorted((s for s in range(len(N)) if A[s]>0),key=lambda s:rnd.random()/A[s]**.5)[:max(6,k)];W.append({s:.5+rnd.random() for s in L})
        for k,T,Z in ((1,A,W),(0,B,[{s:(w.get(s) or .25)*(.8+.4*rnd.random()) for s in range(len(N)) if B[s]>0 and (s in w or rnd.random()<.25)} for w in W])):
            V=col(k);f=sum(V)/sum(T);T=[x*f for x in T];M=[dict(z) for z in Z]
            for _ in range(600):
                for z,v in zip(M,V):
                    q=v/sum(z.values())
                    for s in z:z[s]*=q
                for s,t in enumerate(T):
                    q=sum(z.get(s,0) for z in M)
                    if q:
                        for z in M:
                            if s in z:z[s]*=t/q
            for i,z in zip(C,M):
                for s,v in z.items():out[N[s]][i][1-k]=round(v)
    return out
SEP_=json.dumps(se_products(),ensure_ascii=False,separators=(',',':'))
# They are interactive pages with their own scripts, kept in pages/. Edit them there; this only adds the shell.
for f,t,on in [('MyTeam','My Team','My Team'),('Roster','Roster','My Team'),('Customers','Customers','Customers'),('Offers','Customer offers','Offers'),('Products','Products','Products'),('Targets','Targets &amp; incentives','Targets &amp; incentives'),('SE','SE detail','My Team')]:
    s_=open(f'{R}/pages/{f}.html').read()
    s_=s_.replace('/*SES*/',SEJS).replace('/*CUST*/',open(f'{R}/pages/customers.js').read())  # the customers, the same on Customers and on each SE's page
    s_=s_.replace('/*SKUS*/',SKUS_).replace('/*SEP*/',SEP_).replace('/*PROD*/',PROD_)  # every sub-category and brand on Products, so customers buy the same ones
    b_=s_[s_.index('<div id="c"'):];e_=b_.rindex('</div></main></div>');b_=b_[b_.index('>')+1:e_]+b_[e_+19:]  # keep scripts placed after the frame
    page(f,t,on,[re.sub(r'href="(\w+)\.html(?=["#])',r'href="\1.dc.html',b_)])

# ---------- board layout and notes (online version)
ORD=[('Home',['Main','Needs','Case','Decisions','Decision','Nudges','Briefing','EveningNow','Evening']),('Team and field',['MyTeam','Roster','SE','BeatLive','BeatExtra','BeatResults','Customers']),('Beat Plans: Calendar tab',['BeatCalendar','BeatCalWeek','BeatCalNext','BeatCalDay','BeatCalToday','BeatCalDone','BeatCalAny','BeatCalSE','BeatCalCalls']),('Beat Plans: Call mix',['BeatConfigNext','BeatConfig','BeatConfigSet2']),('Beat Plans: Change calls',['BeatChange','BeatChangeEdit','BeatChangeSE']),('Beat Plans: Set focus',['BeatFocus','BeatFocusOffer','BeatFocusCustom','BeatEdit','BeatEditOffer','BeatEditCustom']),('Business',['Sales','SalesOrders','Products','Offers']),('Sales: orders that need you',[x+y for y in ('','Vp') for x,_,_ in CASES]),('Targets and pay',['Targets']),('Settings and profile',['Settings','SettingsRules','SettingsHealth','SettingsApprovals','Profile'])]
NT={'Sales':'Only sales: how much and who sold it. Targets and pace are on Targets & incentives, brands and products on Products.\n\nCancelled and returned orders are not counted.\n\nTo confirm: last month is compared on the same working days, up to the same time.','Settings':'From the live dashboard. Rules are set centrally, so the CM can only read them.','Profile':'From the live dashboard. Opens from the name at the bottom of the side menu.','SalesOrders':'Orders are part of Sales. The totals match the Sales tab. The other figures are made up.\n\nFollows the old Orders & Service module: one row per kind of problem, warranty claims, and Escalate to VP. Return approvals are automatic, so they never come to the CM.\n\nLeft out on purpose: order trend, orders by value, ordering customers, outcomes per day and AI insights.','SalesBurst':'An SE placing 10 or more orders in 5 minutes is the client’s own alert. The old module reads it as one large order split into many to earn incentives.','SalesWarranty':'The client said the CM only looks at these (17 Dec). Approve and Reject go when the Orders tab is redrawn. Taken out of Decisions on Home (29 Dec 2026).',
'Main':'SEs: the nearest deadline first. The CM has 24 hours for each case and each decision. Red from 4 hours left. After 24 hours both go to the VP, Sundays and weekly offs included.\n\nTo confirm with the client\n• Is Reactivated customers an official target? It is not on Home.',
'Needs':'Opens from View all on Home and from the side menu. The same SEs, order and time left as on Home.\n\nSuspicious activity also has SEs with 3 or more usual orders missed. Customer issues: a complaint not logged, or 2 or more promises missed.\n\nTo confirm with the client: are these limits right?',
'Case':'One page for everything that is wrong with this SE: all problems in one list, the details of each below, everything tracked, and every action. Nudge asks which of the problems to nudge about.\n\nTo confirm with the client: can the CM mark an SE as on leave?',
'Decisions':'Opens from View all on Home and from the side menu. Warranty claims are left out: the client said the CM only looks at them (17 Dec).\n\nEach row opens its own page. The choices are on the row and on the page. Each incentive dispute has its own row: one SE, one dispute.',
'Decision':'One page per kind of request, each with its own content: one SE’s incentive dispute, customers without an SE, check-in photo, missed selfie check, can’t check in at a shop, complaint, leave, half day, a new mechanic who may already exist, a price from the VP. All have the same parts: details, proof if there is any, timeline.\n\nNot decided in 24 hours, it goes to the VP and the CM can only read it. Every day counts, Sundays and weekly offs too.\n\nIncentive disputes are decided by the CM, here and not in Payouts. A changed shop location only comes here when another customer is already at that place, as a duplicate customer.\n\nThe choices are only here, not on Home, My Team, Customers or Targets & incentives.\n\nTo confirm with the client:\n• Can’t check in: should only the ones where the photo or place doesn’t match reach the CM?\n• What does a missed selfie check count towards?\n• Duplicate customer: if it is the same shop, which SE keeps it?',
'Nudges':'From the old dashboard. Opens from the side menu. It is a record, so it has no count in the menu. All nudges has every nudge once. Replies is the part of that list the SE answered; SEs can reply only to nudges the CM sends, not automatic ones. The number cards are for the whole cluster; search and filters are for the table. From your VP holds today’s messages, each with Acknowledge. The bell shows only these two: replies from SEs and messages from the VP.\n\nTo confirm with the client: is this page useful to them? On 24 Dec they said a separate nudge button may not be needed.',
'Briefing':'Sets today’s agenda. Read out on the group call, so there are no call or message buttons.',
'EveningNow':'What Evening review shows before 18:00. The day is still open, so visits and calls are “still open”, not “missed”.',
'Evening':'What it shows from 18:00. Reviews the day: where each SE fell behind and why. An SE can’t check out with visits or calls unfinished, so nothing is “missed” or moved to tomorrow. Same layout as the morning, also for the group call.',
'MyTeam':'The earlier design, brought back on 27 Dec 2026. The filters work, and every SE opens their own page.\n\nThe Cohort filter only narrows the list. There are no cohort numbers for the CM.\n\nQualifying orders are those of ₹1,500 or more, the same as on the SE’s page.',
'Roster':'Opens from Roster on My Team. Edit changes one SE’s day off, for every week until the CM changes it, or for this week only. Beat Plans, Calendar and Attendance follow.\n\nThe roster is uploaded weekly for now.',
'SE':'Opens for all 48 SEs. Neha Verma is written in full; the others use their own figures from the shared list, with made-up visits, calls and orders that add up to them.\n\nThe health score is back from the old prototype: the client’s 13 parts, with a type label such as Closer or Steady.',
'BeatExtra':'The same page as Change calls. Opens from “Add extra calls” above the list on Live, with today and “Add extra calls” already picked. The day can be today or any of the next 14 days. The list then shows on that day in the calendar, and for today also in “Extra calls today” on Live. Extra calls replace the screenshots CMs send SEs today. Today’s plan does not change. The VP is notified, with no approval.\n\nTo confirm: the client has not seen the extra calls idea yet. Is there a limit per SE per day?',
'BeatConfigNext':'A page of its own. Opens from the Call mix button; Cancel goes back to the day. Starts from the system mix; the CM changes the percentages for one day, for all SEs or a chosen set. Visits do not change.\n\nIf more than one applies, the order is: call changes first, then the day’s focus, then this mix.\n\nAn SE can have only one mix a day. If a chosen SE already has one, the page says so and the new mix replaces it for them.\n\nTo confirm: does the mix cover only calls, or visits too? We read the call as calls only. The four types and their percentages are examples.',
'BeatConfig':'Opens from “Edit” in Your changes. Each set of SEs with its own mix is one entry there, the same as a focus or a call change.',
'BeatCalendar':'The second tab. It replaces “Your changes” and the calendar side sheet, so there is one place for coming days.\n\nBlue shows what the CM changed. Unchanged days stay plain.\n\nEvery planned day opens.',
'BeatCalNext':'A day the CM has not changed. Call mix, Change calls and Set focus all open for this day.',
'BeatCalDay':'What the CM changed sits above the plans it affects. The “You changed” column shows whether an SE has a focus, a call change or their own call mix. SEs without a label follow the system’s plan.',
'BeatCalToday':'Today’s plan is locked. The CM can only add extra calls, the same as on Live.',
'BeatFocus':'Set focus is a wider direction for the day’s visits and calls. Change calls is a specific change for one or more SEs. The CM still cannot add, remove or move a single visit.\n\nLists the daily incentives the CM has created for the chosen day. Only approved ones can be picked. The incentive decides who it is for.',
'BeatFocusCustom':'For days with no matching incentive or offer. The CM picks a theme (product, customer type or both). To choose exactly which customers get called, they use Change calls.',
'BeatChangeSE':'Opens from one SE’s day. For a single SE the CM changes calls; focus is only for wider groups.',
'BeatChange':'A specific change for one or more SEs. Changes calls only, as the client described. Visits stay as planned.\n\nTwo types: Replace planned calls keeps the number of calls and sets the share of each SE’s calls; Add extra calls goes on top of the plan and sets how many each SE gets. Today’s plan is locked, so today only allows extra calls.',
'BeatChangeEdit':'The yellow note shows only when some of the chosen SEs already have a focus that day. The call change decides their calls and the focus still shapes their visits.',
'BeatResults':'New request: customer app opened, product pitched, order asked for. The figures are made up, but match each SE’s own page.\n\nAdded 27 Dec from the live Visits & Calls page: one list of all visits and calls. The problems list is on Needs attention. Open a row for the photo, checklist and recording.\n\nLeft out: orders by SE, products pitched, the AI note.'}
H=json.load(open(R+'/h.json')) if os.path.exists(R+'/h.json') else {}
boards={};order=[];notes={};y=0
for gi,(g,fs) in enumerate(ORD):
    x=0;mx=0;notes[f'g{gi}']={'x':0,'y':y-240,'text':g,'kind':'title1','maxW':1440*2}
    for f in fs:
        h=H.get(f,1200);k=f+'.dc.html'
        boards[k]={'x':x,'y':y,'w':1440,'h':h,'title':B[f][0],'expand':'fill','is_interactive':True};order.append(k)
        if f in NT:notes['n'+f]={'x':x,'y':y+h+40,'w':460,'text':NT[f]}
        mx=max(mx,h);x+=1520
    y+=mx+40+420+260
json.dump({'v':3,'createdOnFiles':{'v':1,'at':'2026-12-24T12:00:00Z'},'title':'CM dashboard wireframes','launch':{'view':'canvas'},'pages':[],'boards':boards,'order':order,'notes':notes,'designSystems':[]},open(R+'/project/canvas.json','w'),ensure_ascii=False,indent=1)

# ---------- design-system files, copied fresh on every run
os.makedirs(R+'/ds',exist_ok=True)
for a,b in [('tokens.css','tokens.css'),('components/base.css','base.css'),('components/components.css','components.css'),('assets/partnr-wordmark.png','partnr-wordmark.png')]:shutil.copy(f'{DS}/{a}',f'{R}/ds/{b}')
if os.path.exists(R+'/pages/pages.css'):shutil.copy(R+'/pages/pages.css',R+'/ds/pages.css')
for x in os.listdir(R+'/people'):shutil.copy(f'{R}/people/{x}',f'{R}/ds/face-{x}')  # demo portraits, the older dashboard's
for x in os.listdir(R+'/photos'):
    if x.endswith('.jpg'):shutil.copy(f'{R}/photos/{x}',f'{R}/ds/photo-{x}')  # sample photos on the decision pages; sources in photos/CREDITS.md
# Home, Products that dropped: the same rule as insights() in pages/Products.html, from the same figures. Down 20% or more, over ₹1,000 lost, falling at least 10 points faster than its dark store, and not out of stock
def drops():
    h=open(R+'/pages/Products.html').read();D=json.JSONDecoder();rd=lambda k:D.raw_decode(h,h.index(k)+len(k))[0]
    st,oos,raw=rd('const ST='),rd('OOS='),rd('RAW=')
    m=lambda p,i:p[7][i][1][:2]  # sales this month: before, now
    ch=[sum(m(p,i)[1] for p in raw)/sum(m(p,i)[0] for p in raw)-1 for i in range(len(st))]
    # by dark store: sales before, sales now, 1 if it dropped sharply there. Only products with a sharp drop somewhere
    L=[{'id':p[0],'name':p[1],'at':{s:[a,b,int(a-b>1000 and b/a-1<=-.2 and b/a-1<=ch[i]-.1)] for i,s in enumerate(st) for a,b in [m(p,i)]}} for p in raw if p[0] not in oos]
    return [x for x in L if any(v[2] for v in x['at'].values())]
js=open(R+'/pages/wf.js').read()
for k_,v_ in {'FACES':FACES,'SHOPS':SHOPS,'SES':SES,'CITIES':CITIES,'IC':I,'XD':dict(json.load(open(R+'/se-periods.json'))),'CHG':CHG,'PLN':{'2026-11-10':[533,402,46],'2026-11-11':[TV,TC,len(A11)],'2026-11-12':list(T12)},'CASEO':CASEO,'TOP10':OL,'DAYS':days,'DROPS':drops(),'SALE':SALE,'BURST':BU,'WED':WED,'WEDN':[[a[0],a[2],a[3]] for a in A11],'THU':[[x[0],x[2],x[3]] for x in D12],'XTR':XTR}.items():
    m_=re.search(r'/\*'+k_+r'\*/(\[\]|\{\})',js);js=js[:m_.start()]+json.dumps(v_,ensure_ascii=False,separators=(',',':'))+js[m_.end():]
open(R+'/ds/wf.js','w').write(js)
for d in ('project','prev'):
    os.makedirs(f'{R}/{d}/ds',exist_ok=True)
    for x in os.listdir(R+'/ds'):shutil.copy(f'{R}/ds/{x}',f'{R}/{d}/ds/{x}')

# ---------- post-processing: 24-hour times, line tags outside tables
def t24(m):
    h,mi,ap=int(m[1]),m[2] or '00',m[3]
    h=h%12+(12 if ap=='pm' else 0);return f'{h:02d}:{mi}'
TIME=re.compile(r'\b(\d{1,2})(?::(\d{2}))?(?:\s|&nbsp;)?(am|pm)\b')
def post(b):
    b=TIME.sub(t24,b)
    b=b.replace('%%SCHED%%',SCHED)
    parts=re.split(r'(<table.*?</table>)',b,flags=re.S)
    return ''.join(p if p.startswith('<table') else p.replace('class="ds-tag ','class="ds-tag ds-tag--line ') for p in parts)
# every number in Geist: wrap digits in text nodes in .ds-num (also for content the page scripts build)
NUMJS=r'''<script>(function(){var R=/[₹+−-]?\d[\d,.:]*(?: ?(?:K|L|Cr)(?![A-Za-z])|%)?/g;function w(n){if(n.nodeType===3){var t=n.nodeValue,p=n.parentNode;if(!p||!/\d/.test(t)||p.closest('.ds-num,svg,script,style,textarea,title'))return;var f=document.createDocumentFragment(),i=0,m;R.lastIndex=0;while((m=R.exec(t))){f.appendChild(document.createTextNode(t.slice(i,m.index)));var s=document.createElement('span');s.className='ds-num';s.textContent=m[0];f.appendChild(s);i=m.index+m[0].length}f.appendChild(document.createTextNode(t.slice(i)));if(/flex|grid/.test(getComputedStyle(p).display)){var g=document.createElement('span');g.appendChild(f);f=g}p.replaceChild(f,n)}else if(n.nodeType===1&&!/^(SCRIPT|STYLE|TEXTAREA|svg)$/i.test(n.tagName)&&!(n.classList&&n.classList.contains('ds-num')))[].slice.call(n.childNodes).forEach(w)}w(document.body);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(w)})}).observe(document.body,{childList:true,subtree:true})})();</script>'''
MH={**{x+y:1200 for x,_,_ in CASES for y in ('','Vp')},'BeatConfig':1180,'BeatConfigSet2':1180,'BeatConfigNext':1180,'BeatCalSE':1200,'BeatCalCalls':1000,'BeatChange':1300,'BeatChangeEdit':1400,'BeatChangeSE':1300,'BeatExtra':1300}
FONT='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&amp;family=Poppins:wght@400;500;600&amp;display=swap">'
LINKS=FONT+''.join(f'<link rel="stylesheet" href="ds/{x}">' for x in ['tokens.css','base.css','components.css','wf.css']+(['pages.css'] if os.path.exists(R+'/ds/pages.css') else []))+'<script src="ds/wf.js"></script>'
for f,(t,on,b) in B.items():
    h=H.get(f,1200)
    root=f'<div class="ds-app"'+(f' style="min-height:{MH[f]}px"' if f in MH else '')+f'>{nav(on)}<div class="ds-column">{top({"Briefing":"08:10","Evening":"18:45"}.get(f,"16:00"))}<main class="ds-main"><div class="ds-page" id="c">{post(b)}</div></main></div></div>'
    open(f'{R}/project/{f}.dc.html','w').write(f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>{t}</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n{LINKS}\n</helmet>\n{root}\n{NUMJS}\n</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{{"$preview":{{"width":1440,"height":{h}}}}}\'>\nclass Component extends DCLogic {{\n  renderVals() {{ return {{}}; }}\n}}\n</script>\n</body>\n</html>\n')
    open(f'{R}/prev/{f}.html','w').write(f'<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>{t}</title>{LINKS}{root}{NUMJS}<script>onload=()=>setTimeout(()=>document.title="H"+document.body.scrollHeight+"W"+document.documentElement.scrollWidth,300)</script>')
