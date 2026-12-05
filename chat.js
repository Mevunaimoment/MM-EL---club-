var DEFAULT_FB_URL = '';
var chatCode = localStorage.getItem('mmcc_chat_code') || '1325', chatUnlocked = false;
var activeChannel = 'Royal-Lobby', mediaRec = null, recChunks = new Array(), isRec = false;
var fbUrl = localStorage.getItem('mmcc_fb_url') || DEFAULT_FB_URL, fbStream = null, typingTimer = null;
var deviceId = localStorage.getItem('mmcc_dev_id') || ('dev_' + Math.random().toString(36).slice(2, 9));
localStorage.setItem('mmcc_dev_id', deviceId);
if (localStorage.getItem('mmcc_chat_alias') !== null) document.getElementById('chatAlias').value = localStorage.getItem('mmcc_chat_alias');

var chatStyle = document.createElement('style');
chatStyle.textContent =
  '.msg-row{display:flex;flex-direction:column;margin-bottom:10px;max-width:82%;animation:fadeIn .18s ease}' +
  '.msg-me{align-self:flex-end;margin-left:auto;background:linear-gradient(135deg,#660d1e,#3b0711);border:1px solid #d4af37;border-radius:14px 14px 2px 14px;padding:9px 12px}' +
  '.msg-them{align-self:flex-start;margin-right:auto;background:#0a3324;border:1px solid rgba(212,175,55,0.5);border-radius:14px 14px 14px 2px;padding:9px 12px}' +
  '.msg-hdr{font-size:0.66rem;color:#fae696;font-weight:bold;margin-bottom:3px;display:flex;justify-content:space-between;gap:10px}' +
  '.msg-ftr{font-size:0.62rem;color:#cbbd99;margin-top:4px;display:flex;justify-content:flex-end;align-items:center;gap:8px}' +
  '@keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}';
document.head.appendChild(chatStyle);

var chatInpEl = document.getElementById('chatMsgInput');
if (chatInpEl) {
  chatInpEl.addEventListener('input', function() { sendTypingSignal(); });
}

function unlockChat() {
  var val = document.getElementById('chatCodeInput').value.trim();
  if (val === chatCode) {
    chatUnlocked = true; document.getElementById('chatCodeInput').value = '';
    document.getElementById('chatGate').style.display = 'none';
    document.getElementById('chatRoom').style.display = 'block';
    updateSyncBadge(); renderChat(); connectLiveStream();
  } else { alert('Invalid Lounge Chat Code (Default: ' + chatCode + ')'); }
}
function lockChat() {
  chatUnlocked = false; closeLiveStream();
  document.getElementById('chatGate').style.display = 'block';
  document.getElementById('chatRoom').style.display = 'none';
}
function setChatCode() {
  if (prompt('Enter current 4-digit Chat Code:') !== chatCode) return alert('Incorrect code.');
  var next = prompt('Enter new 4-digit Chat Code:');
  if (next && next.length === 4 && !isNaN(next)) {
    chatCode = next; localStorage.setItem('mmcc_chat_code', next);
    alert('Chat code updated to ' + next);
    if (chatUnlocked) connectLiveStream();
  }
}
function switchChannel(ch, btn) {
  activeChannel = ch;
  document.querySelectorAll('.ch-btn').forEach(function(b) { b.classList.remove('gold'); });
  if (btn) btn.classList.add('gold');
  renderChat();
  if (chatUnlocked) connectLiveStream();
}
function chatKey() { return 'mmcc_v2_' + activeChannel; }
function getChatMap() { try { return JSON.parse(localStorage.getItem(chatKey())) || {}; } catch (e) { return {}; } }
function saveChatMap(map) {
  var keys = Object.keys(map);
  if (keys.length > 80) {
    keys.slice(0, keys.length - 80).forEach(function(k) { delete map.k; });
  }
  try { localStorage.setItem(chatKey(), JSON.stringify(map)); } catch (e) {}
}

function renderChat() {
  var log = document.getElementById('chatLog'), map = getChatMap();
  var pinBox = document.getElementById('pinnedBanner'), pinned = null;
  var keys = Object.keys(map).sort();
  log.innerHTML = '';
  keys.forEach(function(k) { var m = Reflect.get(map, k); if (m && m.pinned) pinned = m; });
  if (pinned) { pinBox.style.display = 'block'; pinBox.textContent = '📌 PINNED (' + pinned.who + '): ' + (pinned.text || 'Media'); }
  else { pinBox.style.display = 'none'; }
  if (!keys.length) { log.innerHTML = '<p style="text-align:center;margin:24px 0;">Start the conversation in #' + activeChannel + '...</p>'; return; }
  keys.forEach(function(k) {
    var m = Reflect.get(map, k); if (!m) return;
    var isMe = (m.dev === deviceId);
    var row = document.createElement('div'); row.className = 'msg-row ' + (isMe ? 'msg-me' : 'msg-them');
    var hdr = document.createElement('div'); hdr.className = 'msg-hdr';
    var nameSpan = document.createElement('span'); nameSpan.textContent = isMe ? 'You (' + m.who + ')' : m.who;
    var pinBtn = document.createElement('button'); pinBtn.style.cssText = 'background:none;border:none;color:#cbbd99;cursor:pointer;font-size:0.68rem;';
    pinBtn.textContent = m.pinned ? '📌' : '📍';
    pinBtn.onclick = function() { togglePinMsg(k, !m.pinned); };
    hdr.appendChild(nameSpan); hdr.appendChild(pinBtn); row.appendChild(hdr);
    if (m.text) { var txt = document.createElement('div'); txt.style.cssText = 'font-size:0.84rem;line-height:1.38;word-break:break-word;'; txt.textContent = m.text; row.appendChild(txt); }
    if (m.img) { var im = document.createElement('img'); im.className = 'chat-img'; im.src = m.img; row.appendChild(im); }
    if (m.audioId && audioDB) {
      var aud = document.createElement('audio'); aud.controls = true; aud.style.cssText = 'width:100%;height:32px;margin-top:6px;';
      audioDB.transaction('songs', 'readonly').objectStore('songs').get(m.audioId).onsuccess = function(ev) { if (ev.target.result) aud.src = URL.createObjectURL(ev.target.result); };
      row.appendChild(aud);
    }
    var ftr = document.createElement('div'); ftr.className = 'msg-ftr';
    var rBtn = document.createElement('button'); rBtn.style.cssText = 'background:none;border:none;color:#fae696;cursor:pointer;font-size:0.72rem;';
    rBtn.textContent = '👑 ' + (m.crown || 0);
    rBtn.onclick = function() { reactCrownMsg(k, (m.crown || 0) + 1); };
    var tSpan = document.createElement('span'); tSpan.textContent = m.time + (isMe ? ' ✓✓' : '');
    ftr.appendChild(rBtn); ftr.appendChild(tSpan); row.appendChild(ftr);
    log.appendChild(row);
  });
  log.scrollTop = log.scrollHeight;
}
function pushMsg(obj) {
  var who = document.getElementById('chatAlias').value.trim() || 'SOVEREIGN MEMBER';
  localStorage.setItem('mmcc_chat_alias', who);
  var key = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  obj.who = who; obj.dev = deviceId; obj.crown = 0;
  obj.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  var map = getChatMap(); Reflect.set(map, key, obj); saveChatMap(map); renderChat();
  if (fbUrl) {
    fetch(fbBase() + '/msgs/' + key + '.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) }).catch(function(){});
  }
}
function reactCrownMsg(key, nextVal) {
  var map = getChatMap(), m = Reflect.get(map, key);
  if (m) { m.crown = nextVal; saveChatMap(map); renderChat(); }
  if (fbUrl) fetch(fbBase() + '/msgs/' + key + '/crown.json', { method: 'PUT', body: JSON.stringify(nextVal) }).catch(function(){});
}
function togglePinMsg(key, state) {
  var map = getChatMap();
  Object.keys(map).forEach(function(k) { var item = Reflect.get(map, k); if (item) item.pinned = (k === key ? state : false); });
  saveChatMap(map); renderChat();
  if (fbUrl) fetch(fbBase() + '/msgs.json', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(map) }).catch(function(){});
}
function sendChatMsg() { if (!chatUnlocked) return; var inp = document.getElementById('chatMsgInput'), t = inp.value.trim(); if (t) { pushMsg({ text: t }); inp.value = ''; } }
function sendQuick(msg) { if (chatUnlocked) pushMsg({ text: msg }); }
function sendChatPhoto(inp) {
  if (!chatUnlocked) return;
  var file = inp.files.item(0); if (!file) return;
  var reader = new FileReader();
  reader.onload = function(ev) {
    var temp = new Image();
    temp.onload = function() {
      var scale = Math.min(1, 440 / Math.max(temp.width, temp.height));
      var cvs = document.createElement('canvas'); cvs.width = Math.round(temp.width * scale); cvs.height = Math.round(temp.height * scale);
      cvs.getContext('2d').drawImage(temp, 0, 0, cvs.width, cvs.height);
      pushMsg({ text: document.getElementById('chatMsgInput').value.trim(), img: cvs.toDataURL('image/jpeg', 0.78) });
      document.getElementById('chatMsgInput').value = ''; inp.value = '';
    };
    temp.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}
function toggleVoiceRec() {
  if (!chatUnlocked) return;
  var btn = document.getElementById('recBtn');
  if (!isRec) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return alert('Microphone not supported.');
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
      recChunks = new Array(); mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = function(e) { if (e.data.size > 0) recChunks.push(e.data); };
      mediaRec.onstop = function() {
        stream.getTracks().forEach(function(t) { t.stop(); });
        var aid = 'memo_' + Date.now();
        if (audioDB) audioDB.transaction('songs', 'readwrite').objectStore('songs').put(new Blob(recChunks, { type: 'audio/webm' }), aid);
        pushMsg({ text: '🎙️ Sovereign Voice Memo', audioId: aid });
      };
      mediaRec.start(); isRec = true; btn.textContent = '⏹️'; btn.style.background = '#660d1e';
    }).catch(function() { alert('Microphone permission denied.'); });
  } else { mediaRec.stop(); isRec = false; btn.textContent = '🎙️'; btn.style.background = '#0a3324'; }
}
function exportChatTxt() {
  var map = getChatMap(), keys = Object.keys(map).sort();
  if (!keys.length) return alert('No messages to export.');
  var lines = new Array("M'M™ HOTELS .inc · CHANNEL: #" + activeChannel, '================================================', '');
  keys.forEach(function(k) { var m = Reflect.get(map, k); lines.push(m.time + ' · ' + m.who + ': ' + (m.text || '') + (m.img ? ' (Photo)' : '')); });
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(new Array(lines.join('\r\n')), { type: 'text/plain;charset=utf-8' }));
  a.download = 'MMCC-' + activeChannel + '-Transcript.txt'; a.click();
}
function clearChat() {
  if (!confirm('Clear all messages in #' + activeChannel + '?')) return;
  localStorage.removeItem(chatKey()); renderChat();
  if (fbUrl) fetch(fbBase() + '/msgs.json', { method: 'DELETE' }).catch(function(){});
}
window.addEventListener('storage', function(e) { if (e.key === chatKey() && chatUnlocked) renderChat(); });

function updateSyncBadge() {
  var btn = document.getElementById('fbSyncBtn'); if (!btn) return;
  btn.textContent = fbUrl ? '🟢 Live Stream' : '🌐 Live Sync';
  if (fbUrl) btn.classList.add('gold'); else btn.classList.remove('gold');
}
function configureFirebase() {
  var inp = prompt('Paste Firebase Realtime Database URL:', fbUrl);
  if (inp === null) return;
  fbUrl = inp.trim().replace(/\/+$/, '');
  if (fbUrl && fbUrl.indexOf('https://') !== 0) return alert('Enter a valid https:// Firebase URL.');
  localStorage.setItem('mmcc_fb_url', fbUrl); updateSyncBadge();
  if (fbUrl && chatUnlocked) connectLiveStream(); else closeLiveStream();
}
function fbBase() { return fbUrl + '/mmcc_rooms/' + encodeURIComponent(chatCode) + '/' + encodeURIComponent(activeChannel); }
function sendTypingSignal() {
  if (!fbUrl || !chatUnlocked) return;
  clearTimeout(typingTimer);
  var who = document.getElementById('chatAlias').value.trim() || 'Member';
  fetch(fbBase() + '/typing.json', { method: 'PUT', body: JSON.stringify({ who: who, dev: deviceId, at: Date.now() }) }).catch(function(){});
  typingTimer = setTimeout(function() {
    fetch(fbBase() + '/typing.json', { method: 'DELETE' }).catch(function(){});
  }, 2200);
}
function closeLiveStream() { if (fbStream) { fbStream.close(); fbStream = null; } }
function connectLiveStream() {
  closeLiveStream();
  if (!fbUrl || !chatUnlocked) return;
  fbStream = new EventSource(fbBase() + '.json');
  fbStream.addEventListener('put', function(ev) {
    try {
      var pkt = JSON.parse(ev.data);
      if (pkt.path === '/' && pkt.data) {
        if (pkt.data.msgs) { saveChatMap(pkt.data.msgs); renderChat(); }
        showTypingStatus(pkt.data.typing);
      } else if (pkt.path === '/msgs') {
        saveChatMap(pkt.data || {}); renderChat();
      } else if (pkt.path.indexOf('/msgs/') === 0) {
        var parts = pkt.path.split('/');
        var mKey = parts.at(2), map = getChatMap();
        if (parts.length === 3) {
          if (pkt.data) Reflect.set(map, mKey, pkt.data); else Reflect.deleteProperty(map, mKey);
        } else if (parts.length === 4 && Reflect.get(map, mKey)) {
          Reflect.set(Reflect.get(map, mKey), parts.at(3), pkt.data);
        }
        saveChatMap(map); renderChat();
      } else if (pkt.path === '/typing') {
        showTypingStatus(pkt.data);
      }
    } catch (e) {}
  });
}
function showTypingStatus(t) {
  var bar = document.getElementById('typingIndicator');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'typingIndicator';
    bar.style.cssText = 'font-size:0.72rem;color:#fae696;font-style:italic;min-height:18px;margin-bottom:4px;';
    var log = document.getElementById('chatLog');
    if (log && log.parentNode) log.parentNode.insertBefore(bar, log.nextSibling);
  }
  if (t && t.dev !== deviceId && (Date.now() - t.at) < 4000) {
    bar.textContent = '✍️ ' + t.who + ' is typing...';
  } else { bar.textContent = ''; }
}

var defaultDepts = new Array(
  { t: '01 · Sovereign Flagship', img: 'QR-3D-Emblem-Flagship-Couture-Square.png' },
  { t: '02 · Haute Couture & Bags', img: 'QR-3D-Emblem-Clothing-Bags-Square.png' },
  { t: "03 · M'M™ Home Interior", img: 'MMCC-3D-Pyramid-Emblem-Cutout.png' },
  { t: "04 · M'M™ HOTELS .inc", img: 'QR-3D-Emblem-Flagship-Couture-VIP-Card.png' },
  { t: '05 · High Jewelry', img: 'MMCC-3D-Pyramid-Emblem-Cutout.png' },
  { t: '06 · Private Aviation', img: 'QR-3D-Emblem-RA109-Portal-Square.png' },
  { t: '07 · Superyacht Marina', img: 'QR-3D-Emblem-RA109-Portal-VIP-Card.png' },
  { t: '08 · Exotic Garage', img: 'MMCC-3D-Pyramid-Emblem-Cutout.png' },
  { t: '09 · Royal Culinary', img: 'MMCC-3D-Pyramid-Emblem-Cutout.png' },
  { t: '10 · Wellness Spa', img: 'MMCC-3D-Pyramid-Emblem-Cutout.png' },
  { t: '11 · RA 109 Portal & Art', img: 'QR-3D-Emblem-RA109-Portal-Square.png' },
  { t: '12 · Sovereign Vault', img: 'QR-3D-Emblem-Clothing-Bags-VIP-Card.png' },
  { t: '13 · VIP Concierge', img: 'QR-3D-Emblem-Flagship-Couture-VIP-Card.png' }
);
function saveCompressedPhoto(idx, file, imgEl) {
  var reader = new FileReader();
  reader.onload = function(ev) {
    var temp = new Image();
    temp.onload = function() {
      var scale = Math.min(1, 520 / Math.max(temp.width, temp.height));
      var cvs = document.createElement('canvas'); cvs.width = Math.round(temp.width * scale); cvs.height = Math.round(temp.height * scale);
      cvs.getContext('2d').drawImage(temp, 0, 0, cvs.width, cvs.height);
      var dataUrl = cvs.toDataURL('image/jpeg', 0.82);
      imgEl.src = dataUrl; localStorage.setItem('mmcc_dept_photo_' + idx, dataUrl);
    };
    temp.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}
function resetDeptPhotos() {
  if (!confirm('Reset all 13 department photos back to default emblems?')) return;
  for (var i = 0; i < 13; i++) localStorage.removeItem('mmcc_dept_photo_' + i);
  renderDepts();
}
function renderDepts() {
  var g = document.getElementById('deptGrid'); g.innerHTML = '';
  defaultDepts.forEach(function(item, idx) {
    var card = document.createElement('div'); card.className = 'box'; card.style.margin = '0';
    var p = document.createElement('p'); p.style.color = '#fae696'; p.style.fontWeight = 'bold'; p.textContent = item.t;
    var img = document.createElement('img'); img.className = 'prev'; img.src = localStorage.getItem('mmcc_dept_photo_' + idx) || item.img; img.style.marginBottom = '8px';
    var lbl = document.createElement('label'); lbl.className = 'btn'; lbl.textContent = '📷 Swap & Save Offline';
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true;
    inp.onchange = function() { if (inp.files.item(0)) saveCompressedPhoto(idx, inp.files.item(0), img); };
    lbl.appendChild(inp); card.appendChild(p); card.appendChild(img); card.appendChild(lbl); g.appendChild(card);
  });
}
function exportSuiteJson() {
  var payload = {
    vipGuest: localStorage.getItem('mmcc_vip_guest') || '', vipSuite: localStorage.getItem('mmcc_vip_suite') || '',
    royalLobby: getChatMap()
  };
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(new Array(JSON.stringify(payload)), { type: 'application/json' }));
  a.download = 'MMCC-Sovereign-Suite-Backup.json'; a.click();
}
function importSuiteJson(inp) {
  var file = inp.files.item(0); if (!file) return;
  var r = new FileReader();
  r.onload = function(ev) {
    try {
      var d = JSON.parse(ev.target.result);
      if (typeof d.vipGuest === 'string') { localStorage.setItem('mmcc_vip_guest', d.vipGuest); document.getElementById('guestName').value = d.vipGuest; }
      if (typeof d.vipSuite === 'string') { localStorage.setItem('mmcc_vip_suite', d.vipSuite); document.getElementById('suiteNo').value = d.vipSuite; }
      if (d.royalLobby) { saveChatMap(d.royalLobby); if (chatUnlocked) renderChat(); }
      drawPass(); alert('Backup restored!');
    } catch (err) { alert('Invalid JSON file.'); }
  };
  r.readAsText(file);
}
renderDepts();
