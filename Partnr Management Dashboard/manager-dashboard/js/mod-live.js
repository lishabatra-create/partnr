/* Live Tracking (#/live) — live SE locations, field activity and planned-vs-actual movement.
   Reuses the existing live team map from Beat Plans & Field (P.liveView in mod-beat.js): same SE list, filters,
   itinerary, map and KPIs. Beat Plans no longer has its own map tab (old links redirect here), so nothing is duplicated.
   Context: ?se= selects an SE; the global cluster / city / dark-store filters carry across Live Tracking, SE and Beat Plans. */
(function () {
  const P = window.P, D = window.PD; if (!P) return;
  P.L.live = (se) => '#/live' + (se ? '?se=' + encodeURIComponent(se) : '');
  P.route('live', {
    title: 'Live Tracking',
    hdr2: true, noPeriod: true, filters: ['cluster', 'city', 'store'], // live = today; no period control
    actions: () => {
      const se = P.liveSel ? P.liveSel() : null;
      return se ? `<a class="btn sm" href="${P.L.se(se)}">${P.ic('users')}SE profile</a><a class="btn sm" href="${P.L.beat(se)}">${P.ic('route')}Beat plan</a>`
        : `<a class="btn sm" href="#/beat">${P.ic('route')}Beat Plans & Field</a>`;
    },
    // Always today: render with the period set to Today without changing the Manager's chosen period elsewhere
    render: (R) => { if (!P.liveView) return P.empty('Live tracking is not available', '', 'pin'); const keep = P.S.f.period; P.S.f.period = 'today'; try { return P.liveView(R); } finally { P.S.f.period = keep; } },
  });
})();
