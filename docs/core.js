// Pure logic, shared by the page and the Node tests.
(function (root) {
  var MONEY = '(?:\\brs\\.?|\\binr|₹)\\s*([0-9][0-9,]*(?:\\.[0-9]{1,2})?)';
  var IGNORE = /\b(otp|offer|cashback|win|reward points|statement|due date|declined|failed|unsuccessful)\b/i;
  var DEBIT = /\b(debited|deducted|spent|paid|sent|withdrawn|toll|purchase)\b/i;
  var CREDIT = /recharge|credited|top[- ]?up|added/i;
  var FUEL = /\b(petrol|fuel|filling station|service station|indian ?oil|iocl|bharat petroleum|bpcl|hindustan petroleum|hpcl|nayara|shell)\b/i;

  function num(s) { return Number(s.replace(/,/g, '')); }

  function parseMessage(text) {
    var t = String(text || '').replace(/\s+/g, ' ');
    var balance = null;
    var bal = new RegExp('\\b(?:bal|balance)\\b[^0-9₹]{0,20}?' + MONEY, 'i').exec(t);
    if (bal) { balance = num(bal[1]); t = t.replace(bal[0], ' '); } // never read it as the amount
    var money = new RegExp(MONEY, 'i').exec(t);
    if (IGNORE.test(t) || !money || !(num(money[1]) > 0)) return null;
    var type = null;
    if (/fas ?tag|toll plaza/i.test(t)) type = CREDIT.test(t) ? 'recharge' : DEBIT.test(t) ? 'toll' : null;
    else if (FUEL.test(t) && DEBIT.test(t)) type = 'fuel';
    return type ? { type: type, amount: num(money[1]), balance: balance } : null;
  }

  // The same payment can arrive twice (SMS and email, or a link opened again).
  function isDuplicate(events, ev) {
    return events.some(function (e) {
      return (ev.ref && e.ref === ev.ref) ||
        (e.type === ev.type && e.amount === ev.amount && e.balance === ev.balance &&
          Math.abs(e.time - ev.time) <= 30 * 60000);
    });
  }

  function distanceKm(a, b) {
    var r = Math.PI / 180;
    var h = Math.pow(Math.sin((b.lat - a.lat) * r / 2), 2) +
      Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.pow(Math.sin((b.lon - a.lon) * r / 2), 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }

  // state: {start, moved, last, km} or null. Returns {state, trip}.
  function finishTrip(state) {
    var trip = state && state.km >= 0.3 ? { start: state.start, end: state.moved, km: state.km } : null;
    return { state: null, trip: trip };
  }

  function checkStop(state, now) {
    return state && now - state.moved >= 300000 ? finishTrip(state) : { state: state, trip: null };
  }

  // fix: {time (ms), lat, lon, speed (m/s or null), accuracy (m)}
  function addFix(state, fix, previous) {
    if (!(fix.accuracy <= 50)) return { state: state, trip: null };
    var speed = fix.speed;
    if (speed === null && previous && fix.time > previous.time) {
      speed = distanceKm(previous, fix) * 1000000 / (fix.time - previous.time);
    }
    var out = checkStop(state, fix.time);
    var s = out.state;
    if (!s) {
      if (speed >= 5) out.state = { start: fix.time, moved: fix.time, last: fix, km: 0 };
      return out;
    }
    var step = distanceKm(s.last, fix);
    if (speed >= 2 || step * 1000 > Math.max(100, fix.accuracy * 2)) {
      out.state = { start: s.start, moved: fix.time, last: fix, km: s.km + step };
    }
    return out;
  }

  function computeStats(events, trips, defaultMileage) {
    var sorted = events.slice().sort(function (a, b) { return a.time - b.time; });
    var fills = sorted.filter(function (e) { return e.type === 'fuel' && e.litres > 0; });
    var mileage = defaultMileage, basis = 'your default';
    var full = fills.filter(function (f) { return f.full; });
    var pick = full.length >= 2 ? full : fills.length >= 3 ? fills : null;
    if (pick) {
      var first = pick[0].time, last = pick[pick.length - 1].time;
      var litres = fills.reduce(function (s, f) { return s + (f.time > first && f.time <= last ? f.litres : 0); }, 0);
      var km = trips.reduce(function (s, t) { return s + (t.end > first && t.end <= last ? t.km : 0); }, 0);
      if (litres > 0 && km / litres >= 3 && km / litres <= 100) {
        mileage = km / litres;
        basis = pick === full ? 'full-tank fills' : 'estimate from all fills';
      }
    }
    var balances = sorted.filter(function (e) { return e.type !== 'fuel' && e.balance !== null; });
    var sum = function (type) {
      return sorted.reduce(function (s, e) { return s + (e.type === type ? e.amount : 0); }, 0);
    };
    return {
      mileage: mileage, basis: basis,
      balance: balances.length ? balances[balances.length - 1].balance : null,
      tolls: sum('toll'), fuelSpend: sum('fuel'),
      totalKm: trips.reduce(function (s, t) { return s + t.km; }, 0)
    };
  }

  var api = { parseMessage: parseMessage, isDuplicate: isDuplicate, distanceKm: distanceKm,
    addFix: addFix, checkStop: checkStop, finishTrip: finishTrip, computeStats: computeStats };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);
