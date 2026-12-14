const bx = 'class="card row" style="border-radius:20px; padding:15px 18px; margin-bottom:10px; cursor:pointer;"';
const bxCol = 'class="card" style="border-radius:20px; padding:15px 18px; margin-bottom:10px;"';
const st = JSON.parse(localStorage.getItem('f_settings') || '{"wifi":"High","data":"Normal","level":true,"fade":0,"auto":true,"skip":false,"hires":false,"beat":false,"roman":false,"lite":false}');
const saveSt = () => localStorage.setItem('f_settings', JSON.stringify(st));

const setHTML = [
  '<div id="settingsModal" class="modal hidden" style="z-index:85;">',
  '<div class="flex gap-4" style="margin-bottom:18px;"><button onclick="closeModal(\'settingsModal\')" class="card" style="width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center;">‹</button><h1 style="font-size:22px; font-weight:800;">Settings</h1></div>',
  `<div ${bx} onclick="openAuthIntro()"><div class="flex gap-3"><div id="setAvatar" onclick="event.stopPropagation();document.getElementById('galPick').click()" class="accent-bg" style="width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;flex-shrink:0;">f</div><div><p id="setUser" style="font-size:15px; font-weight:700;">Sign in to Flexora</p><p id="setUserSub" class="sub-text" style="font-size:12px;">Sync plays, likes & playlists</p></div></div><span class="accent" style="font-size:18px;">›</span></div>`,
  '<input type="file" id="galPick" accept="image/*" class="hidden" onchange="pickGalleryPhoto(this)">',
  '<p class="sec-title">Sync & Account</p>',
  `<div ${bx} onclick="fbGoogleLogin()"><div><p style="font-size:14px; font-weight:600;">Continue with Google</p><p class="sub-text">Sign in with Gmail & auto-sync photo</p></div><span>›</span></div>`,
  `<div ${bx} onclick="document.getElementById('galPick').click()"><div><p style="font-size:14px; font-weight:600;">Change profile picture</p><p class="sub-text">Choose a custom photo from Gallery</p></div><span>›</span></div>`,
  `<div ${bx} onclick="importPlaylistLink()"><div><p style="font-size:14px; font-weight:600;">Add a playlist from a link or name</p><p class="sub-text">Load tracks directly into player</p></div><span>›</span></div>`,
  '<p class="sec-title">Performance & Playback</p>',
  `<div ${bx}><div><p style="font-size:14px; font-weight:600;">Lite mode</p><p class="sub-text">Plain backgrounds instead of glass for speed</p></div><label class="sw"><input type="checkbox" ${st.lite?'checked':''} onchange="st.lite=this.checked;saveSt();document.body.classList.toggle('lite-mode',this.checked)"><span></span></label></div>`,
  `<div ${bx} onclick="cycleQual('wifi',this)"><div><p style="font-size:14px; font-weight:600;">Quality on Wi-Fi</p></div><span class="sub-text">${st.wifi} ›</span></div>`,
  `<div ${bx} onclick="cycleQual('data',this)"><div><p style="font-size:14px; font-weight:600;">Quality on mobile data</p></div><span class="sub-text">${st.data} ›</span></div>`
].join('');

const setHTML2 = [
  `<div ${bx}><div><p style="font-size:14px; font-weight:600;">Level the volume</p><p class="sub-text">Loud songs come down and quiet ones up</p></div><label class="sw"><input type="checkbox" ${st.level?'checked':''} onchange="st.level=this.checked;saveSt();aud.volume=this.checked?0.85:1.0"><span></span></label></div>`,
  `<div ${bxCol}><div class="row"><span style="font-size:14px; font-weight:600;">Fade between songs</span><span id="fadeVal" class="sub-text">${st.fade==0?'Off':st.fade+'s'}</span></div><input class="mt-3" type="range" min="0" max="10" value="${st.fade}" oninput="st.fade=+this.value;saveSt();document.getElementById('fadeVal').innerText=this.value==0?'Off':this.value+'s'"></div>`,
  `<div ${bx}><div><p style="font-size:14px; font-weight:600;">Autoplay</p><p class="sub-text">Keep playing songs like the last one</p></div><label class="sw"><input type="checkbox" ${st.auto?'checked':''} onchange="st.auto=this.checked;saveSt()"><span></span></label></div>`,
  `<div ${bx} onclick="openModal('fxModal')"><div><p style="font-size:14px; font-weight:600;">Sound effects</p><p class="sub-text">Slowed + reverb, nightcore, bass, pitch</p></div><span class="accent">›</span></div>`,
  `<div ${bx}><div><p style="font-size:14px; font-weight:600;">Feel the beat</p><p class="sub-text">The phone taps along with the bass</p></div><label class="sw"><input type="checkbox" ${st.beat?'checked':''} onchange="st.beat=this.checked;saveSt()"><span></span></label></div>`,
  '<p class="sec-title">Appearance & Storage</p>',
  `<div ${bx} onclick="const l=document.body.classList.toggle('light-theme');localStorage.setItem('f_theme',l?'light':'dark')"><div><p style="font-size:14px; font-weight:600;">Appearance</p><p class="sub-text">Switch Dark & White Liquid Glass</p></div><span class="accent">Dark / Light ›</span></div>`,
  `<div ${bxCol}><p style="font-size:14px; font-weight:600;">Colour</p><div class="flex gap-3 mt-3"><button onclick="setCol('#f26522')" style="width:28px;height:28px;border-radius:50%;background:#f26522;"></button><button onclick="setCol('#ec4899')" style="width:28px;height:28px;border-radius:50%;background:#ec4899;"></button><button onclick="setCol('#a855f7')" style="width:28px;height:28px;border-radius:50%;background:#a855f7;"></button><button onclick="setCol('#3b82f6')" style="width:28px;height:28px;border-radius:50%;background:#3b82f6;"></button><button onclick="setCol('#14b8a6')" style="width:28px;height:28px;border-radius:50%;background:#14b8a6;"></button><button onclick="setCol('#eab308')" style="width:28px;height:28px;border-radius:50%;background:#eab308;"></button></div></div>`,
  `<div ${bx}><div><p style="font-size:14px; font-weight:600;">Listening cache</p><p id="cSize" class="sub-text">${Math.round(JSON.stringify(localStorage).length/1024)} KB used</p></div><button onclick="clearAppCache()" class="accent" style="font-weight:700;font-size:13px;">Clear</button></div>`,
  `<div ${bx} onclick="localStorage.removeItem('ob');location.reload()"><div><p style="font-size:14px; font-weight:600;">Replay Welcome Screen</p><p class="sub-text">Test first-time onboarding screens</p></div><span>›</span></div>`,
  `<div ${bxCol}><div class="flex gap-3"><img src="anushka.jpg" style="width:46px;height:46px;border-radius:50%;object-fit:cover;"><div><p style="font-size:15px;font-weight:700;">Made by Anushka</p><p class="sub-text">for Flexora • v1.0.0 beta</p></div></div><p class="sub-text mt-3">Made in Sri Lanka, for music lovers everywhere.</p></div>`,
  '</div>'
].join('');
document.body.insertAdjacentHTML('beforeend', setHTML + setHTML2);

const authHTML = `<div id="authModal" class="modal hidden" style="z-index:95; display:flex; flex-direction:column; justify-content:space-between; background:#09090b;">
  <div id="authIntroView" style="display:flex; flex-direction:column; justify-content:space-between; height:100%; padding:10px 4px;">
    <div style="margin:auto 0; text-align:center;">
      <div style="width:90px; height:90px; margin:0 auto; border-radius:50%; background:radial-gradient(circle, rgba(242,101,34,0.35) 0%, transparent 70%); display:flex; align-items:center; justify-content:center; font-size:56px; font-weight:900; color:#f5d0b5;">f</div>
    </div>
    <div>
      <h1 style="font-size:28px; font-weight:800; line-height:1.2;">Take your music with you</h1>
      <p class="sub-text mt-2" style="font-size:13px;">A Flexora account keeps your listening, likes & playlists synced across devices.</p>
      <div style="display:flex; flex-direction:column; gap:10px; margin-top:22px;">
        <button onclick="showAuthForm('signup')" style="width:100%; padding:15px; border-radius:28px; background:#fff; color:#000; font-weight:700; font-size:15px;">Create account</button>
        <button onclick="showAuthForm('login')" class="card" style="width:100%; padding:15px; border-radius:28px; font-weight:700; font-size:15px;">Sign in</button>
        <button onclick="fbGoogleLogin()" class="card" style="width:100%; padding:14px; border-radius:28px; font-weight:600; font-size:14px;">G • Continue with Google</button>
        <button onclick="closeModal('authModal')" class="sub-text" style="padding:8px; font-size:13px; text-align:center;">Not now</button>
      </div>
    </div>
  </div>
  <div id="authFormView" class="hidden" style="display:flex; flex-direction:column; justify-content:space-between; height:100%;">
    <button onclick="openAuthIntro()" class="card" style="width:38px; height:38px; border-radius:50%;">‹</button>
    <div class="card" style="padding:24px; border-radius:24px; display:flex; flex-direction:column; gap:12px;">
      <h2 id="authFormTitle" style="font-size:22px; font-weight:800;">Create account</h2>
      <input id="uName" type="text" placeholder="Your Name (e.g. Anushka)" class="card" style="padding:13px;">
      <input id="uEmail" type="email" placeholder="Email address" class="card" style="padding:13px;">
      <input id="uPass" type="password" placeholder="Password (min 6 chars)" class="card" style="padding:13px;">
      <button id="authSubmitBtn" class="accent-bg" style="padding:14px; border-radius:14px; font-weight:700;">Continue</button>
      <button onclick="doLogout()" class="sub-text" style="font-size:12px;">Sign Out of Current Account</button>
    </div>
    <p class="sub-text" style="text-align:center;">Secured by Firebase Auth</p>
  </div>
</div>`;
document.body.insertAdjacentHTML('beforeend', authHTML);

window.openAuthIntro = function() {
  openModal('authModal');
  document.getElementById('authIntroView').classList.remove('hidden');
  document.getElementById('authFormView').classList.add('hidden');
};
window.showAuthForm = function(mode) {
  document.getElementById('authIntroView').classList.add('hidden');
  document.getElementById('authFormView').classList.remove('hidden');
  document.getElementById('uName').style.display = mode === 'signup' ? 'block' : 'none';
  document.getElementById('authFormTitle').innerText = mode === 'signup' ? 'Create account' : 'Sign in';
  document.getElementById('authSubmitBtn').onclick = () => fbAuthAction(mode);
};
if (st.lite) document.body.classList.add('lite-mode');
window.setCol = function(c) { document.documentElement.style.setProperty('--accent', c); localStorage.setItem('f_accent', c); };
window.cycleQual = function(k, el) { const q = ['Low', 'Normal', 'High']; st[k] = q[(q.indexOf(st[k]) + 1) % 3]; saveSt(); el.querySelector('.sub-text').innerText = st[k] + ' ›'; };
window.clearAppCache = function() { localStorage.removeItem('f_hist'); document.getElementById('cSize').innerText = '0 KB used'; alert('Cache cleared!'); };
window.importPlaylistLink = async function() { const q = prompt('Enter playlist name or link:'); if (q && typeof fetchSongs === 'function') { const list = await fetchSongs(q, 25); if (list.length) { playFromList(list, 0); closeModal('settingsModal'); } } };
aud.addEventListener('timeupdate', () => {
  if (st.fade > 0 && aud.duration && (aud.duration - aud.currentTime) <= st.fade) aud.volume = Math.max(0.1, (aud.duration - aud.currentTime) / st.fade);
  else aud.volume = st.level ? 0.85 : 1.0;
  if (st.beat && !aud.paused && Math.floor(aud.currentTime * 2) % 2 === 0 && navigator.vibrate) navigator.vibrate(15);
});
aud.onended = () => { if (st.auto) nextSong(); };
