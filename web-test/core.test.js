const test = require('node:test');
const assert = require('node:assert');
const c = require('../docs/core.js');

test('parses toll, recharge and fuel', () => {
  assert.deepStrictEqual(c.parseMessage('Rs.85 deducted from FASTag. Available balance: Rs.415.50'),
    { type: 'toll', amount: 85, balance: 415.5 });
  assert.strictEqual(c.parseMessage('FASTag recharged with INR 1,000').type, 'recharge');
  assert.strictEqual(c.parseMessage('INR 2,000 spent at INDIAN OIL').type, 'fuel');
  assert.strictEqual(c.parseMessage('123456 is your OTP for Rs 500 at Shell'), null);
});

test('trip starts when driving and ends after five minutes stopped', () => {
  let state = null;
  for (let i = 0; i <= 60; i++) {
    state = c.addFix(state, { time: i * 1000, lat: 12 + i * 0.0001, lon: 77, speed: 11, accuracy: 5 }).state;
  }
  const { trip } = c.checkStop(state, 400000);
  assert.ok(Math.abs(trip.km - 0.667) < 0.01);
});

test('mileage from full-tank fills', () => {
  const fills = [1, 10].map(time => ({ time, type: 'fuel', amount: 2000, balance: null, litres: 20, full: true }));
  assert.strictEqual(c.computeStats(fills, [{ start: 2, end: 5, km: 300 }], 18).mileage, 15);
});
