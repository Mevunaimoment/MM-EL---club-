(function() {
  var st = document.createElement('style');
  st.textContent =
    '#mmClockBar{background:#020e09;border-bottom:1px solid rgba(212,175,55,0.45);color:#cbbd99;font:0.68rem Georgia,serif;padding:5px 12px;display:flex;gap:14px;overflow-x:auto;white-space:nowrap;justify-content:center}' +
    '#mmClockBar span b{color:#fae696}';
  document.head.appendChild(st);

  var clockBar = document.createElement('div');
  clockBar.id = 'mmClockBar';
  var hdr = document.querySelector('header');
  if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(clockBar, hdr.nextSibling);
  else document.body.insertBefore(clockBar, document.body.firstChild);

  var zones = new Array(
    { city: 'ISRAEL', tz: 'Asia/Jerusalem' },
    { city: 'MEXICO', tz: 'America/Mexico_City' },
    { city: 'CHICAGO', tz: 'America/Chicago' },
    { city: 'RUSSIA', tz: 'Europe/Moscow' },
    { city: 'COLOMBIA', tz: 'America/Bogota' }
  );

  function tickClocks() {
    var now = new Date();
    clockBar.innerHTML = zones.map(function(z) {
      var t = now.toLocaleTimeString('en-GB', { timeZone: z.tz, hour: '2-digit', minute: '2-digit' });
      return '<span><b>' + z.city + '</b> ' + t + '</span>';
    }).join('');
  }

  tickClocks();
  setInterval(tickClocks, 15000);
})();
