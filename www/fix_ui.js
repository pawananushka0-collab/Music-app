let sPage = 1, curQuery = '', sLoading = false;

async function fetchMoreSongs(q, page) { if (page === 1) { const yt = await fetchSongs(q, 45); if (yt.length) return yt; }
  try {
    const r = await fetch(`https://${SAAVN_HOST}/search/songs?query=${encodeURIComponent(q)}&page=${page}&limit=45`);
    const d = await r.json();
    const list = d?.data?.results || [];
    if (list.length) {
      return list.map(s => ({
        id: s.id,
        title: (s.name || "").replace(/&quot;/g, '"').replace(/['"]/g, ""),
        artist: (s.primaryArtists || "Artist").replace(/['"]/g, ""),
        art: (s.image?.[2]?.link || s.image?.[1]?.link || "").replace("http:", "https:"),
        url: (s.downloadUrl?.[4]?.link || s.downloadUrl?.[2]?.link || "").replace("http:", "https:")
      })).filter(x => x.url);
    }
  } catch (e) {}
  return page === 1 ? await fetchSongs(q, 50) : [];
}

function renderGridCards(items, startIdx) {
  return items.map((s, idx) => `
    <div onclick="playFromList(searchResList,${startIdx + idx})" style="min-width:0;cursor:pointer;">
      <img src="${s.art}" style="width:100%;aspect-ratio:1/1;border-radius:12px;object-fit:cover;background:#222;">
      <div style="font-size:12px;font-weight:700;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.title}</div>
      <div class="sub-text" style="font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.artist}</div>
    </div>`).join('');
}

const origSearchAll2 = window.searchAll;
window.searchAll = async function(q, full = false) {
  if (!full) return origSearchAll2(q, false);
  const box = document.getElementById('ytRes'), cw = document.getElementById('catWrap');
  if (cw) cw.style.display = 'none';
  curQuery = q; sPage = 1; sLoading = true;
  box.innerHTML = '<p class="sub-text">Loading unlimited results...</p>';
  searchResList = await fetchMoreSongs(q, 1);
  sLoading = false;
  box.innerHTML = `
    <div class="flex gap-3" style="margin-bottom:14px;">
      <button onclick="document.getElementById('ytQuery').value='';searchAll('');" class="card" style="width:36px;height:36px;border-radius:50%;border:none;color:inherit;">‹</button>
      <div style="font-size:18px;font-weight:800;">${q} (<span id="resCnt">${searchResList.length}</span>+)</div>
    </div>
    <div id="infGrid" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;">
      ${renderGridCards(searchResList, 0)}
    </div>
    <div id="loadMoreSpinner" class="sub-text" style="text-align:center;padding:18px;font-size:12px;">Scroll down for more songs...</div>`;
};

window.addEventListener('scroll', async () => {
  const grid = document.getElementById('infGrid');
  if (!grid || sLoading || !curQuery) return;
  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 300) {
    sLoading = true; sPage++;
    const sp = document.getElementById('loadMoreSpinner');
    if (sp) sp.innerText = 'Loading more songs...';
    const more = await fetchMoreSongs(curQuery, sPage);
    if (more.length) {
      const start = searchResList.length;
      searchResList.push(...more);
      grid.insertAdjacentHTML('beforeend', renderGridCards(more, start));
      const cnt = document.getElementById('resCnt');
      if (cnt) cnt.innerText = searchResList.length;
      if (sp) sp.innerText = 'Scroll down for more songs...';
    } else if (sp) sp.innerText = 'End of results';
    sLoading = false;
  }
});

setTimeout(() => {
  document.querySelectorAll('#tab-explore button, #tab-search button, #tab-library button').forEach(btn => {
    const topBar = btn.closest('.row');
    if (topBar && topBar.parentElement?.id?.startsWith('tab-')) {
      btn.onclick = (e) => { e.stopPropagation(); openModal('settingsModal'); };
    }
  });
}, 400);
