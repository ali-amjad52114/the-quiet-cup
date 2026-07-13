// Minimal reproduction test for issue #1.
// Simulates desktop vs mobile-Safari user agents and checks discount application.
var assert = require('assert');

function withUA(ua, fn) {
  global.navigator = { userAgent: ua };
  delete require.cache[require.resolve('./cart.js')];
  var cart = require('./cart.js');
  try { return fn(cart); } finally { delete global.navigator; }
}

var items = [
  { price: 14.0, qty: 1 },
  { price: 16.0, qty: 1 }
]; // subtotal 30.00, QUIET10 => 3.00 off => total 27.00

var DESKTOP_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
var MOBILE_SAFARI_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

withUA(DESKTOP_UA, function (cart) {
  var r = cart.computeCheckout(items, 'QUIET10');
  assert.strictEqual(r.discount, 3.0, 'desktop discount should be 3.00');
  assert.strictEqual(r.total, 27.0, 'desktop total should be 27.00');
});

withUA(MOBILE_SAFARI_UA, function (cart) {
  var r = cart.computeCheckout(items, 'QUIET10');
  assert.strictEqual(r.discount, 3.0, 'mobile discount line should still be 3.00');
  assert.strictEqual(r.total, 27.0, 'mobile total should apply the discount (27.00)');
});

console.log('OK: discount applied on both desktop and mobile Safari');
