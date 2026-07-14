/*
 * The Quiet Cup — Scheduled Orders (prototype).
 *
 * Minimal first experiment for the most-requested variant:
 * "Repeat tomorrow at the same time." Lets a customer schedule an order
 * for a future time instead of ordering immediately.
 *
 * Feature demand cluster: 11 requests across Facebook / LinkedIn / X.
 * Tracks GitHub issue #4.
 *
 * Scope (intentionally small for the prototype):
 *  - validate a requested pickup time is in the future
 *  - support a "repeat tomorrow at the same time" helper
 *  - produce a scheduled-order object the checkout can queue
 */

var MIN_LEAD_MINUTES = 15; // earliest a scheduled order may be placed

function isFuture(when, now) {
  now = now || new Date();
  return when.getTime() - now.getTime() >= MIN_LEAD_MINUTES * 60 * 1000;
}

// Returns a Date for the same clock time tomorrow.
function repeatTomorrow(reference) {
  var d = new Date(reference.getTime());
  d.setDate(d.getDate() + 1);
  return d;
}

// Builds a scheduled order or throws on an invalid time.
function scheduleOrder(items, scheduledFor, now) {
  now = now || new Date();
  if (!(scheduledFor instanceof Date) || isNaN(scheduledFor.getTime())) {
    throw new Error('scheduledFor must be a valid Date');
  }
  if (!isFuture(scheduledFor, now)) {
    throw new Error('Scheduled time must be at least ' + MIN_LEAD_MINUTES + ' minutes in the future');
  }
  return {
    items: items,
    scheduledFor: scheduledFor.toISOString(),
    status: 'scheduled',
    createdAt: now.toISOString()
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { scheduleOrder: scheduleOrder, repeatTomorrow: repeatTomorrow, isFuture: isFuture, MIN_LEAD_MINUTES: MIN_LEAD_MINUTES };
}
