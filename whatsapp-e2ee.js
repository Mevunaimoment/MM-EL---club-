(function() {
   var DEFAULT_FB_URL = 'https://firebasedatabase.app';

  var roomCode = localStorage.getItem('mmcc_chat_code') || '1325';
  var e2eeSecret = localStorage.getItem('mmcc_e2ee_key') || 'MMCC-SOVEREIGN-2026';
  var fbUrl = localStorage.getItem('mmcc_fb_url') || DEFAULT_FB_URL;
  var activeRoom = 'Royal-Lobby', fbStream = null, typingTimer = null, waDb = null;
  var deviceId = localStorage.getItem('mmcc_dev_id') || ('dev_' + Math.random().toString(36).slice(2, 9));
  localStorage.setItem('mmcc_dev_id', deviceId);

  var waDbReq = indexedDB.open('MMCC_WhatsAppMedia', 1);
  waDbReq.onupgradeneeded = function(e) { e.target.result.createObjectStore('media'); };
  waDbReq.onsuccess = function(e) { waDb = e.target.result; applyWaWallpaper(); };

  var rooms = new Array(
    { id: 'Royal-Lobby', name: 'Royal Lobby Salon', icon: '👑', sub: 'online · Sovereign Suite Desk' },
    { id: 'Aviation-Marina', name: 'Jet & Superyacht Desk', icon: '🚁', sub: 'online · Helipad & Berth 01' },
    { id: 'Haute-Couture', name: 'Haute Couture Atelier', icon: '👜', sub: 'online · Private Fitting Room' },
    { id: 'High-Jewelry', name: 'High Jewelry Vault', icon: '💎', sub: 'online · Horology & Gems' },
    { id: 'VIP-Concierge', name: '24/7 Sovereign Concierge', icon: '🥂', sub: 'online · Instant Dispatch' }
  );
  var unreadMap = {};

  var st = document.createElement('style');
  st.textContent =
    '#tab-wa.wa-open{display:flex;flex-direction:column;height:calc(100vh - 118px);min-height:480px;background:#03130d;border:1.5px solid #d4af37;border-radius:14px;overflow:hidden;font-family:Georgia,serif;box-shadow:0 10px 30px rgba(0,0,0,0.65)}' +
    '.wa-hdr{background:linear-gradient(135deg,#020e09 0%,#072419 60%,#2b050c 100%);color:#fae696;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:6px;border-bottom:1.5px solid #d4af37}' +
    '.wa-subhdr{background:#020e09;padding:7px 10px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(212,175,55,0.45);gap:6px;flex-wrap:wrap}' +
    '.wa-body{flex:1;display:flex;overflow:hidden}' +
    '.wa-side{width:255px;background:#041710;border-right:1px solid rgba(212,175,55,0.45);overflow-y:auto;display:flex;flex-direction:column}' +
    '.wa-chat{flex:1;display:flex;flex-direction:column;background-color:#03130d;background-image:radial-gradient(rgba(212,175,55,0.11) 1px,transparent 1px);background-size:18px 18px;background-position:center}' +
    '.wa-item{padding:11px 12px;border-bottom:1px solid rgba(212,175,55,0.2);cursor:pointer;display:flex;align-items:center;gap:10px}' +
    '.wa-item.act,.wa-item:hover{background:#0a3324}' +
    '.wa-av{width:40px;height:40px;border-radius:50%;background:radial-gradient(circle,#660d1e,#2b050c);border:1.5px solid #d4af37;display:flex;align-items:center;justify-content:center;font-size:1.15rem;flex-shrink:0}' +
    '.wa-msgs{flex:1;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:8px}' +
    '.wa-b{max-width:80%;padding:8px 11px;border-radius:12px;font-size:0.85rem;line-height:1.42;word-break:break-word;box-shadow:0 2px 6px rgba(0,0,0,0.45)}' +
    '.wa-me{align-self:flex-end;background:linear-gradient(135deg,#660d1e,#3b0711);border:1px solid #d4af37;border-top-right-radius:2px;color:#fbf7ee}' +
    '.wa-th{align-self:flex-start;background:#072419;border:1px solid rgba(212,175,55,0.55);border-top-left-radius:2px;color:#fbf7ee}' +
    '.wa-meta{font-size:0.64rem;color:#cbbd99;margin-top:4px;display:flex;justify-content:flex-end;align-items:center;gap:4px}' +
    '.wa-bar{background:#020e09;border-top:1px solid #d4af37;padding:8px 10px;display:flex;gap:6px;align-items:center}' +
    '.wa-in{flex:1;background:#072419;border:1px solid #d4af37;border-radius:20px;padding:8px 14px;color:#fbf7ee;font-family:Georgia,serif;font-size:0.84rem;outline:none}' +
    '.wa-ic{background:#0a3324;border:1px solid #d4af37;color:#fae696;width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:0.95rem;flex-shrink:0}' +
    '.wa-send{background:#d4af37;border:1px solid #fae696;color:#04150e;width:36px;height:36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-weight:bold;font-size:1rem;flex-shrink:0}' +
    '.wa-chip{background:#660d1e;border:1px solid #d4af37;color:#fae696;border-radius:999px;padding:4px 9px;font-family:Georgia,serif;font-size:0.68rem;cursor:pointer}' +
    '.wa-chip.on{background:#d4af37;color:#04150e;font-weight:bold}' +
    '.wa-save{display:inline-block;margin-top:5px;background:#020e09;border:1px solid #d4af37;color:#fae696;border-radius:6px;padding:3px 8px;font-size:0.68rem;cursor:pointer;text-decoration:none}' +
    '@media(max-width:640px){.wa-side{width:100%}.wa-side.hide-m{display:none}.wa-chat.hide-m{display:none}}';
  document.head.appendChild(st);
  var mainEl = document.querySelector('main') || document.body;
  var waSec = document.createElement('section');
  waSec.id = 'tab-wa'; waSec.className = 'tab'; waSec.style.display = 'none';
  waSec.innerHTML =
    '<div class="wa-hdr">' +
      '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' +
        '<button id="waBackM" class="wa-chip" style="display:none;">←</button>' +
        '<div id="waHdrAv" class="wa-av" style="width:34px;height:34px;font-size:1rem;">👑</div>' +
        '<div style="min-width:0;">' +
          '<div id="waRoomTitle" style="font-weight:bold;font-size:0.9rem;color:#fae696;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Royal Lobby Salon</div>' +
          '<div id="waTyping" style="font-size:0.68rem;color:#cbbd99;">online · 🔒 End-to-End Encrypted</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;gap:5px;align-items:center;">' +
        '<button id="waWpMenuBtn" class="wa-chip" title="Chat Wallpaper">🖼️ Wallpaper</button>' +
        '<button id="waSyncBtn" class="wa-chip">🌐 Sync</button>' +
        '<button id="waKeyBtn" class="wa-chip">🔑 Key</button>' +
      '</div>' +
    '</div>' +
    '<div id="waWpBar" class="wa-subhdr" style="display:none;">' +
      '<span style="font-size:0.7rem;color:#fae696;">Estate Chat Wallpaper:</span>' +
      '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
        '<label class="wa-chip on">📷 Upload Photo<input id="waWpIn" type="file" accept="image/*" hidden /></label>' +
        '<button id="waWpCrimson" class="wa-chip">🍷 Royal Crimson</button>' +
        '<button id="waWpObsidian" class="wa-chip">🖤 Obsidian Gold</button>' +
        '<button id="waWpReset" class="wa-chip">↺ Emerald Default</button>' +
      '</div>' +
    '</div>' +
    '<div class="wa-body">' +
      '<div id="waSide" class="wa-side">' +
        '<div style="padding:8px;border-bottom:1px solid rgba(212,175,55,0.35);display:flex;gap:6px;">' +
          '<input id="waAlias" type="text" value="SOVEREIGN MEMBER" placeholder="Your Member Name" style="flex:1;padding:7px 10px;border-radius:8px;border:1px solid #d4af37;background:#020e09;color:#fae696;font-family:Georgia,serif;font-size:0.76rem;" />' +
          '<button id="waClearBtn" class="wa-chip" title="Clear Chat">🗑</button>' +
        '</div>' +
        '<div id="waRoomList"></div>' +
      '</div>' +
      '<div id="waChat" class="wa-chat hide-m">' +
        '<div id="waMsgs" class="wa-msgs"></div>' +
        '<div class="wa-bar">' +
          '<label class="wa-ic" title="Send & Save Photo">📷<input id="waPhotoIn" type="file" accept="image/*" hidden /></label>' +
          '<label class="wa-ic" title="Send & Save Video">🎬<input id="waVideoIn" type="file" accept="video/*" hidden /></label>' +
          '<label class="wa-ic" title="Send & Save Music">🎵<input id="waMusicIn" type="file" accept="audio/*" hidden /></label>' +
          '<input id="waTextIn" class="wa-in" type="text" placeholder="Write an encrypted sovereign message..." />' +
          '<button id="waSendBtn" class="wa-send">➤</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  mainEl.appendChild(waSec);

  var navEl = document.querySelector('nav');
  var navBtn = document.createElement('button');
  navBtn.id = 'btn-wa'; navBtn.textContent = '🔒 E2EE';
  if (navEl) navEl.appendChild(navBtn);

  function openWaPage() {
    document.querySelectorAll('.tab').forEach(function(el) { el.classList.remove('active'); el.style.display = 'none'; });
    document.querySelectorAll('nav button').forEach(function(b) { b.classList.remove('active'); });
    waSec.style.display = 'flex'; waSec.classList.add('active', 'wa-open');
    navBtn.classList.add('active');
    Reflect.set(unreadMap, activeRoom, 0); updateNavBadge();
    renderSidebar(); renderMessages(); connectStream(); flushOutbox();
  }
  navBtn.onclick = openWaPage;

  if (typeof window.showTab === 'function') {
    var origShowTab = window.showTab;
    window.showTab = function(t) {
      waSec.style.display = 'none'; waSec.classList.remove('active', 'wa-open');
      navBtn.classList.remove('active');
      document.querySelectorAll('.tab').forEach(function(el) { if (el.id !== 'tab-wa') el.style.display = ''; });
      origShowTab(t);
    };
  }
  var aliasEl = document.getElementById('waAlias');
  if (localStorage.getItem('mmcc_chat_alias')) aliasEl.value = localStorage.getItem('mmcc_chat_alias');

  function isLockClosed() {
    var lk = document.getElementById('lockScreen') || document.getElementById('vaultLock') || document.getElementById('pinOverlay');
    return lk && !lk.classList.contains('hidden') && lk.style.display !== 'none';
  }
  function isWaVisible() { return waSec.classList.contains('wa-open') && !isLockClosed(); }
  function updateNavBadge() {
    var total = 0;
    Object.keys(unreadMap).forEach(function(k) { total += (Reflect.get(unreadMap, k) || 0); });
    navBtn.textContent = total > 0 ? ('🔒 E2EE (' + total + ')') : '🔒 E2EE';
  }

  document.getElementById('waWpMenuBtn').onclick = function() {
    var bar = document.getElementById('waWpBar');
    bar.style.display = (bar.style.display === 'none') ? 'flex' : 'none';
  };
  function applyWaWallpaper() {
    var chatPane = document.getElementById('waChat');
    var preset = localStorage.getItem('mmcc_wa_preset');
    if (waDb) {
      waDb.transaction('media', 'readonly').objectStore('media').get('wa_wallpaper').onsuccess = function(e) {
        var blob = e.target.result;
        if (blob) {
          chatPane.style.backgroundImage = 'linear-gradient(rgba(3,19,13,0.68),rgba(3,19,13,0.82)), url(' + URL.createObjectURL(blob) + ')';
          chatPane.style.backgroundSize = 'cover';
        } else if (preset === 'crimson') {
          chatPane.style.backgroundImage = 'radial-gradient(circle at top, #520917 0%, #24040a 70%, #0a0204 100%)';
          chatPane.style.backgroundSize = 'cover';
        } else if (preset === 'obsidian') {
          chatPane.style.backgroundImage = 'radial-gradient(circle at top, #1f1b12 0%, #0a0906 70%, #020202 100%)';
          chatPane.style.backgroundSize = 'cover';
        } else {
          chatPane.style.backgroundImage = 'radial-gradient(rgba(212,175,55,0.11) 1px,transparent 1px)';
          chatPane.style.backgroundSize = '18px 18px';
        }
      };
    }
  }
  document.getElementById('waWpIn').onchange = function(e) {
    var f = e.target.files.item(0); if (!f || !waDb) return;
    var tx = waDb.transaction('media', 'readwrite');
    tx.objectStore('media').put(f, 'wa_wallpaper');
    tx.oncomplete = function() { localStorage.removeItem('mmcc_wa_preset'); applyWaWallpaper(); e.target.value = ''; };
  };
  document.getElementById('waWpCrimson').onclick = function() {
    if (waDb) waDb.transaction('media', 'readwrite').objectStore('media').delete('wa_wallpaper');
    localStorage.setItem('mmcc_wa_preset', 'crimson'); applyWaWallpaper();
  };
  document.getElementById('waWpObsidian').onclick = function() {
    if (waDb) waDb.transaction('media', 'readwrite').objectStore('media').delete('wa_wallpaper');
    localStorage.setItem('mmcc_wa_preset', 'obsidian'); applyWaWallpaper();
  };
  document.getElementById('waWpReset').onclick = function() {
    if (waDb) waDb.transaction('media', 'readwrite').objectStore('media').delete('wa_wallpaper');
    localStorage.removeItem('mmcc_wa_preset'); applyWaWallpaper();
  };

  function deriveAesKey() {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(roomCode + ':' + e2eeSecret), 'PBKDF2', false, new Array('deriveKey')).then(function(baseKey) {
      return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt: enc.encode('MMCC-E2EE-SALT-V1'), iterations: 100000, hash: 'SHA-256' },
        baseKey, { name: 'AES-GCM', length: 256 }, false, new Array('encrypt', 'decrypt')
      );
    });
  }
  function bufToB64(buf) {
    var bytes = new Uint8Array(buf), bin = '';
    for (var i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes.at(i));
    return btoa(bin);
  }
  function b64ToBuf(b64) {
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes.set(new Array(bin.charCodeAt(i)), i);
    return bytes.buffer;
  }
  function encryptPayload(obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return deriveAesKey().then(function(key) {
      return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
    }).then(function(cipher) {
      return { iv: bufToB64(iv.buffer), ct: bufToB64(cipher), dev: deviceId, read: false };
    });
  }
  function decryptPayload(pkt) {
    if (!pkt || !pkt.iv || !pkt.ct) return Promise.resolve(null);
    return deriveAesKey().then(function(key) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(b64ToBuf(pkt.iv)) }, key, b64ToBuf(pkt.ct));
    }).then(function(plain) {
      var obj = JSON.parse(new TextDecoder().decode(plain));
      obj.dev = pkt.dev; obj.read = !!pkt.read;
      return obj;
    }).catch(function() {
      return { who: 'Encrypted', text: '🔒 [Unable to decrypt — check E2EE Key]', time: '', dev: pkt.dev, read: false };
    });
  }
  function storeKey(r) { return 'mmcc_wa_' + r; }
  function getStore(r) { try { return JSON.parse(localStorage.getItem(storeKey(r))) || {}; } catch (e) { return {}; } }
  function setStore(r, map) { try { localStorage.setItem(storeKey(r), JSON.stringify(map)); } catch (e) {} }
  function fbRoomUrl(r) { return fbUrl + '/mmcc_e2ee/' + encodeURIComponent(roomCode) + '/' + encodeURIComponent(r); }

  /* Persistent Offline Outbox Queue */
  function getOutbox() { try { return JSON.parse(localStorage.getItem('mmcc_wa_outbox')) || new Array(); } catch (e) { return new Array(); } }
  function setOutbox(arr) { try { localStorage.setItem('mmcc_wa_outbox', JSON.stringify(arr)); } catch (e) {} }

  function enqueueOutbox(room, key, plainObj) {
    var box = getOutbox();
    box.push({ room: room, key: key, msg: plainObj });
    setOutbox(box);
  }

  function flushOutbox() {
    if (!fbUrl || !navigator.onLine) return;
    var box = getOutbox();
    if (!box.length) return;
    var item = box.at(0);
    encryptPayload(item.msg).then(function(cipherPkg) {
      return fetch(fbRoomUrl(item.room) + '/msgs/' + item.key + '.json', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cipherPkg)
      });
    }).then(function(res) {
      if (!res || !res.ok) throw new Error('offline');
      var map = getStore(item.room);
      if (Reflect.get(map, item.key)) {
        Reflect.get(map, item.key).queued = false;
        setStore(item.room, map);
        if (item.room === activeRoom) renderMessages();
      }
      var rest = getOutbox().slice(1);
      setOutbox(rest);
      if (rest.length) flushOutbox();
    }).catch(function() {});
  }

  window.addEventListener('online', function() {
    flushOutbox();
    if (isWaVisible()) connectStream();
  });

  function renderSidebar() {
    var list = document.getElementById('waRoomList'); list.innerHTML = '';
    rooms.forEach(function(rm) {
      var div = document.createElement('div');
      div.className = 'wa-item' + (rm.id === activeRoom ? ' act' : '');
      var u = Reflect.get(unreadMap, rm.id) || 0;
      div.innerHTML =
        '<div class="wa-av">' + rm.icon + '</div>' +
        '<div style="flex:1;min-width:0;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<strong style="font-size:0.84rem;color:#fae696;">' + rm.name + '</strong>' +
            (u > 0 ? '<span style="background:#d4af37;color:#04150e;border-radius:999px;padding:1px 7px;font-size:0.66rem;font-weight:bold;">' + u + '</span>' : '') +
          '</div>' +
          '<div style="font-size:0.71rem;color:#cbbd99;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + rm.sub + '</div>' +
        '</div>';
      div.onclick = function() {
        activeRoom = rm.id; Reflect.set(unreadMap, rm.id, 0); updateNavBadge();
        document.getElementById('waHdrAv').textContent = rm.icon;
        document.getElementById('waRoomTitle').textContent = rm.name;
        document.getElementById('waSide').classList.add('hide-m');
        document.getElementById('waChat').classList.remove('hide-m');
        document.getElementById('waBackM').style.display = 'inline-block';
        renderSidebar(); renderMessages(); connectStream();
      };
      list.appendChild(div);
    });
  }

  function makeSaveBtn(url, filename, label) {
    var a = document.createElement('a');
    a.className = 'wa-save'; a.href = url; a.download = filename;
    a.textContent = '⬇ Save ' + label;
    return a;
  }

  function renderMessages() {
    var box = document.getElementById('waMsgs'), map = getStore(activeRoom);
    var keys = Object.keys(map).sort();
    box.innerHTML = '<div style="align-self:center;background:#020e09;border:1px solid rgba(212,175,55,0.45);color:#fae696;font-size:0.69rem;padding:6px 12px;border-radius:8px;margin-bottom:6px;text-align:center;">🔒 Sovereign AES-256-GCM End-to-End Encrypted Lounge</div>';
    keys.forEach(function(k) {
      var m = Reflect.get(map, k); if (!m) return;
      var isMe = (m.dev === deviceId);
      var b = document.createElement('div'); b.className = 'wa-b ' + (isMe ? 'wa-me' : 'wa-th');
      if (!isMe) {
        var sender = document.createElement('div');
        sender.style.cssText = 'font-size:0.7rem;font-weight:bold;color:#fae696;margin-bottom:2px;';
        sender.textContent = m.who; b.appendChild(sender);
      }
      if (m.text) { var t = document.createElement('div'); t.textContent = m.text; b.appendChild(t); }
      if (m.img) {
        var im = document.createElement('img'); im.src = m.img;
        im.style.cssText = 'max-width:100%;max-height:220px;border-radius:8px;border:1px solid #d4af37;margin-top:5px;display:block;';
        b.appendChild(im);
        b.appendChild(makeSaveBtn(m.img, m.fileName || 'MMCC-Photo.jpg', 'Photo'));
      }
      if (m.mediaData) {
        if (m.mediaKind === 'video') {
          var vid = document.createElement('video'); vid.controls = true; vid.playsInline = true; vid.src = m.mediaData;
          vid.style.cssText = 'max-width:100%;max-height:210px;border-radius:8px;border:1px solid #d4af37;margin-top:5px;display:block;background:#000;';
          b.appendChild(vid);
          b.appendChild(makeSaveBtn(m.mediaData, m.fileName || 'MMCC-Video.mp4', 'Video'));
        } else if (m.mediaKind === 'audio') {
          var aud = document.createElement('audio'); aud.controls = true; aud.src = m.mediaData;
          aud.style.cssText = 'width:220px;max-width:100%;height:34px;margin-top:5px;display:block;';
          b.appendChild(aud);
          b.appendChild(makeSaveBtn(m.mediaData, m.fileName || 'MMCC-Track.mp3', 'Music'));
        }
      } else if (m.mediaId && waDb) {
        (function(msgObj, bubble) {
          waDb.transaction('media', 'readonly').objectStore('media').get(msgObj.mediaId).onsuccess = function(ev) {
            var blob = ev.target.result; if (!blob) return;
            var objUrl = URL.createObjectURL(blob);
            if (msgObj.mediaKind === 'video') {
              var v = document.createElement('video'); v.controls = true; v.playsInline = true; v.src = objUrl;
              v.style.cssText = 'max-width:100%;max-height:210px;border-radius:8px;border:1px solid #d4af37;margin-top:5px;display:block;background:#000;';
              bubble.insertBefore(v, bubble.lastChild);
              bubble.insertBefore(makeSaveBtn(objUrl, msgObj.fileName || 'MMCC-Video.mp4', 'Video'), bubble.lastChild);
            } else {
              var a = document.createElement('audio'); a.controls = true; a.src = objUrl;
              a.style.cssText = 'width:220px;max-width:100%;height:34px;margin-top:5px;display:block;';
              bubble.insertBefore(a, bubble.lastChild);
              bubble.insertBefore(makeSaveBtn(objUrl, msgObj.fileName || 'MMCC-Music.mp3', 'Music'), bubble.lastChild);
            }
          };
        })(m, b);
      }
      var meta = document.createElement('div'); meta.className = 'wa-meta';
      var statusIcon = m.queued ? '🕒' : (m.read ? '✓✓' : '✓');
      var ticks = isMe ? (' <span style="color:' + (m.read ? '#fae696' : '#cbbd99') + ';font-weight:bold;">' + statusIcon + '</span>') : '';
      meta.innerHTML = (m.time || '') + ticks;
      b.appendChild(meta);
      box.appendChild(b);
      if (!isMe && !m.read && isWaVisible() && fbUrl && navigator.onLine) {
        m.read = true; setStore(activeRoom, map);
        fetch(fbRoomUrl(activeRoom) + '/msgs/' + k + '/read.json', { method: 'PUT', body: 'true' }).catch(function(){});
      }
    });
    box.scrollTop = box.scrollHeight;
  }

  function sendEncrypted(plainObj) {
    var who = aliasEl.value.trim() || 'SOVEREIGN MEMBER';
    localStorage.setItem('mmcc_chat_alias', who);
    var k = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    plainObj.who = who; plainObj.dev = deviceId; plainObj.read = false;
    plainObj.queued = (!fbUrl || !navigator.onLine);
    plainObj.time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    var map = getStore(activeRoom); Reflect.set(map, k, plainObj); setStore(activeRoom, map);
    renderMessages();
    if (fbUrl) {
      enqueueOutbox(activeRoom, k, plainObj);
      flushOutbox();
    }
  }

  function sendMediaFile(file, kind) {
    if (!file || isLockClosed()) return;
    var caption = document.getElementById('waTextIn').value.trim();
    document.getElementById('waTextIn').value = '';
    if (file.size <= 2200000) {
      var r = new FileReader();
      r.onload = function(ev) {
        sendEncrypted({ text: caption || ((kind === 'video' ? '🎬 ' : '🎵 ') + file.name), mediaKind: kind, mediaData: ev.target.result, fileName: file.name });
      };
      r.readAsDataURL(file);
    } else if (waDb) {
      var mid = 'med_' + Date.now();
      waDb.transaction('media', 'readwrite').objectStore('media').put(file, mid);
      sendEncrypted({ text: caption || ((kind === 'video' ? '🎬 ' : '🎵 ') + file.name), mediaKind: kind, mediaId: mid, fileName: file.name });
    }
  }

  function connectStream() {
    if (fbStream) { fbStream.close(); fbStream = null; }
    var sb = document.getElementById('waSyncBtn');
    sb.textContent = fbUrl ? (navigator.onLine ? '🟢 Live' : '🕒 Offline') : '🌐 Sync';
    if (fbUrl) sb.classList.add('on'); else sb.classList.remove('on');
    if (!fbUrl || isLockClosed() || !navigator.onLine) return;
    fbStream = new EventSource(fbRoomUrl(activeRoom) + '.json');
    fbStream.addEventListener('put', function(ev) {
      try {
        var pkt = JSON.parse(ev.data);
        if (pkt.path === '/' && pkt.data && pkt.data.msgs) {
          var rawMap = pkt.data.msgs, rKeys = Object.keys(rawMap);
          Promise.all(rKeys.map(function(k) {
            return decryptPayload(Reflect.get(rawMap, k)).then(function(dec) { return { k: k, dec: dec }; });
          }).then(function(items) {
            var clean = getStore(activeRoom);
            items.forEach(function(it) { if (it.dec) Reflect.set(clean, it.k, it.dec); });
            setStore(activeRoom, clean); renderMessages();
          });
        } else if (pkt.path.indexOf('/msgs/') === 0) {
          var parts = pkt.path.split('/'), mk = parts.at(2), map = getStore(activeRoom);
          if (parts.length === 3 && pkt.data) {
            var isNew = !Reflect.get(map, mk) && pkt.data.dev !== deviceId;
            decryptPayload(pkt.data).then(function(dec) {
              if (!dec) return;
              Reflect.set(map, mk, dec); setStore(activeRoom, map);
              if (isNew && !isWaVisible()) {
                Reflect.set(unreadMap, activeRoom, (Reflect.get(unreadMap, activeRoom) || 0) + 1);
                updateNavBadge();
              }
              renderMessages();
            });
          } else if (parts.length === 4 && parts.at(3) === 'read' && Reflect.get(map, mk)) {
            Reflect.get(map, mk).read = !!pkt.data; setStore(activeRoom, map); renderMessages();
          }
        } else if (pkt.path === '/typing') {
          var tp = document.getElementById('waTyping');
          tp.textContent = (pkt.data && pkt.data.dev !== deviceId && (Date.now() - pkt.data.at) < 4000)
            ? ('✍️ typing...')
            : 'online · 🔒 End-to-End Encrypted';
        }
      } catch (e) {}
    });
  }

  document.getElementById('waBackM').onclick = function() {
    document.getElementById('waSide').classList.remove('hide-m');
    document.getElementById('waChat').classList.add('hide-m');
    document.getElementById('waBackM').style.display = 'none';
  };
  document.getElementById('waSyncBtn').onclick = function() {
    var u = prompt('Firebase Realtime Database URL:', fbUrl);
    if (u === null) return;
    u = u.trim();
    while (u.endsWith('/')) u = u.slice(0, -1);
    fbUrl = u; localStorage.setItem('mmcc_fb_url', fbUrl); connectStream(); flushOutbox();
  };
  document.getElementById('waKeyBtn').onclick = function() {
    var k = prompt('Set Shared E2EE Passphrase (must match on both phones):', e2eeSecret);
    if (k && k.trim()) { e2eeSecret = k.trim(); localStorage.setItem('mmcc_e2ee_key', e2eeSecret); renderMessages(); connectStream(); }
  };
  document.getElementById('waSendBtn').onclick = function() {
    var inp = document.getElementById('waTextIn'), t = inp.value.trim();
    if (!isLockClosed() && t) { sendEncrypted({ text: t }); inp.value = ''; }
  };
  document.getElementById('waTextIn').onkeydown = function(e) { if (e.key === 'Enter') document.getElementById('waSendBtn').click(); };
  document.getElementById('waTextIn').oninput = function() {
    if (!fbUrl || isLockClosed() || !navigator.onLine) return;
    clearTimeout(typingTimer);
    fetch(fbRoomUrl(activeRoom) + '/typing.json', { method: 'PUT', body: JSON.stringify({ who: aliasEl.value.trim() || 'Member', dev: deviceId, at: Date.now() }) }).catch(function(){});
    typingTimer = setTimeout(function() { fetch(fbRoomUrl(activeRoom) + '/typing.json', { method: 'DELETE' }).catch(function(){}); }, 2200);
  };
  document.getElementById('waPhotoIn').onchange = function(e) {
    var f = e.target.files.item(0); if (!f || isLockClosed()) return;
    var r = new FileReader();
    r.onload = function(ev) {
      var im = new Image();
      im.onload = function() {
        var sc = Math.min(1, 520 / Math.max(im.width, im.height));
        var c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        sendEncrypted({ text: document.getElementById('waTextIn').value.trim(), img: c.toDataURL('image/jpeg', 0.82), fileName: f.name });
        document.getElementById('waTextIn').value = ''; e.target.value = '';
      };
      im.src = ev.target.result;
    };
    r.readAsDataURL(f);
  };
  document.getElementById('waVideoIn').onchange = function(e) { sendMediaFile(e.target.files.item(0), 'video'); e.target.value = ''; };
  document.getElementById('waMusicIn').onchange = function(e) { sendMediaFile(e.target.files.item(0), 'audio'); e.target.value = ''; };
  document.getElementById('waClearBtn').onclick = function() {
    if (!confirm('Clear encrypted messages in #' + activeRoom + '?')) return;
    localStorage.removeItem(storeKey(activeRoom)); renderMessages();
    if (fbUrl && navigator.onLine) fetch(fbRoomUrl(activeRoom) + '/msgs.json', { method: 'DELETE' }).catch(function(){});
  };
})();
