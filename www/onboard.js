const oldOb = document.getElementById("onboarding");
if (oldOb) oldOb.remove();

document.body.insertAdjacentHTML('afterbegin', `
<div id="onboarding" class="fixed inset-0 z-50 bg-black flex flex-col justify-between p-6">
  <div id="step-1" class="my-auto space-y-6">
    <div class="w-16 h-16 rounded-2xl liquid-glass flex items-center justify-center text-3xl font-extrabold">f</div>
    <h1 class="text-4xl font-extrabold leading-tight">Flexora<br><span class="text-gray-400 text-2xl">Music that looks like it sounds.</span></h1>
    <p class="text-sm text-gray-400">Stream YouTube Music, play phone storage songs, and keep it all in one queue.</p>
    <button id="btn-step-1" class="px-8 py-3.5 rounded-full bg-white text-black font-bold text-sm active:scale-95">Next</button>
  </div>
  <div id="step-2" class="my-auto space-y-6 hidden">
    <img src="anushka.jpg" onerror="this.src='https://ui-avatars.com'" class="w-24 h-24 rounded-full object-cover border-2 border-white/30">
    <h1 class="text-3xl font-extrabold">Meet the maker</h1>
    <p class="text-sm text-gray-400">Flexora is made by <b class="text-white">Anushka</b> in Sri Lanka, for music lovers everywhere.</p>
    <button id="btn-step-2" class="px-8 py-3.5 rounded-full bg-white text-black font-bold text-sm active:scale-95">Next</button>
  </div>
  <div id="step-3" class="my-auto space-y-6 hidden">
    <h1 class="text-3xl font-extrabold">Allow access</h1>
    <div class="liquid-glass rounded-2xl p-4 flex justify-between items-center">
      <div><p class="font-bold text-sm">Music on this phone</p><p class="text-xs text-gray-400">Play local MP3 files</p></div>
      <button onclick="this.innerText='Allowed ✓'" class="px-4 py-1.5 rounded-full bg-white/15 text-xs font-bold">Allow</button>
    </div>
    <button id="btn-finish" class="px-8 py-3.5 rounded-full bg-white text-black font-bold text-sm active:scale-95">Start listening</button>
  </div>
</div>`);

if (localStorage.getItem("flexora_onboarded")) {
  document.getElementById("onboarding").classList.add("hidden");
}

document.getElementById("btn-step-1").onclick = () => {
  document.getElementById("step-1").classList.add("hidden");
  document.getElementById("step-2").classList.remove("hidden");
};

document.getElementById("btn-step-2").onclick = () => {
  document.getElementById("step-2").classList.add("hidden");
  document.getElementById("step-3").classList.remove("hidden");
};

document.getElementById("btn-finish").onclick = () => {
  localStorage.setItem("flexora_onboarded", "1");
  document.getElementById("onboarding").classList.add("hidden");
  if (typeof openAuth === "function") openAuth();
};
