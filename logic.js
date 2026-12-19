/* Sahyog — pure domain logic. Works in browser (window.SahyogLogic) and Node (module.exports). */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SahyogLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CATEGORIES = ['food', 'medical', 'shelter', 'transport', 'education', 'blood'];
  var URGENCIES = ['critical', 'high', 'medium', 'low'];
  var STATUSES = ['open', 'matched', 'in-progress', 'resolved'];

  /* Hours within which a request of each urgency should be resolved. */
  var SLA_HOURS = { critical: 2, high: 8, medium: 24, low: 72 };

  var TRANSITIONS = {
    'open': ['matched'],
    'matched': ['in-progress', 'open'],
    'in-progress': ['resolved', 'matched'],
    'resolved': []
  };

  function canTransition(from, to) {
    return (TRANSITIONS[from] || []).indexOf(to) !== -1;
  }

  function nextStatus(status) {
    var i = STATUSES.indexOf(status);
    return i >= 0 && i < STATUSES.length - 1 ? STATUSES[i + 1] : null;
  }

  function transition(request, to, now) {
    if (!canTransition(request.status, to)) {
      throw new Error('Invalid transition: ' + request.status + ' -> ' + to);
    }
    var copy = Object.assign({}, request, { status: to });
    copy.history = (request.history || []).concat([{ status: to, at: (now || new Date()).toISOString() }]);
    if (to === 'resolved') copy.resolvedAt = (now || new Date()).toISOString();
    return copy;
  }

  function haversineKm(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /*
   * Transparent matching score, 0–100, with a full breakdown so any
   * coordinator can see exactly why a volunteer was ranked where they were.
   *   category fit   40  volunteer offers this category
   *   distance       30  full marks at 0 km, linearly to 0 at 15 km
   *   availability   15  available now = 15, busy = 5, offline = 0
   *   reliability    10  past completion rate (0–1) × 10
   *   capacity        5  free slots this week, capped at 5
   */
  function scoreVolunteer(request, volunteer) {
    var distanceKm = haversineKm(request, volunteer);
    var parts = {
      category: volunteer.categories.indexOf(request.category) !== -1 ? 40 : 0,
      distance: Math.max(0, Math.round(30 * (1 - distanceKm / 15))),
      availability: volunteer.availability === 'available' ? 15 : volunteer.availability === 'busy' ? 5 : 0,
      reliability: Math.round(10 * Math.min(1, Math.max(0, volunteer.reliability || 0))),
      capacity: Math.min(5, Math.max(0, volunteer.capacity || 0))
    };
    var total = parts.category + parts.distance + parts.availability + parts.reliability + parts.capacity;
    return { volunteerId: volunteer.id, total: total, parts: parts, distanceKm: Math.round(distanceKm * 10) / 10 };
  }

  function rankVolunteers(request, volunteers, limit) {
    return volunteers
      .map(function (v) { return Object.assign({}, scoreVolunteer(request, v), { volunteer: v }); })
      .filter(function (m) { return m.parts.category > 0 && m.volunteer.availability !== 'offline'; })
      .sort(function (a, b) { return b.total - a.total || a.distanceKm - b.distanceKm; })
      .slice(0, limit || 5);
  }

  function slaStatus(request, now) {
    now = now || new Date();
    var deadline = new Date(request.createdAt).getTime() + SLA_HOURS[request.urgency] * 3600 * 1000;
    var remainingMs = deadline - now.getTime();
    if (request.status === 'resolved') return { state: 'resolved', remainingMs: remainingMs, deadline: new Date(deadline).toISOString() };
    var state = remainingMs < 0 ? 'breached' : remainingMs < SLA_HOURS[request.urgency] * 3600 * 1000 * 0.25 ? 'due-soon' : 'on-track';
    return { state: state, remainingMs: remainingMs, deadline: new Date(deadline).toISOString() };
  }

  function formatRemaining(ms) {
    var totalMin = Math.round(Math.abs(ms) / 60000), h = Math.floor(totalMin / 60), m = totalMin % 60;
    var label = h > 0 ? h + 'h ' + m + 'm' : m + 'm';
    return ms < 0 ? label + ' overdue' : label + ' left';
  }

  function filterRequests(requests, filters) {
    filters = filters || {};
    var q = (filters.query || '').trim().toLowerCase();
    var urgencyRank = { critical: 0, high: 1, medium: 2, low: 3 };
    var out = requests.filter(function (r) {
      if (filters.category && filters.category !== 'all' && r.category !== filters.category) return false;
      if (filters.status && filters.status !== 'all' && r.status !== filters.status) return false;
      if (filters.urgency && filters.urgency !== 'all' && r.urgency !== filters.urgency) return false;
      if (q && (r.title + ' ' + r.description + ' ' + r.area + ' ' + r.requester).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    if (filters.sort === 'urgency') out.sort(function (a, b) { return urgencyRank[a.urgency] - urgencyRank[b.urgency] || new Date(a.createdAt) - new Date(b.createdAt); });
    else if (filters.sort === 'newest') out.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    else out.sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); }); // oldest first: nobody waits unseen
    return out;
  }

  function computeStats(requests, volunteers, now) {
    now = now || new Date();
    var byStatus = {}, byCategory = {};
    STATUSES.forEach(function (s) { byStatus[s] = 0; });
    CATEGORIES.forEach(function (c) { byCategory[c] = 0; });
    var peopleHelped = 0, breached = 0, resolveHours = [];
    requests.forEach(function (r) {
      byStatus[r.status] = (byStatus[r.status] || 0) + 1;
      byCategory[r.category] = (byCategory[r.category] || 0) + 1;
      if (r.status === 'resolved') {
        peopleHelped += r.people || 1;
        if (r.resolvedAt) resolveHours.push((new Date(r.resolvedAt) - new Date(r.createdAt)) / 3600000);
      } else if (slaStatus(r, now).state === 'breached') breached++;
    });
    return {
      total: requests.length,
      byStatus: byStatus,
      byCategory: byCategory,
      open: byStatus.open,
      resolved: byStatus.resolved,
      resolutionRate: requests.length ? Math.round(100 * byStatus.resolved / requests.length) : 0,
      peopleHelped: peopleHelped,
      breached: breached,
      avgResolveHours: resolveHours.length ? Math.round(10 * resolveHours.reduce(function (a, b) { return a + b; }, 0) / resolveHours.length) / 10 : null,
      activeVolunteers: volunteers.filter(function (v) { return v.availability === 'available'; }).length,
      totalVolunteers: volunteers.length
    };
  }

  function validateRequest(input) {
    var errors = [];
    if (!input.title || input.title.trim().length < 6) errors.push('Give the request a clear title (6+ characters).');
    if (CATEGORIES.indexOf(input.category) === -1) errors.push('Pick a category.');
    if (URGENCIES.indexOf(input.urgency) === -1) errors.push('Pick an urgency.');
    if (!input.area || !input.area.trim()) errors.push('Tell volunteers the area.');
    if (!input.requester || !input.requester.trim()) errors.push('Add your name or organisation.');
    if (!(input.people >= 1)) errors.push('How many people need help? At least 1.');
    return errors;
  }

  return {
    CATEGORIES: CATEGORIES, URGENCIES: URGENCIES, STATUSES: STATUSES, SLA_HOURS: SLA_HOURS,
    canTransition: canTransition, nextStatus: nextStatus, transition: transition,
    haversineKm: haversineKm, scoreVolunteer: scoreVolunteer, rankVolunteers: rankVolunteers,
    slaStatus: slaStatus, formatRemaining: formatRemaining,
    filterRequests: filterRequests, computeStats: computeStats, validateRequest: validateRequest
  };
});
