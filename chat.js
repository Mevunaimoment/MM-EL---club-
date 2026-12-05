var chatCode = localStorage.getItem('mmcc_chat_code') || '1325', chatUnlocked = false;
var activeChannel = 'Royal-Lobby', mediaRec = null, recChunks = new Array(), isRec = false;
var fbUrl = localStorage.getItem('mmcc_fb_url') || '', fbPollTimer = null;
if (localStorage.getItem('mmcc_chat_alias') !== null) document.getElementById('chatAlias').value = localStorage.getItem('mmcc_chat_alias');

function unlockChat() {
  var val = document.getElementById('chatCodeInput').value.trim();
  if (val === chatCode) {
    chatUnlocked = true; document.getElementById('chatCodeInput').value = '';
    document.getElementById('chatGate').style.display = 'none';
    document.getElementById('chatRoom').style.display = 'block';
    updateSyncBadge(); renderChat();
    if (fbUrl) { syncFromFirebase(); startFbPoll(); }
  } else { alert('Invalid Lounge Chat Code (Default: ' + chatCode + ')'); }
}
function lockChat() { chatUnlocked = false; clearInterval(fbPollTimer); document.getElementById('chatGate').style.display = 'block'; document.getElementById('chatRoom').style.display = 'none'; }
function setChatCode() {
  if (prompt('Enter current 4-digit Chat Code:') !== chatCode) return alert('Incorrect code.');
  var next = prompt('Enter new 4-digit Chat Code:');
  if (next && next.length === 4 && !isNaN(next)) { chatCode = next; localStorage.setItem('mmcc_chat_code', next); alert('Chat code updated to ' + next); }
}
function switchChannel(ch, btn) {
  activeChannel = ch;
  document.querySelectorAll('.ch-btn').forEach(function(b) { b.classList.remove('gold'); });
  if (btn) btn.classList.add('gold');
  renderChat();
  if (chatUnlocked && fbUrl) syncFromFirebase();
}
function chatKey() { return 'mmcc_chat_' + activeChannel; }
function getChatMsgs() { try { return JSON.parse(localStorage.getItem(chatKey())) || new Array(); } catch (e) { return new Array(); } }
function saveChatMsgs(msgs) {
  if (msgs.length > 80) msgs = msgs.slice(-80);
  try { localStorage.setItem(chatKey(), JSON.stringify(msgs)); }
  catch (err) { alert('Browser storage full. Export .TXT and clear old media.'); }
  pushToFirebase(msgs);
}
function renderChat() {
  var log = document.getElementById('chatLog'), msgs = getChatMsgs();
  var pinBox = document.getElementById('pinnedBanner'), pinned = null;
  log.innerHTML = '';
  msgs.forEach(function(m) { if (m.pinned) pinned = m; });
  if (pinned) { pinBox.style.display = 'block'; pinBox.textContent = '📌 PINNED (' + pinned.who + '): ' + (pinned.text || 'Media'); }
  else { pinBox.style.display = 'none'; }
  if (!msgs.length) { log.innerHTML = '<p style="text-align:center;margin:20px 0;">No messages in #' + activeChannel + ' yet.</p>'; return; }
  msgs.forEach(function(m, idx) {
    var row = document.createElement('div'); row.className = 'chat-msg';
    var top = document.createElement('div'); top.className = 'chat-meta';
    var info = document.createElement('span'); info.textContent = m.who + ' · ' + m.time;
    var acts = document.createElement('span');
    var rBtn = document.createElement('button'); rBtn.style.cssText = 'background:none;border:none;color:#fae696;cursor:pointer;margin-right:6px;font-size:0.72rem;';
    rBtn.textContent = '👑 ' + (m.crown || 0);
    rBtn.onclick = function() { var a = getChatMsgs(); a.at(idx).crown = (a.at(idx).crown || 0) + 1; saveChatMsgs(a); renderChat(); };
    var pBtn = document.createElement('button'); pBtn.style.cssText = 'background:none;border:none;color:#cbbd99;cursor:pointer;font-size:0.72rem;';
    pBtn.textContent = m.pinned ? '📌 Unpin' : '📌';
    pBtn.onclick = function() { var a = getChatMsgs(); var was = !!a.at(idx).pinned; a.forEach(function(x){ x.pinned = false; }); a.at(idx).pinned = !was; saveChatMsgs(a); renderChat(); };
    acts.appendChild(rBtn); acts.appendChild(pBtn); top.appendChild(info); top.appendChild(acts); row.appendChild(top);
    if (m.text) { var txt = document.createElement('div'); txt.style.fontSize = '0.82rem'; txt.textContent = m.text; row.appendChild(txt); }
    if (m.img) { var im = document.createElement('img'); im.className = 'chat-img'; im.src = m.img; row.appendChild(im); }
    if (m.audioId && audioDB) {
      var aud = document.createElement('audio'); aud.controls = true; aud.style.cssText = 'width:100%;height:32px;margin-top:6px;';
      audioDB.transaction('songs', 'readonly').objectStore('songs').get(m.audioId).onsuccess = function(ev) { if (ev.target.result) aud.src = URL.createObjectURL(ev.target.result); };
      row.appendChild(aud);
    }
    log.appendChild(row);
  });
  log.scrollTop = log.scrollHeight;
}
function pushMsg(obj) {
  var who = document.getElementById('chatAlias').value.trim() || 'SOVEREIGN MEMBER';
  localStorage.setItem('mmcc_chat_alias', who);
  obj.who = who; obj.time = new Date().toLocaleTimeString(); obj.crown = 0;
  var msgs = getChatMsgs(); msgs.push(obj); saveChatMsgs(msgs); renderChat();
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
  var msgs = getChatMsgs(); if (!msgs.length) return alert('No messages to export.');
  var lines = new Array("M'M™ HOTELS .inc · CHANNEL: #" + activeChannel, '================================================', '');
  msgs.forEach(function(m) { lines.push(m.time + ' · ' + m.who + ': ' + (m.text || '') + (m.img ? ' (Photo)' : '') + (m.audioId ? ' (Voice Memo)' : '')); });
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(new Array(lines.join('\r\n')), { type: 'text/plain;charset=utf-8' }));
  a.download = 'MMCC-' + activeChannel + '-Transcript.txt'; a.click();
}
function clearChat() { if (confirm('Clear all messages in #' + activeChannel + '?')) { localStorage.removeItem(chatKey()); pushToFirebase(new Array()); renderChat(); } }
window.addEventListener('storage', function(e) { if (e.key === chatKey() && chatUnlocked) renderChat(); });

function updateSyncBadge() {
  var btn = document.getElementById('fbSyncBtn'); if (!btn) return;
  btn.textContent = fbUrl ? '🟢 Live ON' : '🌐 Live Sync';
  if (fbUrl) btn.classList.add('gold'); else btn.classList.remove('gold');
}
function configureFirebase() {
  var inp = prompt('Paste Firebase Realtime Database URL (leave blank for Local Offline mode):', fbUrl);
  if (inp === null) return;
  fbUrl = inp.trim().replace(/\/+$/, '');
  if (fbUrl && fbUrl.indexOf('https://') !== 0) return alert('Enter a valid https:// Firebase URL.');
  localStorage.setItem('mmcc_fb_url', fbUrl); updateSyncBadge();
  if (fbUrl && chatUnlocked) { syncFromFirebase(); startFbPoll(); } else { clearInterval(fbPollTimer); }
}
function fbEndpoint() { return fbUrl + '/mmcc_rooms/' + encodeURIComponent(chatCode) + '/' + encodeURIComponent(activeChannel) + '.json'; }
function pushToFirebase(msgs) { if (fbUrl) fetch(fbEndpoint(), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(msgs) }).catch(function(){}); }
function syncFromFirebase() {
  if (!fbUrl || !chatUnlocked) return;
  fetch(fbEndpoint()).then(function(r) { return r.json(); }).then(function(data) {
    if (Array.isArray(data) && JSON.stringify(data) !== localStorage.getItem(chatKey())) {
      localStorage.setItem(chatKey(), JSON.stringify(data)); renderChat();
    }
  }).catch(function(){});
}
function startFbPoll() { clearInterval(fbPollTimer); if (fbUrl) fbPollTimer = setInterval(syncFromFirebase, 3500); }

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
      imgEl.src = dataUrl;
      localStorage.setItem('mmcc_dept_photo_' + idx, dataUrl);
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
    wallpaper: localStorage.getItem('mmcc_wp') || '',
    royalLobby: JSON.parse(localStorage.getItem('mmcc_chat_Royal-Lobby')) || new Array(),
    aviationMarina: JSON.parse(localStorage.getItem('mmcc_chat_Aviation-Marina')) || new Array(),
    hauteCouture: JSON.parse(localStorage.getItem('mmcc_chat_Haute-Couture')) || new Array(),
    highJewelry: JSON.parse(localStorage.getItem('mmcc_chat_High-Jewelry')) || new Array()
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
      if (d.wallpaper) { localStorage.setItem('mmcc_wp', d.wallpaper); loadWp(); }
      if (d.royalLobby) localStorage.setItem('mmcc_chat_Royal-Lobby', JSON.stringify(d.royalLobby));
      if (d.aviationMarina) localStorage.setItem('mmcc_chat_Aviation-Marina', JSON.stringify(d.aviationMarina));
      if (d.hauteCouture) localStorage.setItem('mmcc_chat_Haute-Couture', JSON.stringify(d.hauteCouture));
      if (d.highJewelry) localStorage.setItem('mmcc_chat_High-Jewelry', JSON.stringify(d.highJewelry));
      if (chatUnlocked) renderChat();
      drawPass(); alert('Backup restored!');
    } catch (err) { alert('Invalid JSON file.'); }
  };
  r.readAsText(file);
}
renderDepts();
