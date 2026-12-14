let queue = [
  { id: "1", title: "Starboy", artist: "The Weeknd", url: "https://soundhelix.com" },
  { id: "2", title: "Midnight City", artist: "M83", url: "https://soundhelix.com" },
  { id: "3", title: "Blinding Lights", artist: "The Weeknd", url: "https://soundhelix.com" }
];
let curIdx = 0, isShuf = false, isRep = false;
let likedSongs = JSON.parse(localStorage.getItem('f_likes') || '[]');
let historySongs = JSON.parse(localStorage.getItem('f_hist') || '[]');
const aud = document.getElementById('aud');

if (localStorage.getItem('ob')) document.getElementById('ob').classList.add('hidden');
function go(n) { [1,2,3].forEach(i => document.getElementById('s'+i).classList.add('hidden')); document.getElementById('s'+n).classList.remove('hidden'); }
function endOb() { localStorage.setItem('ob', '1'); document.getElementById('ob').classList.add('hidden'); }
if (localStorage.getItem('f_theme') === 'light') document.body.classList.add('light-theme');
if (localStorage.getItem('f_accent')) document.documentElement.style.setProperty('--accent', localStorage.getItem('f_accent'));

function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

document.getElementById('homeList').innerHTML = queue.map((s, i) => `
  <div onclick="playSong(${i})" class="card row">
    <div class="flex gap-3" style="min-width:0;">
      <div class="accent-bg" style="width:44px; height:44px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-weight:800;">♪</div>
      <div style="min-width:0;"><div style="font-size:14px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${s.title}</div><div class="sub-text">${s.artist}</div></div>
    </div>
    <svg viewBox="0 0 24 24" class="accent"><polygon points="5 3 19 12 5 21 5 3" fill="currentColor"/></svg>
  </div>`).join('');

function playSong(idx) {
  curIdx = idx; const s = queue[curIdx]; if (!s) return;
  document.getElementById('miniPlayer').classList.remove('hidden');
  document.getElementById('mTitle').innerText = document.getElementById('fTitle').innerText = s.title;
  document.getElementById('mArtist').innerText = document.getElementById('fArtist').innerText = s.artist;
  aud.src = s.url; aud.play(); updateBtns(true);
  if (!historySongs.some(x => x.title === s.title)) { historySongs.unshift(s); localStorage.setItem('f_hist', JSON.stringify(historySongs.slice(0,25))); }
}
function togglePlay() { aud.paused ? (aud.play(), updateBtns(true)) : (aud.pause(), updateBtns(false)); }
function updateBtns(p) {
  const playSVG = '<svg viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3" fill="currentColor"/></svg>';
  const pauseSVG = '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/></svg>';
  document.getElementById('mPlayBtn').innerHTML = document.getElementById('fPlayBtn').innerHTML = p ? pauseSVG : playSVG;
}
function nextSong() { playSong(isShuf ? Math.floor(Math.random()*queue.length) : (curIdx+1)%queue.length); }
function prevSong() { playSong((curIdx-1+queue.length)%queue.length); }
function toggleShuffle() { isShuf = !isShuf; document.getElementById('shufBtn').classList.toggle('accent', isShuf); }
function toggleRepeat() { isRep = !isRep; aud.loop = isRep; document.getElementById('repBtn').classList.toggle('accent', isRep); }

let audioCtx, bassFilter;
function setSpeed(v) { aud.playbackRate = parseFloat(v); aud.preservesPitch = false; document.getElementById('spdSlider').value = v; document.getElementById('spdVal').innerText = v+'x'; }
function setBass(v) {
  if (!audioCtx) { audioCtx = new (window.AudioContext||window.webkitAudioContext)(); const src = audioCtx.createMediaElementSource(aud); bassFilter = audioCtx.createBiquadFilter(); bassFilter.type="lowshelf"; bassFilter.frequency.value=150; src.connect(bassFilter); bassFilter.connect(audioCtx.destination); }
  bassFilter.gain.value = parseFloat(v); document.getElementById('bassSlider').value = v; document.getElementById('bassVal').innerText = '+'+v+'.0 dB';
}
function setPreset(t) {
  document.getElementById('fxStatus').innerText = t === 'flat' ? 'Off' : t.toUpperCase();
  if (t==='flat') { setSpeed(1.0); setBass(0); }
  if (t==='slowed') { setSpeed(0.85); setBass(6); }
  if (t==='nightcore') { setSpeed(1.25); setBass(2); }
  if (t==='bass') { setSpeed(1.0); setBass(14); }
}
aud.ontimeupdate = () => {
  if (!aud.duration) return;
  document.getElementById('seekBar').value = (aud.currentTime/aud.duration)*100;
  document.getElementById('curTime').innerText = Math.floor(aud.currentTime/60)+':'+String(Math.floor(aud.currentTime%60)).padStart(2,'0');
  document.getElementById('durTime').innerText = '-'+Math.floor((aud.duration-aud.currentTime)/60)+':'+String(Math.floor((aud.duration-aud.currentTime)%60)).padStart(2,'0');
};
aud.onended = nextSong;
function seekAudio(v) { if (aud.duration) aud.currentTime = (v/100)*aud.duration; }

const navHTML = `
<div id="tab-explore" class="page hidden">
  <div class="row"><h1 style="font-size:28px; font-weight:800;">Explore</h1><button onclick="openModal('settingsModal')" class="card" style="padding:8px; border-radius:50%;">👤</button></div>
  <div class="mt-4" style="display:grid; grid-template-columns:1fr 1fr; gap:12px; font-weight:700; font-size:14px;">
    <div class="card" style="height:90px; display:flex; align-items:flex-end;">New releases</div>
    <div class="card" style="height:90px; display:flex; align-items:flex-end;">Top charts</div>
    <div class="card" style="height:90px; display:flex; align-items:flex-end;">Moods & genres</div>
    <div class="card" style="height:90px; display:flex; align-items:flex-end;">Sri Lanka Hits</div>
  </div>
</div>

<div id="tab-search" class="page hidden">
  <div class="row"><h1 style="font-size:28px; font-weight:800;">Search</h1><button onclick="openModal('settingsModal')" class="card" style="padding:8px; border-radius:50%;">👤</button></div>
  <div class="card flex gap-2 mt-3" style="padding:12px 14px; border-radius:14px;">
    <svg viewBox="0 0 24 24" style="color:var(--sub);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    <input id="ytQuery" placeholder="Songs, artists, albums" style="width:100%; font-size:14px;">
  </div>
  <div id="ytRes" class="mt-3" style="display:flex; flex-direction:column; gap:8px;"></div>
  <h2 class="mt-4" style="font-size:16px; font-weight:700;">Browse categories</h2>
  <div class="mt-3" style="display:grid; grid-template-columns:1fr 1fr; gap:12px; color:#fff; font-weight:700; font-size:14px;">
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#1d4ed8;">Chill</div>
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#854d0e;">Commute</div>
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#a16207;">Energize</div>
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#15803d;">Feel good</div>
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#7f1d1d;">Focus</div>
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#581c87;">Party</div>
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#991b1b;">Romance</div>
    <div style="height:92px; padding:14px; border-radius:14px; display:flex; align-items:flex-end; background:#9a3412;">Workout</div>
  </div>
</div>

<div id="tab-library" class="page hidden">
  <div class="row"><h1 style="font-size:28px; font-weight:800;">Library</h1><button onclick="openModal('settingsModal')" class="card" style="padding:8px; border-radius:50%;">👤</button></div>
  <div class="mt-4" style="display:flex; flex-direction:column; gap:16px; font-size:15px; font-weight:500;">
    <div onclick="showSub('likes')" class="row"><div class="flex gap-4"><svg class="accent" viewBox="0 0 24 24"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/></svg><span>Playlists</span></div><span class="sub-text">›</span></div>
    <div onclick="showSub('likes')" class="row"><div class="flex gap-4"><svg class="accent" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg><span>Liked songs</span></div><span class="sub-text">›</span></div>
    <div onclick="document.getElementById('mp3Pick').click()" class="row"><div class="flex gap-4"><svg class="accent" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/></svg><span>On this phone</span></div><span class="sub-text">›</span></div>
    <div onclick="showSub('hist')" class="row"><div class="flex gap-4"><svg class="accent" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>History</span></div><span class="sub-text">›</span></div>
  </div>
  <input type="file" id="mp3Pick" accept="audio/*" multiple class="hidden" onchange="loadMP3(event)">
  <h2 class="mt-6" style="font-size:18px; font-weight:700;">Your playlists ›</h2>
  <div onclick="showSub('likes')" class="mt-3" style="width:140px; height:140px; border-radius:16px; background:linear-gradient(135deg,#f43f5e,#9333ea); display:flex; align-items:center; justify-content:center; font-size:40px; color:#fff;">♥</div>
  <div id="subLibBox" class="mt-4" style="display:flex; flex-direction:column; gap:8px;"></div>
</div>


<div class="nav-wrap">
  <div class="nav-pill glass-bar">
    <button onclick="openTab('home')" id="n-home" class="nav-btn active"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span>Home</span></button>
    <button onclick="openTab('explore')" id="n-explore" class="nav-btn"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg><span>Explore</span></button>
    <button onclick="openTab('library')" id="n-library" class="nav-btn"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><span>Library</span></button>
  </div>
  <button onclick="openTab('search')" id="n-search" class="nav-search glass-bar"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
</div>`;
document.body.insertAdjacentHTML('beforeend', navHTML);

function openTab(t) {
  ['explore','search','library'].forEach(x => { document.getElementById('tab-'+x).classList.add('hidden'); document.getElementById('n-'+x).classList.remove('active'); });
  document.getElementById('n-home').classList.toggle('active', t==='home');
  if (t!=='home') { document.getElementById('tab-'+t).classList.remove('hidden'); document.getElementById('n-'+t).classList.add('active'); }
}
function toggleLike() { const s = queue[curIdx], i = likedSongs.findIndex(x => x.title===s.title); i>-1 ? likedSongs.splice(i,1) : likedSongs.push(s); localStorage.setItem('f_likes', JSON.stringify(likedSongs)); document.getElementById('likeBtn').classList.toggle('accent', i===-1); }
function showSub(type) {
  const list = type==='likes' ? likedSongs : historySongs;
  document.getElementById('subLibBox').innerHTML = list.length ? list.map(s => `<div onclick="playCustom('${s.title.replace(/'/g,"")}','${s.artist}','${s.url}')" class="card row"><span style="font-size:13px; font-weight:600;">${s.title}</span><span class="accent" style="font-size:12px;">Play</span></div>`).join('') : '<p class="sub-text">No tracks yet.</p>';
}
function playCustom(title, artist, url) { queue.push({ id:Date.now(), title, artist, url }); playSong(queue.length-1); }
function loadMP3(e) {
  const l = document.getElementById('subLibBox'); l.innerHTML = '';
  for (let f of e.target.files) { const u = URL.createObjectURL(f), n = f.name.replace(/\.[^/.]+$/,''); l.innerHTML += `<div onclick="playCustom('${n.replace(/'/g,"")}','Local','${u}')" class="card row"><span style="font-size:13px;">${n}</span><span class="accent" style="font-size:12px;">Play</span></div>`; }
}
