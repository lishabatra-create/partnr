/* Card views (design-system §6.70, 3 Dec 2026): three components, one shell.
   P.cv.se, P.cv.campaign, P.cv.customer all draw the same box (20px padding, 8px radius, 1px hairline, header / body / footer, 16px between parts);
   only the content differs. Each keeps the look the page already had (inner class names are passed in as `cls`). */
(function () {
  const P = window.P; if (!P) return; const esc = P.esc || ((s) => String(s));
  const shell = (type, o, inner) => `<${o.tag || 'article'} class="cv cv-${type} ${o.cls || ''}" ${o.attrs || ''}>${inner}</${o.tag || 'article'}>`;
  const head = (o, hc) => `<header class="cv-h ${hc || ''}">${o.lead || ''}<div class="cv-id ${o.idCls || ''}">${o.title || ''}${o.sub || ''}</div>${o.status || ''}</header>`;
  const body = (h, c) => (h ? `<div class="cv-b ${c || ''}">${h}</div>` : '');
  const foot = (h, c) => (h ? `<footer class="cv-f ${c || ''}"><span class="sp"></span>${h}</footer>` : '');
  P.cv = {
    shell, head, body, foot,
    /* SE card: identity (avatar, name, store · city, cohort) + status pill; sales vs target; activity; one AI line; Call / Send nudge */
    se: (o) => shell('se', o, head(o, 'tmx-h') + body(o.body, 'tmx-bd') + (o.ai || '') + foot(o.ctas, 'tmx-f')),
    /* Campaign card: name + status pill, progress bar, result against target, dates and days left */
    campaign: (o) => shell('campaign', Object.assign({ tag: 'a' }, o), head(o, 'h') + (o.bar || '') + (o.meta ? `<div class="f">${o.meta}</div>` : '')),
    /* Customer card: initials chip, name, dark store, status pill; two label / value rows; one CTA */
    customer: (o) => shell('customer', o, head(Object.assign({ lead: `<span class="cv-chip">${esc((o.name || '?').split(' ').map((x) => x[0]).slice(0, 2).join(''))}</span>`, title: `<b>${esc(o.name || '')}</b>`, sub: o.store ? `<span>${esc(o.store)}</span>` : '' }, o)) +
      body((o.rows || []).map(([l, v]) => `<div class="cv-kv"><span>${l}</span><b class="num">${v}</b></div>`).join('')) + foot(o.cta))
  };
})();
