(function () {
  var KEY = 'carTracker';
  var $ = function (id) { return document.getElementById(id); };
  var data = Object.assign({ events: [], trips: [], price: 103, mileage: 15, clientId: '', open: null, tracking: false, seen: [] },
    JSON.parse(localStorage.getItem(KEY) || '{}'));
  var watch = null, previous = null, wakeLock = null;

  function save() { localStorage.setItem(KEY, JSON.stringify(data)); }
  function notice(text) { $('notice').textContent = text; }
  function rupees(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }

  function addMessage(text, ref, time) {
    var p = Core.parseMessage(text);
    if (!p) return 'Ignored: not a FASTag or petrol transaction';
    var ev = { time: time || Date.now(), type: p.type, amount: p.amount, balance: p.balance, ref: ref || null,
      litres: p.type === 'fuel' ? p.amount / data.price : null, full: false };
    if (Core.isDuplicate(data.events, ev)) return 'Already recorded';
    data.events.push(ev);
    save();
    return 'Saved ' + ev.type + ' ' + rupees(ev.amount);
  }

  function row(list, label, buttons) {
    var li = document.createElement('li'), span = document.createElement('span');
    span.textContent = label;
    li.appendChild(span);
    buttons.forEach(function (b) {
      var el = document.createElement('button');
      el.className = 'small';
      el.textContent = b[0];
      el.onclick = function () { b[1](); save(); render(); };
      li.appendChild(el);
    });
    $(list).appendChild(li);
  }

  function render() {
    var s = Core.computeStats(data.events, data.trips, data.mileage);
    var trip = data.open || data.trips[data.trips.length - 1];
    $('tripTitle').textContent = data.open ? 'Current trip' : 'Last trip';
    $('tripKm').textContent = (trip ? trip.km : 0).toFixed(1) + ' km';
    $('tripFuel').textContent = trip ? 'about ' + (trip.km / s.mileage).toFixed(2) + ' L, ' +
      rupees(trip.km / s.mileage * data.price) : 'No trips yet';
    $('drive').textContent = data.tracking ? 'Stop tracking' : 'Start tracking';
    $('mileage').textContent = s.mileage.toFixed(1) + ' km/L';
    $('basis').textContent = 'Based on ' + s.basis + ' · ' + s.totalKm.toFixed(1) + ' km tracked';
    $('balance').textContent = s.balance === null ? 'Unknown' : rupees(s.balance);
    $('tolls').textContent = 'Tolls recorded: ' + rupees(s.tolls);
    $('spend').textContent = rupees(s.fuelSpend);

    $('events').textContent = '';
    data.events.slice().sort(function (a, b) { return b.time - a.time; }).slice(0, 30).forEach(function (e) {
      var buttons = [['Delete', function () { data.events.splice(data.events.indexOf(e), 1); }]];
      if (e.type === 'fuel') buttons.unshift([e.full ? 'Full ✓' : 'Full tank?', function () { e.full = !e.full; }]);
      row('events', new Date(e.time).toLocaleDateString('en-IN') + ' ' + e.type + ' ' + rupees(e.amount), buttons);
    });
    $('trips').textContent = '';
    data.trips.slice().reverse().slice(0, 30).forEach(function (t) {
      row('trips', new Date(t.start).toLocaleString('en-IN') + ' · ' + t.km.toFixed(1) + ' km',
        [['Delete', function () { data.trips.splice(data.trips.indexOf(t), 1); }]]);
    });
  }

  function apply(result) {
    data.open = result.state;
    if (result.trip) data.trips.push(result.trip);
    save();
    render();
  }

  function keepAwake() {
    if (data.tracking && navigator.wakeLock && document.visibilityState === 'visible') {
      navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () {});
    }
  }

  function startTracking() {
    if (!navigator.geolocation) return notice('This browser has no GPS access.');
    data.tracking = true;
    save();
    keepAwake();
    if (watch === null) {
      watch = navigator.geolocation.watchPosition(function (pos) {
        var c = pos.coords;
        var fix = { time: pos.timestamp, lat: c.latitude, lon: c.longitude, speed: c.speed, accuracy: c.accuracy };
        apply(Core.addFix(data.open, fix, previous));
        previous = fix;
        if ($('notice').textContent.startsWith('GPS')) notice('');
      }, function (err) {
        notice(err.code === 1 ? 'GPS blocked. Allow location for this site in iPhone Settings.' : 'GPS signal not available yet.');
      }, { enableHighAccuracy: true, maximumAge: 0 });
    }
    render();
  }

  function stopTracking() {
    data.tracking = false;
    if (watch !== null) navigator.geolocation.clearWatch(watch);
    watch = previous = null;
    if (wakeLock) wakeLock.release().catch(function () {});
    apply(Core.finishTrip(data.open));
  }

  // Gmail: Google's browser sign-in. The token lasts about an hour.
  function token() {
    var t = JSON.parse(sessionStorage.getItem('gmailToken') || 'null');
    return t && t.until > Date.now() ? t.value : null;
  }

  function signIn() {
    var state = crypto.randomUUID();
    sessionStorage.setItem('oauthState', state);
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: data.clientId, redirect_uri: location.origin + location.pathname, response_type: 'token',
      scope: 'https://www.googleapis.com/auth/gmail.readonly', state: state
    });
  }

  function decode(body) {
    var raw = atob(body.replace(/-/g, '+').replace(/_/g, '/'));
    return new TextDecoder().decode(Uint8Array.from(raw, function (c) { return c.charCodeAt(0); }));
  }

  function plainText(part) {
    if (part.mimeType === 'text/plain' && part.body && part.body.data) return decode(part.body.data);
    for (var i = 0; i < (part.parts || []).length; i++) {
      var found = plainText(part.parts[i]);
      if (found) return found;
    }
    return '';
  }

  async function checkGmail() {
    var get = async function (path) {
      var res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/' + path,
        { headers: { Authorization: 'Bearer ' + token() } });
      if (res.status === 401) sessionStorage.removeItem('gmailToken'); // tap again to sign in
      if (!res.ok) throw new Error('Gmail replied ' + res.status);
      return res.json();
    };
    try {
      notice('Checking Gmail…');
      var q = encodeURIComponent('(fastag OR petrol OR fuel OR "filling station") newer_than:7d');
      var list = await get('messages?maxResults=50&q=' + q);
      for (var item of list.messages || []) {
        if (data.seen.includes(item.id)) continue;
        var m = await get('messages/' + item.id + '?format=full');
        var subject = (m.payload.headers.find(function (h) { return h.name.toLowerCase() === 'subject'; }) || {}).value || '';
        addMessage(subject + '. ' + (plainText(m.payload) || m.snippet).slice(0, 1500), item.id, Number(m.internalDate));
        data.seen = data.seen.concat(item.id).slice(-500);
        save();
      }
      notice('Gmail checked.');
      render();
    } catch (err) {
      notice('Gmail check failed: ' + err.message);
    }
  }

  // Links from Shortcuts (#sms=..., #drive) and the Google sign-in reply.
  function handleLink() {
    var hash = location.hash.slice(1);
    if (!hash) return;
    history.replaceState(null, '', location.pathname);
    if (hash.startsWith('sms=')) {
      var text = hash.slice(4);
      try { text = decodeURIComponent(text); } catch (e) { /* keep as it is */ }
      notice(addMessage(text));
      render();
    } else if (hash === 'drive') {
      startTracking();
    } else {
      var p = new URLSearchParams(hash);
      if (p.get('access_token') && p.get('state') === sessionStorage.getItem('oauthState')) {
        sessionStorage.setItem('gmailToken', JSON.stringify(
          { value: p.get('access_token'), until: Date.now() + Number(p.get('expires_in')) * 1000 }));
        checkGmail();
      }
    }
  }

  $('drive').onclick = function () { data.tracking ? stopTracking() : startTracking(); };
  $('add').onclick = function () { notice(addMessage($('text').value)); $('text').value = ''; render(); };
  ['price', 'default', 'clientId'].forEach(function (id) {
    var field = id === 'default' ? 'mileage' : id;
    $(id).value = data[field];
    $(id).onchange = function () {
      var v = $(id).value.trim();
      if (id !== 'clientId') { v = Number(v); if (!(v > 0)) { $(id).value = data[field]; return; } }
      data[field] = v; save(); render();
    };
  });
  $('gmail').onclick = function () {
    if (!data.clientId) return notice('Enter your Google web client ID first.');
    token() ? checkGmail() : signIn();
  };
  $('export').onclick = function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = 'car-tracker-backup.json';
    a.click();
  };
  $('import').onchange = async function () {
    try {
      var saved = JSON.parse(await $('import').files[0].text());
      if (!Array.isArray(saved.events) || !Array.isArray(saved.trips)) throw new Error();
      Object.assign(data, saved);
      save();
      location.reload();
    } catch (e) { notice('That is not a Car Tracker backup.'); }
  };
  document.addEventListener('visibilitychange', keepAwake);
  window.addEventListener('hashchange', handleLink);
  setInterval(function () { if (data.open) apply(Core.checkStop(data.open, Date.now())); }, 30000);

  render();
  if (data.tracking) startTracking();
  handleLink();
  if (token()) checkGmail();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
})();
