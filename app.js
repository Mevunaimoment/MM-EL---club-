document.getElementById('appMain').innerHTML =
  '<div id="audioBar" class="box" style="display:none;"><p id="audioName" style="color:#fae696;">Playing</p><audio id="player" controls loop style="width:100%;height:36px;"></audio></div>' +
  '<section id="tab-welcome" class="tab active">' +
    '<div class="hero">' +
      '<img src="MMCC-3D-Pyramid-Emblem-Cutout.png" alt="Crest" style="width:110px;height:110px;object-fit:contain;margin-bottom:10px;" onerror="this.style.display=\'none\'" />' +
      '<h1>WELCOME TO M\'M™ HOTELS .inc</h1>' +
      '<div style="font-size:0.76rem;color:#d4af37;letter-spacing:1.5px;margin-bottom:10px;">13-DEPARTMENT COUNTRY CLUB.INC ® · MEVUNAI MOMENT™ ESTATE</div>' +
      '<p style="max-width:620px;margin:0 auto 14px;">Private Sovereign Hospitality, Haute Couture Atelier, High Jewelry &amp; Horology, Private Aviation, Superyacht Marina, and 13 curated estate divisions—saved offline in your browser.</p>' +
      '<div class="grid" style="text-align:left;margin-top:12px;">' +
        '<div class="box" style="margin:0;"><h2>🎬 Suite Cinema &amp; VIP Pass</h2><p>3 video screens + 3D Pyramid Crest VIP Pass.</p><button class="btn gold" onclick="showTab(\'suite\')">Open Suite ➔</button></div>' +
        '<div class="box" style="margin:0;"><h2>✒️ 24K Gold Watermarker</h2><p>Stamp any photo with your 24K gold crest.</p><button class="btn gold" onclick="showTab(\'stamp\')">Open Stamp ➔</button></div>' +
        '<div class="box" style="margin:0;"><h2>🏛️ 13 Sovereign Departments</h2><p>Swap &amp; save custom photos offline.</p><button class="btn gold" onclick="showTab(\'depts\')">Explore Depts ➔</button></div>' +
        '<div class="box" style="margin:0;"><h2>💬 Private Lounge Chat</h2><p>Code-gated local &amp; live member salon.</p><button class="btn gold" onclick="showTab(\'chat\')">Enter Chat ➔</button></div>' +
      '</div>' +
    '</div>' +
    '<div class="box" style="text-align:center;">' +
      '<h2>🖼️ Sovereign Wallpaper &amp; 💾 Suite Backup</h2>' +
      '<div style="display:flex;gap:8px;max-width:540px;margin:0 auto;flex-wrap:wrap;">' +
        '<label class="btn gold" style="flex:1;">📷 Wallpaper<input type="file" accept="image/*" hidden onchange="setWp(this)" /></label>' +
        '<button class="btn" style="flex:1;" onclick="resetWp()">↺ Default Bg</button>' +
        '<button class="btn gold" style="flex:1;" onclick="exportSuiteJson()">⬇ Backup JSON</button>' +
        '<label class="btn" style="flex:1;">⬆ Restore JSON<input type="file" accept=".json,application/json" hidden onchange="importSuiteJson(this)" /></label>' +
      '</div>' +
    '</div>' +
  '</section>' +
  '<section id="tab-suite" class="tab">' +
    '<div class="box"><h2>🎬 3 Sovereign Video Screens</h2><div class="grid">' +
      '<div><p>Screen 01 · Royal Lobby</p><video id="v1" controls loop playsinline></video><label class="btn gold" style="margin-top:6px;">Load Video<input type="file" accept="video/*" hidden onchange="loadVid(1,this)" /></label></div>' +
      '<div><p>Screen 02 · Jewelry Vitrine</p><video id="v2" controls loop playsinline></video><label class="btn gold" style="margin-top:6px;">Load Video<input type="file" accept="video/*" hidden onchange="loadVid(2,this)" /></label></div>' +
      '<div><p>Screen 03 · Jet &amp; Yacht</p><video id="v3" controls loop playsinline></video><label class="btn gold" style="margin-top:6px;">Load Video<input type="file" accept="video/*" hidden onchange="loadVid(3,this)" /></label></div>' +
    '</div></div>' +
    '<div class="box"><h2>🪪 VIP Suite Pass (Auto-Saved Offline)</h2>' +
      '<input type="text" id="guestName" value="SOVEREIGN VIP GUEST" oninput="saveAndDrawPass()" />' +
      '<input type="text" id="suiteNo" value="SUITE N° 404 · ROYAL PENTHOUSE" oninput="saveAndDrawPass()" />' +
      '<canvas id="passCanvas" width="640" height="320"></canvas>' +
      '<button class="btn gold" style="margin-top:8px;" onclick="dlCanvas(\'passCanvas\',\'VIP-Pass.png\')">⬇ Download Pass PNG</button>' +
    '</div>' +
  '</section>' +
  '<section id="tab-stamp" class="tab">' +
    '<div class="box"><h2>✒️ 24K Gold Watermarker</h2>' +
      '<input type="text" id="stampText" value="13-DEPARTMENT COUNTRY CLUB.INC ®" oninput="renderStamp()" />' +
      '<label class="btn gold" style="margin-bottom:8px;">📷 Choose Photo<input type="file" accept="image/*" hidden onchange="loadStamp(this)" /></label>' +
      '<canvas id="stampCanvas" width="640" height="380"></canvas>' +
      '<button class="btn gold" style="margin-top:8px;" onclick="dlCanvas(\'stampCanvas\',\'MMCC-24K.png\')">⬇ Download Stamped PNG</button>' +
    '</div>' +
  '</section>' +
  '<section id="tab-depts" class="tab">' +
    '<div class="box">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;"><h2 style="margin:0;">🏛️ 13-Department Country Club.inc ®</h2><button class="pill" onclick="resetDeptPhotos()">↺ Reset Photos</button></div>' +
      '<p>Swapped photos save automatically offline in your browser.</p>' +
      '<div id="deptGrid" class="grid"></div>' +
    '</div>' +
  '</section>' +
  '<section id="tab-chat" class="tab">' +
    '<div id="chatGate" class="box" style="text-align:center;">' +
      '<h2>🔐 Private Member Lounge Chat</h2><p>Enter 4-Digit Chat Code (Default: 1325)</p>' +
      '<input type="password" id="chatCodeInput" maxlength="4" placeholder="1325" style="max-width:200px;text-align:center;letter-spacing:6px;margin:0 auto 10px;display:block;" />' +
      '<button class="btn gold" style="max-width:200px;margin:0 auto;" onclick="unlockChat()">Unlock Lounge Chat ➔</button>' +
    '</div>' +
    '<div id="chatRoom" class="box" style="display:none;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px;flex-wrap:wrap;">' +
        '<h2 style="margin:0;">💬 Private Lounge Salon</h2>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;"><button id="fbSyncBtn" class="pill" onclick="configureFirebase()">🌐 Live Sync</button><button class="pill gold" onclick="exportChatTxt()">⬇ .TXT</button><button class="pill" onclick="setChatCode()">🔑 Code</button><button class="pill" onclick="clearChat()">🗑 Clear</button><button class="pill" onclick="lockChat()">🔒 Lock</button></div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:8px;">' +
        '<button class="pill gold ch-btn" onclick="switchChannel(\'Royal-Lobby\',this)">#Royal-Lobby</button>' +
        '<button class="pill ch-btn" onclick="switchChannel(\'Aviation-Marina\',this)">#Aviation-Marina</button>' +
        '<button class="pill ch-btn" onclick="switchChannel(\'Haute-Couture\',this)">#Haute-Couture</button>' +
        '<button class="pill ch-btn" onclick="switchChannel(\'High-Jewelry\',this)">#High-Jewelry</button>' +
      '</div>' +
      '<div id="pinnedBanner" style="display:none;background:#0a3324;border:1px solid #d4af37;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:0.75rem;color:#fae696;"></div>' +
      '<div id="chatLog" class="chat-log"></div>' +
      '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">' +
        '<button class="pill" onclick="sendQuick(\'🥂 Champagne Service requested to Suite.\')">🥂 Champagne</button>' +
        '<button class="pill" onclick="sendQuick(\'🚁 Helipad Charter &amp; Flight Prep requested.\')">🚁 Helipad</button>' +
        '<button class="pill" onclick="sendQuick(\'🚘 Chauffeur &amp; Valet Dispatch requested.\')">🚘 Valet</button>' +
        '<button class="pill" onclick="sendQuick(\'🏛️ Private Salon Table Reservation requested.\')">🏛️ Salon</button>' +
      '</div>' +
      '<input type="text" id="chatAlias" value="SOVEREIGN MEMBER" placeholder="Your Member Alias" />' +
      '<div style="display:flex;gap:6px;align-items:center;">' +
        '<label class="btn" style="width:auto;padding:8px 10px;">📷<input type="file" accept="image/*" hidden onchange="sendChatPhoto(this)" /></label>' +
        '<button id="recBtn" class="btn" style="width:auto;padding:8px 10px;" onclick="toggleVoiceRec()">🎙️</button>' +
        '<input type="text" id="chatMsgInput" placeholder="Write a private lounge note..." style="margin:0;" onkeydown="if(event.key===\'Enter\')sendChatMsg()" />' +
        '<button class="btn gold" style="width:auto;padding:8px 14px;" onclick="sendChatMsg()">Send ➔</button>' +
      '</div>' +
    '</div>' +
  '</section>';

var suitePin = localStorage.getItem('mmcc_pin') || '1325', enteredPin = '';
var introTimer = null, chimeAudio = new Audio(), customChime = '', audioDB = null;
var crestImg = new Image();
crestImg.onload = function() { drawPass(); };
crestImg.src = 'MMCC-3D-Pyramid-Emblem-Cutout.png';
if (localStorage.getItem('mmcc_vip_guest') !== null) document.getElementById('guestName').value = localStorage.getItem('mmcc_vip_guest');
if (localStorage.getItem('mmcc_vip_suite') !== null) document.getElementById('suiteNo').value = localStorage.getItem('mmcc_vip_suite');

var dbReq = indexedDB.open('MMCC_AudioVault', 1);
dbReq.onupgradeneeded = function(e) { e.target.result.createObjectStore('songs'); };
dbReq.onsuccess = function(e) {
  audioDB = e.target.result;
  audioDB.transaction('songs', 'readonly').objectStore('songs').get('intro_song').onsuccess = function(ev) {
    if (ev.target.result) customChime = URL.createObjectURL(ev.target.result);
  };
};

function updateDots() {
  var s = '';
  for (var i = 0; i < 4; i++) s += (i < enteredPin.length ? '● ' : '○ ');
  document.getElementById('pinDots').textContent = s.trim();
}
function pressPin(d) {
  if (enteredPin.length >= 4) return;
  enteredPin += d; updateDots();
  if (enteredPin.length === 4) {
    if (enteredPin === suitePin) {
      setTimeout(function() {
        document.getElementById('lockScreen').classList.add('hidden');
        enteredPin = ''; updateDots();
        startIntro();
      }, 150);
    } else { alert('Wrong PIN (Default: ' + suitePin + ')'); enteredPin = ''; updateDots(); }
  }
}
function backPin() { enteredPin = enteredPin.slice(0, -1); updateDots(); }
function lockApp() {
  closeIntro();
  if (typeof lockChat === 'function') lockChat();
  enteredPin = ''; updateDots();
  document.getElementById('lockScreen').classList.remove('hidden');
}
function setCustomPin() {
  if (prompt('Current 4-digit PIN:') !== suitePin) return alert('Incorrect PIN');
  var n = prompt('New 4-digit PIN:');
  if (n && n.length === 4 && !isNaN(n)) { suitePin = n; localStorage.setItem('mmcc_pin', n); alert('PIN updated to ' + n); }
}
function playDefaultChime() {
  try {
    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (var i = 0; i < 3; i++) {
      var osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(261.63 * (i + 1), ctx.currentTime + i * 0.25);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.25 + 1.5);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.25); osc.stop(ctx.currentTime + i * 0.25 + 1.6);
    }
  } catch (e) {}
}
function startIntro() {
  clearInterval(introTimer);
  document.getElementById('introScreen').classList.remove('hidden');
  document.getElementById('introFill').style.width = '0%';
  if (customChime) { chimeAudio.src = customChime; chimeAudio.currentTime = 0; chimeAudio.play().catch(function(){}); }
  else { playDefaultChime(); }
  var el = 0;
  introTimer = setInterval(function() {
    el += 0.25;
    document.getElementById('introFill').style.width = Math.min(100, (el / 15) * 100) + '%';
    document.getElementById('introTimer').textContent = 'Sovereign Welcome Sequence · ' + Math.max(0, Math.ceil(15 - el)) + 's';
    if (el >= 15) closeIntro();
  }, 250);
}
function closeIntro() { clearInterval(introTimer); chimeAudio.pause(); document.getElementById('introScreen').classList.add('hidden'); }
function swapChime(inp) {
  var f = inp.files.item(0); if (!f) return;
  customChime = URL.createObjectURL(f); chimeAudio.src = customChime; chimeAudio.play().catch(function(){});
  if (audioDB) audioDB.transaction('songs', 'readwrite').objectStore('songs').put(f, 'intro_song');
}
function resetChime() {
  chimeAudio.pause(); customChime = '';
  if (audioDB) audioDB.transaction('songs', 'readwrite').objectStore('songs').delete('intro_song');
  playDefaultChime(); alert('Intro song reset to default chime.');
}
function showTab(t) {
  document.querySelectorAll('.tab').forEach(function(el) { el.classList.remove('active'); });
  document.querySelectorAll('nav button').forEach(function(el) { el.classList.remove('active'); });
  document.getElementById('tab-' + t).classList.add('active');
  document.getElementById('btn-' + t).classList.add('active');
  if (t === 'chat' && typeof renderChat === 'function' && chatUnlocked) renderChat();
}
function playAudio(inp) {
  var f = inp.files.item(0); if (!f) return;
  document.getElementById('audioBar').style.display = 'block';
  document.getElementById('audioName').textContent = '🎵 ' + f.name;
  var p = document.getElementById('player'); p.src = URL.createObjectURL(f); p.play();
}
function loadVid(n, inp) { var f = inp.files.item(0); if (!f) return; var v = document.getElementById('v' + n); v.src = URL.createObjectURL(f); v.play(); }
function saveAndDrawPass() {
  localStorage.setItem('mmcc_vip_guest', document.getElementById('guestName').value);
  localStorage.setItem('mmcc_vip_suite', document.getElementById('suiteNo').value);
  drawPass();
}
function drawPass() {
  var c = document.getElementById('passCanvas'), ctx = c.getContext('2d');
  ctx.fillStyle = '#051f15'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 4; ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
  if (crestImg.complete && crestImg.naturalWidth > 0) ctx.drawImage(crestImg, c.width - 175, 42, 135, 135);
  ctx.fillStyle = '#fae696'; ctx.font = 'bold 21px Georgia'; ctx.fillText("M'M™ HOTELS .inc · VIP SUITE PASS", 32, 58);
  ctx.fillStyle = '#fbf7ee'; ctx.font = '16px Georgia';
  ctx.fillText('GUEST: ' + document.getElementById('guestName').value.toUpperCase(), 32, 130);
  ctx.fillText('SUITE: ' + document.getElementById('suiteNo').value.toUpperCase(), 32, 175);
  ctx.fillStyle = '#d4af37'; ctx.font = '13px Georgia'; ctx.fillText('13-DEPARTMENT COUNTRY CLUB.INC ®', 32, 275);
}
var stampImg = null;
function loadStamp(inp) { var f = inp.files.item(0); if (!f) return; var img = new Image(); img.onload = function() { stampImg = img; renderStamp(); }; img.src = URL.createObjectURL(f); }
function renderStamp() {
  var c = document.getElementById('stampCanvas'), ctx = c.getContext('2d');
  if (stampImg) { c.width = stampImg.naturalWidth; c.height = stampImg.naturalHeight; ctx.drawImage(stampImg, 0, 0); }
  else { ctx.fillStyle = '#051f15'; ctx.fillRect(0, 0, c.width, c.height); }
  var sz = Math.max(20, Math.round(c.width * 0.042));
  ctx.font = 'bold ' + sz + 'px Georgia'; ctx.fillStyle = '#fae696'; ctx.textAlign = 'center';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
  ctx.fillText(document.getElementById('stampText').value, c.width / 2, c.height - sz);
}
function dlCanvas(id, name) { var a = document.createElement('a'); a.download = name; a.href = document.getElementById(id).toDataURL('image/png'); a.click(); }
function loadSavedMp3() {
  if (!audioDB) return;
  audioDB.transaction('songs', 'readonly').objectStore('songs').get('lounge_mp3').onsuccess = function(e) {
    var rec = e.target.result;
    if (rec && rec.file) {
      document.getElementById('audioBar').style.display = 'block';
      document.getElementById('audioName').textContent = '🎵 ' + (rec.name || 'Saved Lounge Track');
      document.getElementById('player').src = URL.createObjectURL(rec.file);
    }
  };
}
function playAudio(inp) {
  var f = inp.files.item(0); if (!f) return;
  document.getElementById('audioBar').style.display = 'block';
  document.getElementById('audioName').textContent = '🎵 ' + f.name;
  var p = document.getElementById('player'); p.src = URL.createObjectURL(f); p.play();
  if (audioDB) {
    audioDB.transaction('songs', 'readwrite').objectStore('songs').put({ file: f, name: f.name }, 'lounge_mp3');
  }
}

function loadWp() {
  if (!audioDB) return;
  audioDB.transaction('songs', 'readonly').objectStore('songs').get('app_wp').onsuccess = function(e) {
    var blob = e.target.result;
    document.body.style.background = blob
      ? 'linear-gradient(rgba(3,19,13,0.78),rgba(3,19,13,0.9)), url(' + URL.createObjectURL(blob) + ') center/cover fixed'
      : '#03130d';
  };
}
function setWp(inp) {
  var f = inp.files.item(0); if (!f) return;
  if (audioDB) {
    var tx = audioDB.transaction('songs', 'readwrite');
    tx.objectStore('songs').put(f, 'app_wp');
    tx.oncomplete = function() { loadWp(); inp.value = ''; };
  }
}
function resetWp() {
  if (audioDB) {
    var tx = audioDB.transaction('songs', 'readwrite');
    tx.objectStore('songs').delete('app_wp');
    tx.oncomplete = function() { loadWp(); };
  }
}
var origDbSuccess = dbReq.onsuccess;
dbReq.onsuccess = function(e) { origDbSuccess(e); loadWp(); loadSavedMp3(); };
drawPass(); renderStamp();
