import json,os,sys,re,shutil,random
R=os.path.dirname(os.path.abspath(__file__))
# Every screen follows the design system in /Users/user/.t3/projects/partnr/design-system exactly.
# Only its classes (ds-*) and tokens (var(--...)) are used. ds/wf.css holds layout helpers only.
DS='/Users/user/.t3/projects/partnr/design-system'

# ---------- icons (Lucide style, stroke 1.9) ----------
I={'down':'<path d="m6 9 6 6 6-6"/>','right':'<path d="m9 18 6-6-6-6"/>','left':'<path d="m15 18-6-6 6-6"/>','x':'<path d="M18 6 6 18M6 6l12 12"/>',
'phone':'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
'chat':'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>','search':'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
'zap':'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>','bell':'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
'refresh':'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>','panel':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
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
'check':'<path d="M20 6 9 17l-5-5"/>','calendar':'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'}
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
def chip(t,sm=0,on=0):return f'<button type="button" class="ds-chip{" ds-chip--sm" if sm else ""}{" is-applied" if on else ""}">{t}{ic("down")}</button>'
def go(h):return f' onclick="location.href=\'{h}\'"' if h else ''
def seg(items):  # (label, on, href)
    return '<div class="ds-seg" role="group">'+''.join(f'<button type="button" aria-pressed="{"true" if on else "false"}"{go(h if not on else "")}>{t}</button>' for t,on,h in items)+'</div>'
def tabs(items,i):  # (label, href)
    return '<nav class="ds-tabs" role="tablist">'+''.join((f'<a role="tab" href="{h}" aria-selected="{"true" if k==i else "false"}">{t}</a>' if h else f'<button type="button" role="tab" aria-selected="{"true" if k==i else "false"}">{t}</button>') for k,(t,h) in enumerate(items))+'</nav>'
def row(*x,gap=8,j='',extra=''):return f'<div class="wf-row" style="gap:var(--space-{gap});'+(f'justify-content:{j};' if j else '')+f'{extra}">'+''.join(x)+'</div>'
def field(l,v,opt=0):return f'<label class="ds-field"><span class="ds-label">{l}{"<span class=opt>Optional</span>" if opt else ""}</span><button type="button" class="ds-select"><span>{v}</span>{ic("down")}</button></label>'
def inp(l,v,opt=0):return f'<label class="ds-field"><span class="ds-label">{l}{"<span class=opt>Optional</span>" if opt else ""}</span><input class="ds-input" value="{v}"></label>'
def area(l,v,opt=1):return f'<label class="ds-field"><span class="ds-label">{l}{"<span class=opt>Optional</span>" if opt else ""}</span><textarea class="ds-textarea">{v}</textarea></label>'
CW=lambda:f'<span class="ds-acts">{icb("phone","Call")}{icb("chat","WhatsApp")}</span>'
ICW=CW()

# ---------- blocks ----------
def card(title,body,side='',sub='',cnt=''):
    h=''
    if title:h=f'<div class="ds-card__head"><div><h2 class="ds-card__title">{title}{" "+badge(cnt) if cnt!="" else ""}</h2>'+(f'<p class="wf-sub">{sub}</p>' if sub else '')+'</div>'+(f'<div class="ds-card__actions">{side}</div>' if side else '')+'</div>'
    return f'<section class="ds-card">{h}{body}</section>'
def grid(cells,mn=180):return f'<div class="wf-grid" style="--wf-min:{mn}px">'+''.join(cells)+'</div>'
def cols(a,b,sa=8):return f'<div class="ds-grid-12"><div class="wf-stack wf-s{sa}">{a}</div><div class="wf-stack wf-s{12-sa}">{b}</div></div>'
KC={'r':'bad','y':'warn','g':'good','n':''};KW={'r':('bad','Behind'),'y':('warn','Slightly behind'),'g':('good','On pace')}
def bar(p,k='n',m=None):return f'<span class="ds-bar"><i class="{KC[k]}" style="width:{p}%"></i>'+(f'<u style="left:{m}%"></u>' if m else '')+'</span>'
def kpi(l,v,t,p,k='n',note_='',m=None,icon='rupee',main=0):
    st=f'<span class="ds-kpi__status {KW[k][0]}">{KW[k][1]}</span>' if k in KW else ''
    foot=f'<div class="ds-kpi__foot">{st}<span class="ds-kpi__vs">{note_ or "At "+str(p)+"% of target"}</span></div>'
    body=f'<div class="ds-kpi__value"><span class="ds-kpi__num">{v}</span>'+(f'<span class="ds-kpi__of">/ {t}</span>' if t else '')+'</div>'+(bar(p,k,m) if p is not None else '')
    return f'<div class="ds-kpi{" ds-kpi--main" if main else ""}"><div class="ds-kpi__head"><span class="ds-kpi__label">{l}</span><span class="ds-kpi__icon">{ic(icon)}</span></div>'+(f'<div class="ds-kpi__body">{body}{foot}</div>' if main else f'<div class="ds-kpi__body">{body}</div>{foot}')+'</div>'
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
def table(heads,rows,mw=0,hi=None):
    o=f'<div class="ds-table-wrap"><table class="ds-table"'+(f' style="min-width:{mw}px"' if mw else '')+'><thead><tr>'
    for h,w in heads:o+=f'<th style="width:{w}%">{h}</th>'
    o+='</tr></thead><tbody>'
    for i,r in enumerate(rows):
        if isinstance(r,tuple) and r and r[0]=='GROUP':o+=f'<tr class="ds-group-row"><td colspan="{len(heads)}">{r[1]}</td></tr>';continue
        o+='<tr'+(' aria-selected="true"' if i==hi else '')+'>'+''.join(f'<td>{cell(c)}</td>' for c in r)+'</tr>'
    return o+'</tbody></table></div>'
def initials(n):p=re.sub('<[^>]+>','',n).split();return (p[0][0]+p[-1][0]).upper()
def se(n,s,link=0):
    nm=f'<a href="SE.dc.html">{n}</a>' if link else n
    return f'<div class="ds-person"><span class="ds-avatar ds-avatar--sm">{initials(n)}</span><div class="ds-cell-2"><b>{nm}</b><small>{s}</small></div></div>'

# ---------- shell ----------
NAV=[('',[('Home','Main','home')]),('Team &amp; field',[('My Team','MyTeam','users'),('Beat Plans','BeatLive','route'),('Customers','Customers','store')]),('Business',[('Sales','Sales','trend'),('Products','Products','package'),('Offers','Offers','tag'),('Targets &amp; incentives','Targets','target')])]
def nav(on):
    o=f'<aside class="ds-side"><div class="ds-side__brand"><span class="t-heading-m">Partnr</span><button type="button" class="ds-side__collapse" aria-label="Collapse menu">{ic("panel")}</button></div>'
    for g,it in NAV:
        if g:o+=f'<div class="ds-side__group">{g}</div>'
        o+='<nav class="ds-side__list">'+''.join(f'<a class="ds-side__item" href="{f}.dc.html"'+(' aria-current="page"' if n==on else '')+f'>{ic(i)}<span class="label">{n}</span></a>' for n,f,i in it)+'</nav>'
    return o+f'<nav class="ds-side__list ds-side__list--settings"><a class="ds-side__item">{ic("gear")}<span class="label">Settings</span></a></nav><div class="ds-side__bottom"><div class="ds-side__profile"><span class="ds-avatar ds-avatar--md">AJ</span><div><b>Amit Joshi</b><span>Cluster Manager</span></div>{ic("updown")}</div></div></aside>'
def top(tm='16:00'):return f'<header class="ds-top"><label class="ds-search">{ic("search")}<input class="ds-input" placeholder="Search SEs, customers, orders"><kbd>/</kbd></label><div class="ds-top__right"><button type="button" class="ds-btn ds-btn--sm">{ic("zap")}Quick actions</button><span class="ds-top__fresh"><span class="ds-top__updated">Updated {tm}</span><button type="button" class="ds-top__refresh" aria-label="Refresh">{ic("refresh")}</button></span><button type="button" class="ds-icon-btn" aria-label="Alerts">{ic("bell")}</button></div></header>'
def head(t,sub,chips=(),sg='',btns=()):
    c=''.join(chips)+sg+('<span class="ds-pipe"></span>' if btns and (chips or sg) else '')+''.join(btns)
    return f'<div class="ds-head"><div class="ds-head__text"><h1>{t}</h1><p>{sub}</p></div>'+(f'<div class="ds-head__controls">{c}</div>' if c else '')+'</div>'
def crumb(*parts):return '<nav class="ds-crumb">'+'<span>/</span>'.join(f'<a href="{h}">{t}</a>' if h else f'<span aria-current="page">{t}</span>' for t,h in parts)+'</nav>'
FLC=[chip('City: All'),chip('Dark store: All')]
def sheet(t,sub,body,foot='',close='BeatCalendar',back=''):
    bk=icb('left','Back',back+'.dc.html') if back else ''
    return f'<div class="ds-scrim ds-scrim--sheet"></div><section class="ds-sheet" aria-label="{t}"><div class="ds-ov-head">{bk}<div><h2>{t}</h2>'+(f'<p class="sub">{sub}</p>' if sub else '')+f'</div><a class="ds-close" href="{close}.dc.html" aria-label="Close">{ic("x")}</a></div><div class="ds-ov-body">{body}</div>'+(f'<div class="ds-ov-foot">{foot}</div>' if foot else '')+'</section>'
def sec(t,body):return f'<div class="ds-sec"><span class="ds-sec__title">{t}</span><div class="ds-sec__card">{body}</div></div>'
def kv(*pairs):return ''.join(f'<div class="ds-kv"><span>{a}</span><b>{b}</b></div>' for a,b in pairs)
def choices(items):  # (title, line, on, disabled-tag)
    return '<div class="ds-choices" role="radiogroup">'+''.join(f'<label class="ds-choice"><input type="radio" name="r"{" checked" if on else ""}{" disabled" if dis else ""}><span class="ds-choice__text"><b>{t}</b><span>{l}</span></span>{tag(dis,"y") if dis else ""}</label>' for t,l,on,dis in items)+'</div>'
B={}
def page(f,title,on,body):B[f]=(title,on,''.join(body))

# ---------- HOME
K=kpis([kpi('Retail GMV','₹4.1 L','₹6.0 L',68,'y',main=1),kpi('Partnr GMV','₹70 K','₹1.1 L',64,'y',main=1),kpi('New customers','9','17',53,'r',icon='userplus',main=1),kpi('Unique customers','98','144',68,'y',icon='users',main=1),kpi('Orders','257','384',67,'y',icon='cart',main=1)])
K2=grid([kpi('Reactivated','30','48',63,'y',icon='back'),stat('Customers','3,059','Active 1,953, inactive 611',icon='store')],300)
SPLITB=card('SEs against today’s target','<div class="ds-split"><i style="flex:10;background:var(--color-danger-solid)">10</i><i style="flex:14;background:var(--color-warning-solid)">14</i><i style="flex:24;background:var(--color-success-solid)">24</i></div><div class="ds-legend"><span><i style="background:var(--color-danger-solid)"></i>Behind <b>10</b></span><span><i style="background:var(--color-warning-solid)"></i>Slightly behind <b>14</b></span><span><i style="background:var(--color-success-solid)"></i>On pace <b>24</b></span></div>',f'<a class="ds-link-caps" href="MyTeam.dc.html">View all</a>','All 48 SEs')
P='SE.dc.html'
def item(n,place,vis,mon,red,amb,btxt='Call'):
    why=', '.join(red+amb)
    return f'<div class="ds-attn__item">{ic("alert")}<div class="ds-attn__text"><b>{n}, {place}</b><span>{why}. Visits today {vis}, November {mon} of target.</span></div>{btn(btxt)}</div>'
sel=[item('Ravi Chauhan','Noida Sector 63','5 / 12','88%',['Safety incident'],['7 visits open']),
item('Neha Verma','Okhla','2 / 13','59%',['No activity since 11:25','calls 0 of 11'],['Partnr GMV ₹0 today'],'Review'),
item('Aarti Rana','Noida Sector 18','0 / 13','72%',['Not checked in','3 priority visits missed'],['calls 0 of 8']),
item('Ritu Khan','Okhla','6 / 12','57%',['No activity for 2 h 10 min','November 57% of target'],['fair workdays 2 of 7']),
item('Rakesh Yadav','Dwarka','0 / 12','46%',['Absent 3 days, no leave'],['Partnr GMV ₹8 K of ₹27 K','fair workdays 2 of 7']),
item('Shalini Sehrawat','Ballabgarh','0 / 11','96%',['Not checked in'],[]),
item('Prateek Jain','Okhla','4 / 13','58%',['At 28% of today’s target'],['calls 2 of 11','ASK disc pads down 59%'],'Nudge'),
item('Sunil Chauhan','Noida Sector 18','7 / 12','41%',['At 31% of today’s target'],['weekly incentive locked','fair workdays 3 of 7'],'Nudge'),
item('Vikas Kapoor','Rohini','6 / 12','61%',['At 38% of today’s target'],['Partnr GMV ₹7 K of ₹27 K','fair workdays 3 of 7'],'Nudge'),
item('Aakash Jain','Noida Sector 63','7 / 12','64%',['Calls 3 of 11'],['offer told to 4 of 22'],'Nudge')]
LS=f'<section class="ds-attn"><h2 class="ds-attn__title">{ic("alert")}SEs who need you</h2>'+row(seg([('All 10',1,''),('Not checked in 3',0,''),('No activity 2',0,''),('Behind target 5',0,'')]))+f'<div class="ds-attn__list">{"".join(sel)}</div></section>'
MSG=note('Hi Neha, three things for today: no visit or call since 11:25, calls are at 0 of 11, and Partnr sales are at ₹0. Please start with Yadav Bike Point at 16:30.')
PN=card('Neha Verma',row(tag('No activity since 11:25','r'),tag('Calls 0 of 11','r'),tag('Partnr GMV ₹0','y'),gap=8)+f'<p class="t-body">Call now. Visits still open in Okhla: 11.</p><div><p class="t-body-strong">One message for all 3 issues</p>{mu("The system sent 3 nudges with no response.")}</div>'+MSG+row(bigbtn('Send on WhatsApp',1),bigbtn('Edit message'))+'<div class="wf-hr">'+row(btn('Mark done'),btn('Escalate to VP'),f'<a class="ds-link-caps" href="{P}">See full day</a>')+'</div>','','Okhla, checked in 09:47')
DROP=card('Products that dropped',table([('Product',62),('Change',38)],[[two('Hero chain kit','Gurgaon Sector 14, 4 SEs'),'<span class="ds-change ds-change--bad"><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 4.5V9H4.5"/></svg>−54%</span>'],[two('ASK disc pads','Okhla, 3 SEs'),'<span class="ds-change ds-change--bad"><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 4.5V9H4.5"/></svg>−59%</span>']])+row(btn('Nudge these 7 SEs'),btn('See all',0,'Products.dc.html')),'','Against last month')
DEC=card('Decisions',table([('Request',34),('From',30),('Waiting',14),('',22)],[
['Leave, 12 to 13 Nov',"Karan Verma",'2 h',row(btn('Approve'),btn('Reject'),extra='flex-wrap:nowrap;')],
['Leave, 16 Nov','Himanshu Yadav','1 h',row(btn('Approve'),btn('Reject'),extra='flex-wrap:nowrap;')],
['Return, ₹1,240 order','Lokesh Rawat, customer','7 h',btn('Review')],
['Shop location changed','Vikas Gupta','40 min',btn('Review')],
['Confirm new scheme price is briefed','Meera Kapoor, VP','1 h',btn('Confirm')]]),'','Not about SE performance',cnt=5)
LOG=card('Handled by the system today',table([('Time',12),('SE',24),('Nudge',40),('Result',24)],[['15:30','Neha Verma','No activity for 4 hours',tag('Not opened','r')],['15:10','Arif Kaushik','2 priority visits overdue',tag('Acted on','g')],['14:45','Sachin Verma','Calls behind plan',tag('Opened only','y')]]),'','Nudges sent: 123. Acted on 82, opened only 15, not opened 26.')
page('Main','Home','Home',[head('Good afternoon, Amit','Here’s how your cluster is doing today.',FLC,seg([('Today',1,''),('This month',0,'')]),[bigbtn('Morning briefing',0,'Briefing.dc.html')]),K,K2,SPLITB,
 cols(LS,f'<div class="wf-sticky">{PN}</div>',7),cols(f'<div id="decisions">{DEC}</div>',DROP,8),LOG])
BT=lambda i:tabs([('Morning briefing','Briefing.dc.html'),('Evening review','Evening.dc.html')],i)
def brief(f,title,sub,kp,cardt,hdr,rows,cardsub,side):
    page(f,title,'Home',[crumb(('Home','Main.dc.html'),(title,'')),head(title,sub),BT(0 if f=='Briefing' else 1),kp,
     cols(card(cardt,table([('SE',26),(hdr,34),('Talking point',40)],[[se(n,p),two(y,d),t] for n,p,y,d,t in rows]),'',cardsub),side,8)])
brief('Briefing','Morning briefing','Tuesday 10 Nov, for the 08:30 stand-up',
 kpis([kpi('Retail GMV','₹5.4 L','₹6.0 L',90,'g','Yesterday',main=1),kpi('Partnr GMV','₹84 K','₹1.1 L',76,'y','Yesterday',main=1),kpi('New customers','14','17',82,'y','Yesterday',icon='userplus',main=1),kpi('Unique customers','126','144',88,'g','Yesterday',icon='users',main=1),kpi('Orders','334','384',87,'g','Yesterday',icon='cart',main=1)]),
 'Speak to these 8 SEs','Issue',[
 ('Neha Verma','Okhla','No Partnr sales','Yesterday: 2 orders, none Partnr','Get <b>₹1.9 K in Partnr sales</b> today. Start your calls before noon.'),
 ('Prateek Jain','Okhla','5 priority visits missed','Yesterday: 48% of visits done','Finish <b>all 13 visits</b> today. Do the 5 you missed first.'),
 ('Sunil Chauhan','Noida Sector 18','No new customers','None added yesterday','Get <b>2 new customers</b> today. That unlocks your weekly incentive.'),
 ('Ritu Khan','Okhla','Not asking for the order','Yesterday: 9 visits, 1 order. Didn’t ask in 7.','Get <b>8 orders</b> today. Ask for the order in every visit.'),
 ('Vikas Kapoor','Rohini','2 key customers not ordering','None for 30 days. ₹4.2 K of ₹11 K yesterday.','Reach <b>₹11 K in retail sales</b> today. Visit your 2 key customers first.'),
 ('Karan Verma','Gurgaon Sector 14','Hero chain kit down 54%','Against last month','Sell <b>3 Hero chain kits</b> today. Show it in every visit.'),
 ('Aarti Rana','Noida Sector 18','Calls not finished','Yesterday: 3 of 8 calls done','Finish <b>all 8 calls</b> today. Start before your first visit.'),
 ('Aakash Jain','Noida Sector 63','Not sharing the offer','Told about Welcome back: 4 of 22 customers','Tell <b>10 more customers</b> about the Welcome back offer today.')],'Most urgent first',
 card('Agenda',f'<span class="ds-sec__title">For everyone</span>'+li(['Partnr drive today, for the Orange cohort','Welcome back offer is live until 15 Nov','Weekly incentive closes on Sunday','Okhla: pitch ASK disc pads. Sales are down 59%.'])+f'<div class="wf-hr"><span class="ds-sec__title">This morning</span></div>'+li(['SEs on leave: 2','Check-in opens at 09:30'])))
brief('Evening','Evening review','Tuesday 10 Nov, for the evening call',
 kpis([kpi('Retail GMV','₹5.2 L','₹6.0 L',87,'g','Today',main=1),kpi('Partnr GMV','₹88 K','₹1.1 L',80,'y','Today',main=1),kpi('New customers','12','17',71,'y','Today',icon='userplus',main=1),kpi('Unique customers','121','144',84,'y','Today',icon='users',main=1),kpi('Orders','323','384',84,'y','Today',icon='cart',main=1)]),
 'Speak to these 8 SEs','Missed today',[
 ('Neha Verma','Okhla','₹0 of ₹1.9 K Partnr sales','Visits: 5 of 13. No activity from 11:25 to 16:30.','What happened after <b>Singh Bike Point</b>? The next 2 visits were missed.'),
 ('Aarti Rana','Noida Sector 18','Never checked in','No visits or calls today','Why was there <b>no check-in and no leave request</b>? Start with your 3 priority visits tomorrow.'),
 ('Shalini Sehrawat','Ballabgarh','Checked in at 16:20','Visits done: 2 of 11','Why the <b>late start</b>? Check in by 10:30 tomorrow.'),
 ('Prateek Jain','Okhla','5 of 13 visits missed','Of these, 3 were yesterday’s priority visits','Why were those <b>3 priority visits</b> missed again? Do them first tomorrow.'),
 ('Sunil Chauhan','Noida Sector 18','0 of 2 new customers','Visits: 10 of 12, all to existing customers','Did you try any <b>new shops</b>? You need 2 by Sunday for the weekly incentive.'),
 ('Ritu Khan','Okhla','3 of 8 orders','Visits: 10. Didn’t ask for the order in 6.','Why didn’t you ask in <b>those 6 visits</b>? Ask in every visit tomorrow.'),
 ('Vikas Kapoor','Rohini','₹5.1 K of ₹11 K retail sales','Key customers visited: 1 of 2, no order','What did the <b>key customer</b> say? Visit the other one tomorrow.'),
 ('Aakash Jain','Noida Sector 63','Offer told to 2 of 10 customers','App closed after 1 second in 3 visits','What did you show in <b>those 3 visits</b>? Open the offer with the customer tomorrow.')],'Biggest misses first',
 card('Wrap-up',f'<span class="ds-sec__title">Went well</span>'+li(['Karan Verma met this morning’s goal: 3 Hero chain kits sold','SEs on target: 24'])+f'<div class="wf-hr"><span class="ds-sec__title">Carries over to tomorrow</span></div>'+li(['Missed visits are back in the plan','Partnr GMV is ₹22 K short today','Okhla: keep pitching ASK disc pads','Weekly incentive closes on Sunday'])))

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
    return [se(n,s,n=='Neha Verma'),'<div class="wf-stack" style="gap:var(--space-4);align-items:flex-start">'+''.join(ch)+'</div>']+[vv(x) for x in v]+[ICW]
page('MyTeam','My Team','My Team',[head('My Team','How each SE is doing against today’s target.',FLC,seg([('Today',1,''),('This week',0,''),('This month',0,'')])),
 row(seg([('All 48',0,''),('Behind 10',1,''),('Slightly behind 14',0,''),('On pace 24',0,'')]),mu('Not checked in: 3'),j='space-between'),
 card('SEs against target',table([('SE',18),('Needs attention',20),('Retail GMV',13),('Partnr GMV',13),('Orders',7),('New',6),('Unique',7),('Reactivated',8),('',8)],[
 r7('Aarti Rana','Noida Sector 18',['Not checked in','3 priority visits missed',1],'₹0 / ₹9.0 K','₹0 / ₹1.7 K','0 / 8','0 / 1','0 / 3','0 / 1'),
 r7('Rakesh Yadav','Dwarka',['Absent 3 days, no leave','Nov 46% of target',2],'₹0 / ₹8.7 K','₹0 / ₹1.6 K','0 / 8','0 / 1','0 / 3','0 / 1'),
 r7('Shalini Sehrawat','Ballabgarh',['Not checked in'],'₹0 / ₹9.2 K','₹0 / ₹1.8 K','0 / 8','0 / 1','0 / 3','0 / 1'),
 r7('Prateek Jain','Okhla',['28% of today’s target','Nov 58% of target',2],'!₹3.4 K / ₹12 K','₹1.1 K / ₹2.1 K','!1 / 8','1 / 1','!1 / 3','0 / 1'),
 r7('Sunil Chauhan','Noida Sector 18',['31% of today’s target','~Weekly incentive locked',2],'!₹2.8 K / ₹9.0 K','~₹800 / ₹1.6 K','!3 / 8','0 / 1','!1 / 3','0 / 1'),
 r7('Vikas Kapoor','Rohini',['38% of today’s target','Partnr GMV ₹7 K of ₹27 K',1],'!₹4.2 K / ₹11 K','!₹0 / ₹1.7 K','~4 / 8','0 / 1','2 / 3','1 / 1'),
 r7('Neha Verma','Okhla',['No activity since 11:25','Calls 0 of 11',1],'~₹3.9 K / ₹9.6 K','!₹0 / ₹1.9 K','!2 / 8','0 / 1','2 / 3','0 / 1'),
 r7('Ritu Khan','Okhla',['No activity for 2 h 10 min','~Fair workdays 2 of 7',1],'~₹4.5 K / ₹9.8 K','₹1.2 K / ₹1.8 K','!2 / 8','0 / 1','!1 / 3','0 / 1'),
 r7('Aakash Jain','Noida Sector 63',['Calls 3 of 11','~Offer told to 4 of 22'],'₹5.1 K / ₹9.4 K','No target','5 / 8','0 / 1','2 / 3','0 / 1'),
 r7('Ravi Chauhan','Noida Sector 63',['Safety incident','~7 visits open'],'₹5.6 K / ₹9.9 K','₹1.0 K / ₹1.8 K','5 / 8','1 / 1','!1 / 3','0 / 1')],1040),row(chip('Cohort: All',1),chip('Issues: All',1)),'Done so far today, against today’s target. Red is behind, yellow is slightly behind.'),
 cols(card('Leave requests',table([('SE',34),('Dates',30),('',36)],[[se('Karan Verma','Gurgaon Sector 14'),'12 to 13 Nov',row(btn('Approve'),btn('Reject'),extra='flex-wrap:nowrap;')],[se('Himanshu Yadav','Mayapuri'),'16 Nov',row(btn('Approve'),btn('Reject'),extra='flex-wrap:nowrap;')]]),'','Waiting for your decision',cnt=2),
 card('Roster','<p class="t-body">Days off for this week were uploaded on Sun 8 Nov.</p>'+row(btn('Upload roster'),btn('See days off')),'','Weekly offs for each SE'),7)])

# ---------- BEAT
def bt(i):return tabs([('Live','BeatLive.dc.html'),('Calendar','BeatCalendar.dc.html'),('Visit &amp; call results','BeatResults.dc.html')],i)
def bl(n,s,iss,*v):
    c=r7(n,s,iss)[1] if iss else '<span class="t-small">None</span>'
    return [se(n,s,n=='Neha Verma'),c]+list(v)+[ICW]
def nk(t,k):return num(t,k) if k else cell(t)
def ofc(a,b,lo=.3,hi=.59):return nk(f'{a} / {b}','r' if a/b<lo else 'y' if a/b<hi else '')
def oc(o):return nk(f'{o} / 8','r' if o<4 else 'y' if o==4 else '')
FARD=[('Aarti Rana','Noida Sector 18',['Not checked in','3 priority visits missed',1],0,13,0,8,0,0,'None today'),
 ('Rakesh Yadav','Dwarka',['Absent 3 days, no leave','3 priority visits missed',1],0,12,0,9,0,0,'None today'),
 ('Shalini Sehrawat','Ballabgarh',['Not checked in','2 priority visits missed',1],0,11,0,8,0,0,'None today'),
 ('Neha Verma','Okhla',['No activity since 11:25','2 priority visits missed',1],2,13,0,11,1,2,'11:25'),
 ('Gaurav Mehta','Sahibabad',['Visits 3 of 12','Calls 2 of 10'],3,12,2,10,2,3,'15:20'),
 ('Prateek Jain','Okhla',['Calls 2 of 11','1 priority visit missed'],4,13,2,11,1,1,'15:45'),
 ('Ravi Chauhan','Noida Sector 63',['Safety incident','Calls 1 of 10'],5,12,1,10,2,5,'15:05'),
 ('Ritu Khan','Okhla',['No activity for 2 h 10 min','Calls 0 of 9'],6,12,0,9,2,2,'13:50')]
FAR=[bl(n,p,i,num(f'{v} / {a}','r' if v/a<.3 else 'y'),ofc(c,q),nk(f'{r} / 3','r' if r<2 and 'priority' in str(i) else ''),(oc(o) if v else cell('0 / 8')),t) for n,p,i,v,a,c,q,r,o,t in FARD]
SLID=[('Naveen Bansal','Dwarka',7,13,3,11,3,5,'15:40'),('Aakash Jain','Noida Sector 63',7,12,3,11,2,5,'15:52'),('Faisal Malik','Sahibabad',7,13,5,13,3,6,'15:35'),('Sunil Chauhan','Noida Sector 18',7,12,3,9,2,3,'15:48'),('Vikas Kapoor','Rohini',6,12,3,9,2,4,'15:30'),
 ('Karan Verma','Gurgaon Sector 14',4,12,3,8,2,5,'15:41'),('Himanshu Yadav','Mayapuri',5,12,2,8,3,5,'15:26'),('Manoj Kapoor','Gurgaon Sector 14',5,12,4,8,2,6,'15:55'),('Arif Kaushik','Rohini',4,12,4,9,3,6,'15:50'),('Sachin Verma','Shahdara',3,12,4,9,2,4,'15:12'),('Arun Das','Okhla',5,12,3,8,3,5,'15:44'),('Mohit Saini','Okhla',4,11,3,8,2,6,'15:37'),('Pooja Nair','Okhla',5,12,5,9,3,6,'15:57'),
 ('Nitin Arora','Shahdara',4,12,2,8,2,4,'15:18'),('Rahul Tomar','Ballabgarh',5,13,3,9,2,5,'15:33'),('Deepa Nair','Mayapuri',4,11,3,8,3,5,'15:46'),('Sanjay Rathi','Sonipat',5,12,2,9,2,5,'15:29'),('Kunal Sethi','Noida Sector 63',4,12,4,8,2,6,'15:51'),('Anita Rawal','Dwarka',4,11,2,8,2,4,'15:22'),('Varun Bisht','Gurgaon Sector 14',5,12,3,9,3,5,'15:49'),('Imtiaz Khan','Noida Sector 18',4,12,3,8,2,5,'15:38')]
assert len(FARD)==8 and len(SLID)==21
for x in SLID:assert .3<=(x[2]+x[4])/(x[3]+x[5])<.59 and (x[2]/x[3]<.604 or x[4]/x[5]<.592),x
for x in FARD:assert (x[3]+x[5])/(x[4]+x[6])<.3,x
def sli(x):
    n,p,v,a,c,q,r,o,t=x;vi=v/a;ci=c/q;ch=[f'{w} {d} of {g}' for w,d,g,z in (('Visits',v,a,vi),('Calls',c,q,ci)) if z<.3]
    if not ch:ch=['~'+(f'Visits {v} of {a}' if vi<ci else f'Calls {c} of {q}')]
    return bl(n,p,ch,ofc(v,a),ofc(c,q),cell(f'{r} / 3'),oc(o),t)
SLI=[sli(x) for x in sorted(SLID,key=lambda x:(x[2]+x[4])/(x[3]+x[5]))]
def acts(*b):return f'<span class="ds-acts">{"".join(b)}</span>'
XTRA=card('Extra calls today','<div class="wf-row wf-sb" style="gap:var(--space-16)">'+two('No Partnr this month','Ordered in the last 30 days. Sent to 4 SEs.')+'<span class="t-body"><b class="t-body-strong">8 of 20</b> called, 3 orders</span></div><div class="ds-grid-12">'+''.join(f'<div class="ds-tile" style="grid-column:span 3;align-items:flex-start"><span>{n}</span><b>{c} called, {o}</b></div>' for n,c,o in [('Vikas Gupta','4 of 5','2 orders'),('Harpreet Rawat','3 of 5','1 order'),('Faisal Malik','1 of 5','no orders'),('Naveen Bansal','0 of 5','no orders')])+'</div>',btn('Add extra calls',0,'BeatExtra.dc.html'),'On top of today’s plan, which stays the same')
LIVEB=[head('Beat Plans','Today’s visits and calls for every SE.',FLC),bt(0),
 grid([kpi('Visits done','248','533',47,'y','Due by now: 322',m=60.4,icon='pin'),kpi('Calls done','164','402',41,'y','Due by now: 238',m=59.2,icon='phone'),stat('SEs behind','29','Far behind 8, slightly behind 21',of='48')],240),
 XTRA,
 card('Today by SE',table([('SE',20),('Issues',22),('Visits',9),('Calls',9),('Priority visits',11),('Orders',8),('Last activity',12),('',9)],[
 grp('Far behind','r',8),*FAR,
 grp('Slightly behind','y',21),*SLI,
 grp('On schedule','g',17,'4 have an issue',0)],1040),row(chip('Cohort: All',1),chip('Issues: All',1),seg([('List',1,''),('Map',0,'')])),'Weakest first. SEs on leave (2) are not listed.')]
page('BeatLive','Beat Plans, live','Beat Plans',LIVEB)
# ---- calendar data: store -> [(SE, visits, calls)] for Wed 11 Nov
STO=[('Okhla',[('Neha Verma',13,10),('Prateek Jain',13,10),('Ritu Khan',12,10),('Arun Das',12,8),('Kavita Rao',11,8),('Farah Ali',11,8),('Mohit Saini',11,8),('Pooja Nair',12,9),('Sameer Gill',10,8)]),
('Dwarka',[(0,12,9),(0,13,10),(0,11,8),(0,10,8)]),('Gurgaon Sector 14',[(0,12,10),(0,12,8),(0,12,9),(0,10,8)]),('Noida Sector 18',[(0,13,8),(0,12,10),(0,12,8),(0,10,7)]),('Noida Sector 63',[(0,12,10),(0,12,10),(0,12,8)]),('Rohini',[(0,12,10),(0,12,9),(0,10,7)]),('Sahibabad',[(0,13,10),(0,13,13),(0,12,10)]),('Sonipat',[(0,12,10),(0,12,9),(0,10,7)]),('Ballabgarh',[(0,11,8),(0,13,10)]),('Faridabad Sector 15',[(0,11,8),(0,10,7)]),('Janakpuri',[(0,11,8),(0,10,8)]),('Karol Bagh',[(0,10,7),(0,11,8)]),('Laxmi Nagar',[(0,11,7),(0,10,8)]),('Mayapuri',[(0,12,8),(0,11,8)]),('Shahdara',[(0,12,8),(0,12,10)]),('Vasant Kunj',[(0,10,7)])]
assert len(STO)==16 and sum(len(a) for _,a in STO)==48
TV=sum(x[1] for _,a in STO for x in a);TC=sum(x[2] for _,a in STO for x in a)
MIX=[('Reactivation','No order in the last 60 days',40,30),('Due to reorder','Usually orders by now, but has not',30,35),('First order','Never ordered',15,20),('Partnr','Orders, but no Partnr products this month',15,15)]
assert sum(m[2] for m in MIX)==100==sum(m[3] for m in MIX)
def mixsheet(day,mix,tot,who_,bk,nm):
    rc=[round(tot*m[2]/100) for m in mix];rc[0]+=tot-sum(rc)
    mixr=''.join(f'<div class="wf-stack" style="gap:var(--space-8);padding:var(--space-12) 0;border-bottom:1px solid var(--color-border-subtle)"><div class="wf-row" style="flex-wrap:nowrap"><div style="flex:1">{two(a,b)}</div>{icb("minus","Less "+a,"",0)}<input class="ds-input" style="width:calc(2 * var(--size-control));text-align:center" value="{p}%" aria-label="{a} share">{icb("plus","More "+a,"",0)}</div>{bar(p)}<span class="t-small">About {c} calls. The system suggests {q}%.</span></div>' for (a,b,p,q),c in zip(mix,rc))
    body=f'<div class="wf-row" style="gap:var(--space-16)">{field("Applies to",who_)}{field("Day",day)}</div>'+sec('Split of calls',f'{mixr}<div class="wf-row wf-sb"><span class="t-body-strong">Total</span><span class="n-row">100%</span></div>')+note('For this day and these SEs only. Everyone else keeps the system mix. Follow-ups promised on calls go in first, then call changes and focus, then this mix. Visits do not change.')+inp('Name',nm or 'Call mix, 12 Nov')
    foot='<span class="note">No approval needed; the VP is notified.</span>'+(bigbtn('Remove call mix',0,bk+'.dc.html') if nm else '')+bigbtn('Save' if nm else 'Apply to calls',1,bk+'.dc.html')
    return sheet('Edit call mix' if nm else 'Call mix','How the system divides each SE’s calls',body,foot,bk)
SYS=[(a,c,q,q) for a,c,p,q in MIX]
MIX2=[(a,c,n,q) for (a,c,p,q),n in zip(MIX,(20,30,40,10))];assert sum(m[2] for m in MIX2)==100
mxt=lambda m:'Call mix: '+', '.join(f'{a} {p}%' for a,_,p,_ in m)
NV=[('10:00','Raja Auto Service',1),('10:35','Bajrang Motor Garage',0),('11:10','Lucky Bike Care',0),('11:45','Gupta Auto Works',0),('12:15','Singh Bike Point',0),('12:50','Hanuman Garage',0),('14:00','Classic Bike Point',0),('14:30','Yadav Bike Point',0),('15:05','Shiv Auto Parts',0),('15:40','Metro Two Wheeler',0),('16:15','Jain Motors',0),('16:50','Om Sai Garage',0),('17:25','New Delhi Bikes',0)]
NC=['City Two Wheeler','New India Motors','Khan Auto','Star Bike Repair','Balaji Spares','Friends Garage','Royal Motors','Ganesh Auto','Sharma Two Wheeler','Verma Cycles']
assert len(NV)==13 and len(NC)==10
FILL={'Dwarka':['Rakesh Yadav','Naveen Bansal','Anita Rawal','Tarun Sethi'],'Gurgaon Sector 14':['Karan Verma','Manoj Kapoor','Varun Bisht','Faisal Chauhan'],'Noida Sector 18':['Aarti Rana','Sunil Chauhan','Imtiaz Khan','Lokesh Negi'],'Noida Sector 63':['Ravi Chauhan','Aakash Jain','Kunal Sethi'],'Rohini':['Vikas Kapoor','Arif Kaushik','Meena Joshi'],'Sahibabad':['Gaurav Mehta','Faisal Malik','Vikas Gupta'],'Sonipat':['Sanjay Rathi','Gurpreet Kumar','Ashok Dahiya'],'Ballabgarh':['Shalini Sehrawat','Rahul Tomar'],'Faridabad Sector 15':['Harpreet Rawat','Dinesh Bhati'],'Janakpuri':['Rohit Malhotra','Seema Gupta'],'Karol Bagh':['Amit Saxena','Yusuf Ansari'],'Laxmi Nagar':['Pankaj Tyagi','Ravina Paul'],'Mayapuri':['Himanshu Yadav','Deepa Nair'],'Shahdara':['Sachin Verma','Nitin Arora'],'Vasant Kunj':['Omkar Thakur']}
AL=[(x or FILL[s][i],s,v,c) for s,a in STO for i,(x,v,c) in enumerate(a)]
assert len({a[0] for a in AL})==48 and not {x[0] for x in FARD+SLID}-{a[0] for a in AL}
RN=random.Random(11)
def fit(vals,total,lo,hi):
    vals=list(vals)
    while sum(vals)!=total:
        i=RN.randrange(len(vals));d=1 if sum(vals)<total else -1
        if lo<=vals[i]+d<=hi:vals[i]+=d
    return vals
WB=['Neha Verma','Prateek Jain','Sunil Chauhan','Ritu Khan','Aakash Jain','Naveen Bansal','Karan Verma','Sachin Verma','Vikas Kapoor','Rahul Tomar']
FO=['Vikas Kapoor','Rahul Tomar','Arif Kaushik','Lokesh Negi','Deepa Nair','Nitin Arora','Gurpreet Kumar']
assert len(set(WB)&set(FO))==2 and not (set(WB)|set(FO))-{a[0] for a in AL}
M1=['Aarti Rana','Gaurav Mehta','Faisal Malik','Arun Das','Pooja Nair','Rakesh Yadav','Manoj Kapoor','Varun Bisht']
M2=['Imtiaz Khan','Kunal Sethi','Meena Joshi','Himanshu Yadav','Nitin Arora']
assert len(set(M1+M2))==13 and not set(M1+M2)-{a[0] for a in AL} and not set(M1+M2)&set(WB)
mtot=lambda g:sum(a[3] for a in AL if a[0] in g)
def kt(n,v):
    a=(RN.randint(0,3),RN.randint(0,2),RN.randint(0,3),RN.randint(1,4))
    if v and n=='Neha Verma':a=(2,2,3,4)
    elif v and n in FO:a=(a[0]%2,3+a[1]%2,a[2]%3,a[3])
    return f'<span class="ds-tags">'+''.join(tag(f'{t}: {x}',k,0) for x,t,k in zip(a,['Reactivation','First order','Partnr switch','Priority'],'nnnn') if x)+'</span>'
def arr(l,s,h):return icb(s,l,h+'.dc.html' if h else '',0)
def sw(i):return seg([('Day',i==0,'BeatCalToday.dc.html'),('Week',i==1,'BeatCalWeek.dc.html'),('Month',i==2,'BeatCalendar.dc.html')])
def two_b(a,b,c):return [bigbtn('Call mix',0,c+'.dc.html'),bigbtn('Change calls',0,b+'.dc.html'),bigbtn('Set focus',1,a+'.dc.html')]
CPB=two_b('BeatFocus','BeatChange','BeatConfigNext')
def cal(i,t,p,n,body,side=None,k=0):  # the Calendar tab
    side=CPB if side is None else side
    return [head('Beat Plans','Plans for the coming days, and what you changed.',FLC),bt(1),row(row(arr('Previous','left',p),f'<h2 class="t-heading-l" style="min-width:calc(4 * var(--size-control));text-align:center">{t}</h2>',arr('Next','right',n),extra='flex-wrap:nowrap;'),row(sw(i),*([('<span class="ds-pipe"></span>')] if side else []),*side),j='space-between',gap=12)]+body
# day -> what the CM changed
CHG={4:[('Top customers','Extra calls, 5 SEs')],5:[('Welcome back offer','Calls, 8 SEs')],6:[('Brake shoe clearance','Focus, all SEs')],9:[('30-day reminder','Calls, 12 SEs')],10:[('Partnr push','Focus, 11 SEs'),('No Partnr this month','Extra calls, 4 SEs')],11:[('First orders day','Focus, 7 SEs'),('60-day win-back','Calls, 10 SEs'),('Call mix','Calls, 13 SEs')]}
def chl(c,edit=1):  # "Your changes" on a day
    if not c:return card('Your changes','<div class="ds-empty"><span class="ds-empty__icon">'+ic('calendar')+'</span><h4>No changes for this day</h4><p>The system’s plan runs as it is. Use Call mix, Change calls or Set focus to change it.</p></div>')
    return card('Your changes',table([('Change',36),('What it changes',17),('For',20),('' if edit else 'What came of it',27)],c))
CS='The system plans the next 14 days. Days you changed show what you changed, in blue.'
LK={9:'BeatCalDone',10:'BeatCalToday',11:'BeatCalDay',12:'BeatCalNext'}
def mc(d):
    if not d:return '<div class="ds-cal__empty"></div>'
    off=d%7==1;unpl=d>24
    st=mu('Weekly off') if off else tag('Done','g') if d<10 else tag('Today','b') if d==10 else tag('Upcoming') if not unpl else mu('Not planned yet')
    cls='ds-cal__day'+(' is-today' if d==10 else '')+(' is-off' if off or unpl else '')
    e=f'a class="{cls}" href="{LK[d]}.dc.html"' if d in LK else f'div class="{cls}"'
    return f'<{e}><div class="ds-cal__top"><span class="ds-cal__num">{d}</span>{st}</div>'+''.join(f'<span class="ds-tag ds-tag--line ds-tag--info">{a}: {b}</span>' for a,b in CHG.get(d,[]))+f'</{e.split()[0]}>'
MON='<div class="ds-cal">'+''.join(f'<div class="ds-cal__dow">{x}</div>' for x in ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])+''.join(mc(d) for d in [0]*6+list(range(1,31)))+'</div>'
page('BeatCalendar','Beat Plans, calendar, month','Beat Plans',cal(2,'November 2026','','',[card('Month plan',MON,'',CS)]))
WK=[(9,'Mon','Completed plan',tag('Done','g')),(10,'Tue','533 visits, 402 calls, 46 SEs',tag('Today','b')),(11,'Wed',f'{TV} visits, {TC} calls, 48 SEs',tag('Upcoming')),(12,'Thu','526 visits, 398 calls, 47 SEs',tag('Upcoming')),(13,'Fri','531 visits, 400 calls, 47 SEs',tag('Upcoming')),(14,'Sat','524 visits, 396 calls, 48 SEs',tag('Upcoming')),(15,'Sun','Weekly off',tag('Weekly off'))]
def wr(d,n,t,g):
    nm=f'<a class="t-body-strong" href="{LK[d]}.dc.html">{n}, {d} Nov</a>' if d in LK else f'<span class="t-body-strong">{n}, {d} Nov</span>'
    return [nm,t,'<span class="ds-tags" style="flex-wrap:wrap">'+''.join(tag(f'{a}: {b}','b',0) for a,b in CHG.get(d,[]))+'</span>' if d in CHG else '<span class="t-small">None</span>',g]
page('BeatCalWeek','Beat Plans, calendar, week','Beat Plans',cal(1,'9 to 15 Nov','','',[card('Week plan',table([('Day',16),('Plan',30),('You changed',38),('Status',16)],[wr(*x) for x in WK]),'',CS)]))
# day views
def yc(n):return '<span class="ds-tags">'+''.join(tag(t,'b',0) for t,g in (('Focus',FO),('Calls',WB),('Mix',M1+M2)) if n in g)+'</span>' if n in WB+FO+M1+M2 else '<span class="t-small">None</span>'
def dt(rows,last,link=0,ch=0):return table([('SE',28),('Visits',8),('Calls',8)]+([('You changed',16)] if ch else [])+[(last,40)],[[se(n,s,0) if not (link and n=='Neha Verma') else se(f'<a href="BeatCalSE.dc.html">{n}</a>',s),f'{v}',f'{c}']+([yc(n)] if ch else [])+[k] for n,s,v,c,k in rows])
srt=lambda r:sorted(r,key=lambda x:-x[2])
D11=srt([(n,s,v,c,kt(n,v)) for n,s,v,c in AL])
C11=[[two('First orders day','Focus, daily incentive: 2 first orders, earn ₹200'),'Visits and calls','Green cohort, 7 SEs',acts(btn('Edit',0,'BeatEdit.dc.html'),btn('Remove'))],[two('60-day win-back','Call change: no order in 60 days, 2 or more orders'),'80% of calls','10 SEs',acts(btn('Edit',0,'BeatChangeEdit.dc.html'),btn('Remove'))],
 [two('More reactivation',mxt(MIX)),'Split of calls','8 SEs',acts(btn('Edit',0,'BeatConfig.dc.html'),btn('Remove'))],[two('More first orders',mxt(MIX2)),'Split of calls','5 SEs',acts(btn('Edit',0,'BeatConfigSet2.dc.html'),btn('Remove'))]]
def day11(rows):return cal(0,'Wed, 11 Nov','BeatCalToday','BeatCalNext',[chl(C11),card('Plans by SE',dt(rows,'Key targets',1,1),'',f'Visits {TV} and calls {TC}, for 48 SEs')],two_b('BeatEdit','BeatChangeEdit','BeatConfig'))
page('BeatCalDay','Beat Plans, calendar, a day with changes','Beat Plans',day11(D11))
BACK11=day11(D11[:13])
def cp(f,t,s):page(f,t,'Beat Plans',BACK11+[s])
KN={x[0]:(x[4],x[6]) for x in FARD};KN.update({x[0]:(x[3],x[5]) for x in SLID})
LV=('Tarun Sethi','Seema Gupta');OT=[a for a in AL if a[0] not in KN and a[0] not in LV];assert len(OT)==17
ov=fit([12]*17,533-sum(v for v,_ in KN.values()),10,14);oc2=fit([8]*17,402-sum(c for _,c in KN.values()),6,13)
KN.update({a[0]:(v,c) for a,v,c in zip(OT,ov,oc2)})
D10=srt([(n,s,*KN[n],kt(n,0)) for n,s,_,_ in AL if n not in LV])
assert sum(x[2] for x in D10)==533 and sum(x[3] for x in D10)==402
page('BeatCalToday','Beat Plans, calendar, today','Beat Plans',cal(0,'Tue, 10 Nov','BeatCalDone','BeatCalDay',[chl([[two('Partnr push','Focus, daily incentive'),'Visits and calls','Orange cohort, 11 SEs','<b class="t-body-strong">4 of 11</b> SEs reached it so far'],[two('No Partnr this month','Extra calls: ordered in the last 30 days'),'20 extra calls','4 SEs','<b class="t-body-strong">8 of 20</b> called, 3 orders']],0),card('Plans by SE',dt(D10,'Key targets'),'','Visits 533 and calls 402, for 46 SEs. On leave: 2.')],[mu('Today’s plan is locked'),bigbtn('Add extra calls',0,'BeatExtra.dc.html')]))
AM=[a for a in AL if a[0]!='Rakesh Yadav']
dv=fit([RN.randint(8,12) for _ in AM],461,6,13);dc=fit([RN.randint(5,10) for _ in AM],352,4,11);do=[RN.randint(3,9) for _ in AM]
D9=srt([(n,s,v,c,f'{o}') for (n,s,_,_),v,c,o in zip(AM,dv,dc,do)])
page('BeatCalDone','Beat Plans, calendar, a past day','Beat Plans',cal(0,'Mon, 9 Nov','','BeatCalToday',[chl([[two('30-day reminder','Call change: last order 30 to 60 days ago'),'80% of calls','12 SEs','<b class="t-body-strong">71 of 96</b> called, 14 orders']],0),card('What each SE did',dt(D9,'Orders'),'','SEs who worked: 47. Absent: 1.')],[mu('Completed, read only')]))
AN=[a for a in AL if a[0]!='Omkar Thakur']
nv=fit([a[2] for a in AN],526,9,14);nc=fit([a[3] for a in AN],398,6,13)
D12=srt([(n,s,v,c,kt(n,0)) for (n,s,_,_),v,c in zip(AN,nv,nc)])
def day12(rows):return cal(0,'Thu, 12 Nov','BeatCalDay','',[chl([]),card('Plans by SE',dt(rows,'Key targets'),'','Visits 526 and calls 398, for 47 SEs. On leave: 1.')])
page('BeatCalNext','Beat Plans, calendar, a day with no changes','Beat Plans',day12(D12))
BACK12=day12(D12[:15])
# one SE's day: visits and calls as tables
GO=['Repeat order','Partnr brand switch','Reactivation','Repeat order','First order','Partnr brand switch','Repeat order','New product line','Reactivation','Partnr brand switch','Repeat order','First order','Introduction']
TO=['2,170','2,730','3,170','2,690','1,540','3,600','2,090','2,100','2,670','3,430','2,100','1,610','1,500']
LA=['6 days ago','12 days ago','68 days ago','5 days ago','Never','9 days ago','27 days ago','4 days ago','74 days ago','20 days ago','3 days ago','Never','Never']
assert GO.count('Reactivation')==2==GO.count('First order') and GO.count('Partnr brand switch')==3
PR={0,4,6,9}
VR=table([('Time',12),('Place',48),('Target order',18),('Goal',22)],[[t,'<div class="ds-cell-2"><span class="ds-tags"><b class="t-body-strong">'+x+'</b>'+(tag('Priority','y') if i in PR else '')+(tag('Promised','b') if pm else '')+'</span><small>'+('Never visited' if LA[i]=='Never' else 'Last visited '+LA[i])+'</small></div>','₹'+TO[i],tag(GO[i],'n',0)] for i,(t,x,pm) in enumerate(NV)])
CT=['10:20','10:55','11:30','12:35','13:30','14:50','15:25','16:00','17:10','17:45']
CD=['64','71','62','80','66','93','75','69','24','19'];CO=['1,850','2,200','1,640','2,480','1,900','2,750','1,720','2,060','2,300','1,980']
CA=table([('Time',12),('Place',48),('Purpose',20),('Typical order',20)],[[t,two(NC[i],'Last called '+CD[i]+' days ago'),tag('Win-back' if i<8 else 'Reorder','n',0),'₹'+CO[i]] for i,t in enumerate(CT)])
def seday(f,t,k,txt,tb):
    cp(f,t,sheet('Neha Verma, Wed 11 Nov','Okhla',row(seg([('Visits',k==0,'BeatCalSE.dc.html'),('Calls',k==1,'BeatCalCalls.dc.html')]),bigbtn('Change calls',0,'BeatChangeSE.dc.html'),j='space-between')+note(txt)+f'<div class="ds-card">{tb}</div>','','BeatCalDay'))
seday('BeatCalSE','Beat Plans, one SE’s visits',0,'You have not changed these visits. Priority visits (a follow-up, reorder or first order is due): 4.',VR)
seday('BeatCalCalls','Beat Plans, one SE’s calls',1,'<b>Your call change: 60-day win-back.</b> It chose 8 of these 10 calls. The system chose the other 2.',CA)
# set focus
def foc(f,t,k,body,cta=1,m=0):  # m: 0 new change on Thu 12, 1 one SE on Wed 11, 2 edit on Wed 11
    p='BeatFocusSE' if m==1 else 'BeatFocus';back=['BeatCalNext','BeatCalSE','BeatCalDay'][m]
    tb='' if m==2 else '<div>'+seg([(n,k==i,p+x+'.dc.html') for i,(n,x) in enumerate([('Incentives',''),('Offers','Offer'),('Custom','Custom')])])+'</div>'
    foot=('<span class="note">No approval needed; the VP is notified.</span>'+(bigbtn('Remove focus',0,back+'.dc.html') if m==2 else '')+bigbtn('Save' if m==2 else 'Apply to plan',1,back+'.dc.html')) if cta else ''
    s=sheet('Edit focus' if m==2 else 'Set focus','A wider direction for the day’s visits and calls',tb+field('Day','Thursday, 12 November' if not m else 'Wednesday, 11 November')+body,foot,back)
    page(f,t,'Beat Plans',(BACK11 if m else BACK12)+[s])
def lab(t):return f'<span class="ds-label">{t}</span>'
def forwho(w):return sec('For',kv(('Who',w),('Set by','The incentive')))
foc('BeatFocus','Set focus, incentives',0,'<div class="ds-field">'+lab('Daily incentives for this day')+choices([('Chain kit day','Sell 5 chain kits, earn ₹250',1,'')])+'</div>'+row(btn('Create a daily incentive',0,'Targets.dc.html'))+forwho('Orange cohort, 11 SEs')+note('Customers who buy chain kits go first, in both visits and calls, for these 11 SEs.'))
OFL=[('Welcome back','₹50 off ₹1,000. For customers with no order in 30 days. Ends 15 Nov.',0,''),('First order','₹100 off the first order. For customers who never ordered. Ends 30 Nov.',0,''),('Brake shoe clearance','20% off, while stock lasts. For all active customers. Ends 20 Nov.',1,'')]
foc('BeatFocusOffer','Set focus, offers',1,field('For','All 47 SEs with a plan')+'<div class="ds-field">'+lab('Live offers')+choices(OFL)+'</div>'+note('Active customers who buy brake parts go first, in both visits and calls. SEs see the offer on each customer.'))
foc('BeatFocusCustom','Set focus, custom',2,field('For','Okhla dark store, 9 SEs')+field('Product or category','Brake parts')+field('Customer type','Regular customers')+area('Note for SEs','Ask what they need for winter servicing')+note('Customers who match both choices go first, in both visits and calls, for these 9 SEs.'))
foc('BeatEdit','Edit a change, incentive',0,'<div class="ds-field">'+lab('Daily incentives for this day')+choices([('First orders day','2 first orders, earn ₹200',1,''),('Spare parts day','₹8,000 of spare parts, earn ₹250',0,'Pending approval')])+'</div>'+forwho('Green cohort, 7 SEs')+note('Customers who never ordered go first, in both visits and calls, for these 7 SEs.'),1,2)
def who(a):return [[se(n,p),x,y] for n,p,x,y in a]
P12=[(n,p,str(c),f'{round(c*.8)} of {round(c*.8)+q} matching') for (n,p,v,c,_),q in zip([x for x in D12 if x[1]=='Okhla'][:6],[5,3,7,4,6,2])]
M12=sum(int(x[3].split()[2]) for x in P12)
page('BeatConfig','Edit a call mix, first set','Beat Plans',BACK11+[mixsheet('Wednesday, 11 November',MIX,mtot(M1),'8 SEs selected','BeatCalDay','More reactivation')])
page('BeatConfigSet2','Edit a call mix, second set','Beat Plans',BACK11+[mixsheet('Wednesday, 11 November',MIX2,mtot(M2),'5 SEs selected','BeatCalDay','More first orders')])
page('BeatConfigNext','Call mix','Beat Plans',BACK12+[mixsheet('Thursday, 12 November',SYS,398,'All 47 SEs','BeatCalNext','')])
def custsec(last,n,cust,match):return sec('Which customers?',f'<div class="wf-row" style="gap:var(--space-16)">{field("Last order",last)}{field("Orders so far",n)}{field("Buys",cust)}</div>'+row(btn('Add another filter'),tag(f'Customers who match: {match}','b',0),gap=12))
def chc(f,t,edit,day,last,n,cust,ses,match,name,warn,ppl,bk,bg):
    k=sum(int(x[2]) for x in ppl)
    body=field('Day',day)+custsec(last,n,cust,match)+sec('Which SEs?',f'<div class="wf-row" style="gap:var(--space-16)">{field("SEs",ses)}{field("Share of each SE’s calls","80%")}</div>'+mu('The rest stays with the system’s own plan.'))+warn+inp('Name',name)+sec(f'What changes: {sum(int(x[3].split()[0]) for x in ppl)} of {k} calls',table([('SE',50),('Calls',14),('From your list',36)],who(ppl)))
    foot='<span class="note">No approval needed; the VP is notified.</span>'+(bigbtn('Remove call change',0,bk+'.dc.html') if edit else '')+bigbtn('Save' if edit else 'Apply to calls',1,bk+'.dc.html')
    page(f,t,'Beat Plans',bg+[sheet('Edit call change' if edit else 'Change calls','A specific change for one or more SEs. Visits stay as planned.',body,foot,bk)])
chc('BeatChange','Change calls',0,'Thursday, 12 November','Over 45 days ago','Any','Brake parts','6 SEs selected',M12,'Brake parts push','',P12,'BeatCalNext',BACK12)
CN={x[0]:x[3] for x in AL}
P11=[(n,p,str(CN[n]),f'{round(CN[n]*.8)} of {m} matching') for n,p,m in [('Neha Verma','Okhla',24),('Prateek Jain','Okhla',19),('Vikas Kapoor','Rohini',27),('Sunil Chauhan','Noida Sector 18',22),('Ritu Khan','Okhla',21),('Aakash Jain','Noida Sector 63',18),('Naveen Bansal','Dwarka',23),('Karan Verma','Gurgaon Sector 14',20),('Sachin Verma','Shahdara',22),('Rahul Tomar','Ballabgarh',18)]]
assert {x[0] for x in P11}==set(WB)
chc('BeatChangeEdit','Edit a call change',1,'Wednesday, 11 November','Over 60 days ago','2 or more','Anything','10 SEs selected',214,'60-day win-back',note('<b>2 of these 10 SEs have a focus on this day: First orders day.</b> This change decides 80% of their calls. The focus still shapes their visits and other calls. <a href="BeatEdit.dc.html" class="t-body-strong" style="color:var(--color-text-brand)">See focus</a>',1),P11,'BeatCalDay',BACK11)
chc('BeatChangeSE','Change calls for one SE',0,'Wednesday, 11 November','Over 45 days ago','Any','Brake parts','Neha Verma',11,'Brake parts for Neha',note('<b>Neha is already in a call change on this day: 60-day win-back.</b> Applying this replaces it for Neha only.',1),[('Neha Verma','Okhla','10','8 of 11 matching')],'BeatCalSE',BACK11)
# extra calls today: a side sheet over Live (forms live in sheets, not inline in cards)
XS=[(n,p,'5',f'5 of {m} matching') for n,p,m in [('Sachin Verma','Shahdara',17),('Manoj Kapoor','Gurgaon Sector 14',15),('Karan Verma','Gurgaon Sector 14',18),('Arun Das','Okhla',14),('Pooja Nair','Okhla',16),('Mohit Saini','Okhla',16)]]
page('BeatExtra','Beat Plans, send extra calls today','Beat Plans',LIVEB+[sheet('Add extra calls','On top of today’s plan, which stays the same',
 custsec('Under 30 days ago','2 or more','Partnr: not this month',96)+sec('Which SEs?',f'<div class="wf-row" style="gap:var(--space-16)">{field("SEs","6 of 48 selected")}{field("Calls for each SE","5")}</div>'+mu('Each SE gets only their own customers, and none already in today’s plan.'))+sec('Who gets them: 30 extra calls, 5 for each SE',table([('SE',50),('Calls',14),('Customers',36)],who(XS))),
 '<span class="note">No approval needed; the VP is notified.</span>'+bigbtn('Send 30 extra calls',1,'BeatLive.dc.html'),'BeatLive')])
page('BeatResults','Beat Plans, results','Beat Plans',[head('Beat Plans','How visits and calls went, and who to coach.',FLC,seg([('Today',0,''),('This week',1,'')])),bt(2),
 grid([stat('Product pitched','63%','Of visits and calls',icon='package'),stat('Order asked for','41%','Of visits and calls',icon='cart'),stat('Customer app opened','35%','Of visits',icon='phone'),stat('Ended in an order','28%','Of visits and calls',icon='check')],200),
 cols(card('Who to coach',table([('SE',26),('Pitched',14),('Asked for order',17),('App opened',15),('Talk about',28)],[
 [se('Neha Verma','Okhla',1),'5 of 11',num('2 of 11','r'),num('1 of 11','r'),'Rarely asks for the order'],
 [se('Ritu Khan','Okhla'),'14 of 22',num('5 of 22','r'),'9 of 22','Asks only when the customer starts'],
 [se('Aakash Jain','Noida Sector 63'),num('6 of 24','r'),'11 of 24','8 of 24','Visits without pitching a product'],
 [se('Naveen Bansal','Dwarka'),'16 of 23','12 of 23',num('3 of 23','r'),'App opened for only a second or two'],
 [se('Sachin Verma','Shahdara'),'12 of 21','9 of 21','7 of 21','Never asks why they stopped ordering']],hi=0)+row(btn('Show all 48')),chip('Pattern: All'),'SEs with the clearest patterns this week'),
 card('Neha: visits behind this',table([('Customer',46),('What was missed',54)],[[two('Gupta Auto Works','Today, 10:20'),'Order not asked for'],[two('Raja Auto Service','Mon, 14:10'),'Order not asked for, app not opened'],[two('Hanuman Garage','Mon, 12:45'),'No product pitched']])+row(btn('Play recording'),btn('Send coaching note')),'','Example visits for the selected SE'),7),
 card('Past plan changes',table([('Change',30),('What it changed',14),('Day',12),('For',10),('What came of it',22),('',12)],[
  [two('<a href="BeatCalDone.dc.html">30-day reminder</a>','Call change: last order 30 to 60 days ago'),'80% of calls','Mon 9 Nov','12 SEs','<b class="t-body-strong">71 of 96</b> called, 14 orders',btn('Use again',0,'BeatChange.dc.html')],
  [two('Brake shoe clearance','Focus, offer'),'Visits and calls','Fri 6 Nov','All SEs','Orders with the offer: 31',btn('Use again',0,'BeatFocusOffer.dc.html')],
  [two('Welcome back offer','Call change: inactive, 2 or more orders'),'50% of calls','Thu 5 Nov','8 SEs','<b class="t-body-strong">33 of 40</b> called, 6 orders',btn('Use again',0,'BeatChange.dc.html')],
  [two('Top customers','Extra calls: 10 or more orders, none this week'),'25 extra calls','Wed 4 Nov','5 SEs','<b class="t-body-strong">19 of 25</b> called, 8 orders',btn('Use again',0,'BeatExtra.dc.html')]]),'','What you changed and what came of it. Open a change to see its day.')])

# ---------- SALES
def chg(v,good):return f'<span class="ds-change ds-change--{"good" if good else "bad"}"><svg viewBox="0 0 12 12"><path d="{"M3 9 9 3M4.5 3H9v4.5" if v[0]=="+" else "M3 3l6 6M9 4.5V9H4.5"}"/></svg>{v}</span> <span class="ds-kpi__vs">vs Oct</span>'
days=[('1',3.1),('2',8.7),('3',8.5),('4',8.9),('5',8.4),('6',8.2),('7',8.2),('8',3.2),('9',5.4),('Today',4.1)]
CH='<div class="ds-cols"><div class="ds-cols__y"><span>₹10 L</span><span>₹7.5 L</span><span>₹5 L</span><span>₹2.5 L</span><span>₹0</span></div><div class="ds-cols__plot">'+''.join(f'<span class="ds-cols__bar" style="height:{v*10:.0f}%"><i style="height:100%;background:var(--color-chart-{2 if v>=6 else 4})"></i></span>' for d,v in days)+'</div><div class="ds-cols__x">'+''.join(f'<span{" class=now" if d=="Today" else ""}>{d}</span>' for d,v in days)+'</div></div><div class="ds-legend"><span><i style="background:var(--color-chart-2)"></i>Reached ₹6.0 L</span><span><i style="background:var(--color-chart-4)"></i>Below ₹6.0 L</span></div>'
page('Sales','Sales','Sales',[head('Sales','Will the cluster hit its targets this month?',FLC,seg([('This week',0,''),('This month',1,'')])),tabs([('My targets',''),('Orders','')],0),
 card('Will I hit my targets?',table([('Target',19),('Done',13),('Month target',14),('Heading for',14),('Needed per day',15),('Status',11),('Last month',14)],[
 ['<b class="t-body-strong">Retail GMV</b>','₹66.7 L','₹1.86 Cr','₹2.00 Cr','₹6.0 L',tag('On track','g'),chg('−2.6%',0)],
 ['<b class="t-body-strong">Partnr GMV</b>','₹11.5 L','₹33.6 L','₹34.5 L','₹1.1 L',tag('On track','g'),chg('−2.4%',0)],
 ['<b class="t-body-strong">New customers</b>','188','529','564','17',tag('On track','g'),chg('−2.1%',0)],
 ['<b class="t-body-strong">Unique customers</b>','1,583','2,454','2,310','44',tag('Behind','r'),chg('−1.1%',0)],
 ['<b class="t-body-strong">Orders</b>','4,022','11,689','12,066','384',tag('On track','g'),chg('+0.9%',1)]],880),'','Days done so far: 10 of 30. Target first; last month is only for reference.'),
 cols(card('Retail GMV by day',CH,'','Retail GMV in lakh a day, against the ₹6.0 L now needed'),
 card('Who can close the gap',table([('SE',50),('Unique customers short',50)],[[se('Sunil Chauhan','Noida Sector 18'),num('26 short','r')],[se('Ritu Khan','Okhla'),num('25 short','r')],[se('Neha Verma','Okhla',1),num('23 short','r')]])+row(btn('See all in My Team',0,'MyTeam.dc.html')),'','For the target that is behind'),7)])

# ---------- HAND-BUILT PAGES
# Customers, Offers, Products, Targets & incentives and SE detail come from the newer
# "Partnr CM dashboard wireframes" folder (merged 25 Dec 2026), re-skinned to the design system.
# They are interactive pages with their own scripts, kept in pages/. Edit them there; this only adds the shell.
for f,t,on in [('Customers','Customers','Customers'),('Offers','Customer offers','Offers'),('Products','Products','Products'),('Targets','Targets &amp; incentives','Targets &amp; incentives'),('SE','SE detail: Neha Verma','My Team')]:
    s_=open(f'{R}/pages/{f}.html').read()
    b_=s_[s_.index('<div id="c"'):];e_=b_.rindex('</div></main></div>');b_=b_[b_.index('>')+1:e_]+b_[e_+19:]  # keep scripts placed after the frame
    page(f,t,on,[re.sub(r'href="(\w+)\.html(?=["#])',r'href="\1.dc.html',b_)])

# ---------- board layout and notes (online version)
ORD=[('Home',['Main','Briefing','Evening']),('Team and field',['MyTeam','SE','BeatLive','BeatExtra','BeatResults','Customers']),('Beat Plans: Calendar tab',['BeatCalendar','BeatCalWeek','BeatCalNext','BeatCalDay','BeatCalToday','BeatCalDone','BeatCalSE','BeatCalCalls']),('Beat Plans: Call mix',['BeatConfigNext','BeatConfig','BeatConfigSet2']),('Beat Plans: Change calls',['BeatChange','BeatChangeEdit','BeatChangeSE']),('Beat Plans: Set focus',['BeatFocus','BeatFocusOffer','BeatFocusCustom','BeatEdit']),('Business',['Sales','Products','Offers']),('Targets and pay',['Targets'])]
NT={'Main':'Order of SEs: safety, then not checked in or inactive, then most issues, then furthest behind target.\nWhatsApp sends one message with all of the SE’s issues.\n\nTo confirm with the client\n• Merging Overview, Action Centre and Nudges into Home is our idea.\n• How many ignored nudges before an SE appears here?',
'Briefing':'Sets today’s agenda. Read out on the group call, so there are no call or message buttons.',
'Evening':'Reviews the day: what each SE missed and why. Same layout as the morning, also for the group call.',
'MyTeam':'No cohort numbers for the CM. The Cohort filter only narrows the list: Orange, Yellow, Blue or Green incentive cohort. It is separate from red, yellow and green performance.\nTo confirm: is the roster uploaded weekly or daily?\nTo confirm: does Orders count all orders, or only those of ₹1,500 or more?',
'BeatExtra':'Opens from “Add extra calls” on Live. Extra calls replace the screenshots CMs send SEs today. Today’s plan does not change. The VP is notified, with no approval.\n\nTo confirm: the client has not seen the extra calls idea yet. Is there a limit per SE per day?',
'BeatConfigNext':'Opens from the Call mix button. Starts from the system mix; the CM changes the percentages for one day, for all SEs or a chosen set. Visits do not change.\n\nIf more than one applies, the order is: call changes first, then the day’s focus, then this mix.\n\nAn SE can have only one mix a day. If a chosen SE already has one, the panel says so and the new mix replaces it for them.\n\nTo confirm: does the mix cover only calls, or visits too? We read the call as calls only. The four types and their percentages are examples.',
'BeatConfig':'Opens from “Edit” in Your changes. Each set of SEs with its own mix is one entry there, the same as a focus or a call change.',
'BeatCalendar':'The second tab. It replaces “Your changes” and the calendar side sheet, so there is one place for coming days.\n\nBlue shows what the CM changed. Unchanged days stay plain.\n\nThe wireframe opens 9, 10, 11 and 12 Nov only.',
'BeatCalNext':'A day the CM has not changed. Call mix, Change calls and Set focus all open for this day.',
'BeatCalDay':'What the CM changed sits above the plans it affects. The “You changed” column shows whether an SE has a focus, a call change or their own call mix. SEs without a label follow the system’s plan.\n\nOnly Neha Verma’s plan opens in the wireframe.',
'BeatCalToday':'Today’s plan is locked. The CM can only add extra calls, the same as on Live.',
'BeatFocus':'Set focus is a wider direction for the day’s visits and calls. Change calls is a specific change for one or more SEs. The CM still cannot add, remove or move a single visit.\n\nLists the daily incentives the CM has created for the chosen day. Only approved ones can be picked. The incentive decides who it is for.',
'BeatFocusCustom':'For days with no matching incentive or offer. The CM picks a theme (product, customer type or both). To choose exactly which customers get called, they use Change calls.',
'BeatChangeSE':'Opens from one SE’s day. For a single SE the CM changes calls; focus is only for wider groups.',
'BeatChange':'A specific change for one or more SEs. Changes calls only, as the client described. Visits stay as planned.\n\nThe CM filters customers, picks the SEs and sets the share of each SE’s calls.',
'BeatChangeEdit':'The yellow note shows only when some of the chosen SEs already have a focus that day. The call change decides their calls and the focus still shapes their visits.',
'BeatResults':'New request: customer app opened, product pitched, order asked for. Percentages here are made up.\n\nPast plan changes moved here from “Your changes”.'}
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
for a,b in [('tokens.css','tokens.css'),('components/base.css','base.css'),('components/components.css','components.css')]:shutil.copy(f'{DS}/{a}',f'{R}/ds/{b}')
if os.path.exists(R+'/pages/pages.css'):shutil.copy(R+'/pages/pages.css',R+'/ds/pages.css')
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
    parts=re.split(r'(<table.*?</table>)',b,flags=re.S)
    return ''.join(p if p.startswith('<table') else p.replace('class="ds-tag ','class="ds-tag ds-tag--line ') for p in parts)
# every number in Geist: wrap digits in text nodes in .ds-num (also for content the page scripts build)
NUMJS=r'''<script>(function(){var R=/[₹+−-]?\d[\d,.:]*(?: ?(?:K|L|Cr)(?![A-Za-z])|%)?/g;function w(n){if(n.nodeType===3){var t=n.nodeValue,p=n.parentNode;if(!p||!/\d/.test(t)||p.closest('.ds-num,svg,script,style,textarea,title'))return;var f=document.createDocumentFragment(),i=0,m;R.lastIndex=0;while((m=R.exec(t))){f.appendChild(document.createTextNode(t.slice(i,m.index)));var s=document.createElement('span');s.className='ds-num';s.textContent=m[0];f.appendChild(s);i=m.index+m[0].length}f.appendChild(document.createTextNode(t.slice(i)));if(/flex|grid/.test(getComputedStyle(p).display)){var g=document.createElement('span');g.appendChild(f);f=g}p.replaceChild(f,n)}else if(n.nodeType===1&&!/^(SCRIPT|STYLE|TEXTAREA|svg)$/i.test(n.tagName)&&!(n.classList&&n.classList.contains('ds-num')))[].slice.call(n.childNodes).forEach(w)}w(document.body);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(w)})}).observe(document.body,{childList:true,subtree:true})})();</script>'''
MH={'BeatConfig':1180,'BeatConfigSet2':1180,'BeatConfigNext':1180,'BeatCalSE':1200,'BeatCalCalls':1000,'BeatChange':1300,'BeatChangeEdit':1400,'BeatChangeSE':1300,'BeatExtra':1300}
FONT='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&amp;family=Poppins:wght@400;500;600&amp;display=swap">'
LINKS=FONT+''.join(f'<link rel="stylesheet" href="ds/{x}">' for x in ['tokens.css','base.css','components.css','wf.css']+(['pages.css'] if os.path.exists(R+'/ds/pages.css') else []))
for f,(t,on,b) in B.items():
    h=H.get(f,1200)
    root=f'<div class="ds-app"'+(f' style="min-height:{MH[f]}px"' if f in MH else '')+f'>{nav(on)}<div class="ds-column">{top({"Briefing":"08:10","Evening":"18:45"}.get(f,"16:00"))}<main class="ds-main"><div class="ds-page" id="c">{post(b)}</div></main></div></div>'
    open(f'{R}/project/{f}.dc.html','w').write(f'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>{t}</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n{LINKS}\n</helmet>\n{root}\n{NUMJS}\n</x-dc>\n<script type="text/x-dc" data-dc-script data-props=\'{{"$preview":{{"width":1440,"height":{h}}}}}\'>\nclass Component extends DCLogic {{\n  renderVals() {{ return {{}}; }}\n}}\n</script>\n</body>\n</html>\n')
    open(f'{R}/prev/{f}.html','w').write(f'<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1"><title>{t}</title>{LINKS}{root}{NUMJS}<script>onload=()=>setTimeout(()=>document.title="H"+document.body.scrollHeight+"W"+document.documentElement.scrollWidth,300)</script>')
