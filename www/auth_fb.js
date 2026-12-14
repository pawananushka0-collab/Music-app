const base = "https://" + "www." + "gstatic" + ".com/firebasejs/10.12.2/";

Promise.all([
  import(base + "firebase-app.js"),
  import(base + "firebase-auth.js")
]).then(([{ initializeApp }, { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, signOut }]) => {

  const firebaseConfig = {
    apiKey: "AIzaSyCXatqu0GIfhPNJbdVEdCA_2rdUB1vgru4",
    authDomain: "flexora-bee15." + "firebaseapp.com",
    projectId: "flexora-bee15",
    storageBucket: "flexora-bee15.firebasestorage.app",
    messagingSenderId: "467197077143",
    appId: "1:467197077143:web:5bc2673409b00f1bb46bd2"
  };

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();

  window.fbGoogleLogin = async function() {
    try {
      const res = await signInWithPopup(auth, provider);
      const u = res.user;
      localStorage.setItem('f_profile', JSON.stringify({
        name: u.displayName || u.email.split('@')[0],
        email: u.email,
        photo: u.photoURL || ''
      }));
      renderProfileUI();
      if (typeof closeModal === 'function') closeModal('authModal');
      alert("Welcome " + (u.displayName || u.email) + "!");
    } catch (e) {
      alert("Google Sign-In Error: " + e.message);
    }
  };

  window.fbAuthAction = async function(mode) {
    const name = document.getElementById('uName')?.value.trim() || '';
    const email = document.getElementById('uEmail')?.value.trim() || '';
    const pass = document.getElementById('uPass')?.value.trim() || '';
    if (!email || pass.length < 6) return alert("Email එක සහ අකුරු 6කට වැඩි Password එකක් දෙන්න.");
    try {
      let cred = mode === 'signup'
        ? await createUserWithEmailAndPassword(auth, email, pass)
        : await signInWithEmailAndPassword(auth, email, pass);
      if (mode === 'signup' && name) await updateProfile(cred.user, { displayName: name });
      localStorage.setItem('f_profile', JSON.stringify({
        name: name || cred.user.displayName || email.split('@')[0],
        email: cred.user.email,
        photo: cred.user.photoURL || ''
      }));
      renderProfileUI();
      if (typeof closeModal === 'function') closeModal('authModal');
      alert("සාර්ථකව ඇතුළු වුණා!");
    } catch (e) {
      alert("Auth Error: " + e.message);
    }
  };

  window.doLogout = async function() {
    await signOut(auth).catch(() => {});
    localStorage.removeItem('f_profile');
    renderProfileUI();
    if (typeof closeModal === 'function') closeModal('authModal');
    alert("Logged out!");
  };

}).catch((err) => {
  alert("Firebase Load Error: " + err.message);
});

window.renderProfileUI = function() {
  const u = JSON.parse(localStorage.getItem('f_profile') || 'null');
  const titleEl = document.getElementById('setUser');
  const subEl = document.getElementById('setUserSub');
  const avEl = document.getElementById('setAvatar');
  if (u) {
    if (titleEl) titleEl.innerText = u.name || u.email;
    if (subEl) subEl.innerText = `${u.email} • Tap photo to change`;
    if (avEl) avEl.innerHTML = u.photo ? `<img src="${u.photo}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">` : (u.name?.[0] || 'F').toUpperCase();
  } else {
    if (titleEl) titleEl.innerText = 'Sign in to Flexora';
    if (subEl) subEl.innerText = 'Sync plays, likes & playlists';
    if (avEl) avEl.innerHTML = 'f';
  }
};

window.pickGalleryPhoto = function(inp) {
  const file = inp.files?.[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    const u = JSON.parse(localStorage.getItem('f_profile') || '{"name":"Anushka","email":"user@flexora.app"}');
    u.photo = r.result;
    localStorage.setItem('f_profile', JSON.stringify(u));
    renderProfileUI();
  };
  r.readAsDataURL(file);
};

setTimeout(renderProfileUI, 300);

const origRender = window.renderProfileUI;
window.renderProfileUI = function() {
  if (origRender) origRender();
  const u = JSON.parse(localStorage.getItem('f_profile') || 'null');
  const topBtn = document.getElementById('homeTopBtn');
  if (!topBtn) return;
  if (u) {
    topBtn.innerHTML = u.photo
      ? `<img src="${u.photo}" style="width:100%;height:100%;object-fit:cover;">`
      : `<span class="accent-bg" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;">${(u.name?.[0] || 'F').toUpperCase()}</span>`;
  } else {
    topBtn.innerHTML = `<svg viewBox="0 0 24 24" style="width:20px;height:20px;"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
  }
};
setTimeout(window.renderProfileUI, 400);
