// Prototype tests for Scheduled Orders (issue #4).
var assert = require('assert');
var so = require('./scheduled-orders.js');

var now = new Date('2026-07-14T10:00:00Z');
var items = [{ name: 'House Blend', price: 14, qty: 1 }];

// 1) A time comfortably in the future schedules successfully.
var future = new Date('2026-07-14T12:00:00Z');
var order = so.scheduleOrder(items, future, now);
assert.strictEqual(order.status, 'scheduled');
assert.strictEqual(order.scheduledFor, future.toISOString());

// 2) A past time is rejected.
assert.throws(function () {
  so.scheduleOrder(items, new Date('2026-07-14T09:00:00Z'), now);
}, /future/);

// 3) A time inside the lead window is rejected.
assert.throws(function () {
  so.scheduleOrder(items, new Date('2026-07-14T10:05:00Z'), now);
}, /future/);

// 4) "Repeat tomorrow at the same time" produces a valid next-day order.
var tomorrow = so.repeatTomorrow(now);
var repeat = so.scheduleOrder(items, tomorrow, now);
assert.strictEqual(repeat.status, 'scheduled');
assert.strictEqual(new Date(repeat.scheduledFor).getUTCDate(), 15);

console.log('OK: scheduled orders prototype passes (' + 4 + ' checks)');
