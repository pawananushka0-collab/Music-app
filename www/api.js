const YT_HOSTS = ["pipedapi." + "kavin.rocks", "pipedapi." + "adminforge.de", "api.piped." + "yt"];
const ITUNES_HOST = "itunes" + ".apple.com";
const SAAVN_HOST = "jiosaavn-api-privatecvc2" + ".vercel.app";
let searchResList = [], lastTab = 'search';

async function fetchSongs(query, limit = 25) {
  for (const host of YT_HOSTS) {
    try {
      const r = await fetch(`https://${host}/search?q=${encodeURIComponent(query)}&filter=music_songs`);
      if (!r.ok) continue;
      const d = await r.json();
      const items = (d.items || []).filter(x => x.url && x.title);
      if (items.length) {
        return items.slice(0, limit).map(s => {
          const vid = s.url.split("v=")[1] || s.url.split("/").pop();
          return {
            id: vid, ytId: vid, ytHost: host,
            title: (s.title || "").replace(/['"]/g, ""),
            artist: (s.uploaderName || "YouTube Music").replace(" - Topic", "").replace(/['"]/g, ""),
            art: s.thumbnail || ("https://" + "i.ytimg" + ".com/vi/" + vid + "/hqdefault.jpg"),
            url: "yt:" + vid
          };
        });
      }
    } catch (e) {}
  }
  try {
    const r = await fetch(`https://${SAAVN_HOST}/search/songs?query=${encodeURIComponent(query)}&limit=${limit}`);
    const d = await r.json();
    const list = d?.data?.results || [];
    if (list.length) return list.map(s => ({
      id: s.id, title: (s.name || "").replace(/&quot;/g, '"').replace(/['"]/g, ""),
      artist: (s.primaryArtists || "Artist").replace(/['"]/g, ""),
      art: (s.image?.[2]?.link || s.image?.[1]?.link || "").replace("http:", "https:"),
      url: (s.downloadUrl?.[4]?.link || s.downloadUrl?.[2]?.link || "").replace("http:", "https:")
    })).filter(x => x.url);
  } catch (e) {}
  try {
    const r = await fetch(`https://${ITUNES_HOST}/search?term=${encodeURIComponent(query)}&media=music&limit=${limit}`);
    const d = await r.json();
    return (d.results || []).map(s => ({
      id: s.trackId, title: (s.trackName || "").replace(/['"]/g, ""), artist: (s.artistName || "").replace(/['"]/g, ""),
      art: (s.artworkUrl100 || "").replace("100x100", "400x400"), url: s.previewUrl
    })).filter(x => x.url);
  } catch (e) { return []; }
}

async function resolveYtStream(song) {
  if (!song?.ytId) return song?.url;
  for (const h of [song.ytHost, ...YT_HOSTS].filter(Boolean)) {
    try {
      const r = await fetch(`https://${h}/streams/${song.ytId}`);
      if (!r.ok) continue;
      const d = await r.json();
      const audios = (d.audioStreams || []).sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
      const m4a = audios.find(a => a.mimeType?.includes("mp4")) || audios[0];
      if (m4a?.url) { song.url = m4a.url; return m4a.url; }
    } catch (e) {}
  }
  return "";
}

function syncPlayerArt(s) {
  if (!s) return;
  const mArt = document.querySelector('#miniPlayer .accent-bg');
  if (mArt && s.art) mArt.innerHTML = `<img src="${s.art}" style="width:100%;height:100%;border-radius:10px;object-fit:cover;">`;
  const fArtBox = document.querySelector('#fullPlayer > div:first-child');
  if (fArtBox && s.art) {
    fArtBox.style.background = `url('${s.art}') center/cover no-repeat`;
    const fEmoji = fArtBox.querySelector('span'); if (fEmoji) fEmoji.style.display = 'none';
  }
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist, album: 'Flexora', artwork: s.art ? [{ src: s.art, sizes: '512x512', type: 'image/jpeg' }] : [] });
    navigator.mediaSession.setActionHandler('play', () => togglePlay());
    navigator.mediaSession.setActionHandler('pause', () => togglePlay());
    navigator.mediaSession.setActionHandler('previoustrack', () => prevSong());
    navigator.mediaSession.setActionHandler('nexttrack', () => nextSong());
  }
}

const origPlaySong = window.playSong;
window.playSong = async function(idx) {
  const s = queue[idx];
  if (s && String(s.url).startsWith("yt:")) {
    const tEl = document.getElementById('mTitle'); if (tEl) tEl.innerText = "Loading YouTube Music...";
    const streamUrl = await resolveYtStream(s);
    if (!streamUrl) return nextSong();
  }
  origPlaySong(idx); syncPlayerArt(queue[idx]);
};
async function playFromList(list, idx) { queue = [...list]; playSong(idx); }
const getGreeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };
window.openYtPlaylist = async function(title, query) {
  let m = document.getElementById('ytPlModal');
  if (!m) { document.body.insertAdjacentHTML('beforeend', `<div id="ytPlModal" class="modal hidden" style="z-index:88;padding:0;overflow-y:auto;"></div>`); m = document.getElementById('ytPlModal'); }
  m.classList.remove('hidden');
  m.innerHTML = `<div style="padding:20px;"><button onclick="closeModal('ytPlModal')" class="card" style="width:40px;height:40px;border-radius:50%;">‹</button><p class="sub-text mt-6">Loading ${title}...</p></div>`;
  const tracks = await fetchSongs(query, 30); window._curPlTracks = tracks;
  m.innerHTML = `<div style="padding:18px 18px 24px;background:linear-gradient(to bottom,rgba(242,101,34,0.28),#09090b 95%);text-align:center;">
    <div class="row" style="margin-bottom:14px;"><button onclick="closeModal('ytPlModal')" class="card" style="width:38px;height:38px;border-radius:50%;">‹</button><button onclick="alert('Added to Library!')" class="card" style="width:38px;height:38px;border-radius:50%;">+</button></div>
    <img src="${tracks[0]?.art || ''}" style="width:185px;height:185px;border-radius:18px;object-fit:cover;margin:0 auto;">
    <h1 style="font-size:23px;font-weight:800;margin-top:12px;">${title}</h1><p class="accent" style="font-size:13px;font-weight:700;">YouTube Music</p>
    <p class="sub-text" style="font-size:11px;margin-top:4px;">${tracks.length} SONGS • FLEXORA STREAM</p>
    <div class="flex" style="justify-content:center;gap:14px;margin-top:14px;">
      <button onclick="playFromList(window._curPlTracks,Math.floor(Math.random()*window._curPlTracks.length))" class="card" style="width:44px;height:44px;border-radius:50%;">🔀</button>
      <button onclick="playFromList(window._curPlTracks,0)" style="padding:12px 32px;border-radius:30px;background:#fff;color:#000;font-weight:800;">▶ Play</button>
      <button onclick="alert('Offline cache enabled')" class="card" style="width:44px;height:44px;border-radius:50%;">⬇</button>
    </div></div><div style="padding:6px 16px 120px;">` +
    tracks.map((s, i) => `<div onclick="playFromList(window._curPlTracks,${i})" class="row" style="padding:10px 4px;border-bottom:1px solid rgba(255,255,255,0.06);cursor:pointer;"><div class="flex gap-3" style="min-width:0;"><img src="${s.art}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;flex-shrink:0;"><div style="min-width:0;"><div style="font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.title}</div><div class="sub-text" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.artist}</div></div></div><span class="sub-text">•••</span></div>`).join('') + `</div>`;
};
function makePlaylistRow(secTitle, subLabel, cards) {
  return `<div style="margin-bottom:22px;">${subLabel ? `<div class="sub-text" style="font-size:11px;font-weight:700;">${subLabel}</div>` : ''}<div style="font-size:20px;font-weight:800;margin-bottom:12px;">${secTitle}</div>
    <div style="display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;">${cards.map(c => `<div onclick="openYtPlaylist('${c.title.replace(/'/g,"")}','${c.q.replace(/'/g,"")}')" style="min-width:140px;max-width:140px;cursor:pointer;">
      <div style="position:relative;width:140px;height:140px;border-radius:16px;overflow:hidden;background:#18181b;"><img src="${c.art}" style="width:100%;height:100%;object-fit:cover;"><div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,0.8) 0%,transparent 55%);display:flex;align-items:flex-end;padding:10px;"><span style="font-size:12px;font-weight:800;color:#fff;">${c.badge}</span></div></div>
      <div style="font-size:13px;font-weight:700;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${c.title}</div></div>`).join('')}</div></div>`;
}

async function loadHomeSections() {
  const box = document.getElementById('homeList'); if (!box) return;
  if (box.previousElementSibling?.tagName === 'H1') box.previousElementSibling.style.display = 'none';
  box.innerHTML = `<div style="font-size:28px;font-weight:800;margin-bottom:4px;">${getGreeting()}</div><div style="font-size:16px;font-weight:700;margin-bottom:12px;">Top picks for you</div>
    <div onclick="openTab('search')" class="card row" style="padding:15px;margin-bottom:22px;border-radius:16px;"><div class="flex gap-3"><span style="font-size:22px;">+</span><div><div style="font-weight:700;font-size:14px;">Make a mix</div><div class="sub-text" style="font-size:12px;">Say what it should sound like</div></div></div><span>›</span></div><div id="homeRows"><p class="sub-text">Loading YouTube Music...</p></div>`;
  const [t1, t2, i1, i2, s1, s2, y1, y2] = await Promise.all([
    fetchSongs("Tamil Hits 2026 Anirudh", 2), fetchSongs("Kollywood Hitlist Tamil", 2), fetchSongs("Uncut Bollywood Arijit Singh", 2), fetchSongs("Mollywood Party Malayalam", 2),
    fetchSongs("Sinhala Trending Hits 2026", 2), fetchSongs("Sinhala Nonstop Remix", 2), fetchSongs("Hindi Hits 2026", 2), fetchSongs("Global Hits of 2026", 2)
  ]);
  document.getElementById('homeRows').innerHTML =
    makePlaylistRow("Tamil Hits", "", [{ title: "Tamil Hits 2026", badge: "TAMIL HITS 2026", q: "Tamil Hits 2026 songs", art: t1[0]?.art || "" }, { title: "Kollywood Hitlist", badge: "KOLLYWOOD HITLIST", q: "Kollywood Hitlist Tamil", art: t2[0]?.art || "" }, { title: "90s Kollywood", badge: "90s KOLLYWOOD", q: "90s Tamil love songs", art: t1[1]?.art || t1[0]?.art || "" }]) +
    makePlaylistRow("Sinhala Hits", "", [{ title: "Sinhala Hits 2026", badge: "SINHALA HITS", q: "Sinhala new songs 2026", art: s1[0]?.art || "" }, { title: "Sinhala Party Remix", badge: "SINHALA REMIX", q: "Sinhala DJ remix nonstop", art: s2[0]?.art || "" }, { title: "Sinhala Chill", badge: "CHILL SINHALA", q: "Sinhala acoustic chill songs", art: s1[1]?.art || s1[0]?.art || "" }]) +
    makePlaylistRow("Indian Music", "", [{ title: "Uncut Bollywood", badge: "UNCUT BOLLYWOOD", q: "Bollywood hits Arijit Singh", art: i1[0]?.art || "" }, { title: "Mollywood Party", badge: "Mollywood Party", q: "Malayalam party hits", art: i2[0]?.art || "" }, { title: "00s Bollywood", badge: "00s BOLLYWOOD", q: "2000s Hindi romantic songs", art: i1[1]?.art || i1[0]?.art || "" }]) +
    makePlaylistRow("This year in music", "THE HITS OF 2026", [{ title: "Hindi Hits 2026", badge: "HINDI 2026", q: "Hindi top hits 2026", art: y1[0]?.art || "" }, { title: "Hits of 2026", badge: "HITS OF 2026", q: "Top English pop hits 2026", art: y2[0]?.art || "" }, { title: "Dance & Electro", badge: "DANCE & ELECTRO", q: "EDM dance hits 2026", art: y2[1]?.art || y2[0]?.art || "" }]);
}
async function searchAll(q, full = false) {
  const box = document.getElementById('ytRes'), cw = document.getElementById('catWrap');
  if (!q?.trim()) { box.innerHTML = ''; if (cw) cw.style.display = 'block'; return; }
  if (cw) cw.style.display = 'none'; box.innerHTML = '<p class="sub-text">Searching YouTube Music...</p>';
  searchResList = await fetchSongs(q, full ? 40 : 6);
  if (full) {
    box.innerHTML = `<div class="flex gap-3" style="margin-bottom:14px;"><button onclick="document.getElementById('ytQuery').value='';searchAll('');" class="card" style="width:36px;height:36px;border-radius:50%;border:none;color:inherit;">‹</button><div style="font-size:20px;font-weight:800;">${q} (${searchResList.length})</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">` +
      searchResList.map((s, i) => `<div onclick="playFromList(searchResList,${i})" style="cursor:pointer;"><img src="${s.art}" style="width:100%;aspect-ratio:1/1;border-radius:14px;object-fit:cover;background:#222;"><div style="font-size:13px;font-weight:700;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.title}</div><div class="sub-text" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.artist}</div></div>`).join('') + `</div>`;
    return;
  }
  const sugs = [q+" songs", q+" remix", q+" nonstop", q+" hits"];
  box.innerHTML = searchResList.slice(0,5).map((s, i) => `<div onclick="playFromList(searchResList,${i})" class="row" style="padding:8px 4px;border-bottom:1px solid rgba(255,255,255,0.06);"><div class="flex gap-3" style="min-width:0;"><img src="${s.art}" style="width:46px;height:46px;border-radius:10px;object-fit:cover;"><div style="min-width:0;"><div style="font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.title}</div><div class="sub-text" style="font-size:12px;">YouTube Music • ${s.artist}</div></div></div><span>›</span></div>`).join('') +
    sugs.map(sg => `<div onclick="document.getElementById('ytQuery').value='${sg}';searchAll('${sg}',true);" class="flex gap-3" style="padding:10px 6px;"><span class="sub-text">🔍</span><span style="font-size:14px;">${sg}</span></div>`).join('');
}
function goBackFromGenre() { document.getElementById('ytRes').innerHTML = ''; const cw = document.getElementById('catWrap'); if (cw) cw.style.display = 'block'; if (lastTab === 'explore') openTab('explore'); }
async function openGenrePage(g, from = 'search') {
  lastTab = from; const box = document.getElementById('ytRes'), cw = document.getElementById('catWrap');
  document.getElementById('ytQuery').value = ''; if (cw) cw.style.display = 'none';
  box.innerHTML = `<div class="flex gap-3" style="margin-bottom:14px;"><button onclick="goBackFromGenre()" class="card" style="width:36px;height:36px;border-radius:50%;border:none;color:inherit;">‹</button><div style="font-size:24px;font-weight:800;">${g}</div></div><p class="sub-text">Loading...</p>`;
  const items = await fetchSongs(g + " music hits", 30); searchResList = items;
  box.innerHTML = `<div class="flex gap-3" style="margin-bottom:14px;"><button onclick="goBackFromGenre()" class="card" style="width:36px;height:36px;border-radius:50%;border:none;color:inherit;">‹</button><div style="font-size:24px;font-weight:800;">${g}</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">` +
    items.map((s, i) => `<div onclick="playFromList(searchResList,${i})" style="cursor:pointer;"><img src="${s.art}" style="width:100%;aspect-ratio:1/1;border-radius:14px;object-fit:cover;background:#222;"><div style="font-size:13px;font-weight:700;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.title}</div><div class="sub-text" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.artist}</div></div>`).join('') + `</div>`;
}
setTimeout(loadHomeSections, 150);

setTimeout(() => {
  const inp = document.getElementById('ytQuery');
  if (inp) {
    let tmr;
    inp.oninput = () => {
      clearTimeout(tmr);
      tmr = setTimeout(() => searchAll(inp.value, false), 400);
    };
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(tmr);
        searchAll(inp.value, true);
      }
    };
  }
  document.querySelectorAll('#tab-search > div:last-child > div').forEach(card => {
    card.style.cursor = 'pointer';
    card.onclick = () => openGenrePage(card.innerText.trim(), 'search');
  });
}, 500);
