(function () {
  'use strict';
  var L = window.SahyogLogic;
  var KEY = 'sahyog-v1';
  var CAT_LABEL = { food: 'Food', medical: 'Medical', shelter: 'Shelter', transport: 'Transport', education: 'Education', blood: 'Blood' };
  var CAT_COLOR = { food: '#c2410c', medical: '#b91c1c', shelter: '#7c3aed', transport: '#0369a1', education: '#b45309', blood: '#be123c' };
  var STATUS_COLOR = { open: '#c2410c', matched: '#4338ca', 'in-progress': '#b45309', resolved: '#15803d' };
  var STATUS_LABEL = { open: 'Open', matched: 'Matched', 'in-progress': 'In progress', resolved: 'Resolved' };

  function hoursAgo(h) { return new Date(Date.now() - h * 3600000).toISOString(); }
  function seed() {
    return {
      requests: [
        { id: 'r1', title: 'Cooked meals for 40 families after waterlogging', description: 'Ground-floor homes flooded overnight. Need lunch + dinner today; kitchen access available at community hall.', category: 'food', urgency: 'critical', status: 'open', area: 'Marathahalli, Bengaluru', lat: 12.9591, lng: 77.6974, people: 40, requester: 'Ananya Rao (RWA)', createdAt: hoursAgo(1), history: [{ status: 'open', at: hoursAgo(1) }] },
        { id: 'r2', title: 'O+ blood needed for surgery tomorrow morning', description: 'Patient at Manipal Hospital, Whitefield. Two units O+; donors can come any time before 8 AM.', category: 'blood', urgency: 'critical', status: 'matched', area: 'Whitefield, Bengaluru', lat: 12.9698, lng: 77.7500, people: 1, requester: 'Kavya S.', createdAt: hoursAgo(3), matchedVolunteer: 'Imran Sheikh', history: [{ status: 'open', at: hoursAgo(3) }, { status: 'matched', at: hoursAgo(2) }] },
        { id: 'r3', title: 'Weekly insulin pickup for elderly couple', description: 'Both in their 80s, no family nearby. Pharmacy is 2 km away; prescription ready every Monday.', category: 'medical', urgency: 'high', status: 'in-progress', area: 'Indiranagar, Bengaluru', lat: 12.9784, lng: 77.6408, people: 2, requester: 'HelpAge volunteer desk', createdAt: hoursAgo(20), matchedVolunteer: 'Dr. Meera Nair', history: [{ status: 'open', at: hoursAgo(20) }, { status: 'matched', at: hoursAgo(18) }, { status: 'in-progress', at: hoursAgo(5) }] },
        { id: 'r4', title: 'Temporary shelter for 6 migrant workers', description: 'Site work paused, contractor left. Need safe sleeping space for ~1 week near KR Puram.', category: 'shelter', urgency: 'high', status: 'open', area: 'KR Puram, Bengaluru', lat: 13.0076, lng: 77.6960, people: 6, requester: 'Suresh Kumar (NGO)', createdAt: hoursAgo(5), history: [{ status: 'open', at: hoursAgo(5) }] },
        { id: 'r5', title: 'Ride to dialysis centre, 3x a week', description: 'Patient needs drop + pickup to Jayanagar dialysis centre, Mon/Wed/Fri 7 AM. Wheelchair-friendly vehicle preferred.', category: 'transport', urgency: 'medium', status: 'open', area: 'BTM Layout, Bengaluru', lat: 12.9166, lng: 77.6101, people: 1, requester: 'Ravi Teja', createdAt: hoursAgo(9), history: [{ status: 'open', at: hoursAgo(9) }] },
        { id: 'r6', title: 'Class 10 maths tutoring for 12 students', description: 'Government school students preparing for boards. Weekend mornings at the community library; Telugu/English medium.', category: 'education', urgency: 'low', status: 'open', area: 'Hebbal, Bengaluru', lat: 13.0455, lng: 77.5929, people: 12, requester: 'Vidya Trust', createdAt: hoursAgo(30), history: [{ status: 'open', at: hoursAgo(30) }] },
        { id: 'r7', title: 'Dry ration kits for 25 daily-wage families', description: 'Rice, dal, oil, atta. Distribution Sunday 10 AM; volunteers also needed for packing Saturday.', category: 'food', urgency: 'medium', status: 'matched', area: 'Electronic City, Bengaluru', lat: 12.8452, lng: 77.6602, people: 25, requester: 'Seva Foundation', createdAt: hoursAgo(14), matchedVolunteer: 'Rohan Mehta', history: [{ status: 'open', at: hoursAgo(14) }, { status: 'matched', at: hoursAgo(6) }] },
        { id: 'r8', title: 'Blankets and tarpaulin for pavement dwellers', description: 'Cold nights near Majestic. 30 blankets + 10 tarpaulins, distribution tonight 9 PM.', category: 'shelter', urgency: 'high', status: 'resolved', area: 'Majestic, Bengaluru', lat: 12.9767, lng: 77.5713, people: 30, requester: 'Night Shelter Collective', createdAt: hoursAgo(50), resolvedAt: hoursAgo(40), matchedVolunteer: 'Priya Sharma', history: [{ status: 'open', at: hoursAgo(50) }, { status: 'matched', at: hoursAgo(48) }, { status: 'in-progress', at: hoursAgo(44) }, { status: 'resolved', at: hoursAgo(40) }] },
        { id: 'r9', title: 'Physiotherapy visits after stroke recovery', description: 'Home visits twice a week for 6 weeks. Patient recovering well, needs guided exercises.', category: 'medical', urgency: 'medium', status: 'resolved', area: 'Koramangala, Bengaluru', lat: 12.9352, lng: 77.6245, people: 1, requester: 'Divya Menon', createdAt: hoursAgo(120), resolvedAt: hoursAgo(96), matchedVolunteer: 'Dr. Meera Nair', history: [{ status: 'open', at: hoursAgo(120) }, { status: 'matched', at: hoursAgo(118) }, { status: 'in-progress', at: hoursAgo(110) }, { status: 'resolved', at: hoursAgo(96) }] }
      ],
      volunteers: [
        { id: 'v1', name: 'Rohan Mehta', categories: ['food', 'transport'], area: 'Marathahalli, Bengaluru', lat: 12.9550, lng: 77.7010, availability: 'available', reliability: 0.96, capacity: 3, helped: 48 },
        { id: 'v2', name: 'Dr. Meera Nair', categories: ['medical'], area: 'Indiranagar, Bengaluru', lat: 12.9750, lng: 77.6450, availability: 'available', reliability: 0.99, capacity: 2, helped: 73 },
        { id: 'v3', name: 'Imran Sheikh', categories: ['blood', 'transport'], area: 'Whitefield, Bengaluru', lat: 12.9650, lng: 77.7400, availability: 'available', reliability: 0.92, capacity: 4, helped: 31 },
        { id: 'v4', name: 'Priya Sharma', categories: ['shelter', 'food'], area: 'Majestic, Bengaluru', lat: 12.9800, lng: 77.5750, availability: 'busy', reliability: 0.94, capacity: 1, helped: 57 },
        { id: 'v5', name: 'Arjun Patel', categories: ['education'], area: 'Hebbal, Bengaluru', lat: 13.0400, lng: 77.6000, availability: 'available', reliability: 0.88, capacity: 5, helped: 19 },
        { id: 'v6', name: 'Lakshmi Devi', categories: ['food', 'shelter', 'education'], area: 'KR Puram, Bengaluru', lat: 13.0000, lng: 77.6900, availability: 'available', reliability: 0.97, capacity: 3, helped: 64 },
        { id: 'v7', name: 'Vikram Reddy', categories: ['transport', 'blood'], area: 'BTM Layout, Bengaluru', lat: 12.9200, lng: 77.6150, availability: 'offline', reliability: 0.85, capacity: 0, helped: 22 }
      ]
    };
  }

  var state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { state = seed(); }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  save();

  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    $('#toasts').appendChild(t); setTimeout(function () { t.remove(); }, 4200);
  }

  /* populate selects */
  function fillSelect(el, values, labelFn) {
    values.forEach(function (v) { var o = document.createElement('option'); o.value = v; o.textContent = labelFn(v); el.appendChild(o); });
  }
  fillSelect($('#f-category'), L.CATEGORIES, function (c) { return CAT_LABEL[c]; });
  fillSelect($('#f-status'), L.STATUSES, function (s) { return STATUS_LABEL[s]; });
  fillSelect($('#f-urgency'), L.URGENCIES, function (u) { return u[0].toUpperCase() + u.slice(1); });
  fillSelect($('#req-category'), L.CATEGORIES, function (c) { return CAT_LABEL[c]; });
  fillSelect($('#req-urgency'), L.URGENCIES, function (u) { return u[0].toUpperCase() + u.slice(1); });
  $('#vol-categories').innerHTML = L.CATEGORIES.map(function (c) {
    return '<label><input type="checkbox" name="cat" value="' + c + '"> ' + CAT_LABEL[c] + '</label>';
  }).join('');

  function badges(r) {
    var sla = L.slaStatus(r);
    var slaBadge = r.status === 'resolved' ? '' :
      '<span class="badge sla-' + sla.state + '" title="Resolution deadline for ' + r.urgency + ' urgency">' +
      (sla.state === 'breached' ? 'SLA breached · ' : sla.state === 'due-soon' ? 'Due soon · ' : '') + L.formatRemaining(sla.remainingMs) + '</span>';
    return '<div class="badges"><span class="badge">' + CAT_LABEL[r.category] + '</span>' +
      '<span class="badge urg-' + r.urgency + '">' + r.urgency + '</span>' +
      '<span class="badge st-' + r.status + '">' + STATUS_LABEL[r.status] + '</span>' + slaBadge + '</div>';
  }
  function lifecycle(r) {
    var idx = L.STATUSES.indexOf(r.status);
    return '<div class="lifecycle" aria-label="Progress: ' + STATUS_LABEL[r.status] + '">' +
      L.STATUSES.map(function (s, i) { return '<span class="step' + (i <= idx ? ' done' : '') + '">' + STATUS_LABEL[s] + '</span>'; }).join('') + '</div>';
  }

  function renderStats() {
    var s = L.computeStats(state.requests, state.volunteers);
    var items = [
      [s.open, 'open requests'], [s.byStatus.matched + s.byStatus['in-progress'], 'being helped now'],
      [s.resolved, 'resolved (' + s.resolutionRate + '%)'], [s.peopleHelped, 'people helped'],
      [s.activeVolunteers + '/' + s.totalVolunteers, 'volunteers available'],
      [s.avgResolveHours == null ? '—' : s.avgResolveHours + 'h', 'avg. time to resolve']
    ];
    $('#stats').innerHTML = items.map(function (i) {
      return '<div class="stat"><b>' + i[0] + '</b><span>' + i[1] + '</span></div>';
    }).join('') + (s.breached ? '<div class="stat alert"><b>' + s.breached + '</b><span>past urgency deadline</span></div>' : '');
  }

  function currentFilters() {
    return { query: $('#f-query').value, category: $('#f-category').value, status: $('#f-status').value, urgency: $('#f-urgency').value, sort: $('#f-sort').value };
  }

  function renderRequests() {
    var list = L.filterRequests(state.requests, currentFilters());
    $('#result-count').textContent = list.length + ' of ' + state.requests.length + ' requests';
    $('#empty').hidden = list.length > 0;
    $('#request-grid').innerHTML = list.map(function (r) {
      var top = r.status === 'open' ? L.rankVolunteers(r, state.volunteers, 1)[0] : null;
      return '<article class="card">' + badges(r) +
        '<h3>' + esc(r.title) + '</h3><p>' + esc(r.description) + '</p>' +
        '<p class="meta">' + esc(r.area) + ' · ' + r.people + (r.people === 1 ? ' person' : ' people') + ' · by ' + esc(r.requester) +
        (r.matchedVolunteer ? '<br>Volunteer: <strong>' + esc(r.matchedVolunteer) + '</strong>' : '') +
        (top ? '<br>Best match: <strong>' + esc(top.volunteer.name) + '</strong> · score ' + top.total + '/100 · ' + top.distanceKm + ' km' : '') + '</p>' +
        lifecycle(r) +
        '<div class="card-actions"><button class="btn btn-outline btn-sm" data-detail="' + r.id + '">View &amp; match</button>' +
        (L.nextStatus(r.status) ? '<button class="btn btn-primary btn-sm" data-advance="' + r.id + '">Move to ' + STATUS_LABEL[L.nextStatus(r.status)] + '</button>' : '') +
        '</div></article>';
    }).join('');
  }

  function renderCharts() {
    var s = L.computeStats(state.requests, state.volunteers);
    var max = Math.max(1, Math.max.apply(null, L.CATEGORIES.map(function (c) { return s.byCategory[c]; })));
    $('#chart-category').innerHTML = L.CATEGORIES.map(function (c) {
      return '<div class="bar-row"><span>' + CAT_LABEL[c] + '</span><div class="bar-track"><div class="bar-fill" style="width:' +
        (100 * s.byCategory[c] / max) + '%;background:' + CAT_COLOR[c] + '"></div></div><b>' + s.byCategory[c] + '</b></div>';
    }).join('');
    var total = Math.max(1, s.total), acc = 0, R = 54, C = 2 * Math.PI * R;
    var segs = L.STATUSES.map(function (st) {
      var frac = s.byStatus[st] / total;
      var seg = '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + STATUS_COLOR[st] + '" stroke-width="22" ' +
        'stroke-dasharray="' + (frac * C) + ' ' + C + '" stroke-dashoffset="' + (-acc * C) + '" transform="rotate(-90 70 70)"/>';
      acc += frac; return seg;
    }).join('');
    $('#chart-status').innerHTML = '<div class="donut-wrap"><svg width="140" height="140" role="img" aria-label="Donut chart of requests by status">' + segs +
      '<text x="70" y="76" text-anchor="middle" font-size="22" font-family="Georgia" fill="#9a3412">' + s.total + '</text></svg>' +
      '<ul class="legend">' + L.STATUSES.map(function (st) {
        return '<li><span class="dot" style="background:' + STATUS_COLOR[st] + '"></span>' + STATUS_LABEL[st] + ' — ' + s.byStatus[st] + '</li>';
      }).join('') + '</ul></div>';
  }

  function renderVolunteers() {
    $('#volunteer-grid').innerHTML = state.volunteers.map(function (v) {
      return '<article class="card"><div class="vol-head"><h3>' + esc(v.name) + '</h3>' +
        '<span class="avail avail-' + v.availability + '">' + v.availability + '</span></div>' +
        '<div class="badges">' + v.categories.map(function (c) { return '<span class="badge">' + CAT_LABEL[c] + '</span>'; }).join('') + '</div>' +
        '<p class="meta">' + esc(v.area) + '<br>' + Math.round(v.reliability * 100) + '% reliability · ' + v.helped + ' people helped · capacity ' + v.capacity + '/week</p></article>';
    }).join('');
  }

  function render() { renderStats(); renderRequests(); renderCharts(); renderVolunteers(); }

  /* detail + matching */
  function openDetail(id) {
    var r = state.requests.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var matches = L.rankVolunteers(r, state.volunteers, 5);
    var partMax = { category: 40, distance: 30, availability: 15, reliability: 10, capacity: 5 };
    $('#detail-body').innerHTML = badges(r) + '<h2 id="detail-title">' + esc(r.title) + '</h2>' +
      '<p>' + esc(r.description) + '</p>' +
      '<p class="meta">' + esc(r.area) + ' · ' + r.people + ' people · requested by ' + esc(r.requester) +
      (r.matchedVolunteer ? ' · volunteer: <strong>' + esc(r.matchedVolunteer) + '</strong>' : '') + '</p>' +
      lifecycle(r) +
      '<h3>Best volunteer matches</h3>' +
      (matches.length ? matches.map(function (m) {
        return '<div class="match"><div class="match-head"><strong>' + esc(m.volunteer.name) + '</strong>' +
          '<span><span class="score">' + m.total + '</span>/100 · ' + m.distanceKm + ' km away</span></div>' +
          '<div class="score-parts">' + Object.keys(partMax).map(function (k) {
            return '<div>' + k + ' ' + m.parts[k] + '/' + partMax[k] +
              '<div class="bar-track"><div class="bar-fill" style="width:' + (100 * m.parts[k] / partMax[k]) + '%"></div></div></div>';
          }).join('') + '</div>' +
          (r.status === 'open' ? '<button class="btn btn-primary btn-sm" data-match="' + r.id + '" data-vol="' + esc(m.volunteer.name) + '">Match with ' + esc(m.volunteer.name) + '</button>' : '') +
          '</div>';
      }).join('') : '<p class="meta">No available volunteer offers this category yet — share this request to recruit one.</p>') +
      '<div class="form-actions"><button class="btn btn-ghost" data-close>Close</button>' +
      (L.nextStatus(r.status) ? '<button class="btn btn-primary" data-advance="' + r.id + '">Move to ' + STATUS_LABEL[L.nextStatus(r.status)] + '</button>' : '') + '</div>';
    var d = $('#detail-dialog'); if (!d.open) d.showModal();
  }

  function advance(id) {
    var i = state.requests.findIndex(function (x) { return x.id === id; });
    if (i < 0) return;
    var next = L.nextStatus(state.requests[i].status);
    if (!next) return;
    state.requests[i] = L.transition(state.requests[i], next);
    save(); render();
    toast('“' + state.requests[i].title + '” is now ' + STATUS_LABEL[next] + '.');
    if ($('#detail-dialog').open) openDetail(id);
  }

  document.addEventListener('click', function (e) {
    var open = e.target.closest('[data-open]');
    if (open) { document.getElementById(open.dataset.open).showModal(); return; }
    if (e.target.closest('[data-close]')) { e.target.closest('dialog').close(); return; }
    var det = e.target.closest('[data-detail]');
    if (det) { openDetail(det.dataset.detail); return; }
    var adv = e.target.closest('[data-advance]');
    if (adv) { advance(adv.dataset.advance); return; }
    var match = e.target.closest('[data-match]');
    if (match) {
      var i = state.requests.findIndex(function (x) { return x.id === match.dataset.match; });
      state.requests[i] = L.transition(state.requests[i], 'matched');
      state.requests[i].matchedVolunteer = match.dataset.vol;
      save(); render(); openDetail(match.dataset.match);
      toast('Matched with ' + match.dataset.vol + '. They have been notified.');
    }
  });
  ['f-query', 'f-category', 'f-status', 'f-urgency', 'f-sort'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', renderRequests);
  });
  $('#controls').addEventListener('submit', function (e) { e.preventDefault(); });

  /* new requests/volunteers land near Marathahalli with slight jitter (demo geocoding) */
  function jitter() { return { lat: 12.9591 + (Math.random() - 0.5) * 0.06, lng: 77.6974 + (Math.random() - 0.5) * 0.06 }; }

  $('#request-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(e.target);
    var input = { title: f.get('title'), description: f.get('description'), category: f.get('category'),
      urgency: f.get('urgency'), area: f.get('area'), people: Number(f.get('people')), requester: f.get('requester') };
    var errors = L.validateRequest(input);
    var err = $('#request-error');
    if (errors.length) { err.textContent = errors.join(' '); err.hidden = false; return; }
    err.hidden = true;
    var pos = jitter();
    var req = Object.assign({ id: 'r' + Date.now(), status: 'open', createdAt: new Date().toISOString(),
      history: [{ status: 'open', at: new Date().toISOString() }] }, input, pos);
    state.requests.unshift(req); save(); render();
    e.target.reset(); $('#request-dialog').close();
    var top = L.rankVolunteers(req, state.volunteers, 1)[0];
    toast('Request posted.' + (top ? ' Best match so far: ' + top.volunteer.name + ' (score ' + top.total + '/100).' : ''));
    document.getElementById('requests').scrollIntoView({ behavior: 'smooth' });
  });

  $('#volunteer-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(e.target);
    var cats = f.getAll('cat');
    var err = $('#volunteer-error');
    if (!String(f.get('name') || '').trim() || !cats.length || !String(f.get('area') || '').trim()) {
      err.textContent = 'Add your name, pick at least one category, and tell us your area.'; err.hidden = false; return;
    }
    err.hidden = true;
    var pos = jitter();
    state.volunteers.unshift({ id: 'v' + Date.now(), name: f.get('name'), categories: cats, area: f.get('area'),
      availability: f.get('availability'), capacity: Number(f.get('capacity')) || 0, reliability: 0.9, helped: 0, lat: pos.lat, lng: pos.lng });
    save(); render(); e.target.reset(); $('#volunteer-dialog').close();
    toast('Welcome aboard, ' + f.get('name') + '! You will now appear in matches near ' + f.get('area') + '.');
  });

  $('#reset-demo').addEventListener('click', function () {
    state = seed(); save(); render(); toast('Demo data reset.');
  });

  render();
})();
