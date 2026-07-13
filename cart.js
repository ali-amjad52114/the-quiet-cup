/*
 * The Quiet Cup — checkout cart logic.
 *
 * Computes the order total from line items and an optional discount code.
 *
 * KNOWN BUG (issue #1): on mobile Safari the discount is displayed but not
 * subtracted from the total. The mobile code path uses a separate total
 * calculation that forgets to apply the discount amount.
 */

var DISCOUNTS = {
  QUIET10: { type: 'percent', value: 10 }, // 10% off
  FREESHIP: { type: 'flat', value: 5 }     // $5 off
};

function isMobileSafari() {
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  var iOS = /iP(hone|od|ad)/.test(ua);
  var webkit = /WebKit/.test(ua);
  var notChrome = !/CriOS|FxiOS|Chrome/.test(ua);
  return iOS && webkit && notChrome;
}

function subtotalOf(items) {
  return items.reduce(function (sum, it) {
    return sum + it.price * it.qty;
  }, 0);
}

function discountAmount(subtotal, code) {
  var d = DISCOUNTS[code];
  if (!d) return 0;
  if (d.type === 'percent') return subtotal * (d.value / 100);
  return Math.min(d.value, subtotal);
}

// Returns { subtotal, discount, total }
function computeCheckout(items, code) {
  var subtotal = subtotalOf(items);
  var discount = discountAmount(subtotal, code);

  var total;
  if (isMobileSafari()) {
    // Mobile Safari path: BUG — total ignores the discount entirely.
    total = subtotal;
  } else {
    // Desktop path: correct.
    total = subtotal - discount;
  }

  return {
    subtotal: round2(subtotal),
    discount: round2(discount),
    total: round2(total)
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { computeCheckout: computeCheckout, isMobileSafari: isMobileSafari, discountAmount: discountAmount, subtotalOf: subtotalOf };
}
