'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const L = require('../logic.js');

const req = { id: 'r', title: 'Meals needed', category: 'food', urgency: 'high', status: 'open',
  area: 'Marathahalli', requester: 'A', people: 10, lat: 12.9591, lng: 77.6974,
  createdAt: new Date(Date.now() - 3600000).toISOString(), history: [] };
const near = { id: 'v1', name: 'Near', categories: ['food'], lat: 12.9600, lng: 77.6980, availability: 'available', reliability: 1, capacity: 5 };
const far = { id: 'v2', name: 'Far', categories: ['food'], lat: 13.10, lng: 77.85, availability: 'available', reliability: 1, capacity: 5 };
const wrongCat = { id: 'v3', name: 'Medic', categories: ['medical'], lat: 12.9600, lng: 77.6980, availability: 'available', reliability: 1, capacity: 5 };
const offline = { id: 'v4', name: 'Off', categories: ['food'], lat: 12.9600, lng: 77.6980, availability: 'offline', reliability: 1, capacity: 5 };

test('matching: category fit is worth 40 and parts sum to total', () => {
  const s = L.scoreVolunteer(req, near);
  assert.strictEqual(s.parts.category, 40);
  assert.strictEqual(s.total, Object.values(s.parts).reduce((a, b) => a + b, 0));
  assert.ok(s.total > 90, 'near perfect volunteer scores >90, got ' + s.total);
  assert.strictEqual(L.scoreVolunteer(req, wrongCat).parts.category, 0);
});

test('matching: closer volunteer outranks farther one; wrong category and offline excluded', () => {
  const ranked = L.rankVolunteers(req, [far, wrongCat, offline, near]);
  assert.deepStrictEqual(ranked.map(m => m.volunteerId), ['v1', 'v2']);
  assert.ok(ranked[0].distanceKm < ranked[1].distanceKm);
});

test('matching: availability and reliability move the score', () => {
  const busy = L.scoreVolunteer(req, { ...near, availability: 'busy', reliability: 0.5, capacity: 0 });
  const free = L.scoreVolunteer(req, near);
  assert.ok(free.total > busy.total);
  assert.strictEqual(busy.parts.availability, 5);
  assert.strictEqual(busy.parts.reliability, 5);
});

test('lifecycle: valid path open→matched→in-progress→resolved, history recorded', () => {
  let r = { ...req };
  r = L.transition(r, 'matched'); r = L.transition(r, 'in-progress'); r = L.transition(r, 'resolved');
  assert.strictEqual(r.status, 'resolved');
  assert.strictEqual(r.history.length, 3);
  assert.ok(r.resolvedAt);
  assert.strictEqual(L.nextStatus('resolved'), null);
});

test('lifecycle: skipping stages and reopening resolved are rejected', () => {
  assert.throws(() => L.transition(req, 'resolved'), /Invalid transition/);
  assert.throws(() => L.transition({ ...req, status: 'resolved' }, 'open'), /Invalid transition/);
  assert.ok(L.canTransition('matched', 'open')); // un-match is allowed
});

test('SLA: critical breaches after 2h, on-track before, resolved never breaches', () => {
  const crit = { ...req, urgency: 'critical', createdAt: new Date(Date.now() - 3 * 3600000).toISOString() };
  assert.strictEqual(L.slaStatus(crit).state, 'breached');
  assert.strictEqual(L.slaStatus(req).state, 'on-track');
  assert.strictEqual(L.slaStatus({ ...crit, status: 'resolved' }).state, 'resolved');
  assert.match(L.formatRemaining(-90 * 60000), /overdue/);
});

test('stats: counts, resolution rate, people helped, breaches', () => {
  const requests = [
    { ...req, id: 'a', status: 'resolved', people: 10, resolvedAt: new Date().toISOString() },
    { ...req, id: 'b', status: 'open', urgency: 'critical', createdAt: new Date(Date.now() - 5 * 3600000).toISOString() },
    { ...req, id: 'c', status: 'matched', category: 'medical' }
  ];
  const s = L.computeStats(requests, [near, offline]);
  assert.strictEqual(s.total, 3);
  assert.strictEqual(s.resolutionRate, 33);
  assert.strictEqual(s.peopleHelped, 10);
  assert.strictEqual(s.breached, 1);
  assert.strictEqual(s.byCategory.medical, 1);
  assert.strictEqual(s.activeVolunteers, 1);
});

test('filter: search + category + urgency sort', () => {
  const requests = [
    { ...req, id: 'a', title: 'Meals', urgency: 'low' },
    { ...req, id: 'b', title: 'Insulin run', category: 'medical', urgency: 'critical' }
  ];
  assert.strictEqual(L.filterRequests(requests, { query: 'insulin' }).length, 1);
  assert.strictEqual(L.filterRequests(requests, { category: 'food' })[0].id, 'a');
  assert.strictEqual(L.filterRequests(requests, { sort: 'urgency' })[0].id, 'b');
});

test('validation: short title / missing fields are caught', () => {
  assert.ok(L.validateRequest({ title: 'hi', category: 'food', urgency: 'low', area: '', requester: '', people: 0 }).length >= 3);
  assert.deepStrictEqual(L.validateRequest(req), []);
});
