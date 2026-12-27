/* =====================================================================
   STATE & STORAGE
   ===================================================================== */
const STORAGE_KEYS = {
  profilePhoto: "jrh_profile_photo",
  screenshots: "jrh_project_screenshots",
  links: "jrh_custom_links",
  cvImage: "jrh_cv_image"
};

const state = {
  workMode: "hanging",
  filter: "Semua",
  activeIndex: 0,
  modalProjectId: null
};

if (new URLSearchParams(location.search).has("edit")) {
  document.body.classList.add("edit-mode");
}

function getSavedScreenshots() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.screenshots) || "{}"); }
  catch { return {}; }
}

function getCustomLinks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.links) || "{}");
    return { githubUrl: saved.githubUrl || "", linkedinUrl: saved.linkedinUrl || "" };
  } catch {
    return { githubUrl: "", linkedinUrl: "" };
  }
}

/* =====================================================================
   TOAST & SPARKLE
   ===================================================================== */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toastBanner");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

function spawnSparkles(x, y) {
  const colors = ["#C5E800", "#74D8FF", "#FFD43B", "#FF99C8", "#9EF08A"];
  for (let i = 0; i < 8; i++) {
    const p = document.createElement("span");
    p.className = "sparkle-particle";
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = colors[i % colors.length];
    document.body.appendChild(p);
    const angle = (Math.PI * 2 * i) / 8;
    const dist = 28 + Math.random() * 34;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    p.animate([
      { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.2) rotate(120deg)`, opacity: 0 }
    ], { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }).onfinish = () => p.remove();
  }
}

function copyText(text, successMsg) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); showToast(successMsg); }
  catch { showToast("Gagal menyalin teks."); }
  ta.remove();
}

/* =====================================================================
   NAVIGASI SPA (HEADER, DRAWER, BOTTOM NAV)
   ===================================================================== */
function navigateTo(pageId, evt) {
  if (evt && evt.clientX !== undefined) spawnSparkles(evt.clientX, evt.clientY);
  const valid = ["beranda", "tentang", "karya", "organisasi", "keahlian", "kontak"];
  if (!valid.includes(pageId)) pageId = "beranda";

  document.querySelectorAll(".page-section").forEach(sec => {
    sec.classList.toggle("active", sec.id === `page-${pageId}`);
  });
  document.querySelectorAll(".nav-item, .bn-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === pageId);
  });

  document.getElementById("mobileDrawer").classList.remove("open");
  toggleFab(false);
  history.replaceState(null, "", `#${pageId}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item, .bn-item").forEach(btn => {
  btn.addEventListener("click", (e) => navigateTo(btn.dataset.page, e));
});

document.getElementById("openMobileMenu").addEventListener("click", () => {
  document.getElementById("mobileDrawer").classList.add("open");
});
document.getElementById("closeMobileMenu").addEventListener("click", () => {
  document.getElementById("mobileDrawer").classList.remove("open");
});
document.getElementById("mobileDrawer").addEventListener("click", (e) => {
  if (e.target.id === "mobileDrawer") document.getElementById("mobileDrawer").classList.remove("open");
});

/* =====================================================================
   FLOATING ACTION BUTTON
   ===================================================================== */
function toggleFab(force) {
  const wrap = document.getElementById("fabWrap");
  const open = typeof force === "boolean" ? force : !wrap.classList.contains("open");
  wrap.classList.toggle("open", open);
  document.getElementById("fabMain").setAttribute("aria-expanded", String(open));
}
document.getElementById("fabMain").addEventListener("click", () => toggleFab());

/* =====================================================================
   FOTO PROFIL
   ===================================================================== */
function showPhotoPlaceholder(container) {
  container.innerHTML = `
    <div class="portrait-placeholder">
      <svg width="108" height="108" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="46" r="24" fill="#FFFFFF" stroke="#000000" stroke-width="4"/>
        <path d="M22 106c4-24 20-34 38-34s34 10 38 34" fill="#FFD43B" stroke="#000000" stroke-width="4" stroke-linecap="round"/>
      </svg>
    </div>`;
}

function renderHeroPhoto() {
  const container = document.getElementById("heroPhotoContainer");
  const resetBtn = document.getElementById("resetProfilePhotoBtn");
  const uploaded = localStorage.getItem(STORAGE_KEYS.profilePhoto);
  const src = uploaded || PORTFOLIO_DATA.profile.photoUrl;

  resetBtn.style.display = uploaded ? "inline-flex" : "none";
  if (!src) { showPhotoPlaceholder(container); return; }

  const img = new Image();
  img.alt = "Foto Profil Julia Rahayu Hiqmatiar";
  img.style.cssText = "width:100%;height:100%;object-fit:cover;object-position:top center;";
  img.onload = () => { container.innerHTML = ""; container.appendChild(img); };
  img.onerror = () => showPhotoPlaceholder(container);
  img.src = src;
}

document.getElementById("profilePhotoInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.profilePhoto, reader.result);
      renderHeroPhoto();
      showToast("Foto profil disimpan di browser!");
    } catch { showToast("Ukuran foto terlalu besar untuk browser."); }
  };
  reader.readAsDataURL(file);
});

document.getElementById("resetProfilePhotoBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.profilePhoto);
  renderHeroPhoto();
  showToast("Foto dikembalikan ke default.");
});

/* =====================================================================
   LIHAT CV (BOTTOM SHEET)
   ===================================================================== */
function renderCvFrame() {
  const frame = document.getElementById("cvFrame");
  const resetBtn = document.getElementById("resetCvBtn");
  const uploaded = localStorage.getItem(STORAGE_KEYS.cvImage);
  const src = uploaded || PORTFOLIO_DATA.profile.cvImageUrl;
  resetBtn.style.display = uploaded ? "inline-flex" : "none";

  if (!src) {
    frame.innerHTML = `<div style="padding:40px 20px;text-align:center;"><span class="neo-pill bg-yellow">CV belum ditambahkan</span></div>`;
    return;
  }
  frame.innerHTML = `<div style="padding:40px 20px;text-align:center;"><span class="neo-pill bg-yellow">Memuat CV...</span></div>`;
  const img = new Image();
  img.alt = "Curriculum Vitae Julia Rahayu Hiqmatiar";
  img.onload = () => { frame.innerHTML = ""; frame.appendChild(img); };
  img.onerror = () => {
    frame.innerHTML = `<div style="padding:40px 20px;text-align:center;"><span class="neo-pill bg-yellow">CV tidak ditemukan</span></div>`;
  };
  img.src = src;
}

function openCvModal() {
  renderCvFrame();
  document.getElementById("cvModal").classList.add("open");
}
function closeCvModal() {
  document.getElementById("cvModal").classList.remove("open");
}

document.getElementById("btnLihatCVHeader").addEventListener("click", openCvModal);
document.getElementById("fabCv").addEventListener("click", () => { toggleFab(false); openCvModal(); });
document.getElementById("closeCvModal").addEventListener("click", closeCvModal);
document.getElementById("cvModal").addEventListener("click", (e) => {
  if (e.target.id === "cvModal") closeCvModal();
});

document.getElementById("cvImageInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.cvImage, reader.result);
      renderCvFrame();
      showToast("CV berhasil disimpan di browser!");
    } catch { showToast("Ukuran gambar CV terlalu besar untuk browser."); }
  };
  reader.readAsDataURL(file);
});

document.getElementById("resetCvBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.cvImage);
  renderCvFrame();
  showToast("CV unggahan dihapus.");
});

/* =====================================================================
   IKON & PRATINJAU
   ===================================================================== */
function getProjectIconSvg(type) {
  const map = {
    map: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    store: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 9l1-5h16l1 5"/><path d="M5 9v11h14V9"/><path d="M9 20v-6h6v6"/></svg>`,
    school: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    users: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>`,
    building: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-5h6v5"/></svg>`
  };
  return map[type] || map.map;
}

function getWireframeSvg(color) {
  return `
    <svg viewBox="0 0 260 170" width="100%" height="100%" style="background:#FFFFFF;">
      <rect x="0" y="0" width="260" height="22" fill="#F1F1F1"/>
      <circle cx="14" cy="11" r="4" fill="#FF99C8" stroke="#000" stroke-width="1.5"/>
      <circle cx="28" cy="11" r="4" fill="#FFD43B" stroke="#000" stroke-width="1.5"/>
      <circle cx="42" cy="11" r="4" fill="#9EF08A" stroke="#000" stroke-width="1.5"/>
      <rect x="12" y="34" width="52" height="122" rx="8" fill="#FFF7D6" stroke="#000" stroke-width="2"/>
      <rect x="20" y="46" width="36" height="8" rx="4" fill="#000"/>
      <rect x="20" y="62" width="36" height="6" rx="3" fill="#B5B5B5"/>
      <rect x="76" y="34" width="52" height="36" rx="8" fill="${color}" stroke="#000" stroke-width="2"/>
      <rect x="136" y="34" width="52" height="36" rx="8" fill="#74D8FF" stroke="#000" stroke-width="2"/>
      <rect x="196" y="34" width="52" height="36" rx="8" fill="#FF99C8" stroke="#000" stroke-width="2"/>
      <rect x="76" y="80" width="172" height="76" rx="10" fill="#FFFFFF" stroke="#000" stroke-width="2"/>
      <rect x="92" y="122" width="18" height="22" rx="3" fill="#74D8FF" stroke="#000" stroke-width="1.8"/>
      <rect x="120" y="106" width="18" height="38" rx="3" fill="${color}" stroke="#000" stroke-width="1.8"/>
      <rect x="148" y="114" width="18" height="30" rx="3" fill="#FFD43B" stroke="#000" stroke-width="1.8"/>
      <rect x="176" y="96" width="18" height="48" rx="3" fill="#FF99C8" stroke="#000" stroke-width="1.8"/>
    </svg>`;
}

function getBinderClipSvg(color) {
  return `
    <svg class="binder-clip" viewBox="0 0 48 40" fill="none">
      <path d="M16 14V8a8 8 0 0 1 16 0v6" stroke="#000" stroke-width="3" stroke-linecap="round"/>
      <rect x="8" y="13" width="32" height="22" rx="5" fill="${color}" stroke="#000" stroke-width="3"/>
      <line x1="14" y1="24" x2="34" y2="24" stroke="#000" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
}

/* =====================================================================
   SKELETON LOADING
   ===================================================================== */
function showKaryaSkeleton() {
  document.getElementById("hangingTrack").innerHTML = Array.from({ length: 3 }, () => `
    <div class="skel-hang">
      <div class="skel" style="height:40px;"></div>
      <div class="skel" style="height:145px;margin-top:10px;"></div>
      <div class="skel" style="height:14px;width:60%;margin-top:12px;"></div>
    </div>`).join("");

  document.getElementById("gridView").innerHTML = Array.from({ length: 3 }, () =>
    `<div class="skel skel-grid-card"></div>`).join("");

  document.getElementById("projectCountText").textContent = "Memuat proyek...";
  document.getElementById("activeProjTitle").innerHTML = `<div class="skel" style="height:30px;width:70%;"></div>`;
  document.getElementById("activeProjWhy").innerHTML = `<div class="skel" style="height:14px;margin-bottom:8px;"></div><div class="skel" style="height:14px;width:80%;"></div>`;
}

function showAdminSkeleton() {
  document.getElementById("adminGrid").innerHTML = Array.from({ length: 3 }, () => `
    <div class="neo-card admin-card">
      <div class="skel" style="height:24px;width:40%;"></div>
      <div class="skel" style="height:22px;width:75%;margin-top:6px;"></div>
      <div class="skel" style="height:50px;"></div>
    </div>`).join("");
}

/* =====================================================================
   ORGANISASI
   ===================================================================== */
function renderAdmin() {
  document.getElementById("adminGrid").innerHTML = PORTFOLIO_DATA.admin.map(a => `
    <article class="neo-card admin-card">
      <div><span class="neo-pill" style="background:${a.color};">${a.period}</span></div>
      <h4>${a.title}</h4>
      <p>${a.desc}</p>
    </article>`).join("");
}

/* =====================================================================
   KARYA: FILTER, SHOWCASE GANTUNG & GRID
   ===================================================================== */
function getFilteredProjects() {
  if (state.filter === "Semua") return PORTFOLIO_DATA.projects;
  return PORTFOLIO_DATA.projects.filter(p => p.category === state.filter);
}

function setWorkMode(mode) {
  state.workMode = mode;
  document.getElementById("btnModeHanging").classList.toggle("active", mode === "hanging");
  document.getElementById("btnModeGrid").classList.toggle("active", mode === "grid");
  document.getElementById("hangingView").style.display = mode === "hanging" ? "grid" : "none";
  document.getElementById("gridView").style.display = mode === "grid" ? "grid" : "none";
  renderProjects();
}

function renderProjects() {
  const list = getFilteredProjects();
  if (list.length === 0) return;
  if (state.activeIndex >= list.length) state.activeIndex = 0;

  const shots = getSavedScreenshots();
  const active = list[state.activeIndex];

  document.getElementById("projectCountText").textContent = `${list.length} proyek ditampilkan`;
  document.getElementById("activeProjTitle").textContent = active.name;
  document.getElementById("activeProjBadges").innerHTML = `
    <span class="neo-pill" style="background:${active.color};">${active.category}</span>
    <span class="neo-pill">${active.client}</span>`;
  document.getElementById("activeProjWhy").textContent = active.why;
  document.getElementById("activeProjMeta").innerHTML = active.stack.map(s => `<li>${s}</li>`).join("");
  document.getElementById("hangCounter").textContent =
    `${String(state.activeIndex + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}`;
  document.getElementById("btnOpenCaseActive").onclick = () => openCaseModal(active.id);

  const track = document.getElementById("hangingTrack");
  track.innerHTML = list.map((p, idx) => {
    const preview = shots[p.id]
      ? `<img src="${shots[p.id]}" alt="Screenshot ${p.name}">`
      : getWireframeSvg(p.color);
    return `
      <div class="hang-card ${idx === state.activeIndex ? "is-active" : ""}" data-idx="${idx}" data-id="${p.id}">
        ${getBinderClipSvg(p.clipColor)}
        <div class="hang-card-head" style="background:${p.color};">${p.name}</div>
        <div class="hang-card-preview">${preview}</div>
        <div class="hang-card-foot"><span>${p.id}</span><span>${p.category}</span></div>
      </div>`;
  }).join("");

  track.querySelectorAll(".hang-card").forEach(card => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.idx);
      if (idx === state.activeIndex) openCaseModal(card.dataset.id);
      else { state.activeIndex = idx; renderProjects(); }
    });
  });

  // Scroll snap: pusatkan kartu aktif di ponsel
  if (window.innerWidth <= 1024) {
    const activeCard = track.children[state.activeIndex];
    if (activeCard) {
      track.scrollTo({
        left: activeCard.offsetLeft - (track.clientWidth - activeCard.offsetWidth) / 2,
        behavior: "smooth"
      });
    }
  }

  document.getElementById("gridView").innerHTML = list.map(p => `
    <article class="neo-card proj-grid-card">
      <div class="proj-grid-head" style="background:${p.color};">
        <span class="proj-icon-box">${getProjectIconSvg(p.icon)}</span>
        <span class="neo-pill" style="background:#FFFFFF;">${p.id}</span>
      </div>
      <div class="proj-grid-body">
        <div>
          <h3 class="proj-grid-title">${p.name}</h3>
          <div class="proj-grid-client">${p.client}</div>
        </div>
        <p class="proj-grid-desc"><strong>Kenapa dibuat:</strong> ${p.why}</p>
        <div class="tag-row">${p.stack.map(s => `<span class="tag-mini">${s}</span>`).join("")}</div>
        <button class="neo-btn bg-lime sm" style="margin-top:8px;width:100%;" data-open="${p.id}">Buka Studi Kasus &rarr;</button>
      </div>
    </article>`).join("");
}

document.getElementById("gridView").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-open]");
  if (btn) openCaseModal(btn.dataset.open);
});

document.querySelectorAll(".filter-pill").forEach(pill => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".filter-pill").forEach(x => x.classList.remove("active"));
    pill.classList.add("active");
    state.filter = pill.dataset.cat;
    state.activeIndex = 0;
    renderProjects();
  });
});

document.getElementById("btnPrevHang").addEventListener("click", () => {
  const list = getFilteredProjects();
  state.activeIndex = (state.activeIndex - 1 + list.length) % list.length;
  renderProjects();
});
document.getElementById("btnNextHang").addEventListener("click", () => {
  const list = getFilteredProjects();
  state.activeIndex = (state.activeIndex + 1) % list.length;
  renderProjects();
});

let dragStartX = null;
const cableStage = document.getElementById("cableStage");
cableStage.addEventListener("pointerdown", (e) => { dragStartX = e.clientX; });
cableStage.addEventListener("pointerup", (e) => {
  if (dragStartX === null) return;
  const diff = e.clientX - dragStartX;
  dragStartX = null;
  if (Math.abs(diff) > 45) {
    const list = getFilteredProjects();
    if (diff < 0) state.activeIndex = (state.activeIndex + 1) % list.length;
    else state.activeIndex = (state.activeIndex - 1 + list.length) % list.length;
    renderProjects();
  }
});

/* =====================================================================
   MODAL STUDI KASUS (BOTTOM SHEET)
   ===================================================================== */
function openCaseModal(projectId) {
  const p = PORTFOLIO_DATA.projects.find(x => x.id === projectId);
  if (!p) return;
  state.modalProjectId = p.id;

  document.getElementById("modalHeaderStrip").style.background = p.color;
  document.getElementById("modalHeaderPills").innerHTML = `
    <span class="neo-pill" style="background:#FFFFFF;">${p.id}</span>
    <span class="neo-pill bg-yellow">STUDI KASUS</span>
    <span class="neo-pill" style="background:#FFFFFF;">${p.category}</span>`;
  document.getElementById("modalTitle").textContent = p.name;
  document.getElementById("modalClient").textContent = p.client;
  document.getElementById("modalHl1Big").textContent = p.hl1Big;
  document.getElementById("modalHl1Sub").textContent = p.hl1Sub;
  document.getElementById("modalHl2Big").textContent = p.hl2Big;
  document.getElementById("modalHl2Sub").textContent = p.hl2Sub;
  document.getElementById("modalWhy").textContent = p.why;
  document.getElementById("modalHow").textContent = p.how;
  document.getElementById("modalStack").innerHTML = p.stack.map(s => `<span class="tag-mini">${s}</span>`).join("");

  const waMsg = encodeURIComponent(`Halo Julia, saya tertarik berdiskusi mengenai proyek ${p.name} (${p.category}).`);
  document.getElementById("modalWaBtn").href = `https://wa.me/${PORTFOLIO_DATA.profile.whatsappNumber}?text=${waMsg}`;

  renderModalScreenshot(p);
  document.getElementById("caseStudyModal").classList.add("open");
}

function renderModalScreenshot(p) {
  const shots = getSavedScreenshots();
  const frame = document.getElementById("modalScreenshotFrame");
  const resetBtn = document.getElementById("resetProjectShotBtn");
  if (shots[p.id]) {
    frame.innerHTML = `<img src="${shots[p.id]}" alt="Screenshot ${p.name}">`;
    resetBtn.style.display = "inline-flex";
  } else {
    frame.innerHTML = getWireframeSvg(p.color);
    resetBtn.style.display = "none";
  }
}

function stepCaseModal(dir) {
  const list = PORTFOLIO_DATA.projects;
  const idx = list.findIndex(p => p.id === state.modalProjectId);
  const next = (idx + dir + list.length) % list.length;
  openCaseModal(list[next].id);
}

function closeCaseModal() {
  document.getElementById("caseStudyModal").classList.remove("open");
  state.modalProjectId = null;
}

document.getElementById("modalPrevBtn").addEventListener("click", () => stepCaseModal(-1));
document.getElementById("modalNextBtn").addEventListener("click", () => stepCaseModal(1));
document.getElementById("modalCloseBtn").addEventListener("click", closeCaseModal);
document.getElementById("caseStudyModal").addEventListener("click", (e) => {
  if (e.target.id === "caseStudyModal") closeCaseModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (state.modalProjectId) closeCaseModal();
    closeCvModal();
    document.getElementById("linksModal").classList.remove("open");
    toggleFab(false);
    return;
  }
  if (!state.modalProjectId) return;
  if (e.key === "ArrowLeft") stepCaseModal(-1);
  else if (e.key === "ArrowRight") stepCaseModal(1);
});

document.getElementById("projectShotInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file || !state.modalProjectId) return;
  const reader = new FileReader();
  reader.onload = () => {
    const shots = getSavedScreenshots();
    shots[state.modalProjectId] = reader.result;
    try {
      localStorage.setItem(STORAGE_KEYS.screenshots, JSON.stringify(shots));
      renderModalScreenshot(PORTFOLIO_DATA.projects.find(x => x.id === state.modalProjectId));
      renderProjects();
      showToast("Screenshot disimpan di browser!");
    } catch { showToast("Ukuran gambar terlalu besar untuk browser."); }
  };
  reader.readAsDataURL(file);
});

document.getElementById("resetProjectShotBtn").addEventListener("click", () => {
  if (!state.modalProjectId) return;
  const shots = getSavedScreenshots();
  delete shots[state.modalProjectId];
  localStorage.setItem(STORAGE_KEYS.screenshots, JSON.stringify(shots));
  renderModalScreenshot(PORTFOLIO_DATA.projects.find(x => x.id === state.modalProjectId));
  renderProjects();
  showToast("Screenshot dihapus.");
});

/* =====================================================================
   TAUTAN GITHUB & LINKEDIN
   ===================================================================== */
function renderSocialConfigCard() {
  const links = getCustomLinks();
  const status = document.getElementById("socialConfigStatus");
  const actions = document.getElementById("socialConfigActions");

  const parts = [];
  if (links.githubUrl) parts.push("GitHub");
  if (links.linkedinUrl) parts.push("LinkedIn");
  status.textContent = parts.length ? `${parts.join(" & ")} aktif` : "Belum diatur";

  let html = "";
  if (links.githubUrl) html += `<a href="${links.githubUrl}" target="_blank" rel="noopener" class="neo-btn sm bg-lime">GitHub &nearr;</a>`;
  if (links.linkedinUrl) html += `<a href="${links.linkedinUrl}" target="_blank" rel="noopener" class="neo-btn sm bg-sky">LinkedIn &nearr;</a>`;
  html += `<button class="neo-btn sm bg-yellow dev-only" id="btnOpenLinks">Atur Tautan</button>`;
  actions.innerHTML = html;

  const btn = document.getElementById("btnOpenLinks");
  if (btn) btn.addEventListener("click", openLinksModal);
}

function openLinksModal() {
  const links = getCustomLinks();
  document.getElementById("inputGithubUrl").value = links.githubUrl;
  document.getElementById("inputLinkedinUrl").value = links.linkedinUrl;
  document.getElementById("linksModal").classList.add("open");
}

document.getElementById("closeLinksModal").addEventListener("click", () => {
  document.getElementById("linksModal").classList.remove("open");
});

document.getElementById("saveLinksBtn").addEventListener("click", () => {
  const updated = {
    githubUrl: document.getElementById("inputGithubUrl").value.trim(),
    linkedinUrl: document.getElementById("inputLinkedinUrl").value.trim()
  };
  localStorage.setItem(STORAGE_KEYS.links, JSON.stringify(updated));
  renderSocialConfigCard();
  document.getElementById("linksModal").classList.remove("open");
  showToast("Tautan profil berhasil disimpan!");
});

/* =====================================================================
   PULL TO REFRESH
   ===================================================================== */
function refreshAll(done) {
  showKaryaSkeleton();
  showAdminSkeleton();
  setTimeout(() => {
    renderProjects();
    renderAdmin();
    renderHeroPhoto();
    if (done) done();
    showToast("Konten diperbarui");
  }, 900);
}

const ptr = document.getElementById("ptrIndicator");
let ptrStartY = 0;
let ptrPull = 0;
let ptrTracking = false;

function anyOverlayOpen() {
  return document.querySelector(".modal-overlay.open, .mobile-drawer.open") !== null;
}

document.addEventListener("touchstart", (e) => {
  if (window.scrollY === 0 && !anyOverlayOpen() && !ptr.classList.contains("loading")) {
    ptrStartY = e.touches[0].clientY;
    ptrTracking = true;
  } else {
    ptrTracking = false;
  }
}, { passive: true });

document.addEventListener("touchmove", (e) => {
  if (!ptrTracking) return;
  const dy = e.touches[0].clientY - ptrStartY;
  if (dy <= 0) { ptrPull = 0; return; }
  ptrPull = Math.min(dy * 0.5, 100);
  ptr.classList.add("dragging");
  ptr.style.transform = `translate(-50%, ${ptrPull - 62}px)`;
  ptr.style.opacity = String(Math.min(ptrPull / 60, 1));
}, { passive: true });

document.addEventListener("touchend", () => {
  if (!ptrTracking) return;
  ptrTracking = false;
  ptr.classList.remove("dragging");

  if (ptrPull > 60) {
    ptr.classList.add("loading");
    ptr.style.transform = "translate(-50%, 12px)";
    refreshAll(() => {
      ptr.classList.remove("loading");
      ptr.style.transform = "translate(-50%, -70px)";
      ptr.style.opacity = "0";
    });
  } else {
    ptr.style.transform = "translate(-50%, -70px)";
    ptr.style.opacity = "0";
  }
  ptrPull = 0;
});

/* =====================================================================
   INISIALISASI
   ===================================================================== */
window.addEventListener("DOMContentLoaded", () => {
  renderHeroPhoto();
  renderSocialConfigCard();

  showKaryaSkeleton();
  showAdminSkeleton();
  setTimeout(() => {
    renderProjects();
    renderAdmin();
  }, 800);

  const hashPage = location.hash.replace("#", "");
  if (hashPage) navigateTo(hashPage);
});
