const firebaseConfig = { apiKey: "AIzaSyCXssxxTsyNBrp6x08dCX9QAPts6mon_1U", authDomain: "nisus-fc.firebaseapp.com", projectId: "nisus-fc", storageBucket: "nisus-fc.firebasestorage.app", messagingSenderId: "1095183265565", appId: "1:1095183265565:web:019161bbd603bba7ccfbf4" };
if (!firebase.apps.length) { firebase.initializeApp(firebaseConfig); }
const db = firebase.firestore();
db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
window.playersPath = `jugadores`; window.matchesPath = `partidos`; window.trainingsPath = `entrenamientos`; window.financesPath = `finanzas`; window.inventoryPath = `utileria`;
window.players = []; window.matches = []; window.trainings = []; window.finances = []; window.inventory = []; window.isReady = false;
window.SECRET_PIN = "2024"; window.isAdmin = localStorage.getItem('nisus_admin') === 'true';
window.currentSeason = 'all'; window.currentFilter = 'all'; let deferredPrompt;
window.generateId = function() { return crypto.randomUUID ? crypto.randomUUID() : 'x-x-4-y-x'.replace(/[xy]/g, c => { var r = Math.random()*16|0; return (c==='x'?r:r&0x3|0x8).toString(16); }); };
window._toastHideTimer = null;
window.showToast = function(msg, isError = false) {
    const t = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    if (!t || !msgEl) return;

    if (window._toastHideTimer) clearTimeout(window._toastHideTimer);

    let iconEl = document.getElementById('toast-icon');
    if (!iconEl) {
        const existingIcon = t.querySelector('i');
        if (existingIcon) {
            existingIcon.id = 'toast-icon';
            iconEl = existingIcon;
        } else {
            iconEl = document.createElement('i');
            iconEl.id = 'toast-icon';
            t.insertBefore(iconEl, msgEl);
        }
    }

    iconEl.className = isError
        ? 'fas fa-exclamation-circle text-white text-base shrink-0'
        : 'fas fa-check-circle text-emerald-400 dark:text-emerald-600 text-base shrink-0';

    msgEl.textContent = msg;
    msgEl.className = 'text-xs sm:text-sm font-bold leading-snug';

    t.className = `fixed top-20 right-4 left-4 sm:left-auto sm:max-w-sm px-4 py-3.5 rounded-2xl shadow-2xl border backdrop-blur-md transform transition-all duration-300 z-[80] flex items-center gap-3 translate-x-[150%] ${
        isError
            ? 'bg-red-600/95 border-red-400/40 text-white'
            : 'bg-slate-900/95 dark:bg-white/95 border-slate-700/60 dark:border-slate-200 text-white dark:text-slate-900'
    }`;

    requestAnimationFrame(() => {
        t.classList.remove('translate-x-[150%]');
    });

    window._toastHideTimer = setTimeout(() => {
        t.classList.add('translate-x-[150%]');
    }, 3000);
};
window.toggleMenu = function() { const m = document.getElementById('side-menu'); const o = document.getElementById('side-menu-overlay'); if(m.classList.contains('-translate-x-full')) { m.classList.remove('-translate-x-full'); o.classList.remove('force-hidden'); } else { m.classList.add('-translate-x-full'); o.classList.add('force-hidden'); } };
window.showSection = function(sectionId) {
['app-skeleton', 'dashboard', 'stats', 'players', 'matches', 'attendance', 'finances', 'inventory', 'playerForm', 'matchForm', 'attendanceForm', 'financesForm', 'inventoryForm', 'playerProfile'].forEach(id => { const el = document.getElementById(id); if(el) el.classList.add('hidden'); });
const sec = document.getElementById(sectionId); if(sec) { sec.classList.remove('hidden'); sec.classList.remove('section-fade-in'); void sec.offsetWidth; sec.classList.add('section-fade-in'); }
['dashboard', 'stats', 'players', 'matches', 'attendance', 'finances', 'inventory'].forEach(id => { const s = document.getElementById('nav-side-' + id); if(s) { s.classList.remove('bg-brand-50', 'dark:bg-brand-900/30', 'text-brand-700', 'dark:text-brand-300'); s.classList.add('text-slate-600', 'dark:text-slate-300'); } });
const aS = document.getElementById('nav-side-' + sectionId); if(aS) { aS.classList.add('bg-brand-50', 'dark:bg-brand-900/30', 'text-brand-700', 'dark:text-brand-300'); aS.classList.remove('text-slate-600', 'dark:text-slate-300'); }
const bottomTarget = ({ playerProfile: 'players', playerForm: 'players', matchForm: 'matches', financesForm: 'finances' })[sectionId] || sectionId;
['dashboard', 'players', 'matches', 'finances'].forEach(id => {
    const b = document.getElementById('nav-bottom-' + id);
    if (!b) return;
    if (id === bottomTarget) {
        b.classList.add('text-brand-600', 'dark:text-brand-400');
        b.classList.remove('text-slate-400', 'dark:text-slate-500');
    } else {
        b.classList.remove('text-brand-600', 'dark:text-brand-400');
        b.classList.add('text-slate-400', 'dark:text-slate-500');
    }
});
    const m = document.getElementById('side-menu'); if(m && !m.classList.contains('-translate-x-full')) window.toggleMenu();
if(sectionId === 'players') {
if(typeof window.renderPlayers === 'function') window.renderPlayers();
if(typeof window.renderBirthdaysAvailability === 'function') window.renderBirthdaysAvailability();
}
if(sectionId === 'matches' && typeof window.renderMatches === 'function') window.renderMatches();
if(sectionId === 'attendance' && typeof window.renderTrainings === 'function') window.renderTrainings();
if((sectionId === 'dashboard' || sectionId === 'stats') && typeof window.updateDashboard === 'function') window.updateDashboard();
if (sectionId === 'finances') {
    if (!window.currentFinTab && typeof window.switchFinancesTab === 'function') window.switchFinancesTab('resumen');
    else if (typeof window.renderFinances === 'function') window.renderFinances();
}
if(sectionId === 'inventory' && typeof window.renderInventory === 'function') window.renderInventory();
window.scrollTo(0,0);
};
window.setupPWA = function() {
const manifestStr = JSON.stringify({ name: "NISUS FC", short_name: "NISUS FC", start_url: ".", display: "standalone", background_color: "#0f172a", theme_color: "#082f49", icons: [{ src: "./escudo.png", sizes: "192x192", type: "image/png" }, { src: "./escudo.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }] });
const manifestBlob = new Blob([manifestStr], {type: 'application/json'}); const manifestUrl = URL.createObjectURL(manifestBlob);
const link = document.createElement('link'); link.rel = 'manifest'; link.href = manifestUrl; document.head.appendChild(link);
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; const btn = document.getElementById('btn-install-pwa'); if (btn) btn.classList.remove('hidden'); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
};
window.installPWA = async function() { if (deferredPrompt) { deferredPrompt.prompt(); const { outcome } = await deferredPrompt.userChoice; if (outcome === 'accepted') { deferredPrompt = null; document.getElementById('btn-install-pwa').classList.add('hidden'); } } };
window.toggleDarkMode = function() {
const isDark = document.documentElement.classList.toggle('dark');
localStorage.setItem('nisus_theme', isDark ? 'dark' : 'light');
const label = document.getElementById('theme-label'); const ball = document.getElementById('theme-toggle-ball');
if(label && ball) {
label.innerHTML = isDark ? '<i class="fas fa-moon text-blue-400 mr-2"></i>Modo Oscuro' : '<i class="fas fa-sun text-yellow-500 mr-2"></i>Modo Claro';
if(isDark) { ball.classList.remove('translate-x-0.5'); ball.classList.add('translate-x-5'); } else { ball.classList.remove('translate-x-5'); ball.classList.add('translate-x-0.5'); }
}
if (typeof window.renderKitsPreview === 'function') window.renderKitsPreview();
if (typeof window.renderCashflowChart === 'function') { window.renderCashflowChart(); window.renderExpensesDonutChart(); }
};
window.renderSideMenuHeader = function() {
    const menu = document.getElementById('side-menu');
    if (!menu) return;

    let header = document.getElementById('side-menu-club-header');
    if (!header) {
        const first = menu.firstElementChild;
        if (first && first.innerHTML.includes('toggleMenu')) {
            first.style.display = 'none';
        }
        header = document.createElement('div');
        header.id = 'side-menu-club-header';
        menu.prepend(header);
    }

    const cs = window.getComputedStyle(menu);
    const pt = parseFloat(cs.paddingTop) || 0;
    const pl = parseFloat(cs.paddingLeft) || 0;
    const pr = parseFloat(cs.paddingRight) || 0;

    const isAdm = Boolean(window.isAdmin);
    const pillBg = isAdm ? 'rgba(16,185,129,0.22)' : 'rgba(148,163,184,0.2)';
    const pillBorder = isAdm ? 'rgba(52,211,153,0.45)' : 'rgba(148,163,184,0.35)';
    const pillColor = isAdm ? '#6ee7b7' : '#cbd5e1';
    const pillIcon = isAdm ? 'fa-unlock' : 'fa-lock';
    const pillText = isAdm ? 'Modo Admin' : 'Solo Lectura';

    header.style.cssText = `position:relative; margin:-${pt}px -${pr}px 16px -${pl}px; padding:22px 18px 18px; background:linear-gradient(145deg, #020617 0%, #082f49 58%, #0284c7 100%); overflow:hidden; border-bottom:1px solid rgba(56,189,248,0.25);`;
    header.innerHTML = `
        <div style="position:absolute; top:0; left:0; right:0; height:4px; background:linear-gradient(90deg, #0ea5e9, #38bdf8, #facc15);"></div>
        <div style="position:absolute; top:-30px; right:-25px; width:130px; height:130px; border-radius:9999px; background:radial-gradient(circle, rgba(56,189,248,0.28) 0%, transparent 70%); pointer-events:none;"></div>
        <div style="position:relative; z-index:2; display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px; min-width:0;">
                <div style="width:44px; height:44px; border-radius:9999px; background:#ffffff; padding:4px; box-shadow:0 6px 16px rgba(0,0,0,0.35); flex-shrink:0; display:flex; align-items:center; justify-content:center; overflow:hidden;">
                    <img src="escudo.png" style="width:100%; height:100%; object-fit:cover;" onerror="this.style.display='none'">
                </div>
                <div style="min-width:0;">
                    <p style="font-family:'Outfit',sans-serif; font-size:17px; font-weight:900; color:#ffffff; letter-spacing:0.04em; margin:0; line-height:1.1;">NISUS FC</p>
                    <p style="font-size:9px; font-weight:800; color:#7dd3fc; letter-spacing:0.18em; text-transform:uppercase; margin:3px 0 0;">Gestión del Club</p>
                </div>
            </div>
            <button type="button" onclick="window.toggleMenu()" style="width:34px; height:34px; border-radius:10px; background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.18); color:#ffffff; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;" title="Cerrar menú">
                <i class="fas fa-times text-sm"></i>
            </button>
        </div>
        <div style="position:relative; z-index:2; margin-top:14px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <button type="button" onclick="window.toggleAdmin()" style="display:inline-flex; align-items:center; gap:6px; padding:5px 11px; border-radius:9999px; background:${pillBg}; border:1px solid ${pillBorder}; color:${pillColor}; font-size:10px; font-weight:900; text-transform:uppercase; letter-spacing:0.08em; cursor:pointer;">
                <i class="fas ${pillIcon}"></i> ${pillText}
            </button>
            <span style="font-size:9px; font-weight:800; color:rgba(224,242,254,0.7); text-transform:uppercase; letter-spacing:0.12em;">F11 · F7</span>
        </div>
    `;
};

window.updateAdminUI = function() {
    const btn = document.getElementById('btn-admin');
    const inputs = document.querySelectorAll('input:not(#admin-pin):not(#player-search):not(.public-filter), select:not(#player-position-filter):not(#season-filter):not(#season-filter-side):not(#debt-filter):not(.public-filter), textarea');
    if (window.isAdmin) {
        document.body.classList.remove('read-only'); if (btn) btn.innerHTML = '<i class="fas fa-unlock text-green-400"></i>';
        inputs.forEach(el => { el.disabled = false; el.classList.remove('opacity-60', 'cursor-not-allowed'); });
        document.querySelectorAll('.admin-only').forEach(el => el.classList.remove('force-hidden'));
    } else {
        document.body.classList.add('read-only'); if (btn) btn.innerHTML = '<i class="fas fa-lock text-slate-400"></i>';
        inputs.forEach(el => { el.disabled = true; el.classList.add('opacity-60', 'cursor-not-allowed'); });
        document.querySelectorAll('.admin-only').forEach(el => el.classList.add('force-hidden'));
    }
    if (typeof window.renderSideMenuHeader === 'function') window.renderSideMenuHeader();
    if (typeof window.renderMatchReadOnlyView === 'function') window.renderMatchReadOnlyView();
};
window.toggleAdmin = function() {
if(window.isAdmin) { window.isAdmin=false; localStorage.removeItem('nisus_admin'); if(typeof window.clearRate === 'function') window.clearRate(); window.updateAdminUI(); window.showToast("Modo lectura activado"); }
else { document.getElementById('pinModal').classList.remove('hidden'); document.getElementById('admin-pin').value=''; document.getElementById('admin-pin').focus(); }
};
window.closePinModal = function() { document.getElementById('pinModal').classList.add('hidden'); };
window.verifyPin = function() { if(document.getElementById('admin-pin').value === window.SECRET_PIN) { window.isAdmin=true; localStorage.setItem('nisus_admin', 'true'); window.closePinModal(); window.updateAdminUI(); window.showToast("Edición desbloqueada"); } else window.showToast("PIN incorrecto", true); };
window.pendingConfirm = null;
window.showConfirm = function(msg, action) { document.getElementById('confirm-msg').textContent = msg; window.pendingConfirm = action; const m = document.getElementById('confirmModal'); const c = document.getElementById('confirmModalContent'); m.classList.remove('hidden'); setTimeout(() => { c.classList.remove('scale-95', 'opacity-0'); c.classList.add('scale-100', 'opacity-100'); }, 10); };
window.closeConfirm = function() { const m = document.getElementById('confirmModal'); const c = document.getElementById('confirmModalContent'); c.classList.remove('scale-100', 'opacity-100'); c.classList.add('scale-95', 'opacity-0'); setTimeout(() => { m.classList.add('hidden'); window.pendingConfirm = null; }, 200); };
window.executeConfirm = function() { if(window.pendingConfirm) window.pendingConfirm(); window.closeConfirm(); };
window.setFilter = function(f) {
window.currentFilter = f;
['all','f11','f7'].forEach(x=>{
const bT = document.getElementById(`btn-filter-${x}`); if(bT) bT.className = x===f ? "text-xs px-3 sm:text-sm sm:px-4 py-1.5 rounded-lg bg-white dark:bg-brand-600 text-brand-900 dark:text-white font-bold shadow-sm transition" : "text-xs px-3 sm:text-sm sm:px-4 py-1.5 rounded-lg text-brand-100 dark:text-slate-400 hover:text-white transition font-medium";
const bS = document.getElementById(`btn-side-filter-${x}`); if(bS) bS.className = x===f ? "flex-1 py-2 rounded-lg bg-white dark:bg-brand-600 text-slate-900 dark:text-white font-bold shadow-sm transition text-center" : "flex-1 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition font-medium text-center";
});
if(!document.getElementById('dashboard').classList.contains('hidden')) window.updateDashboard();
if(!document.getElementById('stats').classList.contains('hidden')) window.updateDashboard();
if(!document.getElementById('players').classList.contains('hidden')) window.renderPlayers();
if(!document.getElementById('matches').classList.contains('hidden')) window.renderMatches();
if(!document.getElementById('finances').classList.contains('hidden')) window.renderFinances();
};
window.setSeasonFilter = function(s) { window.currentSeason = s; const d = document.getElementById('dash-season-label'); if(d) { if(s==='all') d.classList.add('hidden'); else { d.textContent=`(T. ${s})`; d.classList.remove('hidden'); } } const dS = document.getElementById('stats-season-label'); if(dS) { if(s==='all') dS.classList.add('hidden'); else { dS.textContent=`(T. ${s})`; dS.classList.remove('hidden'); } } const sT = document.getElementById('season-filter'); if(sT && sT.value !== s) sT.value = s; const sS = document.getElementById('season-filter-side'); if(sS && sS.value !== s) sS.value = s; window.setFilter(window.currentFilter); };
window.updateSeasonDropdown = function() { const cur = window.currentSeason; const unique = [...new Set(window.matches.map(m => String(m.season||'')).filter(s=>s.trim()!==''))].sort((a,b)=>b.localeCompare(a)); const rS = (id) => { const s = document.getElementById(id); if(!s) return; s.innerHTML = '<option value="all">Todas las Temporadas</option>'; unique.forEach(x => s.innerHTML += `<option value="${x}">T. ${x}</option>`); if(cur==='all'||unique.includes(cur)) s.value = cur; else s.value='all'; }; rS('season-filter'); rS('season-filter-side'); if(cur!=='all' && !unique.includes(cur)) window.currentSeason='all'; };
window.generateKitSVG = function(shirt, accent, short, sock, accent2 = null) {
const cid = 'clip-' + Math.random().toString(36).substr(2, 9); const isDark = document.documentElement.classList.contains('dark');
const isLightKit = (shirt.toLowerCase() === '#ffffff' || shirt.toLowerCase() === '#fff'); const isDarkKit = (shirt.toLowerCase() === '#050505' || shirt.toLowerCase() === '#000' || shirt.toLowerCase() === '#111827');
let strokeColor = 'rgba(0,0,0,0.1)', strokeWidth = '1', shadowFilter = 'drop-shadow(0px 2px 3px rgba(0,0,0,0.15))';
if (isDark) { if (isDarkKit) { strokeColor = 'rgba(255,255,255,0.4)'; strokeWidth = '2.5'; shadowFilter = 'drop-shadow(0px 0px 5px rgba(255,255,255,0.2))'; } } else { if (isLightKit) { strokeColor = 'rgba(0,0,0,0.35)'; strokeWidth = '2.5'; shadowFilter = 'drop-shadow(0px 3px 4px rgba(0,0,0,0.25))'; } }
let extraPaths = '';
if (accent2) { extraPaths += `<rect x="35" y="0" width="30" height="100" fill="${accent}"/><rect x="33" y="0" width="2" height="100" fill="${accent2}"/><rect x="65" y="0" width="2" height="100" fill="${accent2}"/><polygon points="0,0 25,0 25,50 0,50" fill="${accent}"/><polygon points="75,0 100,0 100,50 75,50" fill="${accent}"/><path d="M35 15 Q50 35 65 15 Z" fill="${accent2}"/><polygon points="0,35 25,45 25,55 0,45" fill="${accent2}"/><polygon points="100,35 75,45 75,55 100,45" fill="${accent2}"/><rect x="20" y="75" width="60" height="5" fill="${accent2}"/>`; } else { extraPaths += `<path d="M40 15 C45 25, 55 25, 60 15 Z" fill="${accent}"/>`; }
return `<svg viewBox="0 0 100 120" style="width:100%;height:100%;filter:${shadowFilter};"><defs><clipPath id="${cid}"><path d="M25 15 C35 15, 65 15, 75 15 L90 35 L75 45 L75 80 L25 80 L25 45 L10 35 Z"/></clipPath></defs><path d="M25 15 C35 15, 65 15, 75 15 L90 35 L75 45 L75 80 L25 80 L25 45 L10 35 Z" fill="${shirt}"/><g clip-path="url(#${cid})">${extraPaths}</g><path d="M25 15 C35 15, 65 15, 75 15 L90 35 L75 45 L75 80 L25 80 L25 45 L10 35 Z" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}"/><path d="M25 82 L75 82 L75 105 L53 105 L50 90 L47 105 L25 105 Z" fill="${short}" stroke="${strokeColor}" stroke-width="${strokeWidth}"/><rect x="28" y="108" width="16" height="12" rx="2" fill="${sock}" stroke="${strokeColor}" stroke-width="${strokeWidth}"/><rect x="56" y="108" width="16" height="12" rx="2" fill="${sock}" stroke="${strokeColor}" stroke-width="${strokeWidth}"/></svg>`;
};
window.applyOppKitPreset = function(shirt, shorts, socks, gk) {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    const sEl = document.getElementById('m-opp-shirt');
    const shEl = document.getElementById('m-opp-shorts');
    const soEl = document.getElementById('m-opp-socks');
    const gkEl = document.getElementById('m-opp-gk');
    if (sEl) sEl.value = shirt;
    if (shEl) shEl.value = shorts;
    if (soEl) soEl.value = socks;
    if (gkEl && gk) gkEl.value = gk;
    window.renderKitsPreview();
};

window.ensureOppKitPresets = function() {
    const shirtEl = document.getElementById('m-opp-shirt');
    const gkEl = document.getElementById('m-opp-gk');
    if (!shirtEl) return;

    let bar = document.getElementById('opp-kit-presets');
    if (!bar) {
        // Encontrar el contenedor común de los selectores de color rival
        let anchor = shirtEl.parentElement;
        if (gkEl) {
            let cur = shirtEl.parentElement;
            while (cur && !cur.contains(gkEl)) cur = cur.parentElement;
            if (cur) anchor = cur;
        }
        if (!anchor || !anchor.parentNode) return;

        const presets = [
            { lbl: 'Rojo',      c: '#dc2626', sh: '#dc2626', so: '#dc2626', gk: '#22c55e' },
            { lbl: 'Azul',      c: '#2563eb', sh: '#1e3a8a', so: '#2563eb', gk: '#facc15' },
            { lbl: 'Negro',     c: '#111827', sh: '#111827', so: '#111827', gk: '#22c55e' },
            { lbl: 'Blanco',    c: '#ffffff', sh: '#ffffff', so: '#ffffff', gk: '#0ea5e9' },
            { lbl: 'Amarillo',  c: '#eab308', sh: '#111827', so: '#eab308', gk: '#2563eb' },
            { lbl: 'Verde',     c: '#16a34a', sh: '#16a34a', so: '#16a34a', gk: '#f97316' },
            { lbl: 'Vinotinto', c: '#7f1d1d', sh: '#7f1d1d', so: '#7f1d1d', gk: '#facc15' },
            { lbl: 'Naranja',   c: '#f97316', sh: '#111827', so: '#f97316', gk: '#2563eb' },
            { lbl: 'Morado',    c: '#7c3aed', sh: '#7c3aed', so: '#7c3aed', gk: '#facc15' }
        ];

        bar = document.createElement('div');
        bar.id = 'opp-kit-presets';
        bar.className = `admin-only ${window.isAdmin ? '' : 'force-hidden'} mt-2.5 flex flex-wrap items-center gap-1.5`;
        bar.innerHTML = `<span class="text-[10px] font-black uppercase tracking-wider text-slate-400 mr-1">Rápidos:</span>` + presets.map(p => `
            <button type="button" onclick="window.applyOppKitPreset('${p.c}','${p.sh}','${p.so}','${p.gk}')" title="${p.lbl}" class="w-6 h-6 rounded-full border-2 border-white dark:border-slate-700 shadow-sm ring-1 ring-slate-300 dark:ring-slate-600 hover:scale-110 transition cursor-pointer" style="background:${p.c};"></button>
        `).join('');

        anchor.insertAdjacentElement('afterend', bar);
    } else {
        if (window.isAdmin) bar.classList.remove('force-hidden');
        else bar.classList.add('force-hidden');
    }
};

window.renderKitsPreview = function() {
    const kit = document.getElementById('m-kit')?.value || 'white_blue';
    let nS = '#ffffff', nA = '#0284c7', nSh = '#111827', nSo = '#111827', nAc2 = '#111827';
    if (kit === 'black') { nS = '#050505'; nA = '#050505'; nAc2 = null; nSh = '#050505'; nSo = '#050505'; }
    const oS = document.getElementById('m-opp-shirt')?.value || '#ff0000', oSh = document.getElementById('m-opp-shorts')?.value || '#ff0000', oSo = document.getElementById('m-opp-socks')?.value || '#ff0000', oGk = document.getElementById('m-opp-gk')?.value || '#00ff00';
    const dN = document.getElementById('kit-nisus-outfield'); if (dN) dN.innerHTML = window.generateKitSVG(nS, nA, nSh, nSo, nAc2);
    const dNG = document.getElementById('kit-nisus-gk'); if (dNG) dNG.innerHTML = window.generateKitSVG('#eab308', '#050505', '#050505', '#050505');
    const dO = document.getElementById('kit-opp-outfield'); if (dO) dO.innerHTML = window.generateKitSVG(oS, oS, oSh, oSo);
    const dOG = document.getElementById('kit-opp-gk'); if (dOG) dOG.innerHTML = window.generateKitSVG(oGk, oGk, oGk, oGk);
    const lbl = document.getElementById('label-opp-kit'); if (lbl) lbl.textContent = document.getElementById('m-opponent')?.value || 'Rival';
    window.ensureOppKitPresets();
};
window.getDiscipline = function(playerId, tournament) {
if (!tournament || !playerId) return { suspended: false, yellows: 0, suspensionsLeft: 0 };
const tourneyMatches = (window.matches || []).filter(m => m && (m.status === 'finished' || m.status === 'forfait') && typeof m.tournament === 'string' && m.tournament.trim().toLowerCase() === tournament.trim().toLowerCase()).sort((a, b) => new Date(a.date||0) - new Date(b.date||0));
let accYellows = 0; let suspensions = 0;
tourneyMatches.forEach(m => {
if (suspensions > 0) suspensions--;
if (m.events && Array.isArray(m.events)) {
let y = 0, dy = 0, r = 0;
m.events.forEach(e => { if (e && e.playerId === playerId) { if (e.type === 'yellows') y++; if (e.type === 'double_yellow') dy++; if (e.type === 'reds') r++; } });
if (dy > 0) suspensions += 1;
else { accYellows += y; if (accYellows >= 3) { suspensions += Math.floor(accYellows / 3); accYellows = accYellows % 3; } if (r > 0) suspensions += 1; }
}
});
return { suspended: suspensions > 0, yellows: accYellows, suspensionsLeft: suspensions };
};
window.getPlayerArchivedStat = function(player, statKey) {
if(!player) return 0; if(player.isStaff && ['games', 'goals', 'assists', 'cleanSheets', 'mvps', 'penalty', 'freekick'].includes(statKey)) return 0;
let count = 0;
(window.matches || []).forEach(m => {
if (!m || m.status !== 'archived') return;
const lArr = Array.isArray(m.lineup) ? m.lineup : []; const eArr = Array.isArray(m.events) ? m.events : [];
const played = lArr.some(l => l && l.playerId === player.id && l.x !== null) || eArr.some(e => e && e.type === 'sub' && e.playerId === player.id);
if (statKey === 'games' && played && !player.isStaff) count++;
if (statKey === 'cleanSheets' && played && (parseInt(m.goalsThem || 0) === 0)) { const posRaw = player.positions || player.position || []; const pos = Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',') : [posRaw]); if (pos.includes('Portero') && !player.isStaff) count++; }
if (statKey === 'mvps' && m.mvp === player.id && !player.isStaff) count++;
eArr.forEach(ev => { if (ev && ev.playerId === player.id) { if (statKey === 'goals' && (ev.type === 'goals' || ev.type === 'penalty' || ev.type === 'freekick')) count++; else if (statKey === 'reds' && (ev.type === 'reds' || ev.type === 'double_yellow')) count++; else if (statKey === ev.type) count++; } });
}); return count;
};
window.getPlayerStat = function(player, statKey, onlyActive = false) {
if(!player) return 0;
if(player.isStaff && ['games', 'goals', 'assists', 'cleanSheets', 'mvps', 'penalty', 'freekick'].includes(statKey)) return 0;
let count = 0;
(window.matches || []).forEach(m => {
const validStatuses = onlyActive ? ['finished', 'forfait'] : ['finished', 'forfait', 'archived'];
if (!m || !validStatuses.includes(m.status)) return;
if (window.currentSeason !== 'all' && m.season !== window.currentSeason) return;
if (window.currentFilter !== 'all' && m.modality !== window.currentFilter) return;
const lArr = Array.isArray(m.lineup) ? m.lineup : [];
const eArr = Array.isArray(m.events) ? m.events : [];
const played = lArr.some(l => l && l.playerId === player.id && l.x !== null) || eArr.some(e => e && e.type === 'sub' && e.playerId === player.id);
if (statKey === 'games' && played && !player.isStaff) count++;
if (statKey === 'cleanSheets' && played && (m.goalsThem == 0 || m.goalsThem === "0")) {
const posRaw = player.positions || player.position || [];
const pos = Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',') : [posRaw]);
if (pos.includes('Portero') && !player.isStaff) count++;
}
if (statKey === 'mvps' && m.mvp === player.id && !player.isStaff) count++;
eArr.forEach(ev => {
if (ev && ev.playerId === player.id) {
if (statKey === 'goals' && (ev.type === 'goals' || ev.type === 'penalty' || ev.type === 'freekick')) count++;
else if (statKey === 'reds' && (ev.type === 'reds' || ev.type === 'double_yellow')) count++;
else if (statKey === ev.type) count++;
}
});
});
return count;
};
window.toggleReturnDateField = function() { const s = document.getElementById('p-status').value; const c = document.getElementById('p-return-date-container'); if(s==='injured'||s==='absent'||s==='inactive') c.classList.remove('hidden'); else c.classList.add('hidden'); };
window.checkDuplicateJerseyNumber = function() {
    const numEl = document.getElementById('p-number');
    if (!numEl || !numEl.parentNode) return;

    let warn = document.getElementById('p-number-dup-warn');
    if (!warn) {
        warn = document.createElement('p');
        warn.id = 'p-number-dup-warn';
        warn.className = 'hidden mt-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/25 border border-amber-200 dark:border-amber-800/50 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5';
        numEl.insertAdjacentElement('afterend', warn);
    }

    const val = String(numEl.value || '').trim();
    const curId = document.getElementById('p-id')?.value || '';
    const isStaff = document.getElementById('p-is-staff')?.checked;
    const status = document.getElementById('p-status')?.value || 'active';

    if (!window.isAdmin || !val || isStaff || status === 'inactive') {
        warn.classList.add('hidden');
        numEl.classList.remove('!border-amber-400', 'ring-2', 'ring-amber-400/40');
        return;
    }

    const clash = (window.players || []).find(p =>
        p && p.id !== curId && !p.isStaff && p.status !== 'inactive' && String(p.number ?? '').trim() === val
    );

    if (clash) {
        warn.innerHTML = `<i class="fas fa-exclamation-triangle text-amber-500 shrink-0"></i><span>El dorsal <strong>#${val}</strong> ya lo usa <strong>${clash.name || 'otro jugador'}</strong></span>`;
        warn.classList.remove('hidden');
        numEl.classList.add('!border-amber-400', 'ring-2', 'ring-amber-400/40');
    } else {
        warn.classList.add('hidden');
        numEl.classList.remove('!border-amber-400', 'ring-2', 'ring-amber-400/40');
    }
};

window.setupJerseyValidation = function() {
    const numEl = document.getElementById('p-number');
    if (numEl && !numEl._jerseyWatchReady) {
        numEl._jerseyWatchReady = true;
        numEl.addEventListener('input', window.checkDuplicateJerseyNumber);
        numEl.addEventListener('change', window.checkDuplicateJerseyNumber);
    }
    ['p-is-staff', 'p-status'].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el._jerseyWatchReady) {
            el._jerseyWatchReady = true;
            el.addEventListener('change', window.checkDuplicateJerseyNumber);
        }
    });
    window.checkDuplicateJerseyNumber();
};
window.toggleSecondaryPosition = function(val) {
    if (!window.isAdmin) return;
    const secSel = document.getElementById('p-position');
    const mainVal = document.getElementById('p-main-position')?.value || '';
    if (!secSel || val === mainVal) return;
    const opt = Array.from(secSel.options).find(o => o.value === val);
    if (opt) opt.selected = !opt.selected;
    window.renderSecondaryPositionChips();
};

window.renderSecondaryPositionChips = function() {
    const secSel = document.getElementById('p-position');
    const chipsBox = document.getElementById('p-sec-positions-chips');
    if (!secSel || !chipsBox) return;
    const mainVal = document.getElementById('p-main-position')?.value || '';

    chipsBox.innerHTML = Array.from(secSel.options).map(o => {
        const isMain = o.value === mainVal;
        const isSel = o.selected && !isMain;
        const safeVal = o.value.replace(/'/g, "\\'");
        if (isMain) {
            return `<span class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/60 opacity-85"><i class="fas fa-star text-[9px]"></i> ${o.textContent}</span>`;
        }
        const cls = isSel
            ? 'bg-brand-600 text-white border-brand-500 shadow-sm'
            : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400';
        return `<button type="button" onclick="window.toggleSecondaryPosition('${safeVal}')" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition ${cls}">${isSel ? '<i class="fas fa-check text-[9px]"></i>' : ''} ${o.textContent}</button>`;
    }).join('');
};

window.ensureMainPositionField = function() {
    const secSel = document.getElementById('p-position');
    if (!secSel) return;
    secSel.classList.add('hidden');

    if (!document.getElementById('p-main-position')) {
        const wrap = document.createElement('div');
        wrap.id = 'p-main-position-wrap';
        wrap.className = 'mb-2';

        const optsHtml = Array.from(secSel.options)
            .map(o => `<option value="${o.value.replace(/"/g, '&quot;')}">${o.textContent}</option>`)
            .join('');

        wrap.innerHTML = `
            <label for="p-main-position" class="block text-xs font-black uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1.5">
                <i class="fas fa-star text-amber-500 mr-1"></i>Posición Principal
            </label>
            <select id="p-main-position" class="input-premium w-full py-2.5 text-sm font-bold">
                <option value="">Selecciona posición principal...</option>
                ${optsHtml}
            </select>`;

        const prevLbl = secSel.previousElementSibling;
        if (prevLbl && prevLbl.tagName === 'LABEL') {
            prevLbl.innerHTML = 'Posiciones Secundarias <span class="text-[10px] font-medium text-slate-400 normal-case">(Opcional · Toca para marcar)</span>';
            prevLbl.parentNode.insertBefore(wrap, prevLbl);
        } else if (secSel.parentNode) {
            secSel.parentNode.insertBefore(wrap, secSel);
        }

        const mainSel = document.getElementById('p-main-position');
        if (mainSel) {
            mainSel.addEventListener('change', () => {
                const val = mainSel.value;
                if (val) {
                    Array.from(secSel.options).forEach(o => {
                        if (o.value === val) o.selected = false;
                    });
                }
                window.renderSecondaryPositionChips();
            });
        }
    }

    if (!document.getElementById('p-sec-positions-chips') && secSel.parentNode) {
        const chipsBox = document.createElement('div');
        chipsBox.id = 'p-sec-positions-chips';
        chipsBox.className = 'flex flex-wrap gap-1.5 pt-1';
        secSel.insertAdjacentElement('afterend', chipsBox);
    }

    window.renderSecondaryPositionChips();
};

window.newPlayer = function() {
    document.getElementById('player-form').reset();
    document.getElementById('p-id').value = '';
    document.getElementById('form-title').innerHTML = '<i class="fas fa-user-plus text-brand-500 mr-2"></i>Inscribir Miembro';
    document.getElementById('p-image-preview').classList.add('hidden');
    document.getElementById('p-image-placeholder').classList.remove('hidden');
    document.getElementById('p-image-base64').value = '';
    window._pendingPhotoBlob = null;
    window._removePhotoFlag = false;
    const overlay = document.getElementById('p-image-overlay');
    if (overlay) overlay.classList.remove('flex-show');

    window.ensureMainPositionField();
    const mainSel = document.getElementById('p-main-position');
    if (mainSel) mainSel.value = '';
    const sel = document.getElementById('p-position');
    window.renderSecondaryPositionChips();
    if (sel) { for (let i = 0; i < sel.options.length; i++) sel.options[i].selected = false; }

    window.toggleReturnDateField();
    const notesInput = document.getElementById('p-status-notes');
    if (notesInput) notesInput.value = '';
    window._setupPhotoDropzone();
    window.setupJerseyValidation();
    window.updateAdminUI();
    window.showSection('playerForm');
};window.handleImageUpload = function(e) { const f = e.target.files[0]; if(!f) return; if(!f.type.startsWith('image/')) return window.showToast('Solo imágenes', true); window._compressPlayerImage(f); };
window._compressPlayerImage = function(file) {
const spinner = document.getElementById('p-image-spinner'), preview = document.getElementById('p-image-preview'), placeholder = document.getElementById('p-image-placeholder'), overlay = document.getElementById('p-image-overlay');
if(spinner) spinner.classList.add('flex-show'); const r = new FileReader();
r.onload = function(ev) {
const img = new Image();
img.onload = function() {
const maxDim = 400; let w = img.width, h = img.height;
if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; } else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ct = cv.getContext('2d'); ct.imageSmoothingQuality = 'high'; ct.drawImage(img, 0, 0, w, h);
cv.toBlob(function(blob) {
if(!blob) { if(spinner) spinner.classList.remove('flex-show'); return window.showToast('Error al procesar imagen', true); }
window._pendingPhotoBlob = blob; const url = URL.createObjectURL(blob);
preview.src = url; preview.classList.remove('hidden'); placeholder.classList.add('hidden');
if(overlay) overlay.classList.add('flex-show'); if(spinner) spinner.classList.remove('flex-show');
document.getElementById('p-image-base64').value = ''; const hint = document.getElementById('p-photo-hint'); if(hint) hint.textContent = 'Imagen lista. Se subirá al guardar la ficha.';
}, 'image/jpeg', 0.85);
};
img.onerror = function() { if(spinner) spinner.classList.remove('flex-show'); window.showToast('Imagen corrupta', true); }; img.src = ev.target.result;
};
r.readAsDataURL(file);
};
window.removePlayerPhoto = function() {
window._pendingPhotoBlob = null; document.getElementById('p-image-base64').value = ''; document.getElementById('p-image-preview').src = ''; document.getElementById('p-image-preview').classList.add('hidden'); document.getElementById('p-image-placeholder').classList.remove('hidden');
const overlay = document.getElementById('p-image-overlay'); if(overlay) overlay.classList.remove('flex-show');
window._removePhotoFlag = true; const hint = document.getElementById('p-photo-hint'); if(hint) hint.textContent = 'Arrastra una imagen o haz clic.';
};
window._setupPhotoDropzone = function() {
const dz = document.getElementById('p-photo-dropzone'); if(!dz || dz._dropzoneReady) return; dz._dropzoneReady = true;
['dragenter','dragover'].forEach(ev => dz.addEventListener(ev, function(e) { e.preventDefault(); e.stopPropagation(); dz.classList.add('border-brand-500','bg-brand-50','dark:bg-brand-900/20'); }));
['dragleave','drop'].forEach(ev => dz.addEventListener(ev, function(e) { e.preventDefault(); e.stopPropagation(); dz.classList.remove('border-brand-500','bg-brand-50','dark:bg-brand-900/20'); }));
dz.addEventListener('drop', function(e) { const f = e.dataTransfer.files[0]; if(f && f.type.startsWith('image/')) window._compressPlayerImage(f); });
dz.addEventListener('click', function() { if(document.getElementById('p-image-preview').classList.contains('hidden')) document.getElementById('p-image-upload').click(); });
};
window.savePlayer = async function(e) {
e.preventDefault(); if(!window.isAdmin) return window.showToast('Solo Lectura', true);
const btn = document.getElementById('btn-save-player'); btn.disabled=true; btn.textContent="Guardando...";
const id = document.getElementById('p-id').value; const docId = id || window.generateId();
const mainPos = document.getElementById('p-main-position')?.value || '';
const secPositions = Array.from(document.getElementById('p-position').selectedOptions)
    .map(o => o.value)
    .filter(v => v && v !== mainPos);
const positions = mainPos ? [mainPos, ...secPositions] : secPositions;
const pStatus = document.getElementById('p-status').value || 'active';
let returnD = null, statusNotes = '';
if(pStatus === 'injured' || pStatus === 'absent' || pStatus === 'inactive') { returnD = document.getElementById('p-return-date').value || null; statusNotes = document.getElementById('p-status-notes')?.value || ''; }
const oldP = window.players.find(x => x.id === id);
let imageUrl = document.getElementById('p-image-base64').value;
if (window._removePhotoFlag) { imageUrl = ''; try { await firebase.storage().ref(`jugadores/${docId}.jpg`).delete(); } catch(err) {} }
else if (window._pendingPhotoBlob) { try { const ref = firebase.storage().ref(`jugadores/${docId}.jpg`); await ref.put(window._pendingPhotoBlob); imageUrl = await ref.getDownloadURL(); } catch (error) { window.showToast('Error subiendo imagen', true); imageUrl = oldP ? (oldP.image || '') : ''; }
} else if (!imageUrl && oldP && oldP.image && !oldP.image.startsWith('data:image')) { imageUrl = oldP.image; }
const realDebt = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(docId).total : 0;
const pData = { id: docId, name: document.getElementById('p-name').value, alias: document.getElementById('p-alias').value, showAlias: document.getElementById('p-show-alias').checked, number: document.getElementById('p-number').value, mainPosition: mainPos, positions: positions, image: imageUrl, birthdate: document.getElementById('p-birthdate').value, foot: document.getElementById('p-foot').value, status: pStatus, returnDate: returnD, statusNotes: statusNotes, availableF11: document.getElementById('p-avail-f11').checked, availableF7: document.getElementById('p-avail-f7').checked, isStaff: document.getElementById('p-is-staff').checked, debtAmount: Number(realDebt.toFixed(2)), isPaidUp: realDebt <= 0.01 };
try { await db.collection(window.playersPath).doc(docId).set(pData); window._pendingPhotoBlob = null; window._removePhotoFlag = false; window.showToast('Guardado'); window.showSection('players'); } catch(err) { window.showToast('Error', true); } finally { btn.disabled=false; btn.textContent="Guardar Ficha"; }
};
window.editPlayer = function(id) {
const p = window.players.find(x => x.id === id); if(!p) return;
document.getElementById('p-id').value = p.id; document.getElementById('p-name').value = p.name; document.getElementById('p-alias').value = p.alias||''; document.getElementById('p-show-alias').checked = p.showAlias||false; document.getElementById('p-number').value = p.number||''; document.getElementById('p-image-base64').value = p.image||''; document.getElementById('p-birthdate').value = p.birthdate||''; document.getElementById('p-foot').value = p.foot||''; document.getElementById('p-status').value = p.status||'active'; document.getElementById('p-return-date').value = p.returnDate||'';
const notesInput = document.getElementById('p-status-notes'); if(notesInput) notesInput.value = p.statusNotes||'';
document.getElementById('p-avail-f11').checked = p.availableF11; document.getElementById('p-avail-f7').checked = p.availableF7; document.getElementById('p-is-staff').checked = p.isStaff||false; document.getElementById('p-is-paid-up').checked = p.isPaidUp!==false;
window.ensureMainPositionField();
const sel = document.getElementById('p-position');
const mainSel = document.getElementById('p-main-position');
const rawPos = p.positions || (p.position ? [p.position] : []);
const pos = Array.isArray(rawPos) ? rawPos : (typeof rawPos === 'string' ? rawPos.split(',').map(s => s.trim()).filter(Boolean) : []);
const mainPos = p.mainPosition || pos[0] || '';
const secPos = pos.filter(x => x !== mainPos);
if (mainSel) mainSel.value = mainPos;
if (sel) { for (let i = 0; i < sel.options.length; i++) sel.options[i].selected = secPos.includes(sel.options[i].value); }
    window.renderSecondaryPositionChips();
if(p.image){ document.getElementById('p-image-preview').src=p.image; document.getElementById('p-image-preview').classList.remove('hidden'); document.getElementById('p-image-placeholder').classList.add('hidden'); const overlay = document.getElementById('p-image-overlay'); if(overlay) overlay.classList.add('flex-show'); } else { document.getElementById('p-image-preview').classList.add('hidden'); document.getElementById('p-image-placeholder').classList.remove('hidden'); const overlay = document.getElementById('p-image-overlay'); if(overlay) overlay.classList.remove('flex-show'); }
window._pendingPhotoBlob = null; window._removePhotoFlag = false; window._setupPhotoDropzone();window.setupJerseyValidation();
document.getElementById('form-title').innerHTML = '<i class="fas fa-user-edit text-brand-500 mr-2"></i>Editar Ficha'; window.toggleReturnDateField(); window.updateAdminUI(); window.showSection('playerForm');
};
window.deletePlayer = function(id) { window.showConfirm('¿Eliminar jugador permanentemente?', async () => { try { await db.collection(window.playersPath).doc(id).delete(); try { await firebase.storage().ref(`jugadores/${id}.jpg`).delete(); } catch(err) {} window.showToast('Eliminado'); } catch(e) { window.showToast('Error', true); } }); };
window.playersViewMode = localStorage.getItem('nisus_players_view') || 'grid';
window.setPlayersViewMode = function(mode) {
    window.playersViewMode = mode;
    localStorage.setItem('nisus_players_view', mode);
    window.renderPlayers();
};

window.playersSortBy = localStorage.getItem('nisus_players_sort') || 'number';
window.setPlayersSortBy = function(sortKey) {
    if (sortKey === 'debt' && !window.isAdmin) {
        return window.showToast('Solo el administrador puede ordenar por deuda', true);
    }
    window.playersSortBy = sortKey;
    localStorage.setItem('nisus_players_sort', sortKey);
    window.renderPlayers();
};

window.renderPlayers = function() {
    const grid = document.getElementById('players-grid'); if (!grid) return; grid.innerHTML = '';
    let list = (window.players || []).filter(p => p.status !== 'inactive' || document.getElementById('player-position-filter')?.value === 'inactive');
    if (window.currentFilter === 'f11') list = list.filter(p => p?.availableF11);
    else if (window.currentFilter === 'f7') list = list.filter(p => p?.availableF7);

    const q = (document.getElementById('player-search')?.value || '').trim().toLowerCase();
    const posF = document.getElementById('player-position-filter')?.value || '';
    if (q) list = list.filter(p => { const n = (p?.name || '').toLowerCase(); const al = (p?.alias || '').toLowerCase(); const num = String(p?.number || ''); return n.includes(q) || al.includes(q) || num === q; });
    if (posF) {
        if (posF === 'Staff') list = list.filter(p => p?.isStaff);
        else if (posF === 'inactive') list = (window.players || []).filter(p => p?.status === 'inactive');
        else list = list.filter(p => { const posRaw = p?.positions || p?.position || []; const pos = Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',') : [posRaw]); return pos.includes(posF); });
    }

    let sortBy = window.playersSortBy || 'number';
    if (sortBy === 'debt' && !window.isAdmin) sortBy = 'number';

    list.sort((a, b) => {
        if (a?.isStaff && !b?.isStaff) return 1;
        if (!a?.isStaff && b?.isStaff) return -1;

        if (sortBy === 'name') {
            return (a?.name || '').localeCompare(b?.name || '');
        }
        if (sortBy === 'goals') {
            const diff = window.getPlayerStat(b, 'goals') - window.getPlayerStat(a, 'goals');
            if (diff !== 0) return diff;
            const diffA = window.getPlayerStat(b, 'assists') - window.getPlayerStat(a, 'assists');
            if (diffA !== 0) return diffA;
            return (a?.name || '').localeCompare(b?.name || '');
        }
        if (sortBy === 'assists') {
            const diff = window.getPlayerStat(b, 'assists') - window.getPlayerStat(a, 'assists');
            if (diff !== 0) return diff;
            const diffG = window.getPlayerStat(b, 'goals') - window.getPlayerStat(a, 'goals');
            if (diffG !== 0) return diffG;
            return (a?.name || '').localeCompare(b?.name || '');
        }
        if (sortBy === 'games') {
            const diff = window.getPlayerStat(b, 'games') - window.getPlayerStat(a, 'games');
            if (diff !== 0) return diff;
            return (a?.name || '').localeCompare(b?.name || '');
        }
        if (sortBy === 'debt') {
            const dA = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(a.id).total : 0;
            const dB = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(b.id).total : 0;
            if (Math.abs(dB - dA) > 0.01) return dB - dA;
            return (a?.name || '').localeCompare(b?.name || '');
        }

        const nA = parseInt(a?.number) || 9999; const nB = parseInt(b?.number) || 9999;
        if (nA !== nB) return nA - nB;
        return (a?.name || '').localeCompare(b?.name || '');
    });

    // Barra superior de conteo, ordenamiento y cambio de vista (Grilla / Por Líneas)
    let toggleBar = document.getElementById('players-view-toggle');
    if (!toggleBar && grid.parentNode) {
        toggleBar = document.createElement('div');
        toggleBar.id = 'players-view-toggle';
        toggleBar.className = 'flex flex-wrap items-center justify-between gap-3 mb-4';
        grid.parentNode.insertBefore(toggleBar, grid);
    }
    if (toggleBar) {
        const isLines = window.playersViewMode === 'lines';
        const btnActive = 'bg-brand-600 text-white shadow-sm';
        const btnIdle = 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white';
        const debtOpt = window.isAdmin
            ? `<option value="debt" ${sortBy === 'debt' ? 'selected' : ''}>Mayor Deuda ($)</option>`
            : '';

        toggleBar.innerHTML = `
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400">
                <i class="fas fa-users text-brand-500 mr-1.5"></i>${list.length} ${list.length === 1 ? 'miembro' : 'miembros'}
            </span>
            <div class="flex flex-wrap items-center gap-2 ml-auto">
                <div class="relative inline-flex items-center">
                    <i class="fas fa-sort-amount-down absolute left-2.5 text-[10px] text-brand-500 pointer-events-none z-10"></i>
                    <select id="players-sort-select" onchange="window.setPlayersSortBy(this.value)" class="public-filter !pl-7 !pr-7 !py-1.5 rounded-xl text-[11px] font-black text-slate-700 dark:text-slate-200 cursor-pointer shadow-sm">
                        <option value="number" ${sortBy === 'number' ? 'selected' : ''}>Dorsal (#)</option>
                        <option value="name" ${sortBy === 'name' ? 'selected' : ''}>Nombre (A-Z)</option>
                        <option value="goals" ${sortBy === 'goals' ? 'selected' : ''}>Más Goles</option>
                        <option value="assists" ${sortBy === 'assists' ? 'selected' : ''}>Más Asist.</option>
                        <option value="games" ${sortBy === 'games' ? 'selected' : ''}>Más Partidos</option>
                        ${debtOpt}
                    </select>
                </div>
                <div class="inline-flex items-center p-1 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/80 backdrop-blur-md shadow-sm">
                    <button type="button" onclick="window.setPlayersViewMode('grid')" class="px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition flex items-center gap-1.5 ${!isLines ? btnActive : btnIdle}">
                        <i class="fas fa-th-large"></i> Grilla
                    </button>
                    <button type="button" onclick="window.setPlayersViewMode('lines')" class="px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wider transition flex items-center gap-1.5 ${isLines ? btnActive : btnIdle}">
                        <i class="fas fa-layer-group"></i> Por Líneas
                    </button>
                </div>
            </div>`;
    }

    if (list.length === 0) {
        grid.innerHTML = `<div class="col-span-full text-center text-slate-500 py-10 bg-white dark:bg-darkcard rounded-2xl border border-slate-200 dark:border-slate-800">No hay registros</div>`;
        return;
    }

    const adminCls = window.isAdmin ? '' : 'force-hidden';

    const buildPlayerCard = (p) => {
        const games = window.getPlayerStat(p, 'games'), goals = window.getPlayerStat(p, 'goals'), assists = window.getPlayerStat(p, 'assists'), yellows = window.getPlayerStat(p, 'yellows'), reds = window.getPlayerStat(p, 'reds'), mvps = window.getPlayerStat(p, 'mvps'), cleanSheets = window.getPlayerStat(p, 'cleanSheets');
        const attendance = (window.trainings || []).filter(t => t?.attendees && Array.isArray(t.attendees) && t.attendees.includes(p.id)).length;

        const posRaw = p.positions || p.position || [];
        const pos = Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',') : [posRaw]);

        const badges = [];
        if (p.availableF11) badges.push('<span class="bg-brand-600 text-white px-1.5 py-0.5 rounded text-[8px] font-black uppercase">F11</span>');
        if (p.availableF7) badges.push('<span class="bg-green-600 text-white px-1.5 py-0.5 rounded text-[8px] font-black uppercase">F7</span>');
        if (mvps > 0) badges.push(`<span class="bg-yellow-500 text-white px-1.5 py-0.5 rounded text-[8px] font-black uppercase"><i class="fas fa-star"></i> ${mvps}</span>`);
        if (pos.includes('Portero') && cleanSheets > 0) badges.push(`<span class="bg-teal-500 text-white px-1.5 py-0.5 rounded text-[8px] font-black uppercase">🛡️ ${cleanSheets}</span>`);
        const b = badges.length ? `<div class="flex items-center gap-1 flex-wrap mt-1">${badges.join('')}</div>` : '';

        const dData = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(p.id) : { total: 0 };
        const hasDebt = (dData?.total || 0) > 0.01;
        const mor = typeof window.getMorosityStatus === 'function' ? window.getMorosityStatus(p.id) : { status: hasDebt ? 'mora' : 'aldia' };

        let topBar = 'from-brand-500 to-emerald-500';
        let debtBadge = '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/25 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 font-black text-[10px] shrink-0"><i class="fas fa-check-circle"></i> Al Día</span>';
        if (p.isStaff) {
            topBar = 'from-purple-500 to-indigo-500';
        } else if (hasDebt && mor.status === 'mora') {
            topBar = 'from-red-500 to-rose-500';
            debtBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-900/25 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50 font-black text-[10px] shrink-0"><i class="fas fa-exclamation-circle"></i> $${dData.total.toFixed(2)}</span>`;
        } else if (hasDebt) {
            topBar = 'from-amber-400 to-orange-500';
            debtBadge = `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-900/25 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50 font-black text-[10px] shrink-0"><i class="fas fa-clock"></i> $${dData.total.toFixed(2)}</span>`;
        }

        let sb = '', oc = '';
        const returnDateStr = p.returnDate && typeof p.returnDate === 'string' && p.returnDate.includes('-') ? p.returnDate.split('-').reverse().join('/') : 'Indefinido';
        if (p.status === 'injured') { sb = `<span class="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-red-200 dark:border-red-800/50 block mt-2.5 text-center w-full"><i class="fas fa-briefcase-medical mr-1"></i> Lesión${p.returnDate ? ` (Hasta ${returnDateStr})` : ''}</span>`; oc = 'opacity-80 hover:opacity-100'; }
        else if (p.status === 'suspended') { sb = `<span class="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-red-200 dark:border-red-800/50 block mt-2.5 text-center w-full"><i class="fas fa-ban mr-1"></i> Sanción</span>`; oc = 'opacity-80 hover:opacity-100'; }
        else if (p.status === 'absent') { sb = `<span class="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-slate-300 dark:border-slate-600 block mt-2.5 text-center w-full"><i class="fas fa-plane mr-1"></i> Ausente${p.returnDate ? ` (Hasta ${returnDateStr})` : ''}</span>`; oc = 'opacity-80 hover:opacity-100'; }
        else if (p.status === 'inactive') { sb = `<span class="bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-slate-300 dark:border-slate-700 block mt-2.5 text-center w-full"><i class="fas fa-pause-circle mr-1"></i> Inactivo / En duda</span>`; oc = 'opacity-55 grayscale hover:grayscale-0 hover:opacity-100 transition-all'; }

        let pb = '', sh = '';
        if (p.isStaff) {
            pb = `<span class="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2.5 py-1 rounded-lg font-bold text-[10px] uppercase tracking-widest"><i class="fas fa-user-tie mr-1"></i>Cuerpo Técnico</span>`;
            sh = `<div class="flex justify-between items-center bg-slate-50 dark:bg-slate-900/60 p-3 rounded-xl mb-3 border border-slate-200/80 dark:border-slate-800"><div class="flex-1"><p class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">ASIST. ENT</p><p class="text-xl font-black text-slate-800 dark:text-slate-200">${attendance}</p></div><div class="flex gap-4"><div class="text-center"><p class="text-[9px]">🟨</p><p class="font-black text-yellow-500">${yellows}</p></div><div class="text-center"><p class="text-[9px]">🟥</p><p class="font-black text-red-500">${reds}</p></div></div></div>`;
        } else {
            pb = `<span class="bg-slate-900 dark:bg-slate-700 text-white px-2 py-0.5 rounded-md font-black text-[11px] shadow-sm">#${p.number || '-'}</span>` + pos.slice(0, 2).map(x => `<span class="bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 px-2 py-0.5 rounded-md border border-brand-200/70 dark:border-brand-800/50 font-bold text-[10px]">${x}</span>`).join('');
            sh = `<div class="grid grid-cols-6 gap-1 text-center bg-slate-50 dark:bg-slate-900/60 py-2.5 px-1.5 rounded-xl mb-3 border border-slate-200/80 dark:border-slate-800"><div class="border-r border-slate-200 dark:border-slate-700/80"><p class="text-[8px] text-slate-400 font-bold uppercase">PJ</p><p class="font-black text-sm text-slate-800 dark:text-slate-200">${games}</p></div><div class="border-r border-slate-200 dark:border-slate-700/80"><p class="text-[8px] text-brand-500 font-bold uppercase">ENT</p><p class="font-black text-sm text-brand-600 dark:text-brand-400">${attendance}</p></div><div class="border-r border-slate-200 dark:border-slate-700/80"><p class="text-[8px] text-slate-400 font-bold uppercase">G</p><p class="font-black text-sm text-green-500">${goals}</p></div><div class="border-r border-slate-200 dark:border-slate-700/80"><p class="text-[8px] text-slate-400 font-bold uppercase">A</p><p class="font-black text-sm text-blue-500">${assists}</p></div><div class="border-r border-slate-200 dark:border-slate-700/80"><p class="text-[8px]">🟨</p><p class="font-black text-sm text-yellow-500">${yellows}</p></div><div><p class="text-[8px]">🟥</p><p class="font-black text-sm text-red-500">${reds}</p></div></div>`;
        }

        const validName = (typeof p.name === 'string' && p.name.trim() !== '') ? p.name.trim() : '?';
        const ini = validName.charAt(0).toUpperCase();
        const ringCls = p.isStaff ? 'ring-purple-400/50' : (hasDebt ? (mor.status === 'mora' ? 'ring-red-400/50' : 'ring-amber-400/50') : 'ring-brand-400/40');
        const img = p.image
            ? `<img src="${p.image}" class="w-16 h-16 rounded-2xl object-cover ring-2 ${ringCls} shadow-md shrink-0">`
            : `<div class="w-16 h-16 rounded-2xl ${p.isStaff ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/50' : 'bg-brand-100 text-brand-600 dark:bg-brand-900/50'} font-black flex items-center justify-center text-2xl ring-2 ${ringCls} shadow-md shrink-0">${ini}</div>`;
        const watermark = p.isStaff ? 'CT' : (p.number ? `#${p.number}` : '');

        return `
        <div class="bg-white dark:bg-darkcard rounded-2xl shadow-soft dark:shadow-soft-dark border border-slate-200 dark:border-slate-800 p-5 pt-6 flex flex-col ${oc} relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg">
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${topBar}"></div>
            ${watermark ? `<span class="absolute top-2 right-3 font-sport text-7xl font-black italic text-slate-900/[0.07] dark:text-white/[0.10] select-none pointer-events-none leading-none z-0">${watermark}</span>` : ''}
            <div class="admin-only ${adminCls} absolute top-3.5 right-3.5 flex gap-1.5 z-20">
                <button onclick="window.editPlayer('${p.id}')" class="w-8 h-8 rounded-full bg-slate-100/90 dark:bg-slate-800/90 text-brand-500 hover:bg-brand-50 hover:text-brand-600 transition"><i class="fas fa-edit text-xs"></i></button>
                <button onclick="window.deletePlayer('${p.id}')" class="w-8 h-8 rounded-full bg-slate-100/90 dark:bg-slate-800/90 text-red-400 hover:bg-red-50 hover:text-red-500 transition"><i class="fas fa-trash text-xs"></i></button>
            </div>
            <div class="flex items-center gap-3.5 mb-3.5 relative z-10 cursor-pointer pr-14" onclick="window.openPlayerProfile('${p.id}')">
                ${img}
                <div class="min-w-0">
                    <h3 class="font-black text-slate-900 dark:text-white text-base sm:text-lg leading-tight truncate">${validName === '?' ? 'Sin Nombre' : validName}</h3>
                    ${p.alias ? `<p class="font-medium italic text-slate-400 text-xs truncate">"${p.alias}"</p>` : ''}
                    ${b}
                </div>
            </div>
            <div class="flex items-center justify-between gap-2 mb-2 relative z-10">
                <div class="flex flex-wrap items-center gap-1 min-w-0">${pb}</div>
                ${debtBadge}
            </div>
            <div class="relative z-10">${sb}</div>
            <div class="mt-auto pt-3 relative z-10">
                ${sh}
                <button onclick="window.openPlayerProfile('${p.id}')" class="w-full py-2.5 bg-brand-50 dark:bg-brand-900/20 hover:bg-brand-100 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-300 rounded-xl text-xs font-bold uppercase tracking-widest transition flex items-center justify-center gap-2"><i class="fas fa-id-card"></i> Ver Perfil</button>
            </div>
        </div>`;
    };

    if (window.playersViewMode === 'lines') {
        const sections = [
            { key: 'por',   title: 'Porteros',       icon: 'fa-hand-paper',   color: 'text-amber-600 dark:text-amber-400',     badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',     items: [] },
            { key: 'def',   title: 'Defensas',       icon: 'fa-shield-alt',   color: 'text-sky-600 dark:text-sky-400',         badge: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',             items: [] },
            { key: 'mid',   title: 'Mediocampistas', icon: 'fa-compass',      color: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', items: [] },
            { key: 'fwd',   title: 'Delanteros',     icon: 'fa-crosshairs',   color: 'text-rose-600 dark:text-rose-400',       badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',         items: [] },
            { key: 'other', title: 'Sin Posición',   icon: 'fa-user',         color: 'text-slate-500 dark:text-slate-400',     badge: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',     items: [] },
            { key: 'staff', title: 'Cuerpo Técnico', icon: 'fa-user-tie',     color: 'text-purple-600 dark:text-purple-400',   badge: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30', items: [] }
        ];

        const mapLine = (p) => {
            if (p.isStaff) return 'staff';
            const posRaw = p.positions || p.position || [];
            const pos = Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',') : [posRaw]);
            const main = String(pos[0] || '').trim();
            if (main === 'Portero') return 'por';
            if (['Defensa Central', 'Lateral Derecho', 'Lateral Izquierdo', 'Carrilero'].includes(main)) return 'def';
            if (['Mediocentro Defensivo', 'Mediocentro', 'Interior', 'Mediapunta'].includes(main)) return 'mid';
            if (['Extremo Derecho', 'Extremo Izquierdo', 'Segundo Delantero', 'Delantero Centro'].includes(main)) return 'fwd';
            return 'other';
        };

        list.forEach(p => {
            if (!p) return;
            const sec = sections.find(s => s.key === mapLine(p));
            if (sec) sec.items.push(p);
        });

        let html = '';
        let firstGroup = true;
        sections.forEach(sec => {
            if (sec.items.length === 0) return;
            html += `
                <div class="col-span-full flex items-center gap-3 ${firstGroup ? 'mt-0' : 'mt-5'} mb-1">
                    <span class="inline-flex items-center gap-2 text-xs sm:text-sm font-black uppercase tracking-wider ${sec.color} shrink-0">
                        <i class="fas ${sec.icon}"></i> ${sec.title}
                    </span>
                    <div class="h-px flex-1 bg-slate-200/80 dark:bg-slate-800"></div>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black border ${sec.badge} shrink-0">${sec.items.length}</span>
                </div>`;
            firstGroup = false;
            sec.items.forEach(p => { html += buildPlayerCard(p); });
        });
        grid.innerHTML = html;
    } else {
        grid.innerHTML = list.filter(Boolean).map(buildPlayerCard).join('');
    }
};
window.currentPlayer360 = null; window.radarChart360 = null;
window.switchProfileTab = function(tab) {
['rendimiento', 'clinica', 'finanzas', 'ficha'].forEach(t => {
document.getElementById('ptab-' + t).classList.add('hidden');
const btn = document.getElementById('ptab-btn-' + t);
if (btn) { btn.classList.remove('bg-brand-600', 'text-white', 'shadow-sm'); btn.classList.add('text-slate-500'); }
});
document.getElementById('ptab-' + tab).classList.remove('hidden');
const activeBtn = document.getElementById('ptab-btn-' + tab);
if (activeBtn) { activeBtn.classList.remove('text-slate-500'); activeBtn.classList.add('bg-brand-600', 'text-white', 'shadow-sm'); }
};
window.renderProfileStadiumHeader = function(p) {
    const imgCont = document.getElementById('pp-image-container');
    if (!imgCont) return;
    const headerCard = imgCont.closest('.bg-white') || imgCont.closest('[class*="rounded-"]');
    if (!headerCard) return;

    headerCard.classList.add('relative', 'overflow-hidden');
    headerCard.style.paddingTop = '114px';

    const statusCfg = p.isStaff
        ? { grad: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #7c3aed 100%)', bar: '#a855f7', label: 'Cuerpo Técnico', icon: 'fa-user-tie', pillBg: 'rgba(168,85,247,0.28)', pillText: '#e9d5ff' }
        : p.status === 'injured'
            ? { grad: 'linear-gradient(135deg, #020617 0%, #450a0a 55%, #991b1b 100%)', bar: '#ef4444', label: 'Lesionado', icon: 'fa-briefcase-medical', pillBg: 'rgba(239,68,68,0.28)', pillText: '#fecaca' }
            : p.status === 'suspended'
                ? { grad: 'linear-gradient(135deg, #020617 0%, #431407 55%, #c2410c 100%)', bar: '#f97316', label: 'Sancionado', icon: 'fa-ban', pillBg: 'rgba(249,115,22,0.28)', pillText: '#fed7aa' }
                : p.status === 'absent'
                    ? { grad: 'linear-gradient(135deg, #020617 0%, #1e293b 55%, #475569 100%)', bar: '#94a3b8', label: 'Ausente', icon: 'fa-plane', pillBg: 'rgba(148,163,184,0.25)', pillText: '#e2e8f0' }
                    : p.status === 'inactive'
                        ? { grad: 'linear-gradient(135deg, #020617 0%, #1e293b 55%, #334155 100%)', bar: '#64748b', label: 'Inactivo', icon: 'fa-pause-circle', pillBg: 'rgba(100,116,139,0.28)', pillText: '#cbd5e1' }
                        : { grad: 'linear-gradient(135deg, #020617 0%, #082f49 52%, #0284c7 100%)', bar: '#10b981', label: 'Disponible', icon: 'fa-check-circle', pillBg: 'rgba(16,185,129,0.25)', pillText: '#a7f3d0' };

    const watermark = p.isStaff ? 'CT' : (p.number ? `#${p.number}` : 'FC');

    let banner = document.getElementById('pp-stadium-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'pp-stadium-banner';
        headerCard.prepend(banner);
    }

    banner.style.cssText = `position:absolute; top:0; left:0; right:0; height:96px; background:${statusCfg.grad}; overflow:hidden; display:flex; align-items:flex-start; justify-content:space-between; padding:18px 68px 0 20px; z-index:1; pointer-events:none;`;
    banner.innerHTML = `
        <div style="position:absolute; top:0; left:0; right:0; height:4px; background:${statusCfg.bar};"></div>
        <div style="position:absolute; top:-35px; left:22%; width:240px; height:120px; border-radius:9999px; background:radial-gradient(circle, rgba(255,255,255,0.16) 0%, transparent 70%); pointer-events:none;"></div>
        <span style="position:absolute; right:76px; bottom:-18px; font-size:5.5rem; font-weight:900; font-style:italic; line-height:1; color:rgba(255,255,255,0.08); pointer-events:none; user-select:none;">${watermark}</span>
        <div style="position:relative; z-index:2; display:flex; align-items:center; gap:8px;">
            <span style="display:inline-flex; align-items:center; gap:6px; padding:4px 10px; border-radius:9999px; background:${statusCfg.pillBg}; color:${statusCfg.pillText}; border:1px solid rgba(255,255,255,0.2); font-size:10px; font-weight:900; text-transform:uppercase; letter-spacing:0.08em;">
                <i class="fas ${statusCfg.icon}"></i> ${statusCfg.label}
            </span>
        </div>
        <div style="position:relative; z-index:2; display:flex; align-items:center; gap:6px; opacity:0.9;">
            <img src="escudo.png" style="width:22px; height:22px; object-fit:contain;" onerror="this.style.display='none'">
            <span style="font-size:10px; font-weight:900; letter-spacing:0.2em; color:#ffffff; text-transform:uppercase;">NISUS FC</span>
        </div>
    `;

    Array.from(headerCard.children).forEach(ch => {
        if (ch.id === 'pp-stadium-banner') return;
        ch.style.zIndex = '10';
        if (window.getComputedStyle(ch).position === 'static') ch.style.position = 'relative';
    });

    imgCont.classList.remove('-mt-14', 'sm:-mt-16');
    imgCont.style.marginTop = '-54px';
};

window.openPlayerProfile = function(id) {
    const p = (window.players || []).find(x => x?.id === id); if (!p) return;
    window.currentPlayer360 = p;
    const validName = (typeof p.name === 'string' && p.name.trim() !== '') ? p.name.trim() : 'Sin Nombre';
    const posRaw = Array.isArray(p.positions) && p.positions.length > 0 ? p.positions[0] : (typeof p.positions === 'string' ? p.positions.split(',')[0] : (p.position || 'Jugador'));
    const pos = p.isStaff ? 'Cuerpo Técnico' : posRaw;
    document.getElementById('pp-name').textContent = validName;
    document.getElementById('pp-alias-pos').textContent = p.alias ? `"${p.alias}" · ${pos}` : pos;

    let age = '--', ft = p.foot ? p.foot.toUpperCase() : 'N/E';
    if (p.birthdate && p.birthdate.includes('-')) {
        const bd = new Date(p.birthdate.split('-')[0], p.birthdate.split('-')[1] - 1, p.birthdate.split('-')[2]), td = new Date();
        let ca = td.getFullYear() - bd.getFullYear(); const m = td.getMonth() - bd.getMonth(); if (m < 0 || (m === 0 && td.getDate() < bd.getDate())) ca--;
        age = ca + ' AÑOS';
    }
    const ageFootEl = document.getElementById('pp-age-foot');
    if (ageFootEl) ageFootEl.innerHTML = `<i class="fas fa-birthday-cake mr-1"></i> ${age} <span class="mx-2 text-slate-300 dark:text-slate-700">|</span> <i class="fas fa-shoe-prints mr-1"></i> Pie: ${ft}`;

    const editBtn = document.getElementById('pp-btn-edit');
    if (editBtn) {
        editBtn.onclick = () => window.editPlayer(p.id);
        if (!document.getElementById('pp-actions-wrapper')) {
            const wrapper = document.createElement('div'); wrapper.id = 'pp-actions-wrapper';
            wrapper.className = 'flex flex-col sm:flex-row gap-2 w-full sm:w-auto mt-6 sm:mt-0 sm:pr-14 shrink-0 relative z-20';
            editBtn.parentNode.insertBefore(wrapper, editBtn); wrapper.appendChild(editBtn);
            wrapper.insertAdjacentHTML('afterbegin', `<button id="pp-btn-finances-report" class="admin-only bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 hover:text-green-700 dark:text-green-400 text-green-600 dark:text-green-500 px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 border border-green-200 dark:border-green-800 shadow-sm"><i class="fas fa-file-invoice-dollar"></i> Finanzas</button>`);
        }
        const ppFinBtn = document.getElementById('pp-btn-finances-report');
        if (ppFinBtn) ppFinBtn.onclick = () => window.openPlayerFinancialReport(p.id);
    }

    const imgCont = document.getElementById('pp-image-container');
    const ini = validName.charAt(0).toUpperCase();
    const ringCls = p.isStaff
        ? 'ring-purple-500'
        : p.status === 'injured' ? 'ring-red-500'
        : p.status === 'suspended' ? 'ring-orange-500'
        : (p.status === 'absent' || p.status === 'inactive') ? 'ring-slate-400'
        : 'ring-emerald-500';
    const dotCls = p.isStaff
        ? 'bg-purple-500'
        : p.status === 'injured' ? 'bg-red-500'
        : p.status === 'suspended' ? 'bg-orange-500'
        : (p.status === 'absent' || p.status === 'inactive') ? 'bg-slate-400'
        : 'bg-emerald-500';

    imgCont.innerHTML = `
        <div class="relative inline-block">
            ${p.image
                ? `<img src="${p.image}" class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-white dark:border-slate-900 ring-2 ${ringCls} shadow-xl bg-white dark:bg-slate-800">`
                : `<div class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl ${p.isStaff ? 'bg-purple-100 text-purple-600' : 'bg-brand-100 text-brand-600'} font-black flex items-center justify-center text-4xl border-4 border-white dark:border-slate-900 ring-2 ${ringCls} shadow-xl">${ini}</div>`}
            <span class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full ${dotCls} border-2 border-white dark:border-slate-900 shadow-sm"></span>
        </div>`;

    const badgesEl = document.getElementById('pp-badges'); badgesEl.innerHTML = '';
    if (p.number) badgesEl.innerHTML += `<span class="bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-black shadow-sm">#${p.number}</span>`;
    if (p.availableF11) badgesEl.innerHTML += `<span class="bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1 rounded-lg text-[10px] font-black uppercase">F11</span>`;
    if (p.availableF7) badgesEl.innerHTML += `<span class="bg-green-100 text-green-700 border border-green-200 px-3 py-1 rounded-lg text-[10px] font-black uppercase">F7</span>`;

    window.renderProfileAchievements(p); window.renderProfileRendimiento(p); window.renderProfileClinica(p); window.renderProfileFinanzas(p); window.renderProfileFicha(p);
    window.switchProfileTab('rendimiento'); window.showSection('playerProfile');
    window.renderProfileStadiumHeader(p);
};
window.closePlayerProfile = function() { document.getElementById('playerProfile').classList.add('hidden'); window.showSection('players'); };
window.renderProfileAchievements = function(p) {
    const el = document.getElementById('pp-achievements');
    if (!el) return;

    const badges = [];
    const debtTotal = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(p.id).total : 0;

    if (!p.isStaff) {
        const games = window.getPlayerStat(p, 'games');
        const goals = window.getPlayerStat(p, 'goals');
        const assists = window.getPlayerStat(p, 'assists');
        const mvps = window.getPlayerStat(p, 'mvps');
        const yellows = window.getPlayerStat(p, 'yellows');
        const reds = window.getPlayerStat(p, 'reds');
        const cleanSheets = window.getPlayerStat(p, 'cleanSheets');
        const totalTr = (window.trainings || []).length;
        const att = (window.trainings || []).filter(t => t?.attendees && t.attendees.includes(p.id)).length;
        const attPct = totalTr > 0 ? Math.round((att / totalTr) * 100) : 0;

        const posRaw = p.positions || p.position || [];
        const pos = Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',') : [posRaw]);
        const isDefender = pos.some(x => ['Defensa Central', 'Lateral Derecho', 'Lateral Izquierdo', 'Carrilero'].includes(x));
        const isDefensiveUnit = isDefender || pos.includes('Mediocentro Defensivo');

        let captainCount = 0;
        let defCleanSheets = 0;
        (window.matches || []).forEach(m => {
            if (!m || !['finished', 'forfait', 'archived'].includes(m.status)) return;
            if (window.currentSeason !== 'all' && m.season !== window.currentSeason) return;
            if (window.currentFilter !== 'all' && m.modality !== window.currentFilter) return;

            if (m.captain === p.id) captainCount++;

            const lArr = Array.isArray(m.lineup) ? m.lineup : [];
            const eArr = Array.isArray(m.events) ? m.events : [];
            const played = lArr.some(l => l && l.playerId === p.id && l.x !== null) || eArr.some(e => e && e.type === 'sub' && e.playerId === p.id);
            if (played && (m.goalsThem == 0 || m.goalsThem === '0')) defCleanSheets++;
        });

        if (captainCount >= 1) badges.push({ icon: '🎖️', title: 'Capitán', sub: `${captainCount} ${captainCount === 1 ? 'partido' : 'partidos'}`, cls: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700/60' });
        if (goals >= 3) badges.push({ icon: '🔥', title: 'Goleador', sub: `${goals} goles`, cls: 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/50' });
        if (assists >= 3) badges.push({ icon: '🎯', title: 'Arquitecto', sub: `${assists} asist.`, cls: 'bg-sky-50 dark:bg-sky-900/20 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/50' });
        if (cleanSheets >= 2) badges.push({ icon: '🧤', title: 'Muro', sub: `${cleanSheets} vallas en 0`, cls: 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/50' });
        if (isDefensiveUnit && !pos.includes('Portero') && defCleanSheets >= 2) badges.push({ icon: '🛡️', title: 'Muralla', sub: `${defCleanSheets} vallas en 0`, cls: 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800/50' });
        if (isDefender && goals >= 1) badges.push({ icon: '⚡', title: 'Defensa con Gol', sub: `${goals} ${goals === 1 ? 'gol' : 'goles'}`, cls: 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800/50' });
        if (isDefender && assists >= 2) badges.push({ icon: '🚀', title: 'Proyección', sub: `${assists} asist.`, cls: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/50' });
        if (mvps >= 1) badges.push({ icon: '⭐', title: 'Estrella', sub: `${mvps} MVP`, cls: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/50' });
        if (totalTr >= 3 && attPct >= 75) badges.push({ icon: '🫁', title: 'Pulmón', sub: `${attPct}% asist.`, cls: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/50' });
        if (games >= 3 && yellows === 0 && reds === 0) badges.push({ icon: '🤝', title: 'Fair Play', sub: '0 tarjetas', cls: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50' });
    }

    if (debtTotal <= 0.01) {
        badges.push({ icon: '✅', title: 'Solvente', sub: 'Al día', cls: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800/50' });
    }

    if (badges.length === 0) {
        el.classList.add('hidden');
        el.innerHTML = '';
        return;
    }

    el.classList.remove('hidden');
    el.innerHTML = `
        <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3"><i class="fas fa-award text-amber-500 mr-1"></i> Insignias Desbloqueadas</p>
        <div class="flex flex-wrap gap-2">
            ${badges.map(b => `
                <div class="inline-flex items-center gap-2 px-3 py-2 rounded-xl border ${b.cls} shadow-sm">
                    <span class="text-base leading-none">${b.icon}</span>
                    <div>
                        <p class="text-xs font-black leading-none">${b.title}</p>
                        <p class="text-[9px] font-bold opacity-75 mt-0.5">${b.sub}</p>
                    </div>
                </div>
            `).join('')}
        </div>`;
};
window.renderProfileRendimiento = function(p) {
const games = window.getPlayerStat(p, 'games', true);
const goals = window.getPlayerStat(p, 'goals', true);
const assists = window.getPlayerStat(p, 'assists', true);
const mvps = window.getPlayerStat(p, 'mvps', true);
const yellows = window.getPlayerStat(p, 'yellows', true);
const reds = window.getPlayerStat(p, 'reds', true);
const aGames = window.getPlayerArchivedStat(p, 'games');
const aGoals = window.getPlayerArchivedStat(p, 'goals');
const aAssists = window.getPlayerArchivedStat(p, 'assists');
const aMvps = window.getPlayerArchivedStat(p, 'mvps');
const totalTrainings = window.trainings ? window.trainings.length : 0;
const attendance = (window.trainings || []).filter(t => t?.attendees && t.attendees.includes(p.id)).length;
const attPct = totalTrainings > 0 ? Math.round((attendance/totalTrainings)*100) : 0;
let defCleanSheets = 0;
(window.matches || []).forEach(m => {
if (m.status === 'finished') {
const played = (Array.isArray(m.lineup) && m.lineup.some(l => l.playerId === p.id)) || (Array.isArray(m.events) && m.events.some(e => e.type === 'sub' && e.playerId === p.id));
if (played && parseInt(m.goalsThem || 0) === 0) defCleanSheets++;
}
});
document.getElementById('pp-stats-grid').innerHTML = `
<div class="col-span-full mb-1 border-b border-slate-200 dark:border-slate-800 pb-2"><span class="text-xs font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest"><i class="fas fa-play-circle mr-1"></i> Torneo Actual</span></div>
<div class="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-center"><p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Partidos</p><p class="text-2xl font-black text-slate-800 dark:text-white">${games}</p></div>
<div class="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-center"><p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Goles</p><p class="text-2xl font-black text-green-500">${goals}</p></div>
<div class="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-center"><p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Asistencias</p><p class="text-2xl font-black text-blue-500">${assists}</p></div>
<div class="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 text-center"><p class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Asistencia</p><p class="text-2xl font-black ${attPct>=75?'text-green-500':attPct>=50?'text-yellow-500':'text-red-500'}">${attPct}%</p></div>
<div class="col-span-full mt-4 mb-1 border-b border-slate-200 dark:border-slate-800 pb-2"><span class="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest"><i class="fas fa-archive mr-1"></i> Historial (Torneos Pasados)</span></div>
<div class="bg-slate-100 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-center opacity-80"><p class="text-[9px] font-bold uppercase tracking-widest text-slate-500">Partidos</p><p class="text-lg font-black text-slate-700 dark:text-slate-300">${aGames}</p></div>
<div class="bg-slate-100 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-center opacity-80"><p class="text-[9px] font-bold uppercase tracking-widest text-slate-500">Goles</p><p class="text-lg font-black text-slate-700 dark:text-slate-300">${aGoals}</p></div>
<div class="bg-slate-100 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-center opacity-80"><p class="text-[9px] font-bold uppercase tracking-widest text-slate-500">Asistencias</p><p class="text-lg font-black text-slate-700 dark:text-slate-300">${aAssists}</p></div>
<div class="bg-slate-100 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-center opacity-80"><p class="text-[9px] font-bold uppercase tracking-widest text-slate-500">MVPs</p><p class="text-lg font-black text-slate-700 dark:text-slate-300">${aMvps}</p></div>
`;
if (window.radarChart360) { window.radarChart360.destroy(); window.radarChart360 = null; }
if (typeof Chart !== 'undefined' && document.getElementById('pp-radar-chart')) {
const isDark = document.documentElement.classList.contains('dark'); const textColor = isDark ? '#cbd5e1' : '#64748b';
const scoreAtaque = Math.min(100, (goals / (games || 1)) * 120); const scoreCreacion = Math.min(100, (assists / (games || 1)) * 150); const scoreDefensa = Math.min(100, (defCleanSheets / (games || 1)) * 200); const scoreMVP = Math.min(100, (mvps / (games || 1)) * 400); const scoreDisciplina = Math.max(0, 100 - (yellows * 15) - (reds * 30));
const radarData = p.isStaff ? [10, 10, 10, 10, 10] : [scoreAtaque, scoreCreacion, scoreDefensa, scoreMVP, scoreDisciplina];
window.radarChart360 = new Chart(document.getElementById('pp-radar-chart'), { type: 'radar', data: { labels: ['Ataque', 'Creación', 'Defensa', 'Relevancia (MVP)', 'Disciplina'], datasets: [{ label: 'Nivel', data: radarData, backgroundColor: 'rgba(14, 165, 233, 0.2)', borderColor: '#0ea5e9', pointBackgroundColor: '#0ea5e9', borderWidth: 2 }] }, options: { scales: { r: { angleLines: { color: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }, grid: { color: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }, pointLabels: { color: textColor, font: {size: 10, weight: 'bold'} }, ticks: { display: false, max: 100, min: 0, stepSize: 20 } } }, plugins: { legend: { display: false } }, responsive: true, maintainAspectRatio: false } });
}
const fgEl = document.getElementById('pp-form-guide'); fgEl.innerHTML = '';
const recentMatches = (window.matches || []).filter(m => m.status === 'finished' && Array.isArray(m.lineup) && m.lineup.some(l => l.playerId === p.id)).sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
if(recentMatches.length === 0) fgEl.innerHTML = '<p class="text-sm text-slate-500 italic py-4 text-center">No ha jugado partidos recientes</p>';
recentMatches.forEach(m => {
let us = parseInt(m.goalsUs)||0, them = parseInt(m.goalsThem)||0; let res = us > them ? 'V' : (us < them ? 'D' : 'E'); let col = res === 'V' ? 'bg-green-500' : (res === 'D' ? 'bg-red-500' : 'bg-slate-400');
let evs = ''; (m.events || []).forEach(e => { if(e.playerId === p.id) { if(['goals', 'penalty', 'freekick'].includes(e.type)) evs += '⚽ '; if(e.type === 'assists') evs += '👟 '; if(e.type === 'yellows') evs += '🟨 '; if(e.type === 'reds' || e.type === 'double_yellow') evs += '🟥 '; } });
fgEl.innerHTML += `<div class="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800"><div class="w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xs shadow-sm ${col}">${res}</div><div class="flex-1 min-w-0"><p class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">vs ${m.opponent}</p><p class="text-[10px] text-slate-400">${new Date(m.date+'T12:00:00').toLocaleDateString('es-ES')}</p></div><div class="text-right text-xs shrink-0">${evs}</div></div>`;
});
};
window.renderProfileClinica = function(p) {
const medEl = document.getElementById('pp-medical-status');
const returnDateStr = p.returnDate && p.returnDate.includes('-') ? p.returnDate.split('-').reverse().join('/') : 'Indefinido';
const notesHtml = p.statusNotes ? `<p class="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white/60 dark:bg-black/20 p-2.5 rounded-lg italic">"${p.statusNotes}"</p>` : '';
if(p.status === 'injured') { medEl.innerHTML = `<div class="bg-red-50 dark:bg-red-900/20 p-5 rounded-xl border border-red-200 dark:border-red-800/50 text-center"><i class="fas fa-briefcase-medical text-3xl text-red-500 mb-2"></i><p class="font-black text-red-700 dark:text-red-400">Lesionado</p><p class="text-xs text-red-600 dark:text-red-300 mt-1">Regreso estimado: ${returnDateStr}</p>${notesHtml}</div>`; }
else if(p.status === 'suspended') { medEl.innerHTML = `<div class="bg-orange-50 dark:bg-orange-900/20 p-5 rounded-xl border border-orange-200 dark:border-orange-800/50 text-center"><i class="fas fa-ban text-3xl text-orange-500 mb-2"></i><p class="font-black text-orange-700 dark:text-orange-400">Suspendido</p><p class="text-xs text-orange-600 dark:text-orange-300 mt-1">Sanción disciplinaria</p>${notesHtml}</div>`; }
else if(p.status === 'absent') { medEl.innerHTML = `<div class="bg-slate-100 dark:bg-slate-800/50 p-5 rounded-xl border border-slate-300 dark:border-slate-700 text-center"><i class="fas fa-plane text-3xl text-slate-500 mb-2"></i><p class="font-black text-slate-700 dark:text-slate-300">Ausente</p><p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Regreso estimado: ${returnDateStr}</p>${notesHtml}</div>`; }
else { medEl.innerHTML = `<div class="bg-green-50 dark:bg-green-900/20 p-5 rounded-xl border border-green-200 dark:border-green-800/50 text-center"><i class="fas fa-heartbeat text-3xl text-green-500 mb-2"></i><p class="font-black text-green-700 dark:text-green-400">En Forma Óptima</p><p class="text-xs text-green-600 dark:text-green-300 mt-1">Apto para jugar</p></div>`; }
const discEl = document.getElementById('pp-discipline-list'); discEl.innerHTML = '';
const tournaments = [...new Set((window.matches || []).filter(m => m && (m.status === 'finished' || m.status === 'forfait')).map(m => m.tournament))].filter(Boolean);
tournaments.forEach(t => {
const d = window.getDiscipline(p.id, t);
if(d.yellows > 0 || d.suspended) { discEl.innerHTML += `<div class="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl mb-2 border border-slate-100 dark:border-slate-800"><span class="font-bold text-xs text-slate-700 dark:text-slate-300">${t}</span><div><span class="text-yellow-500 font-black text-xs mr-3">🟨 ${d.yellows}/3</span>${d.suspended ? '<span class="bg-red-500 text-white px-2 py-1 rounded text-[9px] font-black uppercase shadow-sm">Sancionado</span>' : '<span class="bg-green-500 text-white px-2 py-1 rounded text-[9px] font-black uppercase shadow-sm">Ok</span>'}</div></div>`; }
});
if(discEl.innerHTML === '') discEl.innerHTML = '<p class="text-sm text-slate-500 italic text-center py-4">Historial limpio. ¡Buen comportamiento!</p>';
};
window.renderProfileFinanzas = function(p) {
    const dData = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(p.id) : { total: 0, debts: [] };
    const mor = typeof window.getMorosityStatus === 'function' ? window.getMorosityStatus(p.id) : { label: 'Deuda', color: 'yellow' };
    const badgeColors = mor.color === 'green'
        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
        : mor.color === 'yellow'
            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';

    const totalSym = typeof window.getDebtsListSymbol === 'function' ? window.getDebtsListSymbol(dData.debts) : '$';
    const pendingReps = typeof window.getPendingReportsForPlayer === 'function' ? window.getPendingReportsForPlayer(p.id) : [];
    const pendingSum = pendingReps.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);

    const badgeEl = document.getElementById('pp-debt-badge');
    if (badgeEl) {
        badgeEl.className = `px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${badgeColors}`;
        badgeEl.innerHTML = dData.total > 0.01 ? `${mor.label}: ${totalSym}${dData.total.toFixed(2)}` : `<i class="fas fa-check-circle mr-1"></i>Al Día ($0.00)`;
    }

    const listEl = document.getElementById('pp-finances-list');
    if (!listEl) return;

    const tableAnchor = listEl.closest('.overflow-x-auto') || listEl.closest('table');
    if (tableAnchor && tableAnchor.parentNode) {
        let reportBar = document.getElementById('pp-report-payment-bar');
        if (!reportBar) {
            reportBar = document.createElement('div');
            reportBar.id = 'pp-report-payment-bar';
            tableAnchor.parentNode.insertBefore(reportBar, tableAnchor);
        }

        if (dData.total > 0.01 && !p.isStaff) {
            const isMora = mor.status === 'mora';
            const adminPayBtn = window.isAdmin
                ? `<button type="button" onclick="window.openPaySpecific('${p.id}')" class="admin-only px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-black transition shadow-sm flex items-center gap-1.5"><i class="fas fa-cash-register"></i> Cobrar</button>`
                : '';
            const revPill = pendingReps.length > 0
                ? `<span class="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-[10px] font-black">⏳ En revisión (${totalSym}${pendingSum.toFixed(2)})</span>`
                : '';
            reportBar.className = `mb-4 p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${isMora ? 'bg-red-50/80 dark:bg-red-900/20 border-red-200 dark:border-red-800/50' : 'bg-amber-50/80 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800/50'}`;
            reportBar.innerHTML = `
                <div class="min-w-0">
                    <p class="text-xs font-black ${isMora ? 'text-red-700 dark:text-red-300' : 'text-amber-800 dark:text-amber-300'}">
                        Saldo pendiente: <span class="text-sm">${totalSym}${dData.total.toFixed(2)}</span>
                    </p>
                    <p class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Reporta tu Pago Móvil o Efectivo directo desde aquí</p>
                    ${revPill}
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    ${adminPayBtn}
                    <button type="button" onclick="window.openReportPaymentModal('${p.id}')" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black uppercase tracking-wider transition shadow-sm flex items-center gap-1.5">
                        <i class="fas fa-paper-plane"></i> Reportar Pago
                    </button>
                </div>`;
        } else {
            reportBar.className = 'hidden';
            reportBar.innerHTML = '';
        }
    }

    const rows = [];

    dData.debts.forEach(d => {
        const dStr = (d.date && d.date.includes('-'))
            ? new Date(d.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
            : 'Saldo pendiente';
        const safeDebtId = String(d.id || '').replace(/'/g, "\\'");
        const sym = typeof window.getDebtCurrencySymbol === 'function' ? window.getDebtCurrencySymbol(d) : '$';
        const debtReps = typeof window.getPendingReportsForPlayer === 'function' ? window.getPendingReportsForPlayer(p.id, d.id) : [];
        const statusTag = debtReps.length > 0
            ? `<span class="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300">⏳ En revisión</span>`
            : `<span class="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400">Pendiente</span>`;

        rows.push(`
            <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0 bg-red-50/30 dark:bg-red-900/10">
                <td class="py-3 px-2">
                    <p class="text-xs font-bold text-slate-800 dark:text-slate-200">${d.desc}</p>
                    <p class="text-[10px] text-red-500 font-bold uppercase">${dStr} · Por pagar</p>
                </td>
                <td class="py-3 px-2 text-right whitespace-nowrap">
                    <div class="flex items-center justify-end gap-2">
                        <div>
                            <p class="text-sm font-black text-red-600 dark:text-red-400">${sym}${d.amount.toFixed(2)}</p>
                            ${statusTag}
                        </div>
                        ${!p.isStaff ? `<button type="button" onclick="window.openReportPaymentModal('${p.id}', '${safeDebtId}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 hover:text-white text-emerald-700 dark:text-emerald-300 text-[10px] font-black transition" title="Reportar pago de esta deuda"><i class="fas fa-paper-plane"></i></button>` : ''}
                    </div>
                </td>
            </tr>`);
    });

    const paidTxs = (window.finances || [])
        .filter(t => t && t.playerId === p.id && t.type === 'income' && window.getValidCashAmount(t) > 0)
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    paidTxs.forEach(t => {
        const dStr = (t.date && t.date.includes('-'))
            ? new Date(t.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
            : '';
        const isAbono = t.category === 'Abono a Deuda (Jugador)';
        const title = t.description || t.category || 'Pago';
        rows.push(`
            <tr class="border-b border-slate-100 dark:border-slate-800 last:border-0">
                <td class="py-3 px-2">
                    <p class="text-xs font-bold text-slate-700 dark:text-slate-300">${title}</p>
                    <p class="text-[10px] text-slate-400">${dStr} · ${t.category}</p>
                </td>
                <td class="py-3 px-2 text-right whitespace-nowrap">
                    <div class="flex items-center justify-end gap-2">
                        <div>
                            <p class="text-sm font-black text-emerald-600 dark:text-emerald-400">+$${(t.amount || 0).toFixed(2)}</p>
                            <p class="text-[9px] font-bold uppercase text-emerald-600 dark:text-emerald-400">${isAbono ? 'Abonado' : 'Pagado'}</p>
                        </div>
                        <button onclick="window.downloadReceiptFromTx('${t.id}')" class="text-brand-500 hover:text-brand-600 w-7 h-7 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/20 transition flex items-center justify-center" title="Descargar Recibo"><i class="fas fa-file-invoice-dollar text-xs"></i></button>
                    </div>
                </td>
            </tr>`);
    });

    listEl.innerHTML = rows.length > 0
        ? rows.join('')
        : '<tr><td class="py-6 text-sm text-slate-500 italic text-center">Sin movimientos financieros registrados</td></tr>';
};
window.renderProfileFicha = function(p) {
    const c = document.getElementById('pp-card-container');
    if (!c) return;
    const n = (typeof p.name === 'string' && p.name.trim() !== '') ? p.name.trim() : 'N/A';
    const aliasHtml = p.alias ? `<p class="text-xs font-semibold italic text-sky-300/90 mt-1">"${p.alias}"</p>` : '';
    const posRaw = Array.isArray(p.positions) && p.positions.length > 0 ? p.positions : (typeof p.positions === 'string' ? p.positions.split(',') : (p.position ? [p.position] : []));
    const mainPos = p.isStaff ? 'CUERPO TÉCNICO' : String(posRaw[0] || 'JUGADOR').toUpperCase();
    const shortPos = p.isStaff ? 'CT' : mainPos.substring(0, 3);
    const fL = window.currentFilter === 'all' ? 'GLOBAL' : window.currentFilter.toUpperCase();
    const sL = window.currentSeason === 'all' ? 'HISTÓRICO' : `T. ${window.currentSeason}`;

    let age = '--', ft = p.foot ? p.foot.toUpperCase() : 'N/E';
    if (p.birthdate && p.birthdate.includes('-')) {
        const bd = new Date(p.birthdate.split('-')[0], p.birthdate.split('-')[1] - 1, p.birthdate.split('-')[2]), td = new Date();
        let ca = td.getFullYear() - bd.getFullYear();
        const m = td.getMonth() - bd.getMonth();
        if (m < 0 || (m === 0 && td.getDate() < bd.getDate())) ca--;
        age = ca + ' AÑOS';
    }

    const games = window.getPlayerStat(p, 'games');
    const goals = window.getPlayerStat(p, 'goals');
    const assists = window.getPlayerStat(p, 'assists');
    const mvps = window.getPlayerStat(p, 'mvps');
    const yellows = window.getPlayerStat(p, 'yellows');
    const reds = window.getPlayerStat(p, 'reds');
    const cleanSheets = window.getPlayerStat(p, 'cleanSheets');
    const totalTr = (window.trainings || []).length;
    const att = (window.trainings || []).filter(t => t?.attendees && t.attendees.includes(p.id)).length;
    const attPct = totalTr > 0 ? Math.round((att / totalTr) * 100) : 0;

    // Insignias desbloqueadas para mostrar en la ficha
    const badges = [];
    const debtTotal = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(p.id).total : 0;
    if (!p.isStaff) {
        const isDef = posRaw.some(x => ['Defensa Central', 'Lateral Derecho', 'Lateral Izquierdo', 'Carrilero'].includes(x));
        const isDefUnit = isDef || posRaw.includes('Mediocentro Defensivo');
        let captainCount = 0, defCS = 0;
        (window.matches || []).forEach(m => {
            if (!m || !['finished', 'forfait', 'archived'].includes(m.status)) return;
            if (window.currentSeason !== 'all' && m.season !== window.currentSeason) return;
            if (window.currentFilter !== 'all' && m.modality !== window.currentFilter) return;
            if (m.captain === p.id) captainCount++;
            const lArr = Array.isArray(m.lineup) ? m.lineup : [], eArr = Array.isArray(m.events) ? m.events : [];
            const played = lArr.some(l => l && l.playerId === p.id && l.x !== null) || eArr.some(e => e && e.type === 'sub' && e.playerId === p.id);
            if (played && (m.goalsThem == 0 || m.goalsThem === '0')) defCS++;
        });
        if (captainCount >= 1) badges.push('🎖️ Capitán');
        if (goals >= 3) badges.push('🔥 Goleador');
        if (assists >= 3) badges.push('🎯 Arquitecto');
        if (cleanSheets >= 2) badges.push('🧤 Muro');
        if (isDefUnit && !posRaw.includes('Portero') && defCS >= 2) badges.push('🛡️ Muralla');
        if (isDef && goals >= 1) badges.push('⚡ Def. con Gol');
        if (isDef && assists >= 2) badges.push('🚀 Proyección');
        if (mvps >= 1) badges.push('⭐ Estrella');
        if (totalTr >= 3 && attPct >= 75) badges.push('🫁 Pulmón');
        if (games >= 3 && yellows === 0 && reds === 0) badges.push('🤝 Fair Play');
    }
    if (debtTotal <= 0.01) badges.push('✅ Solvente');

    const badgesHtml = badges.length > 0
        ? `<div class="flex flex-wrap justify-center gap-1.5 mt-3 px-2 relative z-10">${badges.slice(0, 4).map(b => `<span class="px-2 py-0.5 rounded-full text-[9px] font-black tracking-wide text-white" style="background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.18);">${b}</span>`).join('')}</div>`
        : '';

    const fontSize = n.length > 18 ? '1.2rem' : (n.length > 14 ? '1.4rem' : '1.65rem');
    const watermark = p.isStaff ? 'CT' : (p.number ? `#${p.number}` : 'FC');
    const fourthStat = posRaw.includes('Portero')
        ? { lbl: 'Vallas 0', val: cleanSheets, col: 'text-teal-300' }
        : { lbl: 'MVPs', val: mvps, col: 'text-amber-300' };

    const statsBlock = p.isStaff
        ? `<div class="grid grid-cols-3 gap-2 w-full mt-4 relative z-10">
            <div class="rounded-xl p-2.5 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);"><p class="text-[9px] text-slate-400 uppercase font-bold">Entrenos</p><p class="text-xl font-black text-white mt-0.5">${att}</p></div>
            <div class="rounded-xl p-2.5 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);"><p class="text-[9px] text-slate-400 uppercase font-bold">🟨</p><p class="text-xl font-black text-amber-300 mt-0.5">${yellows}</p></div>
            <div class="rounded-xl p-2.5 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);"><p class="text-[9px] text-slate-400 uppercase font-bold">🟥</p><p class="text-xl font-black text-rose-400 mt-0.5">${reds}</p></div>
           </div>`
        : `<div class="grid grid-cols-4 gap-2 w-full mt-4 relative z-10">
            <div class="rounded-xl p-2 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);"><p class="text-[8px] text-slate-400 uppercase font-bold">PJ</p><p class="text-xl font-black text-white mt-0.5">${games}</p></div>
            <div class="rounded-xl p-2 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);"><p class="text-[8px] text-slate-400 uppercase font-bold">Goles</p><p class="text-xl font-black text-emerald-400 mt-0.5">${goals}</p></div>
            <div class="rounded-xl p-2 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);"><p class="text-[8px] text-slate-400 uppercase font-bold">Asist.</p><p class="text-xl font-black text-sky-400 mt-0.5">${assists}</p></div>
            <div class="rounded-xl p-2 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);"><p class="text-[8px] text-slate-400 uppercase font-bold">${fourthStat.lbl}</p><p class="text-xl font-black ${fourthStat.col} mt-0.5">${fourthStat.val}</p></div>
           </div>`;

    c.innerHTML = `
    <div id="pp-card-export-node" class="player-card-export" style="height:auto; min-height:510px; padding:24px 20px 44px; background:linear-gradient(155deg, #020617 0%, #082f49 52%, #0f172a 100%); border:2px solid rgba(56,189,248,0.35); position:relative; overflow:hidden;">
        <div style="position:absolute; top:-40px; right:-40px; width:170px; height:170px; border-radius:9999px; background:radial-gradient(circle, rgba(14,165,233,0.35) 0%, transparent 70%); pointer-events:none;"></div>
        <div style="position:absolute; bottom:-50px; left:-40px; width:190px; height:190px; border-radius:9999px; background:radial-gradient(circle, rgba(250,204,21,0.18) 0%, transparent 70%); pointer-events:none;"></div>
        <span style="position:absolute; right:-6px; top:70px; font-size:7.5rem; font-weight:900; font-style:italic; line-height:1; color:rgba(255,255,255,0.045); pointer-events:none; user-select:none;">${watermark}</span>

        <div class="flex justify-between items-start w-full relative z-10">
            <div class="text-left">
                <p class="text-4xl font-black text-amber-400 leading-none" style="text-shadow:0 3px 12px rgba(250,204,21,0.35);">${p.isStaff ? 'CT' : (p.number || '--')}</p>
                <span class="inline-block mt-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest text-sky-200" style="background:rgba(14,165,233,0.25); border:1px solid rgba(56,189,248,0.35);">${shortPos}</span>
            </div>
            <div class="flex items-center gap-2">
                <div class="text-right">
                    <p class="text-[9px] font-black uppercase tracking-[0.2em] text-white">NISUS FC</p>
                    <p class="text-[7px] font-bold uppercase tracking-widest text-sky-300/80">${fL} · ${sL}</p>
                </div>
                <div class="w-10 h-10 rounded-full bg-white p-1 shadow-md flex items-center justify-center overflow-hidden">
                    <img src="escudo.png" class="w-full h-full object-cover" onerror="this.style.display='none'">
                </div>
            </div>
        </div>

        <div class="w-28 h-28 rounded-[1.75rem] mt-4 mb-3 overflow-hidden shadow-2xl flex items-center justify-center relative z-10" style="border:3px solid rgba(56,189,248,0.75); background:#0f172a; box-shadow:0 12px 28px rgba(0,0,0,0.45);">
            ${p.image ? `<img src="${p.image}" class="w-full h-full object-cover">` : `<span class="text-4xl font-black text-sky-300">${n.charAt(0)}</span>`}
        </div>

        <h2 class="font-black uppercase tracking-wide text-center w-full px-2 leading-tight text-white relative z-10" style="font-size:${fontSize}; text-shadow:0 2px 8px rgba(0,0,0,0.4);">${n}</h2>
        ${aliasHtml}
        <p class="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-300/80 mt-1 relative z-10">${mainPos}</p>

        <div class="flex justify-center gap-2 mt-3 text-[8px] font-black tracking-widest text-slate-300 uppercase relative z-10">
            <span class="px-2.5 py-1 rounded-lg" style="background:rgba(15,23,42,0.8); border:1px solid rgba(148,163,184,0.25);">EDAD: ${age}</span>
            <span class="px-2.5 py-1 rounded-lg" style="background:rgba(15,23,42,0.8); border:1px solid rgba(148,163,184,0.25);">PIE: ${ft}</span>
            ${!p.isStaff ? `<span class="px-2.5 py-1 rounded-lg" style="background:rgba(15,23,42,0.8); border:1px solid rgba(148,163,184,0.25);">ENT: ${attPct}%</span>` : ''}
        </div>

        ${badgesHtml}
        ${statsBlock}

        <div style="position:absolute; bottom:12px; left:0; right:0; text-align:center;">
            <span class="text-[7px] font-black tracking-[0.35em] uppercase text-slate-400/70">NISUS FC · FICHA OFICIAL</span>
        </div>
    </div>`;

    window.initHoloCard();

    document.getElementById('btn-pp-download-card').onclick = function() {
        const node = document.getElementById('pp-card-export-node'); const btn = this;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Generando...';
        node.classList.add('nisus-exporting');
        html2canvas(node, { backgroundColor: null, scale: 3, useCORS: true, allowTaint: true }).then(async cv => {
            const res = await window.shareOrDownloadCanvas(cv, `Ficha_${n.replace(/\s+/g, '_')}.png`, `Ficha Oficial · ${n}`);
            btn.innerHTML = res === 'shared' ? '<i class="fas fa-check mr-2"></i>¡Compartido!' : '<i class="fas fa-check mr-2"></i>¡Listo!';
            setTimeout(() => btn.innerHTML = '<i class="fas fa-download"></i> Descargar Ficha', 2000);
        }).catch(() => {
            window.showToast("Error", true); btn.innerHTML = '<i class="fas fa-download"></i> Descargar Ficha';
        }).finally(() => {
            node.classList.remove('nisus-exporting');
        });
    };
};
window.switchMatchTab = function(tabName) {
    if (tabName === 'datos' && !window.isAdmin) tabName = 'pizarra';
    window.currentMatchTab = tabName;

    const baseCls = 'flex-1 py-3.5 px-3 text-center text-xs font-black whitespace-nowrap border-b-2 transition-colors ';
    const activeCls = baseCls + 'text-brand-600 dark:text-brand-400 bg-white dark:bg-slate-800 border-brand-500';
    const idleCls = baseCls + 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border-transparent bg-transparent';

    ['datos', 'pizarra', 'eventos'].forEach(t => {
        const btn = document.getElementById('tab-btn-' + t);
        const panel = document.getElementById('tab-content-' + t);
        if (btn) {
            const prefix = t === 'datos' ? `admin-only ${window.isAdmin ? '' : 'force-hidden'} ` : '';
            btn.className = prefix + (t === tabName ? activeCls : idleCls);
        }
        if (panel) {
            if (t === 'pizarra') {
                panel.classList.toggle('hidden', t !== tabName);
                panel.classList.toggle('flex', t === tabName);
            } else {
                panel.classList.toggle('hidden', t !== tabName);
            }
        }
    });

    if (tabName === 'pizarra' && typeof window.drawTacticalBoard === 'function') {
        window.drawTacticalBoard();
    }

    const form = document.getElementById('match-form');
    if (form && !form._invalidTabWatcher) {
        form._invalidTabWatcher = true;
        form.addEventListener('invalid', () => {
            if (window.isAdmin && window.currentMatchTab !== 'datos') {
                window.switchMatchTab('datos');
            }
        }, true);
    }
};
window._currentViewingMatchId = null;

window.renderMatchReadOnlyView = function() {
    const form = document.getElementById('match-form');
    if (!form) return;

    const titleEl = document.getElementById('match-form-title');
    let hero = document.getElementById('match-ro-hero');

    // Si es Admin o se está creando un partido nuevo, restaurar el formulario completo
    if (window.isAdmin || !window._currentViewingMatchId) {
        if (hero) hero.classList.add('hidden');
        form.querySelectorAll('[data-ro-hidden="1"]').forEach(el => {
            el.classList.remove('hidden');
            delete el.dataset.roHidden;
        });
        if (titleEl && window._currentViewingMatchId) {
            titleEl.innerHTML = '<i class="fas fa-edit text-brand-500 mr-2"></i>Editar Partido';
        }
        return;
    }

    const m = (window.matches || []).find(x => x && x.id === window._currentViewingMatchId);
    if (!m) return;

    if (titleEl) {
        titleEl.innerHTML = '<i class="fas fa-futbol text-brand-500 mr-2"></i>Ficha del Partido';
    }

    // En Modo Lectura solo se muestran Pizarra y Eventos debajo de la tarjeta resumen
    if (window.currentMatchTab === 'datos' || !window.currentMatchTab) {
        window.switchMatchTab('pizarra');
    }

    if (!hero) {
        hero = document.createElement('div');
        hero.id = 'match-ro-hero';
        hero.className = 'mb-5';
        form.prepend(hero);
    }
    hero.classList.remove('hidden');

    const isFin = ['finished', 'forfait', 'archived'].includes(m.status);
    const us = m.status === 'forfait' ? 3 : (parseInt(m.goalsUs) || 0);
    const them = m.status === 'forfait' ? 0 : (parseInt(m.goalsThem) || 0);

    let statusText = 'Por Jugar', statusCls = 'bg-sky-500/20 text-sky-200 border-sky-400/40', barGrad = 'linear-gradient(90deg, #0ea5e9, #38bdf8)';
    if (m.status === 'forfait') {
        statusText = 'Victoria por Forfait'; statusCls = 'bg-purple-500/25 text-purple-200 border-purple-400/40'; barGrad = 'linear-gradient(90deg, #a855f7, #10b981)';
    } else if (isFin) {
        if (us > them) { statusText = 'Victoria'; statusCls = 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40'; barGrad = 'linear-gradient(90deg, #10b981, #34d399)'; }
        else if (us < them) { statusText = 'Derrota'; statusCls = 'bg-red-500/25 text-red-200 border-red-400/40'; barGrad = 'linear-gradient(90deg, #ef4444, #fb7185)'; }
        else { statusText = 'Empate'; statusCls = 'bg-amber-500/25 text-amber-200 border-amber-400/40'; barGrad = 'linear-gradient(90deg, #f59e0b, #fbbf24)'; }
    }

    const dStr = m.date && m.date.includes('-')
        ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
        : 'Fecha por definir';
    const tStr = typeof window.formatMatchTime === 'function' ? window.formatMatchTime(m.time) : (m.time || '');
    const modLbl = m.modality === 'f7' ? 'Fútbol 7' : 'Fútbol 11';
    const tourneyLine = [m.tournament || 'Amistoso', m.matchday ? `Jornada ${m.matchday}` : '', m.season ? `T. ${m.season}` : ''].filter(Boolean).join(' · ');

    let nS = '#ffffff', nA = '#0284c7', nSh = '#111827', nSo = '#111827', nAc2 = '#111827';
    if (m.kit === 'black') { nS = '#050505'; nA = '#050505'; nAc2 = null; nSh = '#050505'; nSo = '#050505'; }

    const scoreHtml = isFin
        ? `<div class="flex items-center justify-center gap-3">
               <span class="font-sport text-5xl sm:text-6xl font-black leading-none ${us > them ? 'text-emerald-400' : (us < them ? 'text-rose-400' : 'text-amber-300')}">${us}</span>
               <span class="text-white/30 font-black text-2xl">-</span>
               <span class="font-sport text-5xl sm:text-6xl font-black leading-none text-white">${them}</span>
           </div>`
        : `<span class="px-4 py-1.5 rounded-full bg-white/10 border border-white/15 font-sport text-2xl font-black italic text-amber-300 tracking-wider">VS</span>`;

    const capObj = m.captain ? (window.players || []).find(p => p && p.id === m.captain) : null;
    const mvpObj = (isFin && m.mvp) ? (window.players || []).find(p => p && p.id === m.mvp) : null;

    const pills = [];
    if (m.formation) pills.push(`<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-[11px] font-bold text-sky-200"><i class="fas fa-chess-board text-sky-400"></i> ${m.formation}</span>`);
    if (capObj) pills.push(`<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 border border-white/15 text-[11px] font-bold text-white"><span class="w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black inline-flex items-center justify-center">C</span> ${capObj.name}</span>`);
    if (mvpObj) pills.push(`<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-400/20 border border-amber-300/40 text-[11px] font-black text-amber-200"><i class="fas fa-star text-amber-400"></i> MVP: ${mvpObj.name}</span>`);

    const mapBtn = m.location
        ? (m.location.startsWith('http')
            ? `<a href="${m.location}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-sky-50 text-xs font-black transition shadow-sm"><i class="fas fa-map-marked-alt text-brand-600"></i> Cómo llegar</a>`
            : `<span class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-slate-200"><i class="fas fa-map-marker-alt text-amber-300"></i> ${m.location}</span>`)
        : '';

    const shareBtn = isFin
        ? `<button type="button" onclick="window.exportMatchResult('${m.id}')" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-400 text-white text-xs font-black transition shadow-sm"><i class="fas fa-share-alt"></i> Compartir Resultado</button>`
        : '';

    hero.innerHTML = `
        <div class="rounded-3xl p-5 sm:p-6 relative overflow-hidden shadow-xl border border-sky-400/25 text-white" style="background:linear-gradient(155deg, #020617 0%, #082f49 55%, #0f172a 100%);">
            <div style="position:absolute; top:0; left:0; right:0; height:4px; background:${barGrad};"></div>

            <div class="flex flex-wrap items-center justify-between gap-2 mb-4 relative z-10">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${statusCls}">${statusText}</span>
                    <span class="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-black uppercase tracking-wider text-sky-200">${modLbl}</span>
                </div>
                <p class="text-[11px] font-bold text-sky-200/90"><i class="fas fa-trophy text-amber-400 mr-1"></i>${tourneyLine}</p>
            </div>

            <div class="flex items-center justify-between gap-3 py-4 px-3 rounded-2xl bg-slate-950/45 border border-white/10 mb-4 relative z-10">
                <div class="flex flex-col items-center w-[34%]">
                    <div class="w-12 h-16 sm:w-14 sm:h-18 mb-1.5">${window.generateKitSVG(nS, nA, nSh, nSo, nAc2)}</div>
                    <p class="text-xs sm:text-sm font-black uppercase tracking-wider text-center">NISUS FC</p>
                </div>
                <div class="w-[32%] flex justify-center">${scoreHtml}</div>
                <div class="flex flex-col items-center w-[34%]">
                    <div class="w-12 h-16 sm:w-14 sm:h-18 mb-1.5">${window.generateKitSVG(m.oppColor || '#ff0000', m.oppColor || '#ff0000', m.oppShorts || m.oppColor || '#ff0000', m.oppSocks || m.oppColor || '#ff0000')}</div>
                    <p class="text-xs sm:text-sm font-black uppercase tracking-wider text-center truncate w-full" title="${m.opponent || 'Rival'}">${m.opponent || 'Rival'}</p>
                </div>
            </div>

            <div class="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-200 mb-3 relative z-10">
                <span class="capitalize"><i class="far fa-calendar-alt text-sky-400 mr-1.5"></i>${dStr}</span>
                ${tStr ? `<span class="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30 font-black"><i class="far fa-clock mr-1"></i>${tStr}</span>` : ''}
            </div>

            ${pills.length > 0 ? `<div class="flex flex-wrap items-center justify-center gap-2 mb-3 relative z-10">${pills.join('')}</div>` : ''}
            ${m.notes ? `<p class="text-xs text-slate-200/90 italic text-center bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 mb-3 relative z-10">"${m.notes}"</p>` : ''}
            ${(mapBtn || shareBtn) ? `<div class="flex flex-wrap items-center justify-center gap-2.5 pt-1 relative z-10">${mapBtn}${shareBtn}</div>` : ''}
        </div>`;
};
window.newMatch = function() {
window._currentViewingMatchId = null;    
document.getElementById('match-form').reset(); document.getElementById('m-id').value = ''; document.getElementById('match-form-title').innerHTML = '<i class="fas fa-plus text-brand-500 mr-2"></i>Agendar Partido';
document.getElementById('m-goals-us').value = ''; document.getElementById('m-goals-them').value = ''; document.getElementById('m-mvp').value = ''; document.getElementById('m-captain').value = ''; document.getElementById('m-opp-shirt').value = '#ff0000'; document.getElementById('m-opp-shorts').value = '#ff0000'; document.getElementById('m-opp-socks').value = '#ff0000'; document.getElementById('m-opp-gk').value = '#00ff00'; document.getElementById('m-kit').value = 'white_blue'; document.getElementById('m-modality').value = 'f11';
window.currentLineup = []; window.currentEvents = [];
window.toggleScoreFields(); window.renderCallupList(); window.updateFormationOptions(); window.drawTacticalBoard(); window.renderMatchEvents(); window.renderKitsPreview(); window.switchMatchTab('datos'); window.updateAdminUI(); window.showSection('matchForm');
};
window.editMatch = function(id) {
const m = window.matches.find(x => x.id === id); if(!m) return;
window._currentViewingMatchId = m.id;   
document.getElementById('m-id').value = m.id; document.getElementById('m-opponent').value = m.opponent; document.getElementById('m-date').value = m.date; if (document.getElementById('m-time')) document.getElementById('m-time').value = m.time || ''; document.getElementById('m-location').value = m.location||''; document.getElementById('m-tournament').value = m.tournament||''; document.getElementById('m-modality').value = m.modality||'f11'; document.getElementById('m-season').value = m.season||''; document.getElementById('m-matchday').value = m.matchday||''; document.getElementById('m-status').value = m.status; document.getElementById('m-kit').value = m.kit||'white_blue'; document.getElementById('m-opp-shirt').value = m.oppColor||'#ff0000'; document.getElementById('m-opp-shorts').value = m.oppShorts||m.oppColor||'#ff0000'; document.getElementById('m-opp-socks').value = m.oppSocks||m.oppColor||'#ff0000'; document.getElementById('m-opp-gk').value = m.oppGk||'#00ff00'; document.getElementById('m-notes').value = m.notes||'';if(m.status === 'finished') { document.getElementById('m-goals-us').value = m.goalsUs; document.getElementById('m-goals-them').value = m.goalsThem; } else { document.getElementById('m-goals-us').value = ''; document.getElementById('m-goals-them').value = ''; }
window.currentLineup = JSON.parse(JSON.stringify(m.lineup || [])); window.currentEvents = m.events ? JSON.parse(JSON.stringify(m.events)) : [];
document.getElementById('match-form-title').innerHTML = '<i class="fas fa-edit text-brand-500 mr-2"></i>Editar Partido';
window.renderCallupList(); window.toggleScoreFields(); window.updateFormationOptions();
if(m.formation) { const f = document.getElementById('m-formation'); if(f) f.value = m.formation; }
if(m.status==='finished' && m.mvp) document.getElementById('m-mvp').value = m.mvp;
if(m.captain) { const c = document.getElementById('m-captain'); if(c) c.value = m.captain; }
window.drawTacticalBoard(); window.renderMatchEvents(); window.renderKitsPreview(); window.switchMatchTab('pizarra'); window.updateAdminUI(); window.showSection('matchForm');
};
window.saveMatch = async function(e) {
e.preventDefault(); if(!window.isAdmin) return window.showToast('Solo Lectura', true);
const btn = document.getElementById('btn-save-match'); btn.disabled=true; btn.textContent="Guardando...";
const docId = document.getElementById('m-id').value || window.generateId(), s = document.getElementById('m-status').value;
let gU = null, gT = null, mvp = null;
if (s === 'finished') { gU = document.getElementById('m-goals-us').value || 0; gT = document.getElementById('m-goals-them').value || 0; mvp = document.getElementById('m-mvp')?.value || null; } else if (s === 'forfait') { gU = 3; gT = 0; mvp = null; }
const matchEvents = JSON.parse(JSON.stringify(window.currentEvents));
const batch = db.batch(); let multasAplicadas = 0;
matchEvents.forEach(ev => {
if (['yellows', 'double_yellow', 'reds'].includes(ev.type) && !ev.fineApplied) {
const montoMulta = ev.type === 'yellows' ? 1.00 : 3.00; const finId = window.generateId(); const p = window.players.find(x => x.id === ev.playerId);
if (p) {
batch.set(db.collection(window.financesPath).doc(finId), { id: finId, type: 'expense', amount: montoMulta, date: document.getElementById('m-date').value, category: 'Multa Tarjeta', description: `Multa Automática (${ev.type==='yellows'?'Amarilla':'Roja'})`, matchId: docId, playerId: ev.playerId, isPaid: false });
batch.set(db.collection(window.playersPath).doc(ev.playerId), { isPaidUp: false, debtAmount: (p.debtAmount || 0) + montoMulta }, { merge: true });
ev.fineApplied = true; multasAplicadas++;
}
}
});
const nm = { id: docId, opponent: document.getElementById('m-opponent').value, date: document.getElementById('m-date').value, time: document.getElementById('m-time')?.value || '', location: document.getElementById('m-location').value, tournament: document.getElementById('m-tournament').value, modality: document.getElementById('m-modality').value, season: document.getElementById('m-season').value, matchday: document.getElementById('m-matchday').value, status: s, kit: document.getElementById('m-kit').value, oppColor: document.getElementById('m-opp-shirt').value, oppShorts: document.getElementById('m-opp-shorts').value, oppSocks: document.getElementById('m-opp-socks').value, oppGk: document.getElementById('m-opp-gk').value, goalsUs: gU, goalsThem: gT, mvp: mvp, captain: document.getElementById('m-captain')?.value||null, formation: document.getElementById('m-formation')?.value||'', notes: document.getElementById('m-notes').value, lineup: JSON.parse(JSON.stringify(window.currentLineup)), events: matchEvents };
batch.set(db.collection(window.matchesPath).doc(docId), nm);
try { await batch.commit(); window.showToast(multasAplicadas > 0 ? `Guardado (${multasAplicadas} multas aplicadas)` : 'Partido Guardado'); window.showSection('matches'); } catch(err) { window.showToast('Error', true); } finally { btn.disabled=false; btn.textContent="Guardar Partido"; }
};
window.deleteMatch = function(id) { window.showConfirm('¿Borrar partido permanentemente?', async () => { try { await db.collection(window.matchesPath).doc(id).delete(); window.showToast('Eliminado'); } catch(e) { window.showToast('Error', true); } }); };
window.toggleScoreFields = () => { const s = document.getElementById('m-status').value, c = document.getElementById('m-score-container'), l = document.getElementById('label-opponent'); if(l) l.textContent = document.getElementById('m-opponent').value || 'Rival'; if(s==='finished') { c.classList.remove('hidden'); window.updateMvpSelect(); } else c.classList.add('hidden'); };
window.shareOrDownloadCanvas = async function(canvas, filename, titleText = 'NISUS FC') {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const fallbackDownload = () => {
        const a = document.createElement('a');
        a.download = filename;
        a.href = canvas.toDataURL('image/png');
        a.click();
    };

    if (isMobile && navigator.share && typeof canvas.toBlob === 'function') {
        try {
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            if (blob) {
                const file = new File([blob], filename, { type: 'image/png' });
                if (!navigator.canShare || navigator.canShare({ files: [file] })) {
                    await navigator.share({ files: [file], title: titleText });
                    return 'shared';
                }
            }
        } catch (err) {
            if (err && err.name === 'AbortError') return 'cancelled';
        }
    }
    fallbackDownload();
    return 'downloaded';
};

window._lastCallupScores = null;

window.suggestCallup = function() {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    const mod = document.getElementById('m-modality')?.value || 'f11';
    const tourney = document.getElementById('m-tournament')?.value || '';
    const targetCount = mod === 'f7' ? 10 : 15;

    const eligible = (window.players || []).filter(p => {
        if (!p || p.isStaff || (p.status && p.status !== 'active')) return false;
        if (mod === 'f11' && !p.availableF11) return false;
        if (mod === 'f7' && !p.availableF7) return false;
        if (window.getDiscipline(p.id, tourney).suspended) return false;
        return true;
    });

    if (eligible.length === 0) {
        return window.showToast(`No hay jugadores habilitados para ${mod.toUpperCase()}`, true);
    }

    const sortedTr = [...(window.trainings || [])]
        .filter(t => t && Array.isArray(t.attendees))
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const recentTr = sortedTr.slice(0, 5);

    const evaluated = eligible.map(p => {
        // 70% Entrenamientos (65% últimos 5 entrenos + 35% historial total)
        let trainScore = 35;
        let recentAtt = 0;
        if (sortedTr.length > 0) {
            const totalAtt = sortedTr.filter(t => t.attendees.includes(p.id)).length;
            recentAtt = recentTr.filter(t => t.attendees.includes(p.id)).length;
            const totalPct = totalAtt / sortedTr.length;
            const recentPct = recentTr.length > 0 ? (recentAtt / recentTr.length) : totalPct;
            trainScore = (recentPct * 0.65 + totalPct * 0.35) * 70;
        }

        // 30% Desempeño en partidos
        const games = window.getPlayerStat(p, 'games');
        const goals = window.getPlayerStat(p, 'goals');
        const assists = window.getPlayerStat(p, 'assists');
        const mvps = window.getPlayerStat(p, 'mvps');
        const cleanSheets = window.getPlayerStat(p, 'cleanSheets');
        const yellows = window.getPlayerStat(p, 'yellows');
        const reds = window.getPlayerStat(p, 'reds');
        const rawPerf = Math.max(0, games * 1.5 + goals * 4 + assists * 3 + mvps * 5 + cleanSheets * 4 - yellows * 0.75 - reds * 2.5);

        const posRaw = p.positions || p.position || [];
        const pos = Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',').map(s => s.trim()) : [posRaw]);
        const isGK = pos.includes('Portero');

        return { p, trainScore, rawPerf, games, recentAtt, recentTotal: recentTr.length, isGK };
    });

    const maxPerf = Math.max(...evaluated.map(e => e.rawPerf), 0);
    const scoreMap = new Map();
    evaluated.forEach(e => {
        const perfScore = maxPerf > 0 ? (e.rawPerf / maxPerf) * 30 : 0;
        e.totalScore = Math.round(e.trainScore + perfScore);
        scoreMap.set(e.p.id, { totalScore: e.totalScore, recentAtt: e.recentAtt, recentTotal: e.recentTotal });
    });
    window._lastCallupScores = scoreMap;

    evaluated.sort((a, b) => b.totalScore - a.totalScore || b.trainScore - a.trainScore || b.games - a.games);

    // Garantizar al menos 1 portero habilitado y completar hasta el cupo objetivo
    const picked = [];
    const usedIds = new Set();
    const bestGK = evaluated.find(e => e.isGK);
    if (bestGK) {
        picked.push(bestGK);
        usedIds.add(bestGK.p.id);
    }
    for (const item of evaluated) {
        if (picked.length >= targetCount) break;
        if (usedIds.has(item.p.id)) continue;
        picked.push(item);
        usedIds.add(item.p.id);
    }

    // Conservar posiciones en cancha de quienes ya estaban puestos y mantener al CT ya marcado
    const existingMap = new Map((window.currentLineup || []).map(l => [l.playerId, l]));
    const keptStaff = (window.currentLineup || []).filter(l => {
        const pl = (window.players || []).find(x => x && x.id === l.playerId);
        return pl && pl.isStaff;
    });

    window.currentLineup = [
        ...picked.map(item => existingMap.get(item.p.id) || { playerId: item.p.id, x: null, y: null }),
        ...keptStaff
    ];

    window.renderCallupList();
    window.drawTacticalBoard();
    window.showToast(`Posible convocatoria sugerida (${picked.length} jugadores · 70% entrenos / 30% partidos)`);
};

window.copyMatchCallup = function(mode = 'oficial') {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    if (!window.currentLineup || window.currentLineup.length === 0) {
        return window.showToast('Selecciona o sugiere convocados primero', true);
    }

    const opponent = document.getElementById('m-opponent')?.value?.trim() || 'Rival por definir';
    const dateVal = document.getElementById('m-date')?.value || '';
    const timeVal = document.getElementById('m-time')?.value || '';
    const tournament = document.getElementById('m-tournament')?.value?.trim() || 'Amistoso';
    const mod = document.getElementById('m-modality')?.value === 'f7' ? 'Fútbol 7' : 'Fútbol 11';
    const location = document.getElementById('m-location')?.value?.trim() || '';
    const kitVal = document.getElementById('m-kit')?.value || 'white_blue';
    const captainId = document.getElementById('m-captain')?.value || '';

    const dStr = dateVal
        ? new Date(dateVal + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()
        : 'POR DEFINIR';
    const tStr = typeof window.formatMatchTime === 'function' ? window.formatMatchTime(timeVal) : timeVal;
    const kitTxt = kitVal === 'black' ? 'Negra (Visitante) 🖤' : 'Blanca / Azul (Local) 🤍💙';

    const jugadores = [];
    const staff = [];
    window.currentLineup.forEach(l => {
        const p = (window.players || []).find(x => x && x.id === l.playerId);
        if (!p) return;
        if (p.isStaff) staff.push(p);
        else jugadores.push(p);
    });

    jugadores.sort((a, b) => (parseInt(a.number) || 999) - (parseInt(b.number) || 999) || (a.name || '').localeCompare(b.name || ''));

    const header = mode === 'posible'
        ? `*📋 POSIBLE CONVOCATORIA · NISUS FC*\n_Basada en entrenamientos y desempeño · Sujeta a confirmación_`
        : `*📣 CONVOCATORIA OFICIAL · NISUS FC*`;

    let msg = `${header}\n\n`;
    msg += `⚽ *vs ${opponent}* (${mod})\n`;
    msg += `🏆 ${tournament}\n`;
    msg += `📅 ${dStr}${tStr ? ` · ⏰ ${tStr}` : ''}\n`;
    msg += `👕 Uniforme: ${kitTxt}\n`;
    if (location) msg += `📍 ${location}\n`;

    msg += `\n*CONVOCADOS (${jugadores.length}):*\n`;
    jugadores.forEach((p, idx) => {
        const posRaw = p.positions || p.position || [];
        const isGK = Array.isArray(posRaw) ? posRaw.includes('Portero') : posRaw === 'Portero';
        const capTag = p.id === captainId ? ' ©️' : '';
        const gkTag = isGK ? ' 🧤' : '';
        const dorsal = p.number ? `#${p.number} ` : '';
        msg += `${idx + 1}. ${dorsal}${p.name}${gkTag}${capTag}\n`;
    });

    if (staff.length > 0) {
        msg += `\n*CUERPO TÉCNICO:*\n` + staff.map(s => `• ${s.name}`).join('\n') + '\n';
    }

    msg += mode === 'posible'
        ? `\n_Por favor confirmar asistencia en el grupo._ ✅`
        : `\n¡Puntualidad y compromiso, equipo! 💙⚽`;

    navigator.clipboard.writeText(msg)
        .then(() => window.showToast(mode === 'posible' ? 'Posible convocatoria copiada' : 'Convocatoria oficial copiada'))
        .catch(() => window.showToast('Error al copiar', true));
};
window.copyLastLineup = function() {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    const curId = document.getElementById('m-id')?.value || '';
    const mod = document.getElementById('m-modality')?.value || 'f11';
    const tourney = document.getElementById('m-tournament')?.value || '';

    const candidates = (window.matches || [])
        .filter(m => m && m.id !== curId && m.modality === mod && Array.isArray(m.lineup) && m.lineup.some(l => l && l.x !== null && l.y !== null))
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    if (candidates.length === 0) {
        return window.showToast(`No hay partidos previos de ${mod.toUpperCase()} con alineación`, true);
    }

    const last = candidates[0];
    let skipped = 0;
    const cloned = [];
    last.lineup.forEach(l => {
        if (!l || !l.playerId) return;
        const p = (window.players || []).find(x => x && x.id === l.playerId);
        if (!p || (p.status && p.status !== 'active')) { skipped++; return; }
        if (mod === 'f11' && !p.availableF11) { skipped++; return; }
        if (mod === 'f7' && !p.availableF7) { skipped++; return; }
        if (window.getDiscipline(p.id, tourney).suspended) { skipped++; return; }
        cloned.push({ playerId: l.playerId, x: l.x, y: l.y });
    });

    window.currentLineup = cloned;
    if (last.formation) {
        const fSel = document.getElementById('m-formation');
        if (fSel && Array.from(fSel.options).some(o => o.value === last.formation)) fSel.value = last.formation;
    }
    window.renderCallupList();
    if (last.captain && cloned.some(l => l.playerId === last.captain)) {
        const cSel = document.getElementById('m-captain');
        if (cSel) cSel.value = last.captain;
    }
    window.drawTacticalBoard();
    const extra = skipped > 0 ? ` (${skipped} omitidos por baja/sanción)` : '';
    window.showToast(`XI copiado de vs ${last.opponent || 'Rival'}${extra}`);
};

window.clearPitchPlayers = function() {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    let moved = 0;
    (window.currentLineup || []).forEach(l => {
        if (l && (l.x !== null || l.y !== null)) { l.x = null; l.y = null; moved++; }
    });
    window.drawTacticalBoard();
    window.showToast(moved > 0 ? 'Jugadores devueltos al banquillo' : 'La cancha ya estaba vacía');
};

window.selectAllCallup = function(selectAll) {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    if (!selectAll) {
        window.currentLineup = [];
        const c = document.getElementById('m-captain'); if (c) c.value = '';
        window.renderCallupList(); window.drawTacticalBoard();
        return window.showToast('Convocatoria vaciada');
    }
    const mod = document.getElementById('m-modality')?.value || 'f11';
    const tourney = document.getElementById('m-tournament')?.value || '';
    let added = 0;
    (window.players || []).filter(p => p && (p.status === 'active' || !p.status)).forEach(p => {
        if (mod === 'f11' && !p.availableF11) return;
        if (mod === 'f7' && !p.availableF7) return;
        if (window.getDiscipline(p.id, tourney).suspended) return;
        if (!window.currentLineup.some(l => l.playerId === p.id)) {
            window.currentLineup.push({ playerId: p.id, x: null, y: null });
            added++;
        }
    });
    window.renderCallupList(); window.drawTacticalBoard();
    window.showToast(added > 0 ? `${added} convocados añadidos` : 'Todos los habilitados ya estaban convocados');
};

window.renderCallupList = function() {
    const list = document.getElementById('m-callup-list'); if (!list) return;

    // 1. Barra de búsqueda, Todos/Ninguno y Sugerir/WhatsApp (se inyecta una sola vez)
    let callupTools = document.getElementById('callup-quick-tools');
    if (!callupTools && list.parentNode) {
        callupTools = document.createElement('div');
        callupTools.id = 'callup-quick-tools';
        callupTools.className = 'mb-2.5 space-y-2';
        callupTools.innerHTML = `
            <div class="relative">
                <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] pointer-events-none"></i>
                <input type="text" id="callup-search" oninput="window.renderCallupList()" placeholder="Filtrar jugador..." class="public-filter input-premium !pl-8 py-1.5 text-xs w-full">
            </div>
            <div class="admin-only flex gap-1.5">
                <button type="button" onclick="window.selectAllCallup(true)" class="flex-1 py-1.5 rounded-lg bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 text-brand-700 dark:text-brand-300 text-[10px] font-black uppercase tracking-wider transition">Todos</button>
                <button type="button" onclick="window.selectAllCallup(false)" class="flex-1 py-1.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 hover:bg-red-50 hover:text-red-500 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-wider transition">Ninguno</button>
            </div>
            <div class="admin-only grid grid-cols-3 gap-1.5">
                <button type="button" onclick="window.suggestCallup()" class="py-1.5 px-2 rounded-lg bg-amber-50 dark:bg-amber-900/25 hover:bg-amber-100 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50 text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1" title="Sugerir convocatoria (70% entrenos / 30% desempeño)"><i class="fas fa-magic"></i> Sugerir</button>
                <button type="button" onclick="window.copyMatchCallup('posible')" class="py-1.5 px-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/25 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50 text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1" title="Copiar como Posible Convocatoria"><i class="fab fa-whatsapp"></i> Posible</button>
                <button type="button" onclick="window.copyMatchCallup('oficial')" class="py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider transition flex items-center justify-center gap-1 shadow-sm" title="Copiar como Convocatoria Oficial"><i class="fab fa-whatsapp"></i> Oficial</button>
            </div>`;
        list.parentNode.insertBefore(callupTools, list);
    }

    // 2. Barra de atajos encima de la Pizarra (Solo Admin)
    const pitch = document.getElementById('tactical-pitch');
    if (pitch && pitch.parentNode && !document.getElementById('pitch-quick-actions')) {
        const qa = document.createElement('div');
        qa.id = 'pitch-quick-actions';
        qa.className = 'admin-only w-full max-w-[320px] flex gap-2 mb-2.5';
        qa.innerHTML = `
            <button type="button" onclick="window.copyLastLineup()" class="flex-1 py-2 px-3 rounded-xl bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800/50 text-[11px] font-black transition flex items-center justify-center gap-1.5 shadow-sm">
                <i class="fas fa-copy"></i> Copiar último XI
            </button>
            <button type="button" onclick="window.clearPitchPlayers()" class="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/25 text-slate-600 dark:text-slate-300 hover:text-red-500 border border-slate-200 dark:border-slate-700 text-[11px] font-black transition flex items-center justify-center gap-1.5 shadow-sm" title="Enviar todos al banquillo">
                <i class="fas fa-broom"></i> Limpiar
            </button>`;
        pitch.parentNode.insertBefore(qa, pitch);
    }

    list.innerHTML = '';
    const m = document.getElementById('m-modality').value, t = document.getElementById('m-tournament').value;
    const q = (document.getElementById('callup-search')?.value || '').trim().toLowerCase();
    const disAttr = window.isAdmin ? '' : 'disabled';

    (window.players || []).filter(p => p && (p.status === 'active' || !p.status)).sort((a, b) => (a.name || '').localeCompare(b.name || '')).forEach(p => {
        if (m === 'f11' && !p.availableF11) return;
        if (m === 'f7' && !p.availableF7) return;
        if (q) {
            const hay = `${p.name || ''} ${p.alias || ''} ${p.number || ''}`.toLowerCase();
            if (!hay.includes(q)) return;
        }
        const isC = (window.currentLineup || []).some(l => l.playerId === p.id), d = window.getDiscipline(p.id, t);
        const bg = d.suspended ? `<span class="bg-red-500 text-white text-[8px] px-1.5 py-0.5 rounded ml-2 font-black shadow-sm">SANC</span>` : (d.yellows > 0 ? `<span class="text-yellow-600 text-[10px] ml-1 font-black shadow-sm" title="${d.yellows} Amarillas">🟨${d.yellows}</span>` : '');
        const sc = window._lastCallupScores && window._lastCallupScores.get(p.id);
        const scoreTag = (window.isAdmin && sc) ? `<span class="bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50 text-[9px] px-1.5 py-0.5 rounded ml-1 font-black shrink-0" title="Entrenos recientes: ${sc.recentAtt}/${sc.recentTotal}">${sc.totalScore}pts</span>` : '';
        const col = d.suspended ? 'text-red-500 line-through opacity-70' : 'text-slate-700 dark:text-slate-300';
        list.innerHTML += `<div class="flex items-center gap-3 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"><input type="checkbox" id="cb-${p.id}" ${isC ? 'checked' : ''} ${disAttr} onchange="window.handleCallupChange('${p.id}',this.checked)" class="rounded w-4 h-4 text-brand-600 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 cursor-pointer"><label for="cb-${p.id}" class="truncate ${col} text-xs font-bold cursor-pointer flex-1">${p.isStaff ? '<i class="fas fa-user-tie text-purple-500 mr-1"></i> ' : ''}${p.number ? p.number + '-' : ''}${p.name} ${bg}</label>${scoreTag}</div>`;
    });

    if (list.innerHTML === '') {
        list.innerHTML = '<p class="text-[11px] text-slate-400 italic text-center py-4">Sin coincidencias</p>';
    }
    const c = document.getElementById('count-convocados'); if (c) c.textContent = (window.currentLineup || []).length;
    window.updateEventPlayerSelect(); window.updateMvpSelect(); window.updateCaptainSelect();
};
window.handleModalityChange = () => {
window.updateFormationOptions();
const m = document.getElementById('m-modality').value, mx = m==='f11'?11:7;
window.currentLineup = (window.currentLineup || []).filter(l => {
const p = window.players.find(x=>x.id===l.playerId);
return p && (p.status === 'active' || !p.status) && (m==='f11'?p.availableF11:p.availableF7);
});
let c=0; (window.currentLineup || []).forEach(p => {
const s = window.players.find(x=>x.id===p.playerId)?.isStaff;
if(!s && p.x!==null && p.y!==null) { c++; if(c>mx) {p.x=null;p.y=null;} }
});
window.renderCallupList(); window.drawTacticalBoard();
};
window.handleCallupChange = (id, chk) => { if(!window.isAdmin) return window.showToast('Solo edición', true); if(chk) { if(!window.currentLineup.some(l=>l.playerId===id)) window.currentLineup.push({playerId:id,x:null,y:null}); } else { window.currentLineup = window.currentLineup.filter(l=>l.playerId!==id); const c = document.getElementById('m-captain'); if(c&&c.value===id) c.value=''; } window.drawTacticalBoard(); window.updateEventPlayerSelect(); window.updateMvpSelect(); window.updateCaptainSelect(); const cn = document.getElementById('count-convocados'); if(cn) cn.textContent = window.currentLineup.length; };
window.updateCaptainSelect = () => { const s = document.getElementById('m-captain'); if(!s)return; const cur = s.value; let h='<option value="">Ninguno</option>'; window.players.filter(p=>window.currentLineup.some(l=>l.playerId===p.id)&&!p.isStaff).forEach(p=>h+=`<option value="${p.id}">${p.name}</option>`); s.innerHTML=h; if(window.players.find(p=>p.id===cur)) s.value=cur; };
window.updateMvpSelect = () => { const s = document.getElementById('m-mvp'); if(!s)return; const cur = s.value; let h='<option value="">Ninguno</option>'; const ids=[...new Set([...window.currentLineup.map(l=>l.playerId), ...window.currentEvents.filter(e=>e.type==='sub').map(e=>e.playerId)])]; window.players.filter(p=>ids.includes(p.id)&&!p.isStaff).forEach(p=>h+=`<option value="${p.id}">${p.name}</option>`); s.innerHTML=h; if(window.players.find(p=>p.id===cur)) s.value=cur; };
window.updateEventPlayerSelect = function() {
    const i = document.getElementById('m-event-player');
    const o = document.getElementById('m-event-player-out');
    if (!i || o === null) return;

    // Inyectar selector opcional de asistencia una sola vez (Solo Admin)
    let a = document.getElementById('m-event-assist');
    if (!a && o.parentNode) {
        a = document.createElement('select');
        a.id = 'm-event-assist';
        a.className = `admin-only ${window.isAdmin ? '' : 'force-hidden'} input-premium flex-1 py-2`;
        o.insertAdjacentElement('afterend', a);
    }

    const prevIn = i.value, prevOut = o.value, prevAst = a ? a.value : '';
    let hi = '<option value="">Jugador/Entra...</option>';
    let ho = '<option value="">Sale...</option>';
    let ha = '<option value="">Asistencia (Opcional)...</option>';

    (window.currentLineup || []).forEach(l => {
        const p = (window.players || []).find(x => x && x.id === l.playerId);
        if (p) {
            hi += `<option value="${p.id}">${p.isStaff ? '(CT) ' : ''}${p.name}</option>`;
            if (!p.isStaff) {
                ho += `<option value="${p.id}">${p.name}</option>`;
                ha += `<option value="${p.id}">👟 ${p.name}</option>`;
            }
        }
    });

    i.innerHTML = hi;
    o.innerHTML = ho;
    if (a) a.innerHTML = ha;

    if (prevIn) i.value = prevIn;
    if (prevOut) o.value = prevOut;
    if (a && prevAst) a.value = prevAst;

    window.toggleSubField();
};

window.toggleSubField = () => {
    const t = document.getElementById('m-event-type')?.value;
    const o = document.getElementById('m-event-player-out');
    const a = document.getElementById('m-event-assist');
    const isGoalType = ['goals', 'penalty', 'freekick'].includes(t);

    if (o) {
        if (t === 'sub') o.classList.remove('hidden');
        else { o.classList.add('hidden'); o.value = ''; }
    }
    if (a) {
        if (isGoalType) a.classList.remove('hidden');
        else { a.classList.add('hidden'); a.value = ''; }
    }
};

window.addMatchEvent = function() {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    const m = document.getElementById('m-event-minute').value;
    const pId = document.getElementById('m-event-player').value;
    const type = document.getElementById('m-event-type').value;
    const pOut = document.getElementById('m-event-player-out').value;
    const pAssist = document.getElementById('m-event-assist')?.value || '';

    if (!pId) return window.showToast('Selecciona jugador', true);
    if (window.players.find(x => x.id === pId)?.isStaff && ['goals', 'assists', 'penalty', 'freekick', 'sub', 'saved'].includes(type)) {
        return window.showToast('CT solo tarjetas', true);
    }
    if (type === 'sub' && (!pOut || pId === pOut)) return window.showToast('Cambio inválido', true);

    const isGoalType = ['goals', 'penalty', 'freekick'].includes(type);
    if (isGoalType && pAssist && pAssist === pId) {
        return window.showToast('Un jugador no puede asistirse a sí mismo', true);
    }

    window.currentEvents.push({ minute: m, playerId: pId, type: type, playerOutId: pOut });
    if (isGoalType && pAssist) {
        window.currentEvents.push({ minute: m, playerId: pAssist, type: 'assists', playerOutId: '' });
    }

    window.renderMatchEvents();
    window.updateMvpSelect();
    document.getElementById('m-event-minute').value = '';
    const assistEl = document.getElementById('m-event-assist');
    if (assistEl) assistEl.value = '';
    window.drawTacticalBoard();

    if (isGoalType && pAssist) window.showToast('Gol y asistencia registrados');
};

window.syncScoreFromEvents = function() {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    const statusSel = document.getElementById('m-status');
    if (statusSel && statusSel.value === 'forfait') {
        return window.showToast('El partido está marcado como Forfait (3-0)', true);
    }
    const goalsCount = (window.currentEvents || []).filter(e => e && ['goals', 'penalty', 'freekick'].includes(e.type)).length;
    if (statusSel && statusSel.value !== 'finished') {
        statusSel.value = 'finished';
        window.toggleScoreFields();
    }
    const usInput = document.getElementById('m-goals-us');
    const themInput = document.getElementById('m-goals-them');
    if (usInput) usInput.value = goalsCount;
    if (themInput && themInput.value === '') themInput.value = 0;
    window.showToast(`Marcador de NISUS FC actualizado a ${goalsCount}`);
};

window.renderEventsSyncBar = function() {
    const list = document.getElementById('m-events-list');
    if (!list || !list.parentNode) return;
    let bar = document.getElementById('m-events-sync-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'm-events-sync-bar';
        list.parentNode.insertBefore(bar, list);
    }
    const goalsCount = (window.currentEvents || []).filter(e => e && ['goals', 'penalty', 'freekick'].includes(e.type)).length;
    const hideCls = window.isAdmin ? '' : 'force-hidden';
    if (goalsCount === 0) {
        bar.className = 'hidden';
        bar.innerHTML = '';
        return;
    }
    bar.className = `admin-only ${hideCls} mb-4 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-900/20 border border-emerald-200/80 dark:border-emerald-800/40`;
    bar.innerHTML = `
        <span class="text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <i class="fas fa-futbol mr-1.5 text-emerald-500"></i>${goalsCount} ${goalsCount === 1 ? 'gol registrado' : 'goles registrados'} en eventos
        </span>
        <button type="button" onclick="window.syncScoreFromEvents()" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black uppercase tracking-wider transition shadow-sm flex items-center gap-1.5">
            <i class="fas fa-sync-alt"></i> Sincronizar Marcador
        </button>`;
};

window.removeMatchEvent = (idx) => { if (!window.isAdmin) return window.showToast('Solo edición', true); window.currentEvents.splice(idx, 1); window.renderMatchEvents(); window.updateMvpSelect(); window.drawTacticalBoard(); };
window.renderMatchEvents = function() {
    const list = document.getElementById('m-events-list');
    if (typeof window.renderEventsSyncBar === 'function') window.renderEventsSyncBar();
    if (!list) return;
    list.innerHTML = '';

    if (!window.currentEvents || window.currentEvents.length === 0) {
        list.innerHTML = '<div class="text-center py-6 bg-slate-50/70 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700"><p class="text-xs text-slate-400 font-bold italic">Sin eventos registrados todavía</p></div>';
        return;
    }

    const meta = {
        goals:         { lbl: 'Gol',            icon: '⚽', dot: 'bg-emerald-500 ring-emerald-500/25', pill: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' },
        penalty:       { lbl: 'Penal',          icon: '🎯', dot: 'bg-teal-500 ring-teal-500/25',       pill: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30' },
        freekick:      { lbl: 'Tiro Libre',     icon: '👟', dot: 'bg-green-500 ring-green-500/25',     pill: 'bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30' },
        assists:       { lbl: 'Asistencia',     icon: '👟', dot: 'bg-sky-500 ring-sky-500/25',         pill: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30' },
        saved:         { lbl: 'Atajado',        icon: '🧤', dot: 'bg-purple-500 ring-purple-500/25',   pill: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30' },
        yellows:       { lbl: 'Amarilla',       icon: '🟨', dot: 'bg-amber-400 ring-amber-400/30',     pill: 'bg-amber-400/20 text-amber-800 dark:text-amber-300 border-amber-400/40' },
        double_yellow: { lbl: 'Doble Amarilla', icon: '🟨🟥', dot: 'bg-orange-500 ring-orange-500/25', pill: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30' },
        reds:          { lbl: 'Roja',           icon: '🟥', dot: 'bg-red-500 ring-red-500/25',         pill: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30' },
        sub:           { lbl: 'Cambio',         icon: '🔄', dot: 'bg-slate-600 ring-slate-500/25',     pill: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30' }
    };

    const delCls = window.isAdmin ? '' : 'force-hidden';
    window.currentEvents.sort((a, b) => (parseInt(a.minute) || 999) - (parseInt(b.minute) || 999));

    let itemsHtml = '';
    window.currentEvents.forEach((ev, idx) => {
        const pIn = (window.players || []).find(x => x && x.id === ev.playerId);
        if (!pIn) return;
        const m = meta[ev.type] || meta.goals;
        const minLabel = ev.minute ? `${ev.minute}'` : '•';

        let bodyHtml = '';
        if (ev.type === 'sub') {
            const pOut = (window.players || []).find(x => x && x.id === ev.playerOutId);
            const inName = pIn.showAlias && pIn.alias ? pIn.alias : (pIn.name || '?').split(' ')[0];
            const outName = pOut ? (pOut.showAlias && pOut.alias ? pOut.alias : (pOut.name || '?').split(' ')[0]) : '?';
            bodyHtml = `
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                    <span class="inline-flex items-center gap-1 text-xs font-black text-emerald-600 dark:text-emerald-400"><i class="fas fa-arrow-up text-[10px]"></i>${inName}</span>
                    <span class="inline-flex items-center gap-1 text-xs font-bold text-red-500 dark:text-red-400"><i class="fas fa-arrow-down text-[10px]"></i>${outName}</span>
                </div>`;
        } else {
            const pName = (pIn.name || 'Jugador').trim();
            const avatar = pIn.image
                ? `<img src="${pIn.image}" class="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0">`
                : `<div class="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300 font-black text-[11px] flex items-center justify-center shrink-0">${pName.charAt(0).toUpperCase()}</div>`;
            bodyHtml = `
                <div class="flex items-center gap-2.5 min-w-0">
                    ${avatar}
                    <span class="font-bold text-slate-800 dark:text-slate-100 text-xs sm:text-sm truncate">${pName}</span>
                </div>`;
        }

        itemsHtml += `
            <div class="relative pl-11 pb-3 last:pb-0">
                <div class="absolute left-0 top-2.5 w-8 h-8 rounded-full ${m.dot} ring-4 text-white flex items-center justify-center shadow-sm z-10">
                    <span class="font-sport font-black text-xs leading-none">${minLabel}</span>
                </div>
                <div class="flex items-center justify-between gap-2 bg-white/90 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
                    <div class="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                        ${bodyHtml}
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-wider shrink-0 ${m.pill}">${m.icon} ${m.lbl}</span>
                    </div>
                    <button type="button" onclick="window.removeMatchEvent(${idx})" class="admin-only ${delCls} text-slate-400 hover:text-red-500 w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-900/25 transition shrink-0" title="Eliminar evento"><i class="fas fa-times text-xs"></i></button>
                </div>
            </div>`;
    });

    list.innerHTML = `
        <div class="relative">
            <div class="absolute left-[15px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-brand-500/50 via-slate-300 dark:via-slate-700 to-transparent rounded-full"></div>
            ${itemsHtml}
        </div>`;
};

const posValid = { POR: ['Portero'], DFC: ['Defensa Central', 'Mediocentro Defensivo', 'Lateral Derecho', 'Lateral Izquierdo'], LD: ['Lateral Derecho', 'Carrilero', 'Defensa Central'], LI: ['Lateral Izquierdo', 'Carrilero', 'Defensa Central'], CAR: ['Carrilero', 'Lateral Derecho', 'Lateral Izquierdo', 'Interior'], MCD: ['Mediocentro Defensivo', 'Mediocentro', 'Defensa Central'], MC: ['Mediocentro', 'Mediocentro Defensivo', 'Interior', 'Mediapunta'], MI: ['Interior', 'Extremo Izquierdo', 'Mediocentro', 'Carrilero'], MD: ['Interior', 'Extremo Derecho', 'Mediocentro', 'Carrilero'], MCO: ['Mediapunta', 'Interior', 'Segundo Delantero', 'Mediocentro'], ED: ['Extremo Derecho', 'Segundo Delantero', 'Delantero Centro', 'Interior'], EI: ['Extremo Izquierdo', 'Segundo Delantero', 'Delantero Centro', 'Interior'], DC: ['Delantero Centro', 'Segundo Delantero', 'Extremo Derecho', 'Extremo Izquierdo', 'Mediapunta'] };

const formations = {
    f11: {
        "4-4-2":   [{x:50,y:90,valid:posValid.POR},{x:20,y:75,valid:posValid.LI},{x:40,y:75,valid:posValid.DFC},{x:60,y:75,valid:posValid.DFC},{x:80,y:75,valid:posValid.LD},{x:20,y:50,valid:posValid.MI},{x:40,y:50,valid:posValid.MC},{x:60,y:50,valid:posValid.MC},{x:80,y:50,valid:posValid.MD},{x:35,y:25,valid:posValid.DC},{x:65,y:25,valid:posValid.DC}],
        "4-3-3":   [{x:50,y:90,valid:posValid.POR},{x:20,y:75,valid:posValid.LI},{x:40,y:75,valid:posValid.DFC},{x:60,y:75,valid:posValid.DFC},{x:80,y:75,valid:posValid.LD},{x:30,y:55,valid:posValid.MC},{x:50,y:55,valid:posValid.MCD},{x:70,y:55,valid:posValid.MC},{x:20,y:25,valid:posValid.EI},{x:50,y:25,valid:posValid.DC},{x:80,y:25,valid:posValid.ED}],
        "4-2-3-1": [{x:50,y:90,valid:posValid.POR},{x:18,y:76,valid:posValid.LI},{x:39,y:77,valid:posValid.DFC},{x:61,y:77,valid:posValid.DFC},{x:82,y:76,valid:posValid.LD},{x:37,y:59,valid:posValid.MCD},{x:63,y:59,valid:posValid.MCD},{x:20,y:40,valid:posValid.EI},{x:50,y:42,valid:posValid.MCO},{x:80,y:40,valid:posValid.ED},{x:50,y:21,valid:posValid.DC}],
        "3-5-2":   [{x:50,y:90,valid:posValid.POR},{x:26,y:76,valid:posValid.DFC},{x:50,y:78,valid:posValid.DFC},{x:74,y:76,valid:posValid.DFC},{x:14,y:54,valid:posValid.CAR},{x:35,y:55,valid:posValid.MC},{x:50,y:62,valid:posValid.MCD},{x:65,y:55,valid:posValid.MC},{x:86,y:54,valid:posValid.CAR},{x:36,y:24,valid:posValid.DC},{x:64,y:24,valid:posValid.DC}],
        "4-1-4-1": [{x:50,y:90,valid:posValid.POR},{x:18,y:76,valid:posValid.LI},{x:39,y:77,valid:posValid.DFC},{x:61,y:77,valid:posValid.DFC},{x:82,y:76,valid:posValid.LD},{x:50,y:62,valid:posValid.MCD},{x:18,y:45,valid:posValid.MI},{x:39,y:46,valid:posValid.MC},{x:61,y:46,valid:posValid.MC},{x:82,y:45,valid:posValid.MD},{x:50,y:22,valid:posValid.DC}]
    },
    f7: {
        "3-2-1": [{x:50,y:90,valid:posValid.POR},{x:25,y:70,valid:posValid.LI},{x:50,y:70,valid:posValid.DFC},{x:75,y:70,valid:posValid.LD},{x:35,y:45,valid:posValid.MC},{x:65,y:45,valid:posValid.MC},{x:50,y:20,valid:posValid.DC}],
        "2-3-1": [{x:50,y:90,valid:posValid.POR},{x:33,y:73,valid:posValid.DFC},{x:67,y:73,valid:posValid.DFC},{x:20,y:48,valid:posValid.MI},{x:50,y:52,valid:posValid.MC},{x:80,y:48,valid:posValid.MD},{x:50,y:22,valid:posValid.DC}],
        "2-2-2": [{x:50,y:90,valid:posValid.POR},{x:33,y:73,valid:posValid.DFC},{x:67,y:73,valid:posValid.DFC},{x:33,y:48,valid:posValid.MC},{x:67,y:48,valid:posValid.MC},{x:35,y:22,valid:posValid.DC},{x:65,y:22,valid:posValid.DC}],
        "3-1-2": [{x:50,y:90,valid:posValid.POR},{x:22,y:72,valid:posValid.LI},{x:50,y:75,valid:posValid.DFC},{x:78,y:72,valid:posValid.LD},{x:50,y:50,valid:posValid.MC},{x:35,y:23,valid:posValid.DC},{x:65,y:23,valid:posValid.DC}]
    }
};
window.updateFormationOptions = () => { const m = document.getElementById('m-modality').value, s = document.getElementById('m-formation'); if(!s)return; let h='<option value="">Formación Libre</option>'; if(formations[m]) { for(let k in formations[m]) h+=`<option value="${k}">${k}</option>`; } s.innerHTML=h; };
window.applyFormation = function() {
if(!window.isAdmin) return window.showToast('Solo edición', true);
const m = document.getElementById('m-modality').value, fk = document.getElementById('m-formation').value;
if(!fk) { window.drawTacticalBoard(); return; }
const coords = formations[m][fk]; if(!coords) return;
window.currentLineup.forEach(l => { const pO = window.players.find(x=>x.id===l.playerId); if(pO && !pO.isStaff) { l.x = null; l.y = null; } });
let availablePlayers = window.currentLineup.filter(l => { const pO = window.players.find(x=>x.id===l.playerId); return pO && !pO.isStaff; });
let assignedSlots = [];
coords.forEach((slot, index) => {
const matchIndex = availablePlayers.findIndex(l => { const pO = window.players.find(x=>x.id===l.playerId); const pos = Array.isArray(pO.positions) ? pO.positions : (pO.position ? [pO.position] : []); return pos.some(x => slot.valid.includes(x)); });
if (matchIndex !== -1) { const p = availablePlayers[matchIndex]; p.x = slot.x; p.y = slot.y; availablePlayers.splice(matchIndex, 1); assignedSlots.push(index); }
});
coords.forEach((slot, index) => { if (!assignedSlots.includes(index) && availablePlayers.length > 0) { const p = availablePlayers.shift(); p.x = slot.x; p.y = slot.y; } });
window.drawTacticalBoard(); window.showToast(`Formación ${fk} aplicada con éxito`);
};
window.drawTacticalBoard = function() {
const pt = document.getElementById('tactical-pitch'), bc = document.getElementById('tactical-bench'), st = document.getElementById('tactical-staff'); if(!pt||!bc||!st) return;
document.querySelectorAll('.player-token, .formation-slot').forEach(t=>t.remove());
const m = document.getElementById('m-modality').value, mx = m==='f11'?11:7, fk = document.getElementById('m-formation').value; let oP=0;
if(fk && formations[m] && formations[m][fk]) { formations[m][fk].forEach(c => { const s = document.createElement('div'); s.className="formation-slot"; s.style.left=c.x+'%'; s.style.top=c.y+'%'; let lbl='-'; for(let k in posValid){ if(posValid[k]===c.valid){lbl=k;break;} } s.innerHTML=lbl; pt.appendChild(s); }); }
window.currentLineup.forEach(l => {
const p = window.players.find(x=>x.id===l.playerId); if(!p) return;
const tok = document.createElement('div'); tok.className="player-token"; tok.dataset.id=l.playerId;
let cap = (p.id===document.getElementById('m-captain')?.value)?`<div class="captain-armband">C</div>`:'';
let dor = (!p.isStaff&&p.number)?`<div class="dorsal-badge">${p.number}</div>`:'';
let evG=0, evA=0, evC='', evS=0;
window.currentEvents.forEach(e => { if(e.playerId === p.id) { if(['goals', 'penalty', 'freekick'].includes(e.type)) evG++; if(e.type === 'assists') evA++; if(e.type === 'yellows') evC = '🟨'; if(e.type === 'double_yellow' || e.type === 'reds') evC = '🟥'; if(e.type === 'saved') evS++; } });
let ic = '';
if(evG > 0) ic += `<div style="position:absolute; bottom:-6px; left:-6px; font-size:16px; filter:drop-shadow(0 2px 2px rgba(0,0,0,0.8)); z-index:40;">⚽<span style="font-size:8px; font-weight:black; color:white; background:black; border:1px solid white; border-radius:50%; padding:0 4px; position:absolute; right:-5px; bottom:2px;">${evG>1?evG:''}</span></div>`;
if(evA > 0) ic += `<div style="position:absolute; bottom:-6px; right:-6px; font-size:16px; filter:drop-shadow(0 2px 2px rgba(0,0,0,0.8)); z-index:40;">👟<span style="font-size:8px; font-weight:black; color:white; background:black; border:1px solid white; border-radius:50%; padding:0 4px; position:absolute; right:-5px; bottom:2px;">${evA>1?evA:''}</span></div>`;
if(evC !== '') ic += `<div style="position:absolute; top:50%; transform:translateY(-50%); left:-12px; font-size:14px; filter:drop-shadow(0 1px 1px rgba(0,0,0,0.8)); z-index:40;">${evC}</div>`;
if(evS > 0) ic += `<div style="position:absolute; top:50%; transform:translateY(-50%); right:-12px; font-size:14px; filter:drop-shadow(0 1px 1px rgba(0,0,0,0.8)); z-index:40;">🧤</div>`;
if(document.getElementById('m-mvp')?.value === p.id) ic += `<div style="position:absolute; top:-18px; left:50%; transform:translateX(-50%); font-size:20px; filter:drop-shadow(0 2px 4px rgba(0,0,0,0.8)); z-index:50;">🌟</div>`;
const gk = (Array.isArray(p.positions) ? p.positions.includes('Portero') : (p.position === 'Portero')) ? ' 🧤' : '';
let dL = p.showAlias && p.alias ? p.alias : (p.name || 'N/A').split(' ')[0];
const ini = (p.name || '?').charAt(0).toUpperCase();
if (p.isStaff) { tok.style.borderColor = '#9333ea'; tok.innerHTML = (p.image ? `<img src="${p.image}" alt="">` : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#f3e8ff; border-radius:50%;"><i class="fas fa-user-tie text-purple-600"></i></div>`) + `<span class="name-label" style="background: rgba(107, 33, 168, 0.9);">${dL}</span>` + ic; }
else { tok.innerHTML = `${dor}${cap}${p.image ? `<img src="${p.image}" alt="">` : ini}<span class="name-label">${dL}${gk}</span>${ic}`; }
tok.onmousedown = window.dragStart; tok.addEventListener('touchstart', window.dragStart, {passive: false});
if(l.x!==null && l.y!==null) { tok.style.left=l.x+'%'; tok.style.top=l.y+'%'; pt.appendChild(tok); if(!p.isStaff) oP++; } else { tok.style.position='relative'; tok.style.transform='none'; tok.style.left='auto'; tok.style.top='auto'; (p.isStaff?st:bc).appendChild(tok); }
});
const b = document.getElementById('pitch-count-badge'); if(b) { b.textContent=`${oP}/${mx} en cancha`; b.className=`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${oP>mx?'bg-red-500 text-white shadow-sm':oP===mx?'bg-green-500 text-white shadow-sm':'text-brand-500 bg-brand-50 dark:bg-brand-900/30'}`; }
};
window.dragStart = function(e) { if(!window.isAdmin) return; window.draggedElement = e.target.closest('.player-token'); if(!window.draggedElement) return; const p = document.getElementById('tactical-pitch'); if(window.draggedElement.parentElement !== p) { window.draggedElement.style.position='absolute'; window.draggedElement.style.transform='translate(-50%, -50%)'; p.appendChild(window.draggedElement); } };
window.dragMove = function(e) { if(!window.draggedElement) return; if(e.type==='touchmove' && e.cancelable) e.preventDefault(); const p = document.getElementById('tactical-pitch'), r = p.getBoundingClientRect(); let cx = e.type.includes('touch')?e.touches[0].clientX:e.clientX, cy = e.type.includes('touch')?e.touches[0].clientY:e.clientY; window.draggedElement.style.left = (((cx - r.left)/r.width)*100)+'%'; window.draggedElement.style.top = (((cy - r.top)/r.height)*100)+'%'; };
window.dragEnd = function(e) { if(!window.draggedElement) return; const p = document.getElementById('tactical-pitch'), r = p.getBoundingClientRect(); let cy = e.type.includes('touch')?e.changedTouches[0].clientY:e.clientY, cx = e.type.includes('touch')?e.changedTouches[0].clientX:e.clientX; const pid = window.draggedElement.dataset.id, idx = window.currentLineup.findIndex(l=>l.playerId===pid), m = document.getElementById('m-modality').value, fk = document.getElementById('m-formation').value;
if(cy > r.bottom + 10) { if(idx>=0) { window.currentLineup[idx].x=null; window.currentLineup[idx].y=null; } }
else {
let nx = ((cx - r.left)/r.width)*100, ny = ((cy - r.top)/r.height)*100;
if(idx>=0) {
const ox = window.currentLineup[idx].x, oy = window.currentLineup[idx].y;
if(fk && formations[m] && formations[m][fk]) {
const coords = formations[m][fk]; let nrst = coords[0], mD = Infinity;
coords.forEach(c => { const d = Math.sqrt(Math.pow(nx-c.x,2)+Math.pow(ny-c.y,2)); if(d<mD){mD=d; nrst=c;} });
const occIdx = window.currentLineup.findIndex(l=>l.x===nrst.x && l.y===nrst.y && l.playerId!==pid);
if(occIdx>=0) { if(ox===null) { window.currentLineup[occIdx].x=null; window.currentLineup[occIdx].y=null; } else { window.currentLineup[occIdx].x=ox; window.currentLineup[occIdx].y=oy; } }
window.currentLineup[idx].x=nrst.x; window.currentLineup[idx].y=nrst.y;
} else { window.currentLineup[idx].x=nx; window.currentLineup[idx].y=ny; }
}
}
window.draggedElement=null; window.drawTacticalBoard();
};
window.exportPitchImage = async function() {
    const p = document.getElementById('tactical-pitch');
    if (!p) return;

    window.showToast("Generando póster de alineación...");
    const ob = p.style.borderRadius;
    const slots = p.querySelectorAll('.formation-slot');
    slots.forEach(s => s.style.visibility = 'hidden');
    p.style.borderRadius = '0px';

    let wrapper = null;
    try {
        const pitchCanvas = await html2canvas(p, {
            backgroundColor: '#16a34a',
            scale: 2,
            useCORS: true,
            allowTaint: true
        });
        const pitchDataUrl = pitchCanvas.toDataURL('image/png');

        p.style.borderRadius = ob;
        slots.forEach(s => s.style.visibility = '');

        const opponent = document.getElementById('m-opponent')?.value?.trim() || 'Rival';
        const tournament = document.getElementById('m-tournament')?.value?.trim() || 'Partido Oficial';
        const matchday = document.getElementById('m-matchday')?.value?.trim() || '';
        const modality = document.getElementById('m-modality')?.value === 'f7' ? 'FÚTBOL 7' : 'FÚTBOL 11';
        const formation = document.getElementById('m-formation')?.value || '';
        const dateVal = document.getElementById('m-date')?.value || '';
        const timeVal = document.getElementById('m-time')?.value || '';
        const oppColor = document.getElementById('m-opp-shirt')?.value || '#ef4444';

        const dStr = dateVal ? new Date(dateVal + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase() : '';
        const tStr = typeof window.formatMatchTime === 'function' ? window.formatMatchTime(timeVal) : timeVal;
        const metaLine = [dStr, tStr, modality].filter(Boolean).join(' · ');

        const benchPlayers = [];
        const staffList = [];
        (window.currentLineup || []).forEach(l => {
            const pl = (window.players || []).find(x => x && x.id === l.playerId);
            if (!pl) return;
            const label = pl.showAlias && pl.alias ? pl.alias : (pl.name || '').split(' ')[0];
            if (pl.isStaff) staffList.push(label);
            else if (l.x === null || l.y === null) benchPlayers.push(`${pl.number ? '#' + pl.number + ' ' : ''}${label}`);
        });

        wrapper = document.createElement('div');
        wrapper.style.cssText = 'position:fixed; left:-9999px; top:0; width:460px; padding:26px 22px 42px; background:linear-gradient(155deg, #020617 0%, #082f49 52%, #0f172a 100%); border:2px solid rgba(56,189,248,0.4); border-radius:24px; color:#ffffff; font-family:inherit; overflow:hidden; box-sizing:border-box;';
        wrapper.innerHTML = `
            <div style="position:absolute; top:0; left:0; right:0; height:5px; background:linear-gradient(90deg, #0ea5e9, #38bdf8, #facc15);"></div>
            <div style="position:relative; z-index:2; text-align:center;">
                <span style="display:inline-block; padding:4px 12px; border-radius:9999px; font-size:9px; font-weight:900; letter-spacing:0.22em; text-transform:uppercase; background:rgba(14,165,233,0.22); border:1px solid rgba(56,189,248,0.45); color:#7dd3fc;">ALINEACIÓN TITULAR</span>
                <p style="font-size:12px; font-weight:900; text-transform:uppercase; letter-spacing:0.15em; margin:8px 0 2px; color:#ffffff;">${tournament}${matchday ? ` · J${matchday}` : ''}</p>
                ${metaLine ? `<p style="font-size:9px; font-weight:700; text-transform:uppercase; letter-spacing:0.14em; color:rgba(203,213,225,0.8); margin:0 0 14px;">${metaLine}</p>` : '<div style="height:10px;"></div>'}

                <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(15,23,42,0.7); border:1px solid rgba(255,255,255,0.12); border-radius:16px; padding:10px 14px; margin-bottom:14px;">
                    <div style="display:flex; align-items:center; gap:8px; width:40%;">
                        <div style="width:34px; height:34px; border-radius:9999px; background:#ffffff; padding:3px; display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0;">
                            <img src="escudo.png" style="width:100%; height:100%; object-fit:cover;" onerror="this.style.display='none'">
                        </div>
                        <span style="font-size:11px; font-weight:900; text-transform:uppercase; letter-spacing:0.06em; text-align:left;">NISUS FC</span>
                    </div>
                    <div style="text-align:center;">
                        <span style="font-size:11px; font-weight:900; font-style:italic; color:#facc15; display:block;">VS</span>
                        ${formation ? `<span style="font-size:9px; font-weight:900; color:#7dd3fc; background:rgba(14,165,233,0.2); padding:2px 7px; border-radius:6px; display:inline-block; margin-top:2px;">${formation}</span>` : ''}
                    </div>
                    <div style="display:flex; align-items:center; justify-content:flex-end; gap:8px; width:40%;">
                        <span style="font-size:11px; font-weight:900; text-transform:uppercase; letter-spacing:0.06em; text-align:right; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${opponent}</span>
                        <div style="width:34px; height:34px; border-radius:9999px; background:${oppColor}; border:2px solid rgba(255,255,255,0.35); display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:900; color:#ffffff; flex-shrink:0;">${opponent.charAt(0).toUpperCase()}</div>
                    </div>
                </div>

                <div style="border-radius:16px; overflow:hidden; border:2px solid rgba(255,255,255,0.2); box-shadow:0 12px 28px rgba(0,0,0,0.45);">
                    <img src="${pitchDataUrl}" style="width:100%; display:block;">
                </div>

                ${benchPlayers.length > 0 ? `
                    <div style="margin-top:12px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:9px 12px; text-align:left;">
                        <p style="font-size:8px; font-weight:900; letter-spacing:0.22em; text-transform:uppercase; color:#7dd3fc; margin:0 0 4px;">SUPLENTES</p>
                        <p style="font-size:10px; font-weight:700; color:#e2e8f0; margin:0; line-height:1.45;">${benchPlayers.join(' · ')}</p>
                    </div>` : ''}

                ${staffList.length > 0 ? `
                    <p style="font-size:9px; font-weight:800; color:#cbd5e1; margin:8px 0 0; text-transform:uppercase; letter-spacing:0.12em;">DT / CT: ${staffList.join(' · ')}</p>` : ''}
            </div>
            <p style="position:absolute; bottom:12px; left:0; right:0; text-align:center; font-size:8px; font-weight:900; letter-spacing:0.32em; text-transform:uppercase; color:rgba(148,163,184,0.7); margin:0;">NISUS FC · DÍA DE PARTIDO</p>
        `;

        document.body.appendChild(wrapper);

        const imgs = Array.from(wrapper.querySelectorAll('img'));
        await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; })));

        const posterCanvas = await html2canvas(wrapper, { backgroundColor: null, scale: 2.5, useCORS: true, allowTaint: true });
        const res = await window.shareOrDownloadCanvas(posterCanvas, `Alineacion_NISUS_vs_${opponent.replace(/\s+/g, '_')}.png`, `Alineación NISUS FC vs ${opponent}`);
        if (res !== 'cancelled') window.showToast(res === 'shared' ? 'Póster compartido' : 'Póster de alineación exportado');
    } catch (e) {
        p.style.borderRadius = ob;
        slots.forEach(s => s.style.visibility = '');
        window.showToast("Error al exportar pizarra", true);
    } finally {
        if (wrapper && wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
    }
};
window.applyLastTrainingLocation = function() {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    const withLoc = [...(window.trainings || [])]
        .filter(t => t && typeof t.location === 'string' && t.location.trim() !== '')
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    if (withLoc.length === 0) return window.showToast('No hay ubicaciones previas registradas', true);
    const locInput = document.getElementById('a-location');
    if (locInput) {
        locInput.value = withLoc[0].location.trim();
        window.showToast('Última ubicación aplicada');
    }
};

window.newAttendance = function() {
    document.getElementById('attendance-form').reset();
    document.getElementById('a-id').value = '';
    document.getElementById('a-date').value = new Date().toISOString().split('T')[0];
    window.currentAttendees = [];

    const locInput = document.getElementById('a-location');
    if (locInput && locInput.parentNode && !document.getElementById('btn-last-att-loc')) {
        const btn = document.createElement('button');
        btn.id = 'btn-last-att-loc';
        btn.type = 'button';
        btn.onclick = window.applyLastTrainingLocation;
        btn.className = 'admin-only mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 text-brand-700 dark:text-brand-300 text-[10px] font-black uppercase tracking-wider transition';
        btn.innerHTML = '<i class="fas fa-history"></i> Usar última ubicación';
        locInput.insertAdjacentElement('afterend', btn);
    }

    window.renderAttendanceChecklist();
    window.updateAdminUI();
    window.showSection('attendanceForm');
};window.selectAllAttendance = function(selectAll) {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    if (!selectAll) {
        window.currentAttendees = [];
    } else {
        window.currentAttendees = (window.players || [])
            .filter(p => p && (p.status === 'active' || !p.status))
            .map(p => p.id);
    }
    window.renderAttendanceChecklist();
};

window.renderAttendanceChecklist = function() {
    const c = document.getElementById('a-players-list'); if (!c) return;

    let tools = document.getElementById('att-quick-tools');
    if (!tools && c.parentNode) {
        tools = document.createElement('div');
        tools.id = 'att-quick-tools';
        tools.className = 'mb-2.5 space-y-2';
        tools.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <div class="relative flex-1">
                    <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] pointer-events-none"></i>
                    <input type="text" id="att-search" oninput="window.renderAttendanceChecklist()" placeholder="Buscar jugador..." class="public-filter input-premium !pl-8 py-1.5 text-xs w-full">
                </div>
                <span id="att-live-count" class="px-2.5 py-1.5 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-[11px] font-black shrink-0">0/0</span>
            </div>
            <div class="admin-only flex gap-2">
                <button type="button" onclick="window.selectAllAttendance(true)" class="flex-1 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/25 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase tracking-wider transition">Marcar Todos</button>
                <button type="button" onclick="window.selectAllAttendance(false)" class="flex-1 py-1.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 hover:bg-red-50 hover:text-red-500 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-wider transition">Limpiar</button>
            </div>`;
        c.parentNode.insertBefore(tools, c);
    }

    const activeAll = (window.players || []).filter(p => p && (p.status === 'active' || !p.status)).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    const countEl = document.getElementById('att-live-count');
    if (countEl) countEl.textContent = `${(window.currentAttendees || []).length}/${activeAll.length}`;

    const q = (document.getElementById('att-search')?.value || '').trim().toLowerCase();
    const disAttr = window.isAdmin ? '' : 'disabled';
    c.innerHTML = '';

    activeAll.forEach(p => {
        if (q && !`${p.name || ''} ${p.alias || ''} ${p.number || ''}`.toLowerCase().includes(q)) return;
        const ch = (window.currentAttendees || []).includes(p.id) ? 'checked' : '';
        c.innerHTML += `<div class="flex items-center gap-3 bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"><input type="checkbox" id="att-${p.id}" ${ch} ${disAttr} onchange="window.handleAttChange('${p.id}',this.checked)" class="rounded w-4 h-4 text-brand-600 bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600"><label for="att-${p.id}" class="text-sm font-bold flex-1 cursor-pointer text-slate-700 dark:text-slate-300">${p.isStaff ? '<i class="fas fa-user-tie text-purple-500 mr-1"></i> ' : ''}${p.name}</label></div>`;
    });
    if (c.innerHTML === '') c.innerHTML = '<p class="text-xs text-slate-400 italic text-center py-6">Sin coincidencias</p>';
};

window.handleAttChange = (id, chk) => {
    if (!window.isAdmin) return window.showToast('Solo edición', true);
    if (chk) { if (!window.currentAttendees.includes(id)) window.currentAttendees.push(id); }
    else window.currentAttendees = window.currentAttendees.filter(x => x !== id);
    const activeCount = (window.players || []).filter(p => p && (p.status === 'active' || !p.status)).length;
    const countEl = document.getElementById('att-live-count');
    if (countEl) countEl.textContent = `${window.currentAttendees.length}/${activeCount}`;
};
window.saveAttendance = async function(e) { e.preventDefault(); if(!window.isAdmin) return window.showToast('Solo edición', true); const docId = document.getElementById('a-id').value||window.generateId(); try { await db.collection(window.trainingsPath).doc(docId).set({ id:docId, date:document.getElementById('a-date').value, location:document.getElementById('a-location').value, notes:document.getElementById('a-notes').value, attendees:window.currentAttendees }); window.showToast('Guardado'); window.showSection('attendance'); } catch(er){window.showToast('Error',true);} };
window.editAttendance = function(id) { const t = window.trainings.find(x=>x.id===id); if(!t)return; document.getElementById('a-id').value=t.id; document.getElementById('a-date').value=t.date; document.getElementById('a-location').value=t.location||''; document.getElementById('a-notes').value=t.notes||''; window.currentAttendees=[...(t.attendees||[])]; window.renderAttendanceChecklist(); window.updateAdminUI(); window.showSection('attendanceForm'); };
window.deleteAttendance = function(id) { window.showConfirm('¿Borrar entreno permanentemente?', async()=>{ try{ await db.collection(window.trainingsPath).doc(id).delete(); window.showToast('Eliminado'); }catch(e){window.showToast('Error',true);} }); };
window.copyAttendanceList = function(id) {
const t = window.trainings.find(x => x.id === id); if (!t) return;
const dateStr = new Date(t.date + 'T12:00:00').toLocaleDateString('es-ES', {weekday: 'long', day: 'numeric', month: 'long'}).toUpperCase();
let msg = `*⚽ ASISTENCIA ENTRENAMIENTO*\n📅 ${dateStr}\n📍 ${t.location || 'Sin ubicación'}\n\n`;
const presentes = [], ausentes = [];
window.players.filter(p => !p.isStaff && (p.status === 'active' || !p.status)).sort((a,b) => (a.name||'').localeCompare(b.name||'')).forEach(p => {
if (t.attendees && t.attendees.includes(p.id)) presentes.push(`✅ ${p.name}`); else ausentes.push(`❌ ${p.name}`);
});
msg += `*PRESENTES (${presentes.length}):*\n`;
if (presentes.length > 0) msg += presentes.join('\n') + '\n\n'; else msg += 'Ninguno\n\n';
msg += `*AUSENTES (${ausentes.length}):*\n`;
if (ausentes.length > 0) msg += ausentes.join('\n'); else msg += 'Ninguno';
navigator.clipboard.writeText(msg).then(() => window.showToast('Lista copiada para WhatsApp')).catch(() => window.showToast('Error al copiar', true));
};
window.currentAttTab = null;
window.attPastLimit = 9;

window.switchAttendanceTab = function(tab) {
    window.currentAttTab = tab === 'past' ? 'past' : 'upcoming';
    const baseCls = 'flex-1 sm:flex-none px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ';
    const activeCls = baseCls + 'bg-brand-600 text-white shadow-sm';
    const idleCls = baseCls + 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800';

    const btnU = document.getElementById('att-tab-btn-upcoming');
    const btnP = document.getElementById('att-tab-btn-past');
    const panU = document.getElementById('att-panel-upcoming');
    const panP = document.getElementById('att-panel-past');
    const ctrlP = document.getElementById('att-past-controls');
    const cntU = document.getElementById('att-count-upcoming');
    const cntP = document.getElementById('att-count-past');

    const isPast = window.currentAttTab === 'past';
    if (btnU) btnU.className = isPast ? idleCls : activeCls;
    if (btnP) btnP.className = isPast ? activeCls : idleCls;
    if (panU) panU.classList.toggle('hidden', isPast);
    if (panP) panP.classList.toggle('hidden', !isPast);
    if (ctrlP) ctrlP.classList.toggle('hidden', !isPast);

    const badgeActive = 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-white/25 text-white';
    const badgeIdle = 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300';
    if (cntU) cntU.className = isPast ? badgeIdle : badgeActive;
    if (cntP) cntP.className = isPast ? badgeActive : badgeIdle;
};

window.loadMorePastTrainings = function() {
    window.attPastLimit = (window.attPastLimit || 9) + 9;
    window.renderTrainings();
};

window.renderTrainings = function() {
    const u = document.getElementById('attendance-grid-upcoming');
    const p = document.getElementById('attendance-grid-past');
    if (!u || !p) return;
    u.innerHTML = ''; p.innerHTML = '';

    const td = new Date().toISOString().split('T')[0];
    let upcoming = [], past = [];
    (window.trainings || []).forEach(t => {
        if (!t) return;
        if (t.date >= td) upcoming.push(t);
        else past.push(t);
    });
    upcoming.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
    past.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    // Contadores en las pestañas y selección inicial inteligente
    const cntU = document.getElementById('att-count-upcoming');
    const cntP = document.getElementById('att-count-past');
    if (cntU) cntU.textContent = upcoming.length;
    if (cntP) cntP.textContent = past.length;
    if (!window.currentAttTab) {
        window.switchAttendanceTab(upcoming.length > 0 ? 'upcoming' : 'past');
    } else {
        window.switchAttendanceTab(window.currentAttTab);
    }

    // Poblar selector de meses para el historial
    const monthSel = document.getElementById('att-month-filter');
    if (monthSel) {
        const curMonth = monthSel.value || 'all';
        const monthSet = new Set();
        past.forEach(t => {
            const ym = (t.date || '').slice(0, 7);
            if (/^\d{4}-\d{2}$/.test(ym)) monthSet.add(ym);
        });
        const months = Array.from(monthSet).sort((a, b) => b.localeCompare(a));
        monthSel.innerHTML = '<option value="all">Todos los meses</option>' + months.map(ym => {
            const lbl = new Date(ym + '-15T12:00:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
            return `<option value="${ym}">${lbl.charAt(0).toUpperCase() + lbl.slice(1)}</option>`;
        }).join('');
        monthSel.value = monthSet.has(curMonth) ? curMonth : 'all';
    }

    const totalPlayers = (window.players || []).filter(pl => pl && !pl.isStaff && (pl.status === 'active' || !pl.status)).length;
    const sumBar = document.getElementById('trainings-summary-bar');
    if (sumBar) {
        const allSessions = [...upcoming, ...past];
        const counted = allSessions.filter(t => t.date < td || (Array.isArray(t.attendees) && t.attendees.length > 0));
        const totalAttSum = counted.reduce((s, t) => s + (Array.isArray(t.attendees) ? t.attendees.length : 0), 0);
        const avgPlayers = counted.length > 0 ? (totalAttSum / counted.length) : 0;
        const avgPct = (counted.length > 0 && totalPlayers > 0) ? Math.min(100, Math.round((avgPlayers / totalPlayers) * 100)) : 0;
        const pctCol = avgPct >= 75 ? 'text-emerald-600 dark:text-emerald-400' : (avgPct >= 50 ? 'text-amber-500' : 'text-red-500');

        sumBar.innerHTML = `
            <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0"><i class="fas fa-running"></i></div>
                <div class="min-w-0">
                    <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">Total Sesiones</p>
                    <p class="font-sport text-2xl font-black text-slate-900 dark:text-white leading-none mt-0.5">${allSessions.length}</p>
                </div>
            </div>
            <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0"><i class="far fa-calendar-check"></i></div>
                <div class="min-w-0">
                    <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">Programadas</p>
                    <p class="font-sport text-2xl font-black text-sky-600 dark:text-sky-400 leading-none mt-0.5">${upcoming.length}</p>
                </div>
            </div>
            <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0"><i class="fas fa-chart-pie"></i></div>
                <div class="min-w-0">
                    <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">Prom. Asist.</p>
                    <p class="font-sport text-2xl font-black ${pctCol} leading-none mt-0.5">${avgPct}%</p>
                </div>
            </div>
            <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0"><i class="fas fa-users"></i></div>
                <div class="min-w-0">
                    <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">Prom. Jugadores</p>
                    <p class="font-sport text-2xl font-black text-purple-600 dark:text-purple-400 leading-none mt-0.5">${avgPlayers.toFixed(1)}</p>
                </div>
            </div>`;
    }

    const delCls = window.isAdmin ? '' : 'force-hidden';

    const buildCard = (t, isPast) => {
        const dObj = t.date && t.date.includes('-') ? new Date(t.date + 'T12:00:00') : new Date();
        const wk = dObj.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '').toUpperCase();
        const dayNum = dObj.getDate();
        const mon = dObj.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '').toUpperCase();

        const attendeesIds = Array.isArray(t.attendees) ? t.attendees : [];
        const attCount = attendeesIds.length;
        const attPct = totalPlayers > 0 ? Math.min(100, Math.round((attCount / totalPlayers) * 100)) : 0;
        const barColor = attPct >= 75 ? 'bg-emerald-500' : attPct >= 50 ? 'bg-amber-400' : 'bg-red-500';
        const pctColor = attPct >= 75 ? 'text-emerald-600 dark:text-emerald-400' : attPct >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-red-500';

        const attendeesObjs = attendeesIds
            .map(id => (window.players || []).find(pl => pl && pl.id === id))
            .filter(Boolean);

        let avatarsHtml = '<span class="text-[11px] text-slate-400 italic">Sin asistentes registrados</span>';
        if (attendeesObjs.length > 0) {
            const visible = attendeesObjs.slice(0, 6);
            const extra = attendeesObjs.length - visible.length;
            const circles = visible.map(pl => {
                const nm = (pl.name || '?').trim();
                return pl.image
                    ? `<img src="${pl.image}" title="${nm}" class="w-8 h-8 rounded-full object-cover ring-2 ring-white dark:ring-slate-900 shadow-sm bg-slate-100 dark:bg-slate-800">`
                    : `<div title="${nm}" class="w-8 h-8 rounded-full ${pl.isStaff ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/60 dark:text-purple-300' : 'bg-brand-100 text-brand-700 dark:bg-brand-900/60 dark:text-brand-300'} font-black text-[11px] flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow-sm">${nm.charAt(0).toUpperCase()}</div>`;
            }).join('');
            const extraPill = extra > 0
                ? `<div class="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-black text-[10px] flex items-center justify-center ring-2 ring-white dark:ring-slate-900 shadow-sm">+${extra}</div>`
                : '';
            avatarsHtml = `<div class="flex items-center -space-x-2 overflow-hidden py-0.5">${circles}${extraPill}</div>`;
        }

        const locHtml = t.location
            ? (t.location.startsWith('http')
                ? `<a href="${t.location}" target="_blank" class="inline-flex items-center gap-1.5 text-brand-600 dark:text-brand-400 hover:underline font-bold text-xs truncate"><i class="fas fa-map-marker-alt text-brand-500"></i> Abrir en Mapa</a>`
                : `<p class="text-xs font-bold text-slate-600 dark:text-slate-300 truncate"><i class="fas fa-map-marker-alt text-slate-400 mr-1"></i>${t.location}</p>`)
            : `<p class="text-xs text-slate-400 italic"><i class="fas fa-map-marker-alt mr-1"></i>Sin ubicación</p>`;

        const calCls = isPast
            ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            : 'bg-brand-50 dark:bg-brand-900/30 border-brand-200/80 dark:border-brand-800/60 text-brand-700 dark:text-brand-300';
        const topBar = isPast ? 'from-slate-300 to-slate-400 dark:from-slate-700 dark:to-slate-600' : 'from-brand-500 to-sky-400';

        return `
        <div class="bg-white dark:bg-darkcard p-5 pt-6 rounded-2xl shadow-soft dark:shadow-soft-dark border border-slate-200 dark:border-slate-800 relative overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-lg ${isPast ? 'opacity-95 hover:opacity-100' : ''}">
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${topBar}"></div>

            <div class="flex items-start gap-3.5 mb-4">
                <div class="w-14 shrink-0 rounded-xl border ${calCls} py-1.5 px-1 text-center shadow-sm">
                    <p class="text-[9px] font-black tracking-widest leading-none opacity-75">${wk}</p>
                    <p class="font-sport text-3xl font-black leading-none my-0.5">${dayNum}</p>
                    <p class="text-[9px] font-black tracking-widest leading-none opacity-75">${mon}</p>
                </div>

                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2 mb-1">
                        <span class="text-[10px] font-black uppercase tracking-wider ${isPast ? 'text-slate-400' : 'text-brand-600 dark:text-brand-400'}">
                            <i class="far ${isPast ? 'fa-check-circle' : 'fa-calendar-check'} mr-1"></i>${isPast ? 'Finalizado' : 'Programado'}
                        </span>
                        <span class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-black px-2 py-0.5 rounded-lg shrink-0">
                            <i class="fas fa-users text-slate-400 mr-1"></i>${attCount}/${totalPlayers}
                        </span>
                    </div>
                    ${locHtml}
                    ${t.notes ? `<p class="text-[11px] text-slate-400 italic truncate mt-1">"${t.notes}"</p>` : ''}
                </div>
            </div>

            <div class="mb-3.5">
                <div class="flex justify-between items-center mb-1.5">
                    <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Asistencia</span>
                    <span class="text-xs font-black ${pctColor}">${attPct}%</span>
                </div>
                <div class="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div class="${barColor} h-full rounded-full transition-all duration-500" style="width:${attPct}%"></div>
                </div>
            </div>

            <div class="mb-4 min-h-[36px] flex items-center">
                ${avatarsHtml}
            </div>

            <div class="mt-auto flex gap-2">
                <button onclick="window.editAttendance('${t.id}')" class="flex-1 ${isPast ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200' : 'bg-brand-50 dark:bg-brand-900/25 hover:bg-brand-100 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800/50'} py-2.5 rounded-xl text-xs font-bold transition">${isPast ? 'Ver Lista' : 'Pasar Lista'}</button>
                <button onclick="window.copyAttendanceList('${t.id}')" class="w-10 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center transition" title="Copiar a WhatsApp"><i class="fab fa-whatsapp text-base"></i></button>
                ${!isPast ? `<button onclick="window.deleteAttendance('${t.id}')" class="admin-only ${delCls} w-10 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 text-red-500 rounded-xl flex items-center justify-center transition" title="Eliminar"><i class="fas fa-trash text-xs"></i></button>` : ''}
            </div>
        </div>`;
    };

    if (upcoming.length === 0) {
        u.innerHTML = '<div class="col-span-full text-slate-500 text-sm p-8 text-center bg-white dark:bg-darkcard rounded-2xl border border-slate-200 dark:border-slate-800">No hay sesiones programadas</div>';
    } else {
        upcoming.forEach(t => { u.innerHTML += buildCard(t, false); });
    }

    const monthF = monthSel ? monthSel.value : 'all';
    const filteredPast = monthF === 'all' ? past : past.filter(t => (t.date || '').slice(0, 7) === monthF);
    const loadMoreEl = document.getElementById('att-past-load-more');

    if (filteredPast.length === 0) {
        p.innerHTML = '<div class="col-span-full text-slate-500 text-sm p-8 text-center bg-white dark:bg-darkcard rounded-2xl border border-slate-200 dark:border-slate-800">No hay entrenamientos registrados en este período</div>';
        if (loadMoreEl) { loadMoreEl.classList.add('hidden'); loadMoreEl.innerHTML = ''; }
    } else {
        const visiblePast = filteredPast.slice(0, window.attPastLimit || 9);
        visiblePast.forEach(t => { p.innerHTML += buildCard(t, true); });

        const rem = filteredPast.length - visiblePast.length;
        if (loadMoreEl) {
            if (rem > 0) {
                loadMoreEl.classList.remove('hidden');
                loadMoreEl.innerHTML = `<button type="button" onclick="window.loadMorePastTrainings()" class="px-5 py-2.5 rounded-xl bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 text-xs font-black transition">Cargar más sesiones (quedan ${rem})</button>`;
            } else {
                loadMoreEl.classList.add('hidden');
                loadMoreEl.innerHTML = '';
            }
        }
    }
};
const finCategories = { income: ['Cuota Mensual', 'Inscripción', 'Cobro Manual', 'Abono a Deuda (Jugador)', 'Sponsor', 'Otro Ingreso'], expense: ['Arbitraje', 'Cancha', 'Uniformes', 'Materiales', 'Multa Tarjeta', 'Otro Egreso'] };
window.matchesDebtFilter = function(debtItem, filterVal) {
    if (!filterVal || filterVal === 'all') return true;
    if (debtItem.typeKey) return debtItem.typeKey === filterVal;
    const desc = (debtItem.desc || '').toLowerCase();
    if (filterVal === 'mensualidad') return desc.includes('mensual');
    if (filterVal === 'arbitraje') return desc.includes('arbitraje');
    if (filterVal === 'multa') return desc.includes('multa');
    return false;
};

window._finCache = null;
window.invalidateFinanceCache = function() { window._finCache = null; };

window._getFinanceCache = function() {
    const fin = window.finances || [];
    const mat = window.matches || [];
    const ply = window.players || [];
    const c = window._finCache;
    if (c && c.finRef === fin && c.finLen === fin.length && c.matRef === mat && c.matLen === mat.length && c.plyRef === ply && c.plyLen === ply.length) {
        return c;
    }

    const playerMap = new Map();
    for (let i = 0; i < ply.length; i++) {
        if (ply[i] && ply[i].id) playerMap.set(ply[i].id, ply[i]);
    }

    const matchMap = new Map();
    for (let i = 0; i < mat.length; i++) {
        if (mat[i] && mat[i].id) matchMap.set(mat[i].id, mat[i]);
    }

    const abonosByDebtId = new Map();
    const abonosByPlayerDebt = new Map();
    const generalAbonosByPlayer = new Map();
    const debtIdsWithAbono = new Set();
    const unpaidByPlayer = new Map();
    const arbByPlayer = new Map();

    for (let i = 0; i < fin.length; i++) {
        const t = fin[i];
        if (!t) continue;

        if (t.category === 'Abono a Deuda (Jugador)') {
            const amt = parseFloat(t.amount) || 0;
            if (t.specificDebtId) {
                debtIdsWithAbono.add(t.specificDebtId);
                abonosByDebtId.set(t.specificDebtId, (abonosByDebtId.get(t.specificDebtId) || 0) + amt);
                if (t.playerId) {
                    const key = `${t.playerId}|${t.specificDebtId}`;
                    abonosByPlayerDebt.set(key, (abonosByPlayerDebt.get(key) || 0) + amt);
                }
            } else if (t.playerId) {
                let arr = generalAbonosByPlayer.get(t.playerId);
                if (!arr) { arr = []; generalAbonosByPlayer.set(t.playerId, arr); }
                arr.push(t);
            }
        }

        if (t.playerId && t.isPaid === false && (t.type === 'income' || t.category === 'Multa Tarjeta')) {
            let arr = unpaidByPlayer.get(t.playerId);
            if (!arr) { arr = []; unpaidByPlayer.set(t.playerId, arr); }
            arr.push(t);
        }

        if (t.category === 'Arbitraje' && t.matchId) {
            const match = matchMap.get(t.matchId);
            if (match && Array.isArray(match.lineup)) {
                const validIds = [];
                const seen = new Set();
                for (let j = 0; j < match.lineup.length; j++) {
                    const pid = match.lineup[j]?.playerId;
                    if (!pid || seen.has(pid)) continue;
                    const pObj = playerMap.get(pid);
                    if (pObj && !pObj.isStaff) {
                        seen.add(pid);
                        validIds.push(pid);
                    }
                }
                if (validIds.length > 0) {
                    const cuota = (parseFloat(t.amount) || 0) / validIds.length;
                    const paidSet = new Set(Array.isArray(t.paidBy) ? t.paidBy : []);
                    const arbId = 'arb_' + t.id;
                    for (let j = 0; j < validIds.length; j++) {
                        const pid = validIds[j];
                        if (paidSet.has(pid)) continue;
                        let arr = arbByPlayer.get(pid);
                        if (!arr) { arr = []; arbByPlayer.set(pid, arr); }
                        arr.push({ id: arbId, opponent: match.opponent, cuota, date: t.date || '' });
                    }
                }
            }
        }
    }

    const cache = {
        finRef: fin, finLen: fin.length,
        matRef: mat, matLen: mat.length,
        plyRef: ply, plyLen: ply.length,
        playerMap, matchMap,
        abonosByDebtId, abonosByPlayerDebt, generalAbonosByPlayer,
        debtIdsWithAbono, unpaidByPlayer, arbByPlayer,
        debtsByPlayer: new Map(),
        morosityByPlayer: new Map()
    };
    window._finCache = cache;
    return cache;
};

window.getPlayerDebts = function(playerId) {
    if (!playerId) return { total: 0, debts: [] };
    const cache = window._getFinanceCache();
    if (cache.debtsByPlayer.has(playerId)) return cache.debtsByPlayer.get(playerId);

    let debts = [];
    const unpaid = cache.unpaidByPlayer.get(playerId) || [];
    for (let i = 0; i < unpaid.length; i++) {
        const t = unpaid[i];
        const totalAbonado = cache.abonosByDebtId.get(t.id) || 0;
        const amt = (parseFloat(t.amount) || 0) - totalAbonado;
        if (amt > 0.01) {
            const m = t.matchId ? cache.matchMap.get(t.matchId) : null;
            const mTxt = m ? ` (vs ${m.opponent})` : '';
            const rawDesc = t.description || t.category || 'Deuda';
            const lowerAll = `${t.category || ''} ${rawDesc}`.toLowerCase();
            let typeKey = 'otro';
            if (t.category === 'Cuota Mensual' || lowerAll.includes('mensual')) typeKey = 'mensualidad';
            else if (t.category === 'Multa Tarjeta' || lowerAll.includes('multa')) typeKey = 'multa';
            else if (lowerAll.includes('arbitraje')) typeKey = 'arbitraje';

            const prefix = (t.category === 'Multa Tarjeta' && !rawDesc.toLowerCase().includes('multa')) ? 'Multa: ' : '';
            const rateMode = (typeKey === 'multa' || typeKey === 'arbitraje') ? 'eur' : (t.rateMode || (typeKey === 'mensualidad' ? 'usd' : 'eur'));
            debts.push({ id: t.id, desc: prefix + rawDesc + mTxt, amount: amt, date: t.date || '', dueDate: t.dueDate || '', typeKey, rateMode });
        }
    }

    const arbs = cache.arbByPlayer.get(playerId) || [];
    for (let i = 0; i < arbs.length; i++) {
        const a = arbs[i];
        const abonadoArb = cache.abonosByPlayerDebt.get(`${playerId}|${a.id}`) || 0;
        const restArb = a.cuota - abonadoArb;
        if (restArb > 0.01) {
            debts.push({ id: a.id, desc: `Cuota Arbitraje: vs ${a.opponent}`, amount: restArb, date: a.date, dueDate: '', typeKey: 'arbitraje', rateMode: 'eur' });
        }
    }

    if (debts.length > 1) {
        debts.sort((a, b) => (a.date || '1970-01-01').localeCompare(b.date || '1970-01-01'));
    }

    const generalAbonos = cache.generalAbonosByPlayer.get(playerId);
    if (generalAbonos && generalAbonos.length > 0 && debts.length > 0) {
        const sortedAb = [...generalAbonos].sort((a, b) => (a.date || '1970-01-01').localeCompare(b.date || '1970-01-01'));
        for (let i = 0; i < sortedAb.length; i++) {
            let rem = parseFloat(sortedAb[i].amount) || 0;
            const abDate = sortedAb[i].date || '9999-12-31';
            for (let j = 0; j < debts.length; j++) {
                if (rem <= 0.01) break;
                if (debts[j].amount <= 0.01) continue;
                if (!debts[j].date || debts[j].date <= abDate) {
                    const used = Math.min(rem, debts[j].amount);
                    debts[j].amount -= used;
                    rem -= used;
                }
            }
        }
    }

    debts = debts.filter(d => d.amount > 0.01);
    const total = debts.reduce((sum, d) => sum + d.amount, 0);
    const result = { total: total > 0.01 ? total : 0, debts };
    cache.debtsByPlayer.set(playerId, result);
    return result;
};

window._lastDebtSyncTime = 0;
window.syncPlayersDebtFields = async function() {
    if (!window.isAdmin || !window.isReady || window._syncingDebts) return;
    if (Date.now() - window._lastDebtSyncTime < 30000) return;
    window._syncingDebts = true;
    window._lastDebtSyncTime = Date.now();
    try {
        const batch = db.batch();
        let count = 0;
        (window.players || []).forEach(p => {
            if (!p || !p.id) return;
            const realTotal = Number(window.getPlayerDebts(p.id).total.toFixed(2));
            const realPaidUp = realTotal <= 0.01;
            const curDebt = parseFloat(p.debtAmount) || 0;
            if (Math.abs(curDebt - realTotal) > 0.01 || Boolean(p.isPaidUp) !== realPaidUp) {
                batch.set(db.collection(window.playersPath).doc(p.id), { debtAmount: realTotal, isPaidUp: realPaidUp }, { merge: true });
                count++;
            }
        });
        if (count > 0) await batch.commit();
    } catch (err) {
        console.error('Error sincronizando saldos:', err);
    } finally {
        window._syncingDebts = false;
    }
};

window.getMorosityStatus = function(playerId) {
    const cache = window._getFinanceCache();
    if (cache.morosityByPlayer.has(playerId)) return cache.morosityByPlayer.get(playerId);

    const dData = window.getPlayerDebts(playerId);
    let res;
    if (dData.total <= 0.01) {
        res = { status: 'aldia', label: 'Al Día', color: 'green' };
    } else {
        const todayStr = new Date().toISOString().split('T')[0];
        let hasVencida = false;
        for (let i = 0; i < dData.debts.length; i++) {
            const d = dData.debts[i];
            if (d.typeKey === 'arbitraje' || d.typeKey === 'multa') {
                if (d.date && /^\d{4}-\d{2}-\d{2}$/.test(d.date)) {
                    const limitDate = new Date(d.date + 'T12:00:00');
                    limitDate.setDate(limitDate.getDate() + 1);
                    if (todayStr > limitDate.toISOString().split('T')[0]) { hasVencida = true; break; }
                } else {
                    hasVencida = true; break;
                }
            } else if (d.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(d.dueDate)) {
                if (todayStr > d.dueDate) { hasVencida = true; break; }
            } else if (d.typeKey === 'mensualidad' && d.date && typeof d.date === 'string') {
                const parts = d.date.split('-');
                if (parts.length === 3 && todayStr > `${parts[0]}-${parts[1]}-25`) { hasVencida = true; break; }
            }
        }
        res = hasVencida
            ? { status: 'mora', label: 'En Mora', color: 'red' }
            : { status: 'plazo', label: 'En Plazo', color: 'yellow' };
    }

    cache.morosityByPlayer.set(playerId, res);
    return res;
};
window.newTransaction = function(type) {
document.getElementById('finances-form').reset(); document.getElementById('f-id').value = ''; document.getElementById('f-type').value = type; document.getElementById('fin-form-title').innerHTML = type === 'income' ? '<i class="fas fa-arrow-down text-green-500 mr-2"></i>Nuevo Ingreso' : '<i class="fas fa-arrow-up text-red-500 mr-2"></i>Nuevo Egreso';
const catSelect = document.getElementById('f-category'); catSelect.innerHTML = ''; finCategories[type].forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c; catSelect.appendChild(o); });
document.getElementById('f-date').value = new Date().toISOString().split('T')[0]; document.getElementById('f-match-container').classList.add('hidden'); document.getElementById('f-player-container').classList.add('hidden'); document.getElementById('f-specific-debt-container').classList.add('hidden');
const matchSelect = document.getElementById('f-match'); matchSelect.innerHTML = '<option value="">Selecciona...</option>'; window.matches.sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(m => { const o = document.createElement('option'); o.value = m.id; o.textContent = `${new Date(m.date+'T12:00:00').toLocaleDateString('es-ES',{day:'2-digit',month:'short'})} - vs ${m.opponent}`; matchSelect.appendChild(o); });
window.toggleMatchSelect(); window.updateAdminUI(); window.showSection('financesForm');
};
window.toggleMatchSelect = function() {
    const cat = document.getElementById('f-category').value;
    const mc = document.getElementById('f-match-container');
    const pc = document.getElementById('f-player-container');
    const sdc = document.getElementById('f-specific-debt-container');
    const rc = document.getElementById('f-rate-config-container');
    if (cat === 'Arbitraje' || cat === 'Multa Tarjeta' || cat === 'Cobro Manual') mc.classList.remove('hidden'); else { mc.classList.add('hidden'); document.getElementById('f-match').value = ''; document.getElementById('f-arbitraje-calc').classList.add('hidden'); }
    if (cat === 'Cobro Manual' || cat === 'Multa Tarjeta' || cat === 'Abono a Deuda (Jugador)' || cat === 'Inscripción') { pc.classList.remove('hidden'); window.populateFinPlayerSelect(); } else { pc.classList.add('hidden'); document.getElementById('f-player').value = ''; }
    if (cat === 'Abono a Deuda (Jugador)') { sdc.classList.remove('hidden'); window.populateSpecificDebts(); } else { sdc.classList.add('hidden'); document.getElementById('f-specific-debt').value = ''; }
    if (rc) { if (cat === 'Cobro Manual' || cat === 'Inscripción') rc.classList.remove('hidden'); else rc.classList.add('hidden'); }
    window.calcArbitraje();
};
window.populateFinPlayerSelect = function() { const sel = document.getElementById('f-player'); sel.innerHTML = '<option value="">Selecciona...</option>'; window.players.sort((a,b) => (a.name||'').localeCompare(b.name||'')).forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.name; sel.appendChild(o); }); };
window.calcArbitraje = function() {
const cat = document.getElementById('f-category').value, calcDiv = document.getElementById('f-arbitraje-calc');
if (cat !== 'Arbitraje') { calcDiv.classList.add('hidden'); return; }
const matchId = document.getElementById('f-match').value, amount = parseFloat(document.getElementById('f-amount').value) || 0;
if (!matchId || amount <= 0) { calcDiv.classList.add('hidden'); return; }
const match = window.matches.find(m => m.id === matchId); if (!match || !match.lineup) { calcDiv.classList.add('hidden'); return; }
const valid = match.lineup.filter(l => { const p = window.players.find(x => x.id === l.playerId); return p && !p.isStaff; }); if (valid.length === 0) { calcDiv.classList.add('hidden'); return; }
const cuota = amount / valid.length; calcDiv.classList.remove('hidden'); calcDiv.innerHTML = `<p class="text-xs font-bold"><i class="fas fa-users mr-1"></i> ${valid.length} jugadores convocados</p><p class="text-lg font-black text-brand-600 dark:text-brand-400 mt-1">Cuota por jugador: ${cuota.toFixed(2)}</p>`;
};
window.handleAmountInput = function() { window.calcArbitraje(); };
window.populateSpecificDebts = function() {
const playerId = document.getElementById('f-player').value, sel = document.getElementById('f-specific-debt'); sel.innerHTML = '<option value="">Abono general a cuenta</option>'; if (!playerId) return;
window.getPlayerDebts(playerId).debts.forEach(d => { const o = document.createElement('option'); o.value = d.id; o.textContent = `${d.desc.substring(0,35)} - ${d.amount.toFixed(2)}`; sel.appendChild(o); });
};
window.handleSpecificDebtSelect = function() { const debtId = document.getElementById('f-specific-debt').value; if (!debtId) return; const playerId = document.getElementById('f-player').value; const debt = window.getPlayerDebts(playerId).debts.find(d => d.id === debtId); if (debt) document.getElementById('f-amount').value = debt.amount.toFixed(2); };
window.editTransaction = function(id) {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const t = (window.finances || []).find(x => x && x.id === id);
    if (!t) return;

    document.getElementById('finances-form').reset();
    document.getElementById('f-id').value = t.id;
    document.getElementById('f-type').value = t.type || 'income';
    document.getElementById('fin-form-title').innerHTML = t.type === 'income'
        ? '<i class="fas fa-edit text-green-500 mr-2"></i>Editar Ingreso'
        : '<i class="fas fa-edit text-red-500 mr-2"></i>Editar Egreso';

    const catSelect = document.getElementById('f-category');
    catSelect.innerHTML = '';
    const cats = finCategories[t.type] ? [...finCategories[t.type]] : [];
    if (t.category && !cats.includes(t.category)) cats.push(t.category);
    cats.forEach(c => {
        const o = document.createElement('option');
        o.value = c; o.textContent = c;
        catSelect.appendChild(o);
    });
    catSelect.value = t.category || cats[0] || '';

    document.getElementById('f-amount').value = t.amount ?? '';
    document.getElementById('f-date').value = t.date || new Date().toISOString().split('T')[0];
    document.getElementById('f-desc').value = t.description || '';

    const matchSelect = document.getElementById('f-match');
    matchSelect.innerHTML = '<option value="">Selecciona...</option>';
    [...(window.matches || [])].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).forEach(m => {
        const o = document.createElement('option');
        o.value = m.id;
        o.textContent = `${m.date ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : 'S/F'} - vs ${m.opponent}`;
        matchSelect.appendChild(o);
    });
    matchSelect.value = t.matchId || '';

    window.toggleMatchSelect();

    if (t.playerId) {
        const pSel = document.getElementById('f-player');
        if (pSel) pSel.value = t.playerId;
    }
    if (t.category === 'Abono a Deuda (Jugador)') {
        window.populateSpecificDebts();
        const sdSel = document.getElementById('f-specific-debt');
        if (sdSel && t.specificDebtId) {
            if (!Array.from(sdSel.options).some(o => o.value === t.specificDebtId)) {
                const opt = document.createElement('option');
                opt.value = t.specificDebtId;
                opt.textContent = 'Deuda vinculada actual';
                sdSel.appendChild(opt);
            }
            sdSel.value = t.specificDebtId;
        }
    }

    const rateSel = document.getElementById('f-rate-mode');
    if (rateSel) rateSel.value = t.rateMode || 'eur';
    const dueEl = document.getElementById('f-due-date');
    if (dueEl) dueEl.value = t.dueDate || '';

    window.calcArbitraje();
    window.updateAdminUI();
    window.showSection('financesForm');
};

window.saveTransaction = async function(e) {
    e.preventDefault();
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const btn = document.getElementById('btn-save-fin');
    btn.disabled = true; btn.textContent = "Guardando...";

    const existingId = document.getElementById('f-id').value;
    const docId = existingId || window.generateId();
    const type = document.getElementById('f-type').value;
    const category = document.getElementById('f-category').value;
    const amount = parseFloat(document.getElementById('f-amount').value);
    const date = document.getElementById('f-date').value;
    const description = document.getElementById('f-desc').value;
    const matchId = document.getElementById('f-match').value || null;
    const playerId = document.getElementById('f-player').value || null;
    const specificDebtId = document.getElementById('f-specific-debt').value || null;

    if (existingId) {
        const rateMode = (category === 'Multa Tarjeta' || category === 'Arbitraje') ? 'eur' : (document.getElementById('f-rate-mode')?.value || 'eur');
        const dueDate = (category === 'Cobro Manual' || category === 'Inscripción') ? (document.getElementById('f-due-date')?.value || '') : '';
        const updateData = {
            type,
            amount: Number(amount.toFixed(2)),
            date,
            category,
            description,
            matchId,
            playerId,
            rateMode,
            dueDate
        };
        if (category === 'Abono a Deuda (Jugador)') updateData.specificDebtId = specificDebtId;

        try {
            await db.collection(window.financesPath).doc(existingId).set(updateData, { merge: true });
            window.showToast('Movimiento actualizado');
            window.showSection('finances');
        } catch (err) {
            window.showToast('Error al actualizar', true);
        } finally {
            btn.disabled = false; btn.textContent = "Guardar";
        }
        return;
    }

    const batch = db.batch();

    if (category === 'Abono a Deuda (Jugador)' && playerId) {
        const openDebts = window.getPlayerDebts(playerId).debts;
        if (specificDebtId) {
            const target = openDebts.find(d => d.id === specificDebtId);
            const payAmt = target ? Math.min(amount, target.amount) : amount;
            const isFull = target && Math.abs(target.amount - payAmt) < 0.01;
            batch.set(db.collection(window.financesPath).doc(docId), {
                id: docId, type: 'income', amount: Number(payAmt.toFixed(2)), date, category, description, matchId, playerId, specificDebtId
            });
            if (isFull) {
                if (specificDebtId.startsWith('arb_')) {
                    const parentId = specificDebtId.slice(4);
                    const arbTx = (window.finances || []).find(x => x && x.id === parentId);
                    if (arbTx) batch.set(db.collection(window.financesPath).doc(parentId), { paidBy: [...new Set([...(arbTx.paidBy || []), playerId])] }, { merge: true });
                } else {
                    batch.set(db.collection(window.financesPath).doc(specificDebtId), { isPaid: true }, { merge: true });
                }
            }
        } else {
            let rem = amount;
            openDebts.forEach(d => {
                if (rem <= 0.01) return;
                const payHere = Math.min(rem, d.amount);
                const abId = window.generateId();
                const isFull = Math.abs(d.amount - payHere) < 0.01;
                batch.set(db.collection(window.financesPath).doc(abId), {
                    id: abId, type: 'income', amount: Number(payHere.toFixed(2)), date, category, description: `${description} (${d.desc})`, matchId: null, playerId, specificDebtId: d.id
                });
                if (isFull) {
                    if (d.id.startsWith('arb_')) {
                        const parentId = d.id.slice(4);
                        const arbTx = (window.finances || []).find(x => x && x.id === parentId);
                        if (arbTx) batch.set(db.collection(window.financesPath).doc(parentId), { paidBy: [...new Set([...(arbTx.paidBy || []), playerId])] }, { merge: true });
                    } else {
                        batch.set(db.collection(window.financesPath).doc(d.id), { isPaid: true }, { merge: true });
                    }
                }
                rem -= payHere;
            });
            if (rem > 0.01) {
                batch.set(db.collection(window.financesPath).doc(docId), {
                    id: docId, type: 'income', amount: Number(rem.toFixed(2)), date, category: 'Otro Ingreso', description: `${description} (Excedente)`, matchId, playerId
                });
            }
        }
    } else {
        const rateMode = (category === 'Multa Tarjeta' || category === 'Arbitraje') ? 'eur' : (document.getElementById('f-rate-mode')?.value || 'eur');
        const dueDate = (category === 'Cobro Manual' || category === 'Inscripción') ? (document.getElementById('f-due-date')?.value || '') : '';
        const tData = { id: docId, type, amount, date, category, description, matchId, playerId, rateMode, dueDate };
        if (category === 'Cobro Manual' || category === 'Multa Tarjeta') tData.isPaid = false;
        if (category === 'Arbitraje') tData.paidBy = [];
        batch.set(db.collection(window.financesPath).doc(docId), tData);
    }

    try {
        await batch.commit();
        window.showToast('Movimiento guardado');
        window.showSection('finances');
    } catch (err) {
        window.showToast('Error al guardar', true);
    } finally {
        btn.disabled = false; btn.textContent = "Guardar";
    }
};

window.deleteTransaction = function(id) {
    window.showConfirm('¿Eliminar este movimiento?', async () => {
        try {
            const batch = db.batch();
            const t = (window.finances || []).find(x => x && x.id === id);
            if (t && t.category === 'Abono a Deuda (Jugador)' && t.specificDebtId) {
                if (t.specificDebtId.startsWith('arb_')) {
                    const parentId = t.specificDebtId.slice(4);
                    const arbTx = (window.finances || []).find(x => x && x.id === parentId);
                    if (arbTx && Array.isArray(arbTx.paidBy)) {
                        batch.set(db.collection(window.financesPath).doc(parentId), { paidBy: arbTx.paidBy.filter(pid => pid !== t.playerId) }, { merge: true });
                    }
                } else {
                    const parentDebt = (window.finances || []).find(x => x && x.id === t.specificDebtId);
                    if (parentDebt) batch.set(db.collection(window.financesPath).doc(t.specificDebtId), { isPaid: false }, { merge: true });
                }
            }
            batch.delete(db.collection(window.financesPath).doc(id));
            await batch.commit();
            window.showToast('Movimiento eliminado');
        } catch (e) {
            window.showToast('Error', true);
        }
    });
};
window.switchFinancesTab = function(tab) {
    window.currentFinTab = tab;
    const baseClass = "flex-1 sm:flex-none px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ";
    const activeClass = baseClass + "bg-brand-600 text-white shadow-sm";
    const inactiveClass = baseClass + "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800";

    ['resumen', 'movimientos', 'graficos', 'cobros'].forEach(t => {
        const panel = document.getElementById('fin-tab-' + t);
        const btn = document.getElementById('fin-tab-btn-' + t);
        if (panel) panel.classList.toggle('hidden', t !== tab);
        if (btn) {
            const prefix = t === 'cobros' ? 'admin-only ' : '';
            btn.className = prefix + (t === tab ? activeClass : inactiveClass);
        }
    });
    window.renderFinances();
};
window.getValidCashAmount = function(t) {
    if (!t) return 0;
    if (t.type === 'expense') return t.amount || 0;
    if (t.type === 'income') {
        if (t.isPaid === false) return 0;
        if (t.isPaid === true && (t.category === 'Cuota Mensual' || t.category === 'Cobro Manual')) {
            const cache = window._getFinanceCache();
            if (cache.debtIdsWithAbono.has(t.id)) return 0;
        }
        return t.amount || 0;
    }
    return 0;
};
window.monthlyCloseReport = function() {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const monthFilter = document.getElementById('tx-month-filter')?.value;
    const targetMonth = (monthFilter && monthFilter !== 'all') ? monthFilter : new Date().toISOString().slice(0, 7);
    const monthName = new Date(targetMonth + '-15T12:00:00').toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase();
    let inc = 0, exp = 0;
    (window.finances || []).forEach(t => {
        if ((t?.date || '').startsWith(targetMonth)) {
            if (t.type === 'income') inc += window.getValidCashAmount(t);
            else if (t.type === 'expense') exp += window.getValidCashAmount(t);
        }
    });
    const balanceTxt = document.getElementById('fin-balance')?.textContent || '$0.00';
    const msg = `*📊 CIERRE DE MES NISUS FC - ${monthName}*\n\n🟩 *Ingresos del mes:* $${inc.toFixed(2)}\n🟥 *Egresos del mes:* $${exp.toFixed(2)}\n💵 *Balance Mensual:* $${(inc - exp).toFixed(2)}\n\n_Balance total histórico en caja:_ *${balanceTxt}*\n\n¡Gracias a todos por mantener al club funcionando! ⚽`;
    navigator.clipboard.writeText(msg)
        .then(() => window.showToast(`Cierre de ${monthName} copiado`))
        .catch(() => window.showToast('Error al copiar', true));
};
window.sendDirectWhatsApp = function(playerId) {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const p = window.players.find(x => x.id === playerId); if (!p) return;
    const debtData = window.getPlayerDebts(playerId);
    const debtFilter = document.getElementById('debt-filter') ? document.getElementById('debt-filter').value : 'all';
    let filteredDebts = debtData.debts;
    if (debtFilter !== 'all') {
        filteredDebts = debtData.debts.filter(d => window.matchesDebtFilter(d, debtFilter));
    }
    const totalFiltered = filteredDebts.reduce((sum, d) => sum + d.amount, 0);
    if (totalFiltered <= 0) return window.showToast('Sin deuda en esta categoría', true);
    const totalSym = typeof window.getDebtsListSymbol === 'function' ? window.getDebtsListSymbol(filteredDebts) : '$';
    let msg = `Hola ${p.name}, te escribo de NISUS FC ⚽. Tienes un saldo pendiente por un total de *${totalSym}${totalFiltered.toFixed(2)}*.\n\n*Detalle de tu deuda:*\n`;
    filteredDebts.forEach(d => {
        const sym = typeof window.getDebtCurrencySymbol === 'function' ? window.getDebtCurrencySymbol(d) : '$';
        msg += `• ${d.desc}: ${sym}${d.amount.toFixed(2)}\n`;
    });
    msg += `\n¡Gracias por tu apoyo para mantener el club al día!`;
    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`; window.open(url, '_blank');
};
window.copyGroupMessage = function() {
    if (!window.isAdmin) return window.showToast('Solo el administrador puede usar esta función', true);
    const debtFilter = document.getElementById('debt-filter') ? document.getElementById('debt-filter').value : 'all';
    let filterName = "Estado de Pagos";
    if (debtFilter === 'mensualidad') filterName = "Cuotas Mensuales Pendientes";
    if (debtFilter === 'arbitraje') filterName = "Arbitrajes Pendientes";
    if (debtFilter === 'multa') filterName = "Multas Disciplinarias";

    const enMora = [], enPlazo = [];
    window.players.filter(p => !p.isStaff && (p.status === 'active' || !p.status)).sort((a, b) => (a.name || '').localeCompare(b.name || '')).forEach(p => {
        const d = window.getPlayerDebts(p.id);
        const filtered = debtFilter === 'all'
            ? d.debts
            : d.debts.filter(x => window.matchesDebtFilter(x, debtFilter));
        const totalFiltered = filtered.reduce((sum, x) => sum + x.amount, 0);
        if (totalFiltered > 0.01) {
            const sym = typeof window.getDebtsListSymbol === 'function' ? window.getDebtsListSymbol(filtered) : '$';
            const mor = window.getMorosityStatus(p.id);
            if (mor.status === 'mora') enMora.push(`🔴 ${p.name}: ${sym}${totalFiltered.toFixed(2)}`);
            else enPlazo.push(`🟡 ${p.name}: ${sym}${totalFiltered.toFixed(2)}`);
        }
    });

    let msg = `*NISUS FC - ${filterName}*\n\n`;

    if (enMora.length === 0 && enPlazo.length === 0) {
        msg += '✅ Todos los jugadores están al día con este concepto. ¡Gracias!';
    } else {
        const deadlineInput = prompt('Fecha límite o nota de pago (ej: "antes del sábado", "hasta el viernes 5").\nDéjalo vacío si no quieres incluir fecha:');
        if (deadlineInput === null) return;
        if (deadlineInput.trim()) {
            msg += `⏰ *Fecha límite de pago:* ${deadlineInput.trim()}\n\n`;
        }
        if (enMora.length > 0) msg += '🚨 *LISTA DE COBRO*\n' + enMora.join('\n') + '\n\n';
        if (enPlazo.length > 0) msg += '⏳ *EN PLAZO*\n' + enPlazo.join('\n') + '\n\n';
        msg += '_Gracias por su compromiso con el equipo._';
    }

    navigator.clipboard.writeText(msg)
        .then(() => window.showToast('Lista copiada al portapapeles'))
        .catch(() => window.showToast('Error al copiar', true));
};
window.exportFinancesCSV = function() {
if (!window.isAdmin) return window.showToast('Solo administradores pueden exportar', true);
if (!window.finances || window.finances.length === 0) return window.showToast('No hay datos para exportar', true);
let csvContent = "\uFEFF";
csvContent += "ID Movimiento,Fecha,Tipo,Categoría,Descripción,Jugador / Rival,Monto ($),Estado\n";
const sorted = [...window.finances].sort((a,b) => new Date(b.date||0) - new Date(a.date||0));
sorted.forEach(t => {
const id = t.id || ''; const fecha = t.date ? new Date(t.date+'T12:00:00').toLocaleDateString('es-ES') : '';
const tipo = t.type === 'income' ? 'Ingreso' : 'Egreso'; const categoria = `"${t.category || ''}"`; const desc = `"${(t.description || '').replace(/"/g, '""')}"`;
let extra = '""';
if (t.matchId) { const m = (window.matches || []).find(x => x.id === t.matchId); if (m) extra = `"vs ${m.opponent || ''}"`; }
if (t.playerId) { const p = (window.players || []).find(x => x.id === t.playerId); if (p) extra = `"${p.name || ''}"`; }
const validAmt = typeof window.getValidCashAmount === 'function' ? window.getValidCashAmount(t) : 0;
const monto = (t.amount || 0).toFixed(2);
let estado = 'Pagado / Saldado';
if (t.type === 'income' && t.isPaid === false) estado = 'Pendiente de Cobro';
if (t.type === 'income' && validAmt === 0 && t.isPaid !== false) estado = 'Pagado (Saldado con Abonos)';
csvContent += `${id},${fecha},${tipo},${categoria},${desc},${extra},${monto},${estado}\n`;
});
const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
const link = document.createElement("a");
const url = URL.createObjectURL(blob);
link.setAttribute("href", url); link.setAttribute("download", `Tesoreria_NISUS_${new Date().toISOString().split('T')[0]}.csv`);
document.body.appendChild(link); link.click(); document.body.removeChild(link);
window.showToast("Excel descargado correctamente");
};
window.exchangeRateBCV = null;
window.currentExchangeRate = null;

window.updateRateBadge = function(mode, rate) {
    const badge = document.getElementById('rate-status-badge');
    if (!badge) return;
    if (!rate || mode === 'off') {
        badge.textContent = 'Conversión desactivada (Solo USD)';
        badge.className = 'text-[10px] font-bold text-slate-400';
    } else if (mode === 'bcv') {
        badge.textContent = `BCV Oficial activa: ${rate.toFixed(2)} Bs/$`;
        badge.className = 'text-[10px] font-bold text-green-600 dark:text-green-400';
    } else {
        badge.textContent = `Tasa Manual activa: ${rate.toFixed(2)} Bs/$`;
        badge.className = 'text-[10px] font-bold text-amber-600 dark:text-amber-400';
    }
};

window.fetchVenezuelaRates = async function() {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const btnIcon = document.getElementById('bcv-spinner');
    if (btnIcon) btnIcon.classList.add('fa-spin');
    try {
        const response = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
        const data = await response.json();
        const rate = data && parseFloat(data.promedio);
        if (rate && rate > 0) {
            window.currentExchangeRate = rate;
            const inputEl = document.getElementById('custom-rate-input');
            if (inputEl) inputEl.value = rate.toFixed(2);
            window.updateRateBadge('bcv', rate);
            window.showToast(`Tasa BCV aplicada: ${rate.toFixed(2)} Bs`);
            window.renderFinances();
        } else throw new Error("Sin datos de la API");
    } catch (error) {
        window.showToast("Fallo al conectar con BCV. Ingresa la tasa manual.", true);
    } finally {
        if (btnIcon) btnIcon.classList.remove('fa-spin');
    }
};

window.applyCustomRate = function() {
    if (!window.isAdmin) return;
    const inputEl = document.getElementById('custom-rate-input');
    if (!inputEl) return;
    const val = parseFloat(inputEl.value.replace(/[^0-9,.]/g, '').replace(',', '.'));
    if (!isNaN(val) && val > 0) {
        window.currentExchangeRate = val;
        window.updateRateBadge('manual', val);
    } else {
        window.currentExchangeRate = null;
        window.updateRateBadge('off', null);
    }
    window.renderFinances();
};

window.clearRate = function() {
    window.currentExchangeRate = null;
    const input = document.getElementById('custom-rate-input');
    if (input) input.value = '';
    window.updateRateBadge('off', null);
    window.renderFinances();
};

window.initExchangeRate = function() {
    const today = new Date().toISOString().split('T')[0];
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem('nisus_rate_prefs')); } catch (e) {}
    const inputEl = document.getElementById('custom-rate-input');

    if (!saved) {
        window.fetchVenezuelaRates(true);
        return;
    }
    if (saved.mode === 'off') {
        window.currentExchangeRate = null;
        if (inputEl) inputEl.value = '';
        window.updateRateBadge('off', null);
    } else if (saved.mode === 'manual' && saved.rate > 0) {
        window.currentExchangeRate = saved.rate;
        if (inputEl) inputEl.value = Number(saved.rate).toFixed(2);
        window.updateRateBadge('manual', Number(saved.rate));
    } else if (saved.mode === 'bcv') {
        if (saved.rate > 0) {
            window.currentExchangeRate = Number(saved.rate);
            if (inputEl) inputEl.value = Number(saved.rate).toFixed(2);
            window.updateRateBadge('bcv', Number(saved.rate), saved.date === today ? 'Hoy' : saved.date);
        }
        if (saved.date !== today) window.fetchVenezuelaRates(true);
    }
};
window.renderFinancesSolvencyBar = function() {
    const elB = document.getElementById('fin-balance');
    const elI = document.getElementById('fin-income');
    const elE = document.getElementById('fin-expense');
    const cardB = elB ? elB.closest('.rounded-2xl') : null;
    const cardI = elI ? elI.closest('.rounded-2xl') : null;
    const cardE = elE ? elE.closest('.rounded-2xl') : null;

    if (cardB) cardB.classList.add('nisus-fintech-balance');
    if (cardI) cardI.classList.add('nisus-fintech-income');
    if (cardE) cardE.classList.add('nisus-fintech-expense');

    const grid = cardB ? cardB.parentElement : null;
    if (!grid) return;

    let barEl = document.getElementById('fin-solvency-bar');
    if (!barEl) {
        barEl = document.createElement('div');
        barEl.id = 'fin-solvency-bar';
        barEl.className = 'bg-white dark:bg-darkcard rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm mt-4';
        grid.insertAdjacentElement('afterend', barEl);
    }

    const active = (window.players || []).filter(p => p && !p.isStaff && (p.status === 'active' || !p.status));
    const total = active.length;
    if (total === 0) {
        barEl.classList.add('hidden');
        return;
    }
    barEl.classList.remove('hidden');

    let alDia = 0, enPlazo = 0, enMora = 0, porCobrar = 0;
    for (let i = 0; i < active.length; i++) {
        const p = active[i];
        const d = window.getPlayerDebts(p.id);
        porCobrar += d.total || 0;
        const mor = window.getMorosityStatus(p.id);
        if (mor.status === 'aldia') alDia++;
        else if (mor.status === 'plazo') enPlazo++;
        else enMora++;
    }

    const pctOk = Math.round((alDia / total) * 100);
    const pctPlazo = Math.round((enPlazo / total) * 100);
    const pctMora = Math.max(0, 100 - pctOk - pctPlazo);
    const bsTxt = (window.currentExchangeRate && porCobrar > 0.01)
        ? ` <span class="text-[10px] font-bold text-slate-400">(≈ ${(porCobrar * window.currentExchangeRate).toFixed(2)} Bs)</span>`
        : '';

    const badgeCls = pctOk >= 75
        ? 'bg-emerald-50 dark:bg-emerald-900/25 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50'
        : pctOk >= 45
            ? 'bg-amber-50 dark:bg-amber-900/25 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/50'
            : 'bg-red-50 dark:bg-red-900/25 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50';

    barEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="flex items-center gap-2">
                <span class="w-8 h-8 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 flex items-center justify-center text-sm"><i class="fas fa-chart-line"></i></span>
                <div>
                    <p class="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white leading-tight">Salud Financiera del Plantel</p>
                    <p class="text-[10px] font-bold text-slate-400">${alDia} de ${total} jugadores activos al día</p>
                </div>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-black border ${badgeCls}">${pctOk}% Al Día</span>
        </div>
        <div class="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex gap-0.5 mb-3">
            ${alDia > 0 ? `<div class="bg-emerald-500 h-full transition-all duration-500" style="width:${pctOk}%"></div>` : ''}
            ${enPlazo > 0 ? `<div class="bg-amber-400 h-full transition-all duration-500" style="width:${pctPlazo}%"></div>` : ''}
            ${enMora > 0 ? `<div class="bg-red-500 h-full transition-all duration-500" style="width:${pctMora}%"></div>` : ''}
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 text-[11px] font-bold">
            <div class="flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400"><span class="w-2 h-2 rounded-full bg-emerald-500"></span>${alDia} Al Día</span>
                <span class="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400"><span class="w-2 h-2 rounded-full bg-amber-400"></span>${enPlazo} En Plazo</span>
                <span class="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400"><span class="w-2 h-2 rounded-full bg-red-500"></span>${enMora} En Mora</span>
            </div>
            <div class="text-slate-600 dark:text-slate-300">Por cobrar: <span class="font-black text-slate-900 dark:text-white">$${porCobrar.toFixed(2)}</span>${bsTxt}</div>
        </div>`;
};
window.toggleDebtorBreakdown = function(playerId) {
    if (window.isAdmin) {
        if (typeof window.openPlayerFinancialReport === 'function') window.openPlayerFinancialReport(playerId);
        return;
    }

    const panel = document.getElementById(`debtor-detail-${playerId}`);
    const icon = document.getElementById(`debtor-chevron-${playerId}`);
    if (!panel) return;

    const isOpening = panel.classList.contains('hidden');

    document.querySelectorAll('[id^="debtor-detail-"]').forEach(el => {
        if (el !== panel) el.classList.add('hidden');
    });
    document.querySelectorAll('[id^="debtor-chevron-"]').forEach(el => {
        if (el !== icon) el.classList.remove('rotate-180');
    });

    if (!isOpening) {
        panel.classList.add('hidden');
        if (icon) icon.classList.remove('rotate-180');
        return;
    }

    const debtFilter = document.getElementById('debt-filter') ? document.getElementById('debt-filter').value : 'all';
    const debtData = window.getPlayerDebts(playerId);
    const items = debtFilter === 'all'
        ? debtData.debts
        : debtData.debts.filter(d => window.matchesDebtFilter(d, debtFilter));

    const rate = window.currentExchangeRate || 0;
    const rowsHtml = items.map(d => {
        const dStr = (d.date && d.date.includes('-'))
            ? new Date(d.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
            : 'Pendiente';
        const bsTxt = rate ? ` · ≈ ${(d.amount * rate).toFixed(2)} Bs` : '';
        const safeDebtId = String(d.id || '').replace(/'/g, "\\'");
        const sym = typeof window.getDebtCurrencySymbol === 'function' ? window.getDebtCurrencySymbol(d) : '$';
        const debtReps = typeof window.getPendingReportsForPlayer === 'function' ? window.getPendingReportsForPlayer(playerId, d.id) : [];
        const revBadge = debtReps.length > 0
            ? `<span class="ml-1.5 px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 text-[9px] font-black">⏳ En revisión</span>`
            : '';
        return `
            <div class="flex items-center justify-between gap-2 py-2 border-b border-slate-200/70 dark:border-slate-700/60 last:border-0">
                <div class="min-w-0">
                    <p class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">${d.desc}${revBadge}</p>
                    <p class="text-[10px] font-medium text-slate-400">${dStr}${bsTxt}</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="text-xs font-black text-red-600 dark:text-red-400">${sym}${d.amount.toFixed(2)}</span>
                    <button type="button" onclick="event.stopPropagation(); window.openReportPaymentModal('${playerId}', '${safeDebtId}')" class="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 hover:text-white text-emerald-700 dark:text-emerald-300 text-[10px] font-black transition" title="Reportar pago de esta deuda">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
            </div>`;
    }).join('');

    panel.innerHTML = `
        <div class="px-4 pb-4 pt-1 bg-slate-50/90 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800/80">
            <div class="divide-y divide-slate-200/70 dark:divide-slate-700/60">
                ${rowsHtml || '<p class="py-2 text-xs text-slate-400 italic">Sin detalle disponible</p>'}
            </div>
            <div class="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                <button type="button" onclick="event.stopPropagation(); window.openPlayerProfile('${playerId}')" class="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-black text-slate-700 dark:text-slate-200 transition flex items-center gap-1.5">
                    <i class="fas fa-user text-brand-500"></i> Ver Perfil 360
                </button>
                <button type="button" onclick="event.stopPropagation(); window.openReportPaymentModal('${playerId}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black transition shadow-sm flex items-center gap-1.5">
                    <i class="fas fa-paper-plane"></i> Reportar Pago
                </button>
            </div>
        </div>`;

    panel.classList.remove('hidden');
    if (icon) icon.classList.add('rotate-180');
};
window.renderFinances = function() {
    window._getFinanceCache();
    if (typeof window.renderFinancesTicker === 'function') window.renderFinancesTicker();
    if (typeof window.renderFinancesSolvencyBar === 'function') window.renderFinancesSolvencyBar();
    if (typeof window.renderFinancesFilterChips === 'function') window.renderFinancesFilterChips();

    let income = 0, expense = 0;
    const allFin = window.finances || [];
    for (let i = 0; i < allFin.length; i++) {
        const t = allFin[i];
        if (!t) continue;
        if (t.type === 'income') income += window.getValidCashAmount(t);
        else if (t.type === 'expense') expense += window.getValidCashAmount(t);
    }
    const balance = income - expense;
    const elB = document.getElementById('fin-balance'); if (elB) elB.textContent = `$${balance.toFixed(2)}`;
    const elI = document.getElementById('fin-income'); if (elI) elI.textContent = `+$${income.toFixed(2)}`;
    const elE = document.getElementById('fin-expense'); if (elE) elE.textContent = `-$${expense.toFixed(2)}`;
    const b_bs = document.getElementById('fin-balance-bs'), i_bs = document.getElementById('fin-income-bs'), e_bs = document.getElementById('fin-expense-bs');
    if (window.currentExchangeRate) {
        if (b_bs) b_bs.textContent = `≈ ${(balance * window.currentExchangeRate).toFixed(2)} Bs`;
        if (i_bs) i_bs.textContent = `≈ ${(income * window.currentExchangeRate).toFixed(2)} Bs`;
        if (e_bs) e_bs.textContent = `≈ ${(expense * window.currentExchangeRate).toFixed(2)} Bs`;
    } else {
        if (b_bs) b_bs.textContent = ''; if (i_bs) i_bs.textContent = ''; if (e_bs) e_bs.textContent = '';
    }

   const gcModal = document.getElementById('nisusGroupChargeModal');
    if (gcModal && !gcModal.classList.contains('hidden') && typeof window.renderMonthlyDues === 'function') window.renderMonthlyDues();

   const debtorsList = document.getElementById('debtors-list');
    if (debtorsList) {
        const debtFilter = document.getElementById('debt-filter') ? document.getElementById('debt-filter').value : 'all';
        const rows = [];
        const activePlayers = (window.players || [])
            .filter(p => p && !p.isStaff && (p.status === 'active' || !p.status))
            .sort((a, b) => (a?.name || '').localeCompare(b?.name || ''));

        for (let i = 0; i < activePlayers.length; i++) {
            const p = activePlayers[i];
            const debtData = window.getPlayerDebts(p.id);
            const filteredDebts = debtFilter === 'all'
                ? debtData.debts
                : debtData.debts.filter(d => window.matchesDebtFilter(d, debtFilter));
            const totalDebt = filteredDebts.reduce((sum, d) => sum + d.amount, 0);
            if (totalDebt <= 0.01) continue;

            const totalSym = typeof window.getDebtsListSymbol === 'function' ? window.getDebtsListSymbol(filteredDebts) : '$';
            const pendingReps = typeof window.getPendingReportsForPlayer === 'function' ? window.getPendingReportsForPlayer(p.id) : [];
            const pendingSum = pendingReps.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
            const revBadge = pendingReps.length > 0
                ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 mt-1 ml-1 rounded text-[8px] font-black uppercase tracking-widest border bg-sky-100 dark:bg-sky-900/35 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800 shadow-sm">⏳ EN REVISIÓN (${totalSym}${pendingSum.toFixed(2)})</span>`
                : '';

            const validName = (typeof p.name === 'string' && p.name.trim() !== '') ? p.name.trim() : '?';
            const ini = validName.charAt(0).toUpperCase();
            const img = p.image ? `<img src="${p.image}" loading="lazy" class="w-10 h-10 rounded-full object-cover shadow-sm">` : `<div class="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-600 font-black flex items-center justify-center shadow-sm">${ini}</div>`;
            const bsEquivalent = window.currentExchangeRate ? `<span class="text-[9px] text-slate-400 block mt-0.5">≈ ${(totalDebt * window.currentExchangeRate).toFixed(2)} Bs</span>` : '';
            const adminButtons = window.isAdmin
                ? `<div class="flex items-center gap-2 mt-1"><button onclick="event.stopPropagation(); window.sendDirectWhatsApp('${p.id}')" class="w-6 h-6 rounded bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 flex items-center justify-center transition shadow-sm" title="Enviar recordatorio"><i class="fab fa-whatsapp"></i></button><span class="text-[9px] text-brand-600 dark:text-brand-400 font-bold uppercase cursor-pointer px-2 py-1 bg-brand-50 rounded" onclick="event.stopPropagation(); window.openPaySpecific('${p.id}')">💰 Pagar</span></div>`
                : `<span class="text-[9px] font-bold text-slate-400 flex items-center gap-1 mt-0.5">Ver detalle <i id="debtor-chevron-${p.id}" class="fas fa-chevron-down text-[8px] transition-transform duration-200"></i></span>`;
            const mor = window.getMorosityStatus(p.id);
            const isMora = mor.status === 'mora';
            const statusBadge = isMora
                ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[8px] font-black uppercase tracking-widest border bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800 shadow-sm"><i class="fas fa-exclamation-triangle"></i> EN MORA</span>`
                : `<span class="inline-flex items-center gap-1 px-2 py-0.5 mt-1 rounded text-[8px] font-black uppercase tracking-widest border bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800 shadow-sm"><i class="fas fa-clock"></i> EN PLAZO</span>`;
            const amtColor = isMora ? 'text-red-500' : 'text-amber-500';
            rows.push(`<li class="border-b border-slate-100 dark:border-slate-800 last:border-0"><div onclick="window.toggleDebtorBreakdown('${p.id}')" class="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer"><div class="flex items-center gap-3 w-[60%]">${img}<div class="min-w-0"><p class="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">${validName}</p><div class="flex flex-wrap items-center">${statusBadge}${revBadge}</div></div></div><div class="text-right shrink-0 flex flex-col items-end gap-1"><p class="font-black text-lg leading-none ${amtColor}">${totalSym}${totalDebt.toFixed(2)}</p>${bsEquivalent}${adminButtons}</div></div>${window.isAdmin ? '' : `<div id="debtor-detail-${p.id}" class="hidden"></div>`}</li>`);
        }
        debtorsList.innerHTML = rows.length > 0 ? rows.join('') : '<li class="p-6 text-center text-sm text-slate-500 font-medium">No hay deudas en esta categoría</li>';
    }
    if (typeof window.renderTransactionsHistory === 'function') window.renderTransactionsHistory(false);

    if (window.currentFinTab === 'graficos') {
        requestAnimationFrame(() => {
            if (typeof window.renderCashflowChart === 'function') window.renderCashflowChart();
            if (typeof window.renderExpensesDonutChart === 'function') window.renderExpensesDonutChart();
        });
    }

    // Sincronización en segundo plano sin bloquear el render
    if (window.isAdmin && typeof window.syncPlayersDebtFields === 'function') {
        setTimeout(() => window.syncPlayersDebtFields(), 1500);
    }
};

window.txDisplayLimit = 35;
window.loadMoreTransactions = function() {
    window.txDisplayLimit += 40;
    window.renderTransactionsHistory(true);
};

window.renderTransactionsHistory = function(keepLimit = false) {
    const transList = document.getElementById('transactions-list');
    if (!transList) return;
    if (!keepLimit) window.txDisplayLimit = 35;

    const cache = window._getFinanceCache();
    const allTx = [...(window.finances || [])].filter(Boolean).sort((a, b) => (b?.date || '').localeCompare(a?.date || ''));

    const monthSel = document.getElementById('tx-month-filter');
    if (monthSel) {
        const curMonth = monthSel.value || 'all';
        const monthSet = new Set();
        for (let i = 0; i < allTx.length; i++) {
            const ym = (allTx[i].date || '').slice(0, 7);
            if (/^\d{4}-\d{2}$/.test(ym)) monthSet.add(ym);
        }
        const months = Array.from(monthSet).sort((a, b) => b.localeCompare(a));
        monthSel.innerHTML = '<option value="all">Todos los meses</option>' + months.map(ym => {
            const lbl = new Date(ym + '-15T12:00:00').toLocaleDateString('es-ES', { month: 'short', year: 'numeric' });
            return `<option value="${ym}">${lbl.charAt(0).toUpperCase() + lbl.slice(1)}</option>`;
        }).join('');
        monthSel.value = monthSet.has(curMonth) ? curMonth : 'all';
    }

    const q = (document.getElementById('tx-search')?.value || '').trim().toLowerCase();
    const typeF = document.getElementById('tx-type-filter')?.value || 'all';
    const monthF = document.getElementById('tx-month-filter')?.value || 'all';

    const filtered = [];
    let fInc = 0, fExp = 0;

    for (let i = 0; i < allTx.length; i++) {
        const t = allTx[i];
        if (monthF !== 'all' && (t.date || '').slice(0, 7) !== monthF) continue;
        const validAmt = window.getValidCashAmount(t);
        if (typeF === 'income' && !(t.type === 'income' && validAmt > 0)) continue;
        if (typeF === 'expense' && t.type !== 'expense') continue;
        if (typeF === 'pending' && t.isPaid !== false) continue;

        const p = t.playerId ? cache.playerMap.get(t.playerId) : null;
        const m = t.matchId ? cache.matchMap.get(t.matchId) : null;

        if (q) {
            const haystack = `${t.category || ''} ${t.description || ''} ${p?.name || ''} ${p?.alias || ''} ${m?.opponent || ''}`.toLowerCase();
            if (!haystack.includes(q)) continue;
        }

        if (t.type === 'income') fInc += validAmt;
        else if (t.type === 'expense') fExp += validAmt;
        filtered.push({ t, p, m, validAmt });
    }

    if (filtered.length === 0) {
        transList.innerHTML = '<tr><td colspan="3" class="px-6 py-8 text-center text-sm text-slate-500 font-medium">No se encontraron movimientos con estos filtros</td></tr>';
    } else {
        const visible = filtered.slice(0, window.txDisplayLimit);
        const delCls = window.isAdmin ? '' : 'force-hidden';
        const rows = [];

        for (let i = 0; i < visible.length; i++) {
            const { t, p, m, validAmt } = visible[i];
            const dateVal = t?.date && typeof t.date === 'string' && t.date.includes('-') ? t.date + 'T12:00:00' : new Date().toISOString();
            const dStr = new Date(dateVal).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
            let extra = '';
            if (m) extra = ` vs ${m.opponent || 'Rival desconocido'}`;
            if (p) extra += ` · ${p.name || 'Jugador desconocido'}`;

            let displayAmt = '', iconBadge = '';
            if (t?.type === 'expense') {
                displayAmt = `<p class="font-black text-red-600 dark:text-red-400">-$${(t?.amount || 0).toFixed(2)}</p>`;
                iconBadge = `<span class="w-9 h-9 rounded-lg flex items-center justify-center text-sm bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"><i class="fas fa-arrow-up"></i></span>`;
            } else if (t?.isPaid === false) {
                displayAmt = `<p class="font-black text-amber-500" title="Pendiente de Cobro">⏳ $${(t?.amount || 0).toFixed(2)}</p>`;
                iconBadge = `<span class="w-9 h-9 rounded-lg flex items-center justify-center text-sm bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"><i class="fas fa-clock"></i></span>`;
            } else if (validAmt === 0) {
                displayAmt = `<p class="font-black text-slate-400 line-through" title="Saldada (Ver Abono)">$${(t?.amount || 0).toFixed(2)}</p>`;
                iconBadge = `<span class="w-9 h-9 rounded-lg flex items-center justify-center text-sm bg-slate-100 dark:bg-slate-800 text-slate-400"><i class="fas fa-check"></i></span>`;
            } else {
                displayAmt = `<p class="font-black text-green-600 dark:text-green-400">+$${(t?.amount || 0).toFixed(2)}</p>`;
                iconBadge = `<span class="w-9 h-9 rounded-lg flex items-center justify-center text-sm bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"><i class="fas fa-arrow-down"></i></span>`;
            }

            const receiptBtn = (t?.type === 'income' && t?.playerId && validAmt > 0)
                ? `<button onclick="window.downloadReceiptFromTx('${t.id}')" class="text-brand-500 hover:text-brand-600 w-8 h-8 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/20 transition mr-1" title="Descargar Recibo"><i class="fas fa-file-invoice-dollar"></i></button>`
                : '';

            rows.push(`<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"><td class="px-6 py-4"><div class="flex items-center gap-3">${iconBadge}<div><p class="font-bold text-sm text-slate-800 dark:text-slate-200">${t?.category || 'Sin categoría'}</p><p class="text-[10px] text-slate-400">${t?.description || ''}${extra}</p></div></div></td><td class="px-6 py-4 text-right whitespace-nowrap">${displayAmt}<p class="text-[10px] text-slate-400">${dStr}</p></td><td class="px-6 py-4 text-right flex items-center justify-end">${receiptBtn}<button onclick="window.editTransaction('${t?.id}')" class="admin-only ${delCls} text-slate-400 hover:text-brand-500 w-8 h-8 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/20 transition mr-1" title="Editar"><i class="fas fa-edit"></i></button><button onclick="window.deleteTransaction('${t?.id}')" class="admin-only ${delCls} text-slate-400 hover:text-red-500 w-8 h-8 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition" title="Anular"><i class="fas fa-trash"></i></button></td></tr>`);
        }

        const remaining = filtered.length - visible.length;
        if (remaining > 0) {
            rows.push(`<tr><td colspan="3" class="px-6 py-4 text-center"><button type="button" onclick="window.loadMoreTransactions()" class="px-5 py-2.5 rounded-xl bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 text-xs font-black transition">Cargar más movimientos (quedan ${remaining})</button></td></tr>`);
        }

        transList.innerHTML = rows.join('');
    }

    const sumEl = document.getElementById('tx-filter-summary');
    if (sumEl) {
        const shown = Math.min(filtered.length, window.txDisplayLimit);
        sumEl.innerHTML = `<span>Mostrando ${shown} de ${filtered.length} mov.</span><div class="flex items-center gap-3"><span class="text-green-600 dark:text-green-400">+$${fInc.toFixed(2)}</span><span class="text-red-500">-$${fExp.toFixed(2)}</span><span class="text-slate-800 dark:text-white">Neto: $${(fInc - fExp).toFixed(2)}</span></div>`;
    }
};
window.openPaySpecific = function(playerId) {
    if (!window.isAdmin) return window.showToast('Solo los administradores pueden registrar cobros', true);
    const p = window.players.find(x => x.id === playerId); if (!p) return;
    document.getElementById('pay-spec-name').textContent = p.name;
    const list = document.getElementById('pay-spec-list'); const debts = window.getPlayerDebts(playerId);
    const totalSym = typeof window.getDebtsListSymbol === 'function' ? window.getDebtsListSymbol(debts.debts) : '$';
    list.innerHTML = '';
    if (debts.debts.length === 0) {
        list.innerHTML = '<p class="text-center text-sm text-slate-500 py-6">Sin deudas pendientes</p>';
    } else {
        debts.debts.forEach(d => {
            const sym = typeof window.getDebtCurrencySymbol === 'function' ? window.getDebtCurrencySymbol(d) : '$';
            const dStr = (d.date && d.date.includes('-')) ? new Date(d.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Saldo acumulado';
            list.innerHTML += `<div class="flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-3 rounded-xl mb-2 border border-slate-200 dark:border-slate-700"><div class="flex-1 min-w-0 pr-2"><p class="text-xs font-bold text-slate-700 dark:text-slate-300 truncate" title="${d.desc}">${d.desc}</p><p class="text-[10px] text-slate-400">${dStr}</p></div><div class="flex items-center gap-2 shrink-0"><span class="text-slate-400 font-bold text-xs">${sym}</span><input type="number" id="pay-amt-${d.id}" value="${d.amount.toFixed(2)}" max="${d.amount.toFixed(2)}" step="0.01" class="w-16 sm:w-20 py-1.5 px-2 text-right text-sm font-black text-red-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-lg outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"><button onclick="window.processSpecificPayment('${playerId}', '${d.id}', ${d.amount})" class="admin-only bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm">Abonar</button></div></div>`;
        });
    }
    document.getElementById('pay-spec-total').textContent = `${totalSym}${debts.total.toFixed(2)}`;
    document.getElementById('modalPaySpecific').classList.remove('hidden');
    window.updateAdminUI();
};
window.processSpecificPayment = function(playerId, debtId, maxAmount) {
const inputEl = document.getElementById(`pay-amt-${debtId}`); if (!inputEl) return;
let payAmount = parseFloat(inputEl.value);
if (isNaN(payAmount) || payAmount <= 0) return window.showToast('Ingresa un monto válido', true);
if (payAmount > maxAmount) { payAmount = maxAmount; inputEl.value = maxAmount.toFixed(2); }
window.paySpecificDebt(playerId, debtId, payAmount, maxAmount);
};
window.paySpecificDebt = async function(playerId, debtId, amount, maxAmount) {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const isFullPayment = Math.abs(maxAmount - amount) < 0.01;
    const finId = window.generateId();
    const tData = { id: finId, type: 'income', amount: Number(amount.toFixed(2)), date: new Date().toISOString().split('T')[0], category: 'Abono a Deuda (Jugador)', description: isFullPayment ? 'Pago total de deuda' : 'Abono parcial a deuda', playerId: playerId, specificDebtId: debtId };
    const batch = db.batch();
    batch.set(db.collection(window.financesPath).doc(finId), tData);

    if (isFullPayment) {
        if (debtId.startsWith('arb_')) {
            const parentId = debtId.slice(4);
            const arbTx = (window.finances || []).find(x => x && x.id === parentId);
            if (arbTx) batch.set(db.collection(window.financesPath).doc(parentId), { paidBy: [...new Set([...(arbTx.paidBy || []), playerId])] }, { merge: true });
        } else {
            batch.set(db.collection(window.financesPath).doc(debtId), { isPaid: true }, { merge: true });
        }
    }
    try {
        await batch.commit();
        window._lastPaidTx = tData;
        window.showToast(isFullPayment ? 'Deuda saldada' : 'Abono registrado exitosamente');
        window.openPaySpecific(playerId);
        window.renderFinances();
    } catch (e) {
        window.showToast('Error al registrar abono', true);
    }
};

window.forgiveSpecificDebt = function(playerId, debtId, amount) {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    window.showConfirm('¿Anular esta deuda permanentemente?', async () => {
        const batch = db.batch();
        try {
            if (debtId.startsWith('arb_')) {
                const parentId = debtId.slice(4);
                const arbTx = (window.finances || []).find(x => x && x.id === parentId);
                if (arbTx) batch.set(db.collection(window.financesPath).doc(parentId), { paidBy: [...new Set([...(arbTx.paidBy || []), playerId])] }, { merge: true });
            } else {
                const tx = (window.finances || []).find(x => x && x.id === debtId);
                if (tx) {
                    const abonos = (window.finances || []).filter(x => x && x.category === 'Abono a Deuda (Jugador)' && x.specificDebtId === debtId);
                    const abonado = abonos.reduce((s, x) => s + (parseFloat(x.amount) || 0), 0);
                    if (abonado > 0.01) {
                        batch.set(db.collection(window.financesPath).doc(debtId), { isPaid: true, amount: Number(abonado.toFixed(2)), description: `${tx.description || tx.category} (Resto condonado)` }, { merge: true });
                    } else {
                        batch.delete(db.collection(window.financesPath).doc(debtId));
                    }
                }
            }
            await batch.commit();
            window.showToast('Deuda anulada');
            window.openPaySpecific(playerId);
            window.renderFinances();
        } catch (e) {
            window.showToast('Error al anular', true);
        }
    });
};
window.closeReceiptPreview = function() {
    const modal = document.getElementById('nisusReceiptPreviewModal');
    if (modal) modal.classList.add('hidden');
};

window.downloadReceiptFromTx = function(txId) {
    const tx = (window.finances || []).find(t => t && t.id === txId) || window._lastPaidTx;
    if (!tx || !tx.playerId) return window.showToast('Solo aplica para cobros a jugadores', true);
    const p = (window.players || []).find(x => x && x.id === tx.playerId);
    if (!p) return;

    const dateVal = (tx.date && typeof tx.date === 'string' && tx.date.includes('-')) ? tx.date + 'T12:00:00' : new Date().toISOString();
    const dateStr = new Date(dateVal).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase();
    const amountNum = parseFloat(tx.amount) || 0;
    const refCode = String(tx.id || '00000000').substring(0, 8).toUpperCase();
    const bsLine = window.currentExchangeRate
        ? `<p style="font-size:11px; font-weight:700; color:#64748b; margin:4px 0 0;">≈ ${(amountNum * window.currentExchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs (Tasa ${window.currentExchangeRate.toFixed(2)})</p>`
        : '';

    const remDebt = typeof window.getPlayerDebts === 'function' ? window.getPlayerDebts(p.id).total : 0;
    const statusPill = remDebt <= 0.01
        ? `<span style="display:inline-block; background:#dcfce7; color:#15803d; border:1px solid #86efac; font-size:10px; font-weight:900; padding:4px 10px; border-radius:9999px; letter-spacing:0.08em; text-transform:uppercase;">✓ Cuenta Al Día</span>`
        : `<span style="display:inline-block; background:#fef3c7; color:#b45309; border:1px solid #fcd34d; font-size:10px; font-weight:900; padding:4px 10px; border-radius:9999px; letter-spacing:0.08em; text-transform:uppercase;">Saldo restante: $${remDebt.toFixed(2)}</span>`;

    let modal = document.getElementById('nisusReceiptPreviewModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'nisusReceiptPreviewModal';
        modal.className = 'hidden fixed inset-0 bg-slate-950/80 z-[95] flex items-center justify-center p-4 overflow-y-auto modal-animate';
        modal.onclick = (e) => { if (e.target === modal) window.closeReceiptPreview(); };
        modal.innerHTML = `
            <div class="w-full max-w-[420px] my-auto flex flex-col items-center gap-4">
                <div class="w-full flex items-center justify-between px-1">
                    <span class="text-xs font-black uppercase tracking-widest text-white/90 flex items-center gap-2">
                        <i class="fas fa-file-invoice-dollar text-emerald-400"></i> Vista Previa del Recibo
                    </span>
                    <button type="button" onclick="window.closeReceiptPreview()" class="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition" title="Cerrar">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div id="nisus-receipt-preview-slot" class="w-full flex justify-center"></div>
                <div class="w-full grid grid-cols-2 gap-3">
                    <button type="button" onclick="window.closeReceiptPreview()" class="py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs uppercase tracking-wider transition border border-white/15">
                        Cerrar
                    </button>
                    <button type="button" id="btn-confirm-download-receipt" class="py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-2">
                        <i class="fas fa-download"></i> Descargar PNG
                    </button>
                </div>
            </div>`;
        document.body.appendChild(modal);
    }

    const slot = document.getElementById('nisus-receipt-preview-slot');
    slot.innerHTML = `
        <div id="nisus-receipt-node" style="width:100%; max-width:400px; background:#ffffff; border-radius:24px; overflow:hidden; box-shadow:0 20px 45px rgba(15,23,42,0.35); border:1px solid #e2e8f0; font-family:inherit; color:#0f172a; box-sizing:border-box;">
            <div style="background:linear-gradient(145deg, #020617 0%, #082f49 60%, #0c4a6e 100%); padding:22px 24px 20px; position:relative; overflow:hidden;">
                <div style="position:absolute; top:0; left:0; right:0; height:4px; background:linear-gradient(90deg, #10b981, #38bdf8, #facc15);"></div>
                <div style="display:flex; align-items:center; justify-content:space-between; position:relative; z-index:2;">
                    <div style="display:flex; align-items:center; gap:12px;">
                        <div style="width:44px; height:44px; border-radius:9999px; background:#ffffff; padding:4px; display:flex; align-items:center; justify-content:center; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.3);">
                            <img src="escudo.png" style="width:100%; height:100%; object-fit:cover;" onerror="this.style.display='none'">
                        </div>
                        <div>
                            <p style="font-size:15px; font-weight:900; color:#ffffff; letter-spacing:0.06em; margin:0; line-height:1.1;">NISUS FC</p>
                            <p style="font-size:9px; font-weight:800; color:#7dd3fc; letter-spacing:0.2em; text-transform:uppercase; margin:3px 0 0;">TESORERÍA OFICIAL</p>
                        </div>
                    </div>
                    <div style="text-align:right;">
                        <span style="display:inline-block; background:rgba(16,185,129,0.2); border:1px solid rgba(52,211,153,0.5); color:#6ee7b7; font-size:9px; font-weight:900; padding:3px 9px; border-radius:9999px; letter-spacing:0.15em; text-transform:uppercase;">PAGADO</span>
                        <p style="font-size:9px; font-weight:700; color:#94a3b8; margin:5px 0 0; font-family:monospace;">REF: ${refCode}</p>
                    </div>
                </div>
            </div>

            <div style="padding:24px; position:relative;">
                <div style="position:absolute; top:52%; left:50%; transform:translate(-50%, -50%) rotate(-18deg); border:4px solid rgba(16,185,129,0.12); color:rgba(16,185,129,0.12); font-size:36px; font-weight:900; letter-spacing:0.2em; padding:4px 18px; border-radius:12px; pointer-events:none; user-select:none; white-space:nowrap;">PAGADO</div>

                <div style="text-align:center; padding:16px 14px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:16px; margin-bottom:18px; position:relative; z-index:2;">
                    <p style="font-size:9px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.2em; margin:0 0 6px;">MONTO RECIBIDO</p>
                    <p class="font-sport" style="font-size:44px; font-weight:900; color:#059669; margin:0; line-height:1; letter-spacing:0.01em;">$${amountNum.toFixed(2)}</p>
                    ${bsLine}
                </div>

                <div style="border-top:2px dashed #e2e8f0; border-bottom:2px dashed #e2e8f0; padding:14px 0; position:relative; z-index:2;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:10px;">
                        <span style="font-size:10px; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.1em;">JUGADOR</span>
                        <span style="font-size:13px; font-weight:900; color:#0f172a; text-align:right;">${p.name || 'Jugador'}${p.number ? ` (#${p.number})` : ''}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:10px;">
                        <span style="font-size:10px; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.1em;">CONCEPTO</span>
                        <span style="font-size:12px; font-weight:700; color:#334155; text-align:right; max-width:230px; line-height:1.35;">${tx.description || tx.category || 'Pago'}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px;">
                        <span style="font-size:10px; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.1em;">CATEGORÍA</span>
                        <span style="font-size:11px; font-weight:800; color:#0284c7; text-align:right;">${tx.category || 'Ingreso'}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                        <span style="font-size:10px; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.1em;">FECHA</span>
                        <span style="font-size:11px; font-weight:800; color:#334155; text-align:right;">${dateStr}</span>
                    </div>
                </div>

                <div style="display:flex; align-items:center; justify-content:space-between; margin-top:16px; position:relative; z-index:2;">
                    <p style="font-size:9px; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.12em; margin:0;">ESTADO DE CUENTA</p>
                    ${statusPill}
                </div>
            </div>

            <div style="background:#f1f5f9; padding:12px 20px; text-align:center; border-top:1px solid #e2e8f0;">
                <p style="font-size:8px; font-weight:900; color:#64748b; letter-spacing:0.22em; text-transform:uppercase; margin:0;">COMPROBANTE DIGITAL · NISUS FC</p>
            </div>
        </div>`;

    const btnDl = document.getElementById('btn-confirm-download-receipt');
    btnDl.disabled = false;
    btnDl.innerHTML = '<i class="fas fa-download"></i> Descargar PNG';
    btnDl.onclick = async function() {
        const node = document.getElementById('nisus-receipt-node');
        if (!node) return;
        btnDl.disabled = true;
        btnDl.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generando...';
        try {
            const imgs = Array.from(node.querySelectorAll('img'));
            await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; })));
            const cv = await html2canvas(node, { backgroundColor: null, scale: 3, useCORS: true, allowTaint: true });
            const res = await window.shareOrDownloadCanvas(cv, `Recibo_NISUS_${(p.name || 'Jugador').replace(/\s+/g, '_')}_${refCode}.png`, `Recibo NISUS FC · ${p.name || 'Jugador'}`);
            if (res !== 'cancelled') window.showToast(res === 'shared' ? 'Recibo compartido' : 'Recibo descargado');
        } catch (e) {
            window.showToast('Error al generar recibo', true);
        } finally {
            btnDl.disabled = false;
            btnDl.innerHTML = '<i class="fas fa-download"></i> Descargar PNG';
        }
    };

    modal.classList.remove('hidden');
};
window.renderMonthlyDues = function() {
const grid = document.getElementById('monthly-dues-grid'); if (!grid) return;
const monthInput = document.getElementById('dues-month'); if (monthInput && !monthInput.value) monthInput.value = new Date().toISOString().slice(0, 7);
const month = monthInput ? monthInput.value : new Date().toISOString().slice(0, 7);
const amountInput = document.getElementById('dues-amount'), amount = amountInput ? (parseFloat(amountInput.value) || 0) : 0;
const activePlayers = window.players.filter(p => !p.isStaff && (p.status === 'active' || !p.status)).sort((a,b) => (a.name||'').localeCompare(b.name||''));
grid.innerHTML = ''; if (activePlayers.length === 0) { grid.innerHTML = '<p class="col-span-full text-center text-sm text-slate-500 py-6">No hay jugadores en el plantel</p>'; return; }
activePlayers.forEach(p => {
const tx = window.finances.find(t => t.category === 'Cuota Mensual' && t.duesMonth === month && t.playerId === p.id), paid = tx && tx.isPaid;
const img = p.image ? `<img src="${p.image}" class="w-9 h-9 rounded-full object-cover">` : `<div class="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-600 font-black flex items-center justify-center text-xs">${(p.name || '?').charAt(0).toUpperCase()}</div>`;
let statusBadge;
if (paid) { statusBadge = '<span class="text-[10px] font-black text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded uppercase">Pagada</span>'; }
else if (tx) { statusBadge = '<span class="text-[10px] font-black text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded uppercase">Pendiente</span>'; }
else { statusBadge = `<label class="flex items-center gap-1.5 cursor-pointer bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded w-fit border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition"><input type="checkbox" class="dues-charge-cb rounded text-brand-600 w-3.5 h-3.5 cursor-pointer bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600" value="${p.id}" checked><span class="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">Cobrar</span></label>`; }
let actionBtn = '';
if (tx) {
let btnPagar = !paid ? `<button onclick="window.markDuesPaid('${tx.id}','${p.id}')" class="admin-only bg-green-500 hover:bg-green-600 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1 shadow-sm"><i class="fas fa-check"></i> Pagada</button>` : '';
actionBtn = `<div class="flex items-center justify-end gap-1.5">${btnPagar}<button onclick="window.deleteTransaction('${tx.id}')" class="admin-only bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 w-8 h-8 rounded-lg text-sm font-bold transition flex items-center justify-center border border-red-100 dark:border-red-800/30 shadow-sm" title="Anular cobro"><i class="fas fa-trash-alt"></i></button></div>`;
}
grid.innerHTML += `<div class="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800"><div class="flex items-center gap-2.5 min-w-0"><div class="shrink-0">${img}</div><div class="min-w-0"><p class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">${p.name}</p><div class="mt-0.5">${statusBadge}</div></div></div><div class="shrink-0">${actionBtn}</div></div>`;
});
const summaryEl = document.getElementById('dues-summary');
if (summaryEl) {
const charged = activePlayers.filter(p => window.finances.find(t => t.category === 'Cuota Mensual' && t.duesMonth === month && t.playerId === p.id)).length;
const paidCount = activePlayers.filter(p => { const t = window.finances.find(t => t.category === 'Cuota Mensual' && t.duesMonth === month && t.playerId === p.id); return t && t.isPaid; }).length;
summaryEl.textContent = `${paidCount}/${activePlayers.length} pagadas · ${charged} cobradas`;
}
};
window.switchGroupChargeTab = function(tab = 'mensual') {
    const pMensual = document.getElementById('gc-panel-mensual');
    const pCustom = document.getElementById('gc-panel-custom');
    const bMensual = document.getElementById('gc-tab-btn-mensual');
    const bCustom = document.getElementById('gc-tab-btn-custom');
    const activeCls = 'flex-1 py-2 px-3 rounded-xl text-xs font-black transition bg-indigo-600 text-white shadow-sm flex items-center justify-center gap-1.5';
    const idleCls = 'flex-1 py-2 px-3 rounded-xl text-xs font-bold transition text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5';

    if (tab === 'custom') {
        if (pMensual) pMensual.classList.add('hidden');
        if (pCustom) pCustom.classList.remove('hidden');
        if (bMensual) bMensual.className = idleCls;
        if (bCustom) bCustom.className = activeCls;
    } else {
        if (pCustom) pCustom.classList.add('hidden');
        if (pMensual) pMensual.classList.remove('hidden');
        if (bCustom) bCustom.className = idleCls;
        if (bMensual) bMensual.className = activeCls;
        if (typeof window.renderMonthlyDues === 'function') window.renderMonthlyDues();
    }
};

window.openGroupChargeModal = function(defaultTab = 'mensual') {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);

    let modal = document.getElementById('nisusGroupChargeModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'nisusGroupChargeModal';
        modal.className = 'hidden fixed inset-0 bg-slate-950/80 z-[95] flex items-center justify-center p-4 modal-animate';
        modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };
        modal.innerHTML = `
            <div class="bg-white dark:bg-darkcard w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col max-h-[92vh]">
                <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900 shrink-0">
                    <div>
                        <h3 class="font-black text-slate-900 dark:text-white text-base flex items-center gap-2"><i class="fas fa-users-cog text-indigo-500"></i> Cobro Grupal</h3>
                        <p class="text-[11px] text-slate-400 font-medium">Gestiona cuotas mensuales o cobros personalizados</p>
                    </div>
                    <button type="button" onclick="document.getElementById('nisusGroupChargeModal').classList.add('hidden')" class="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-500 hover:text-red-500 flex items-center justify-center"><i class="fas fa-times"></i></button>
                </div>

                <!-- Pestañas internas -->
                <div class="px-5 pt-4 pb-2 shrink-0">
                    <div class="flex gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
                        <button type="button" id="gc-tab-btn-mensual" onclick="window.switchGroupChargeTab('mensual')" class="flex-1 py-2 px-3 rounded-xl text-xs font-black transition bg-indigo-600 text-white shadow-sm flex items-center justify-center gap-1.5">
                            <i class="fas fa-calendar-check"></i> Cuotas Mensuales
                        </button>
                        <button type="button" id="gc-tab-btn-custom" onclick="window.switchGroupChargeTab('custom')" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5">
                            <i class="fas fa-sliders-h"></i> Personalizado
                        </button>
                    </div>
                </div>

                <!-- PANEL 1: CUOTAS MENSUALES -->
                <div id="gc-panel-mensual" class="p-5 pt-3 space-y-4 overflow-y-auto custom-scroll">
                    <div class="bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            <div>
                                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Mes</label>
                                <input type="month" id="dues-month" class="input-premium py-2 text-xs w-full" onchange="window.renderMonthlyDues()">
                            </div>
                            <div>
                                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Cuota $</label>
                                <input type="number" step="0.01" min="0" id="dues-amount" placeholder="0.00" class="input-premium py-2 text-xs font-black w-full" onchange="window.renderMonthlyDues()">
                            </div>
                            <div class="col-span-2 sm:col-span-1">
                                <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Límite ($→€)</label>
                                <div class="flex gap-1.5">
                                    <input type="date" id="dues-due-date" class="input-premium py-2 text-xs flex-1 min-w-0">
                                    <button type="button" onclick="window.updateMonthlyDuesDeadline()" class="bg-slate-200 dark:bg-slate-800 hover:bg-brand-100 dark:hover:bg-brand-900/40 text-slate-700 dark:text-slate-200 px-2.5 py-2 rounded-xl text-xs font-bold transition shadow-sm shrink-0" title="Guardar fecha límite"><i class="fas fa-save"></i></button>
                                </div>
                            </div>
                        </div>
                        <button type="button" onclick="window.chargeMonthlyDues()" class="w-full bg-brand-600 hover:bg-brand-700 text-white py-2.5 px-4 rounded-xl font-black transition flex items-center justify-center gap-2 shadow-sm text-xs uppercase tracking-wider">
                            <i class="fas fa-bolt"></i> Generar a Seleccionados
                        </button>
                    </div>

                    <div id="monthly-dues-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5"></div>
                    <div id="dues-summary" class="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400"></div>
                </div>

                <!-- PANEL 2: COBRO GRUPAL PERSONALIZADO -->
                <form id="gc-panel-custom" onsubmit="window.submitGroupCharge(event)" class="hidden p-5 pt-3 space-y-4 overflow-y-auto custom-scroll">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Categoría *</label>
                            <select id="gc-category" class="input-premium py-2.5 text-xs font-bold">
                                <option value="Cobro Manual">Cobro Manual</option>
                                <option value="Inscripción">Inscripción</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Tasa de Cobro *</label>
                            <select id="gc-rate-mode" onchange="window.updateGroupChargeSummary()" class="input-premium py-2.5 text-xs font-bold">
                                <option value="eur">BCV Euro (€)</option>
                                <option value="usd">BCV Dólar ($)</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Concepto / Descripción *</label>
                        <input type="text" id="gc-desc" required class="input-premium py-2.5 text-sm" placeholder="Ej. Inscripción Torneo, Uniforme, Alquiler Cancha...">
                    </div>
                    <div class="grid grid-cols-3 gap-3">
                        <div>
                            <label id="gc-amount-lbl" class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Monto (€) *</label>
                            <input type="number" step="0.01" min="0.01" id="gc-amount" oninput="window.updateGroupChargeSummary()" required placeholder="0.00" class="input-premium py-2.5 font-black text-base">
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Fecha *</label>
                            <input type="date" id="gc-date" required class="input-premium py-2.5 text-xs px-2">
                        </div>
                        <div>
                            <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Límite (Opc.)</label>
                            <input type="date" id="gc-due-date" class="input-premium py-2.5 text-xs px-2">
                        </div>
                    </div>
                    <div>
                        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <label class="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Jugadores a Cobrar</label>
                            <div class="flex items-center gap-1">
                                <button type="button" onclick="window.selectGroupChargePlayers('all')" class="px-2 py-1 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-[10px] font-black">Todos</button>
                                <button type="button" onclick="window.selectGroupChargePlayers('f11')" class="px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-[10px] font-black">F11</button>
                                <button type="button" onclick="window.selectGroupChargePlayers('f7')" class="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-black">F7</button>
                                <button type="button" onclick="window.selectGroupChargePlayers('none')" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-black">Ninguno</button>
                            </div>
                        </div>
                        <div id="gc-players-list" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto custom-scroll p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700"></div>
                        <p id="gc-summary" class="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mt-2"></p>
                    </div>
                    <div class="flex gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button type="button" onclick="document.getElementById('nisusGroupChargeModal').classList.add('hidden')" class="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs">Cancelar</button>
                        <button type="submit" id="btn-submit-gc" class="flex-1 py-3 rounded-xl font-black text-white bg-indigo-600 hover:bg-indigo-700 text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-1.5"><i class="fas fa-bolt"></i> Generar Cobros</button>
                    </div>
                </form>
            </div>`;
        document.body.appendChild(modal);
    }

    const customForm = document.getElementById('gc-panel-custom');
    if (customForm) customForm.reset();
    document.getElementById('gc-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('gc-rate-mode').value = 'eur';

    const listEl = document.getElementById('gc-players-list');
    const activePlayers = (window.players || [])
        .filter(p => p && !p.isStaff && (p.status === 'active' || !p.status))
        .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    listEl.innerHTML = activePlayers.length === 0
        ? '<p class="col-span-full text-xs text-slate-400 italic text-center py-4">No hay jugadores activos</p>'
        : activePlayers.map(p => `
            <label class="flex items-center gap-2.5 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 cursor-pointer hover:border-indigo-300 transition">
                <input type="checkbox" class="gc-player-cb rounded text-indigo-600 w-4 h-4 shrink-0" value="${p.id}" data-f11="${p.availableF11 ? '1' : '0'}" data-f7="${p.availableF7 ? '1' : '0'}" checked onchange="window.updateGroupChargeSummary()">
                <span class="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">${p.number ? '#' + p.number + ' ' : ''}${p.name}</span>
            </label>`).join('');

    window.updateGroupChargeSummary();
    window.switchGroupChargeTab(defaultTab);
    modal.classList.remove('hidden');
};

window.selectGroupChargePlayers = function(mode) {
    document.querySelectorAll('.gc-player-cb').forEach(cb => {
        if (mode === 'all') cb.checked = true;
        else if (mode === 'none') cb.checked = false;
        else if (mode === 'f11') cb.checked = cb.dataset.f11 === '1';
        else if (mode === 'f7') cb.checked = cb.dataset.f7 === '1';
    });
    window.updateGroupChargeSummary();
};

window.updateGroupChargeSummary = function() {
    const rateMode = document.getElementById('gc-rate-mode')?.value || 'eur';
    const sym = rateMode === 'eur' ? '€' : '$';
    const lbl = document.getElementById('gc-amount-lbl');
    if (lbl) lbl.textContent = `Monto (${sym}) *`;

    const checked = document.querySelectorAll('.gc-player-cb:checked').length;
    const amt = parseFloat(document.getElementById('gc-amount')?.value) || 0;
    const sumEl = document.getElementById('gc-summary');
    if (sumEl) {
        sumEl.textContent = checked > 0
            ? `${checked} ${checked === 1 ? 'jugador seleccionado' : 'jugadores seleccionados'}${amt > 0 ? ` · Total a generar: ${sym}${(checked * amt).toFixed(2)}` : ''}`
            : 'Selecciona al menos un jugador';
    }
};

window.submitGroupCharge = async function(e) {
    e.preventDefault();
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);

    const category = document.getElementById('gc-category').value || 'Cobro Manual';
    const rateMode = document.getElementById('gc-rate-mode').value || 'eur';
    const description = document.getElementById('gc-desc').value.trim();
    const amount = parseFloat(document.getElementById('gc-amount').value);
    const date = document.getElementById('gc-date').value;
    const dueDate = document.getElementById('gc-due-date')?.value || '';

    if (!description) return window.showToast('Escribe el concepto del cobro', true);
    if (isNaN(amount) || amount <= 0) return window.showToast('Ingresa un monto válido', true);

    const selectedIds = Array.from(document.querySelectorAll('.gc-player-cb:checked')).map(cb => cb.value);
    if (selectedIds.length === 0) return window.showToast('Selecciona al menos un jugador', true);

    const btn = document.getElementById('btn-submit-gc');
    if (btn) { btn.disabled = true; btn.textContent = 'Generando...'; }

    const batch = db.batch();
    selectedIds.forEach(pid => {
        const p = (window.players || []).find(x => x && x.id === pid);
        const finId = window.generateId();
        batch.set(db.collection(window.financesPath).doc(finId), {
            id: finId,
            type: 'income',
            amount: Number(amount.toFixed(2)),
            date,
            dueDate,
            rateMode,
            category,
            description,
            matchId: null,
            playerId: pid,
            isPaid: false
        });
        if (p) {
            batch.set(db.collection(window.playersPath).doc(pid), {
                debtAmount: Number(((parseFloat(p.debtAmount) || 0) + amount).toFixed(2)),
                isPaidUp: false
            }, { merge: true });
        }
    });

    try {
        await batch.commit();
        document.getElementById('nisusGroupChargeModal').classList.add('hidden');
        window.showToast(`Cobro grupal generado para ${selectedIds.length} jugador(es)`);
    } catch (err) {
        window.showToast('Error al generar cobro grupal', true);
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-bolt"></i> Generar Cobros'; }
    }
};
window.chargeMonthlyDues = async function() {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const month = document.getElementById('dues-month').value, amount = parseFloat(document.getElementById('dues-amount').value);
    const dueDate = document.getElementById('dues-due-date')?.value || '';
    if (!month) return window.showToast('Selecciona un mes', true); if (!amount || amount <= 0) return window.showToast('Ingresa un monto válido', true);
    const checkboxes = document.querySelectorAll('.dues-charge-cb:checked'); if (checkboxes.length === 0) return window.showToast('Selecciona al menos un jugador para cobrar', true);
    const toChargeIds = Array.from(checkboxes).map(cb => cb.value), toCharge = window.players.filter(p => toChargeIds.includes(p.id));
    const batch = db.batch(), dateStr = month + '-01';
    toCharge.forEach(p => {
        const id = window.generateId();
        batch.set(db.collection(window.financesPath).doc(id), { id, type: 'income', amount, date: dateStr, dueDate, rateMode: 'usd', category: 'Cuota Mensual', description: 'Cuota mensual ' + month, playerId: p.id, duesMonth: month, isPaid: false });
        batch.set(db.collection(window.playersPath).doc(p.id), { debtAmount: (p.debtAmount || 0) + amount, isPaidUp: false }, { merge: true });
    });
    try { await batch.commit(); window.showToast(`Cuotas generadas para ${toCharge.length} jugador(es)`); } catch(e) { window.showToast('Error al cobrar', true); }
};

window.updateMonthlyDuesDeadline = async function() {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const month = document.getElementById('dues-month')?.value;
    const dueDate = document.getElementById('dues-due-date')?.value || '';
    if (!month || !dueDate) return window.showToast('Selecciona el mes y la fecha límite', true);
    const targets = (window.finances || []).filter(t => t && t.category === 'Cuota Mensual' && t.duesMonth === month);
    if (targets.length === 0) return window.showToast('No hay cuotas generadas para ese mes todavía', true);
    const batch = db.batch();
    targets.forEach(t => batch.set(db.collection(window.financesPath).doc(t.id), { dueDate, rateMode: 'usd' }, { merge: true }));
    try {
        await batch.commit();
        window.showToast(`Fecha límite actualizada (${dueDate}) para ${targets.length} cuota(s)`);
    } catch (e) {
        window.showToast('Error al actualizar fecha límite', true);
    }
};
window.markDuesPaid = async function(txId, playerId) {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const tx = (window.finances || []).find(t => t && t.id === txId);
    if (!tx) return;
    const abonos = (window.finances || []).filter(x => x && x.category === 'Abono a Deuda (Jugador)' && x.specificDebtId === txId);
    const abonado = abonos.reduce((s, x) => s + (parseFloat(x.amount) || 0), 0);
    const batch = db.batch();
    if (abonado > 0.01) {
        const rest = Math.max(0, (parseFloat(tx.amount) || 0) - abonado);
        if (rest > 0.01) {
            const finId = window.generateId();
            batch.set(db.collection(window.financesPath).doc(finId), {
                id: finId, type: 'income', amount: Number(rest.toFixed(2)), date: new Date().toISOString().split('T')[0], category: 'Abono a Deuda (Jugador)', description: `Saldo cuota mensual ${tx.duesMonth || ''}`.trim(), playerId, specificDebtId: txId
            });
        }
    }
    batch.set(db.collection(window.financesPath).doc(txId), { isPaid: true }, { merge: true });
    try {
        await batch.commit();
        window.showToast('Cuota marcada como pagada');
    } catch (e) {
        window.showToast('Error', true);
    }
};
window.cashflowChartsMap = {};
window.renderCashflowChart = function() {
    if (typeof Chart === 'undefined') { setTimeout(window.renderCashflowChart, 300); return; }
    const targets = [
        { id: 'cashflow-chart-fin',  sec: 'finances' }
    ].filter(t => {
        const secEl = document.getElementById(t.sec);
        return secEl && !secEl.classList.contains('hidden') && document.getElementById(t.id);
    });
    if (targets.length === 0) return;

    const now = new Date();
    const labels = [], ymIndex = new Map(), incomeData = [0, 0, 0, 0, 0, 0], expenseData = [0, 0, 0, 0, 0, 0];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const ym = d.toISOString().slice(0, 7);
        const monthLabel = d.toLocaleDateString('es-ES', { month: 'short' });
        ymIndex.set(ym, labels.length);
        labels.push(monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1));
    }

    const allFin = window.finances || [];
    for (let i = 0; i < allFin.length; i++) {
        const t = allFin[i];
        if (!t || !t.date) continue;
        const idx = ymIndex.get(t.date.slice(0, 7));
        if (idx === undefined) continue;
        if (t.type === 'income') incomeData[idx] += window.getValidCashAmount(t);
        else if (t.type === 'expense') expenseData[idx] += window.getValidCashAmount(t);
    }

    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#94a3b8' : '#64748b', gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
    const chartConfig = {
        type: 'bar',
        data: { labels, datasets: [{ label: 'Ingresos reales', data: incomeData, backgroundColor: '#22c55e', borderRadius: 6 }, { label: 'Egresos', data: expenseData, backgroundColor: '#ef4444', borderRadius: 6 }] },
        options: { animation: { duration: 200 }, responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: textColor, font: { size: 10, weight: 'bold' } } } }, scales: { y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } }, x: { grid: { display: false }, ticks: { color: textColor } } } }
    };

    targets.forEach(({ id }) => {
        if (window.cashflowChartsMap[id]) window.cashflowChartsMap[id].destroy();
        window.cashflowChartsMap[id] = new Chart(document.getElementById(id), chartConfig);
    });
};

window.donutChartsMap = {};
window.renderExpensesDonutChart = function() {
    if (typeof Chart === 'undefined') { setTimeout(window.renderExpensesDonutChart, 300); return; }
    const targets = [
        { id: 'expenses-donut-chart-fin',  sec: 'finances' }
    ].filter(t => {
        const secEl = document.getElementById(t.sec);
        return secEl && !secEl.classList.contains('hidden') && document.getElementById(t.id);
    });
    if (targets.length === 0) return;

    const expenseCategories = {};
    const allFin = window.finances || [];
    for (let i = 0; i < allFin.length; i++) {
        const t = allFin[i];
        if (t && t.type === 'expense') {
            const amt = window.getValidCashAmount(t);
            if (amt > 0) expenseCategories[t.category] = (expenseCategories[t.category] || 0) + amt;
        }
    }

    const labels = Object.keys(expenseCategories), data = Object.values(expenseCategories);
    const bgColors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'];
    const isDark = document.documentElement.classList.contains('dark'), textColor = isDark ? '#94a3b8' : '#64748b';
    const chartConfig = {
        type: 'doughnut',
        data: { labels: labels.length ? labels : ['Sin egresos registrados'], datasets: [{ data: data.length ? data : [1], backgroundColor: data.length ? bgColors : [isDark ? '#334155' : '#e2e8f0'], borderWidth: 0, hoverOffset: 6 }] },
        options: { animation: { duration: 200 }, responsive: true, maintainAspectRatio: false, cutout: '75%', plugins: { legend: { position: 'bottom', labels: { color: textColor, font: { size: 10, weight: 'bold' }, boxWidth: 12 } } } }
    };

    targets.forEach(({ id }) => {
        if (window.donutChartsMap[id]) window.donutChartsMap[id].destroy();
        window.donutChartsMap[id] = new Chart(document.getElementById(id), chartConfig);
    });
};
window.matchesStatusFilter = 'all';
window.setMatchesStatusFilter = function(status) {
    window.matchesStatusFilter = status;
    window.renderMatches();
};
window.clearMatchesFilters = function() {
    window.matchesStatusFilter = 'all';
    const inp = document.getElementById('matches-search');
    if (inp) inp.value = '';
    window.renderMatches();
};

window.renderMatches = function() {
    if (typeof window.renderMatchesTicker === 'function') window.renderMatchesTicker();
    const grid = document.getElementById('matches-grid'); if (!grid) return;

    // Inyectar barra de búsqueda y chips una sola vez (sin perder el foco al escribir)
    let filterBar = document.getElementById('matches-filter-bar');
    if (!filterBar && grid.parentNode) {
        filterBar = document.createElement('div');
        filterBar.id = 'matches-filter-bar';
        filterBar.className = 'mb-5 space-y-3';
        filterBar.innerHTML = `
            <div class="relative">
                <i class="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none"></i>
                <input type="text" id="matches-search" oninput="window.renderMatches()" placeholder="Buscar rival, torneo o jornada..." class="public-filter input-premium !pl-10 py-2.5 text-xs sm:text-sm w-full">
            </div>
            <div id="matches-status-chips" class="flex items-center gap-1.5 overflow-x-auto pb-1"></div>
        `;
        grid.parentNode.insertBefore(filterBar, grid);
    }

    let baseList = (window.matches || []).filter(m => m && m.status !== 'archived');
    if (window.currentFilter !== 'all') baseList = baseList.filter(m => m.modality === window.currentFilter);
    if (window.currentSeason !== 'all') baseList = baseList.filter(m => m.season === window.currentSeason);

    const q = (document.getElementById('matches-search')?.value || '').trim().toLowerCase();
    if (q) {
        baseList = baseList.filter(m => {
            const hay = `${m.opponent || ''} ${m.tournament || ''} ${m.matchday || ''} ${m.location || ''}`.toLowerCase();
            return hay.includes(q);
        });
    }

    const getOutcome = (m) => {
        if (m.status === 'pending') return 'pending';
        if (m.status === 'forfait') return 'win';
        if (m.status === 'finished') {
            const us = parseInt(m.goalsUs) || 0, th = parseInt(m.goalsThem) || 0;
            if (us > th) return 'win';
            if (us < th) return 'loss';
            return 'draw';
        }
        return 'other';
    };

    const counts = { all: baseList.length, pending: 0, win: 0, draw: 0, loss: 0 };
    baseList.forEach(m => {
        const oc = getOutcome(m);
        if (counts[oc] !== undefined) counts[oc]++;
    });

    const chipsEl = document.getElementById('matches-status-chips');
    if (chipsEl) {
        const cur = window.matchesStatusFilter || 'all';
        const opts = [
            { val: 'all',     lbl: 'Todos',     icon: 'fa-layer-group',  activeCls: 'bg-brand-600 text-white border-brand-500 shadow-sm' },
            { val: 'pending', lbl: 'Por Jugar', icon: 'fa-clock',        activeCls: 'bg-sky-600 text-white border-sky-500 shadow-sm' },
            { val: 'win',     lbl: 'Victorias', icon: 'fa-check-circle', activeCls: 'bg-emerald-600 text-white border-emerald-500 shadow-sm' },
            { val: 'draw',    lbl: 'Empates',   icon: 'fa-equals',       activeCls: 'bg-amber-500 text-white border-amber-400 shadow-sm' },
            { val: 'loss',    lbl: 'Derrotas',  icon: 'fa-times-circle', activeCls: 'bg-red-500 text-white border-red-400 shadow-sm' }
        ];
        const idleCls = 'bg-white/65 dark:bg-slate-800/65 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800';

        chipsEl.innerHTML = opts.map(o => {
            const isAct = cur === o.val;
            const badgeCls = isAct ? 'bg-white/25 text-white' : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300';
            return `
                <button type="button" onclick="window.setMatchesStatusFilter('${o.val}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-black whitespace-nowrap shrink-0 transition ${isAct ? o.activeCls : idleCls}">
                    <i class="fas ${o.icon} text-[10px]"></i>
                    <span>${o.lbl}</span>
                    <span class="px-1.5 rounded-full text-[9px] font-black ${badgeCls}">${counts[o.val]}</span>
                </button>`;
        }).join('');
    }

    let list = window.matchesStatusFilter === 'all'
        ? baseList
        : baseList.filter(m => getOutcome(m) === window.matchesStatusFilter);
    list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    grid.innerHTML = '';
    if (list.length === 0) {
        const hasFilters = Boolean(q) || window.matchesStatusFilter !== 'all';
        grid.innerHTML = `
            <div class="col-span-full text-center py-10 px-4 text-slate-500 bg-white dark:bg-darkcard rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <p class="text-sm font-bold">${hasFilters ? 'No se encontraron partidos con estos filtros' : 'No hay partidos registrados'}</p>
                ${hasFilters ? '<button type="button" onclick="window.clearMatchesFilters()" class="px-4 py-2 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-xs font-black hover:bg-brand-100 transition">Limpiar filtros</button>' : ''}
            </div>`;
        return;
    }

    list.forEach(m => {
        const tStr = typeof window.formatMatchTime === 'function' ? window.formatMatchTime(m.time) : (m.time || '');
        const dStr = m.date ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Por definir';
        const isF11 = m.modality === 'f11';

        const modBadge = `<span class="text-[9px] font-black px-2 py-0.5 rounded-md ${isF11 ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'}">F${isF11 ? 11 : 7}</span>`;
        const tourneyTxt = [m.tournament || 'Amistoso', m.matchday ? `J${m.matchday}` : '', m.season ? `T.${m.season}` : ''].filter(Boolean).join(' · ');

        let topBar = 'from-brand-500 to-sky-400';
        let statusPill = `<span class="inline-flex items-center gap-1 bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 border border-sky-200/80 dark:border-sky-800/50 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full"><i class="far fa-clock"></i> Por Jugar</span>`;
        let scoreBoxCls = 'bg-slate-50/90 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800';
        let scor = `<div class="px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-sport text-2xl font-black italic tracking-wider">VS</div>`;
        let isFinished = false;

        if (m.status === 'forfait') {
            isFinished = true;
            topBar = 'from-purple-500 to-emerald-500';
            statusPill = `<span class="inline-flex items-center gap-1 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border border-purple-200/80 dark:border-purple-800/50 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full"><i class="fas fa-gavel"></i> Forfait</span>`;
            scoreBoxCls = 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/40';
            scor = `<div class="flex items-center gap-2.5"><span class="font-sport text-5xl font-black text-emerald-500 leading-none">3</span><span class="text-slate-300 dark:text-slate-700 font-black text-xl">-</span><span class="font-sport text-5xl font-black text-slate-400 leading-none">0</span></div>`;
        } else if (m.status === 'finished') {
            isFinished = true;
            const usI = parseInt(m.goalsUs) || 0, thI = parseInt(m.goalsThem) || 0;
            let usCol = 'text-amber-500';
            if (usI > thI) {
                usCol = 'text-emerald-500';
                topBar = 'from-emerald-500 to-green-400';
                statusPill = `<span class="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/50 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full"><i class="fas fa-check-circle"></i> Victoria</span>`;
                scoreBoxCls = 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/70 dark:border-emerald-900/40';
            } else if (usI < thI) {
                usCol = 'text-red-500';
                topBar = 'from-red-500 to-rose-400';
                statusPill = `<span class="inline-flex items-center gap-1 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200/80 dark:border-red-800/50 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full"><i class="fas fa-times-circle"></i> Derrota</span>`;
                scoreBoxCls = 'bg-red-50/50 dark:bg-red-950/20 border-red-200/70 dark:border-red-900/40';
            } else {
                topBar = 'from-amber-400 to-orange-400';
                statusPill = `<span class="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/50 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full"><i class="fas fa-equals"></i> Empate</span>`;
                scoreBoxCls = 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-900/40';
            }
            scor = `<div class="flex items-center gap-2.5"><span class="font-sport text-5xl font-black ${usCol} leading-none">${usI}</span><span class="text-slate-300 dark:text-slate-700 font-black text-xl">-</span><span class="font-sport text-5xl font-black text-slate-800 dark:text-slate-200 leading-none">${thI}</span></div>`;
        }

        let scorersHtml = '';
        if (m.events && m.events.length > 0 && m.status !== 'forfait') {
            const g = m.events.filter(e => ['goals', 'penalty', 'freekick'].includes(e.type));
            if (g.length > 0) {
                const names = g.map(x => {
                    const p = (window.players || []).find(y => y.id === x.playerId);
                    const nm = p ? (p.showAlias && p.alias ? p.alias : (p.name || '').split(' ')[0]) : '?';
                    return nm + (x.type === 'penalty' ? ' (P)' : x.type === 'freekick' ? ' (TL)' : '');
                }).join(', ');
                scorersHtml = `<p class="text-[11px] font-bold text-slate-600 dark:text-slate-300 text-center leading-snug"><i class="fas fa-futbol text-emerald-500 mr-1.5"></i>${names}</p>`;
            }
        }

        let mvpHtml = '';
        if (m.status === 'finished' && m.mvp) {
            const p = (window.players || []).find(x => x.id === m.mvp);
            if (p) {
                const mvpNm = p.showAlias && p.alias ? p.alias : (p.name || '').split(' ')[0];
                mvpHtml = `<span class="inline-flex items-center gap-1.5 text-[10px] font-black tracking-wider uppercase text-amber-700 dark:text-amber-400 bg-amber-100/80 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800/50 px-3 py-1 rounded-full"><i class="fas fa-star text-amber-500"></i>MVP: ${mvpNm}</span>`;
            }
        }

        const extraInfo = (scorersHtml || mvpHtml)
            ? `<div class="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-col items-center gap-2">${scorersHtml}${mvpHtml}</div>`
            : '';

        let loc = '';
        if (m.location) {
            loc = m.location.startsWith('http')
                ? `<a href="${m.location}" target="_blank" onclick="event.stopPropagation()" class="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 hover:underline text-[10px] font-bold"><i class="fas fa-map-marker-alt"></i> Mapa</a>`
                : `<span class="inline-flex items-center gap-1 text-slate-400 text-[10px] font-bold truncate max-w-[160px]"><i class="fas fa-map-marker-alt"></i> ${m.location}</span>`;
        }

        let nS = '#ffffff', nA = '#0284c7', nSh = '#111827', nSo = '#111827', nAc2 = '#111827';
        if (m.kit === 'black') { nS = '#050505'; nA = '#050505'; nAc2 = null; nSh = '#050505'; nSo = '#050505'; }
        const kitLbl = m.kit === 'black' ? 'Negra' : 'B/A';

        const actionsHtml = isFinished
            ? `<div class="grid grid-cols-2 gap-2 mt-4">
                <button onclick="window.exportMatchResult('${m.id}')" class="py-2.5 bg-brand-50 dark:bg-brand-900/25 text-brand-700 dark:text-brand-300 hover:bg-brand-100 dark:hover:bg-brand-900/40 rounded-xl text-xs font-bold transition flex justify-center items-center gap-1.5 border border-brand-200/70 dark:border-brand-800/50"><i class="fas fa-share-alt"></i> Compartir</button>
                <button onclick="window.editMatch('${m.id}')" class="py-2.5 bg-slate-100 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition flex justify-center items-center gap-1.5"><i class="fas fa-list-ul"></i> Detalles</button>
               </div>`
            : `<button onclick="window.editMatch('${m.id}')" class="mt-4 w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition flex justify-center items-center gap-2 shadow-sm"><i class="fas fa-clipboard-list"></i> Abrir Pizarra y Detalles</button>`;

        grid.innerHTML += `
        <div class="bg-white dark:bg-darkcard rounded-2xl shadow-soft dark:shadow-soft-dark border border-slate-200 dark:border-slate-800 p-5 pt-6 flex flex-col relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg">
            <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${topBar}"></div>

            <div class="flex justify-between items-start gap-2 mb-3.5">
                <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        ${statusPill}
                        ${modBadge}
                    </div>
                    <p class="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1.5 truncate"><i class="fas fa-trophy text-amber-500/80 mr-1"></i>${tourneyTxt}</p>
                </div>
                <div class="admin-only flex gap-1.5 shrink-0">
                    <button onclick="window.editMatch('${m.id}')" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-brand-500 hover:bg-brand-50 hover:text-brand-600 transition"><i class="fas fa-edit text-xs"></i></button>
                    <button onclick="window.deleteMatch('${m.id}')" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-red-400 hover:bg-red-50 hover:text-red-500 transition"><i class="fas fa-trash text-xs"></i></button>
                </div>
            </div>

            <div onclick="if(!event.target.closest('a,button')) window.editMatch('${m.id}')" title="Ver detalles y pizarra del partido" class="nisus-match-scoreboard rounded-2xl border p-4 flex-1 flex flex-col justify-center ${scoreBoxCls}">
                <div class="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mb-4">
                    <span class="text-[11px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">${dStr}</span>
                    ${tStr ? `<span class="text-[10px] font-black text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/30 px-2 py-0.5 rounded-md"><i class="far fa-clock mr-1"></i>${tStr}</span>` : ''}
                    ${loc}
                </div>

                <div class="flex items-center justify-between gap-2 w-full">
                    <div class="flex flex-col items-center w-[34%]">
                        <div class="w-11 h-14 mb-1.5">${window.generateKitSVG(nS, nA, nSh, nSo, nAc2)}</div>
                        <p class="font-black text-slate-900 dark:text-white text-[11px] uppercase tracking-wider">NISUS FC</p>
                        <span class="text-[9px] font-bold text-slate-400 mt-0.5">${kitLbl}</span>
                    </div>
                    <div class="w-[32%] flex justify-center">${scor}</div>
                    <div class="flex flex-col items-center w-[34%]">
                        <div class="w-11 h-14 mb-1.5">${window.generateKitSVG(m.oppColor || '#ff0000', m.oppColor || '#ff0000', m.oppShorts || m.oppColor || '#ff0000', m.oppSocks || m.oppColor || '#ff0000')}</div>
                        <p class="font-black text-slate-900 dark:text-white text-[11px] uppercase tracking-wider text-center truncate w-full" title="${m.opponent}">${m.opponent}</p>
                        <span class="text-[9px] font-bold text-slate-400 mt-0.5">Rival</span>
                    </div>
                </div>

                ${extraInfo}
            </div>

            ${actionsHtml}
        </div>`;
    });
};
window.renderBirthdaysAvailability = function() {
    const allPlayers = (window.players || []).filter(p => p && !p.isStaff);
    const bEl = document.getElementById('birthdays-strip');
    if (bEl) {
        const today = new Date(); today.setHours(0, 0, 0, 0); const ty = today.getFullYear();
        const upcoming = allPlayers.filter(p => p.birthdate && typeof p.birthdate === 'string' && p.birthdate.includes('-')).map(p => {
            const parts = p.birthdate.split('-'); const bm = parseInt(parts[1]) - 1, bd = parseInt(parts[2]);
            let next = new Date(ty, bm, bd);
            if (next < today) next = new Date(ty + 1, bm, bd);
            const dCalc = Math.round((next - today) / (1000 * 60 * 60 * 24));
            return { p, dCalc, next };
        }).sort((a, b) => a.dCalc - b.dCalc).slice(0, 8);

        if (upcoming.length === 0) {
            bEl.innerHTML = '<span class="px-4 text-xs text-slate-400 italic font-medium">Sin fechas de nacimiento registradas en el plantel</span>';
        } else {
            const items = upcoming.map(item => {
                const validName = (typeof item.p.name === 'string' && item.p.name.trim() !== '') ? item.p.name.trim() : 'Jugador';
                const dStr = item.next.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
                const tag = item.dCalc === 0
                    ? `<span class="bg-pink-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase animate-pulse">🎉 ¡Hoy!</span>`
                    : `<span class="text-[10px] font-bold text-slate-400">(en ${item.dCalc}d)</span>`;
                return `<div onclick="window.openPlayerProfile('${item.p.id}')" class="inline-flex items-center gap-2 px-5 text-xs cursor-pointer hover:opacity-75 transition"><span>🎂</span><span class="font-bold text-slate-800 dark:text-slate-200">${validName}</span><span class="font-black text-pink-500">${dStr}</span>${tag}<span class="text-slate-300 dark:text-slate-700 ml-3">•</span></div>`;
            });
            bEl.innerHTML = window.buildSmoothTicker(items, 4);
        }
    }

    const inactiveCount = allPlayers.filter(p => p.status === 'inactive').length;
    const otherUnavailable = allPlayers.filter(p => p.status && p.status !== 'active' && p.status !== 'inactive');
    const activeCount = allPlayers.length - inactiveCount - otherUnavailable.length;

    const sumEl = document.getElementById('availability-summary-pills');
    if (sumEl) {
        let pills = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50 text-[10px] font-black"><i class="fas fa-check-circle"></i> ${activeCount} disp.</span>`;
        if (otherUnavailable.length > 0) {
            pills += `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200/80 dark:border-red-800/50 text-[10px] font-black"><i class="fas fa-exclamation-circle"></i> ${otherUnavailable.length} ${otherUnavailable.length === 1 ? 'baja' : 'bajas'}</span>`;
        }
        if (inactiveCount > 0) {
            pills += `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 text-[10px] font-black"><i class="fas fa-pause-circle"></i> ${inactiveCount} inact.</span>`;
        }
        sumEl.innerHTML = pills;
    }

    const aEl = document.getElementById('availability-strip');
    if (aEl) {
        const statusMap = {
            injured: { lbl: 'Lesión', icon: 'fa-briefcase-medical', col: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/50' },
            suspended: { lbl: 'Sanción', icon: 'fa-gavel', col: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800/50' },
            absent: { lbl: 'Ausente', icon: 'fa-plane', col: 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600' }
        };

        aEl.innerHTML = `<div class="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-xl border border-green-200 dark:border-green-800/50 font-bold text-xs"><i class="fas fa-check-circle"></i> ${activeCount} disponibles</div>`;

        if (inactiveCount > 0) {
            aEl.innerHTML += `<div onclick="document.getElementById('player-position-filter').value='inactive'; window.renderPlayers();" class="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-xs cursor-pointer hover:opacity-80 transition" title="Ver jugadores inactivos"><i class="fas fa-pause-circle"></i> ${inactiveCount} ${inactiveCount === 1 ? 'inactivo' : 'inactivos'}</div>`;
        }

        if (otherUnavailable.length === 0 && inactiveCount === 0) {
            aEl.innerHTML += `<p class="text-xs text-slate-500 dark:text-slate-400 italic font-medium self-center">Plantel completo</p>`;
        } else {
            otherUnavailable.sort((a, b) => (a.name || '').localeCompare(b.name || '')).forEach(p => {
                const validName = (typeof p.name === 'string' && p.name.trim() !== '') ? p.name.trim() : '?';
                const s = statusMap[p.status] || statusMap.absent;
                const ret = p.returnDate && typeof p.returnDate === 'string' && p.returnDate.includes('-') ? ` <span class="opacity-70">· hasta ${p.returnDate.split('-').reverse().join('/')}</span>` : '';
                aEl.innerHTML += `<div onclick="window.openPlayerProfile('${p.id}')" class="flex items-center gap-1.5 ${s.col} px-3 py-1.5 rounded-xl border font-bold text-xs cursor-pointer hover:opacity-80 transition"><i class="fas ${s.icon}"></i> ${validName} <span class="opacity-70 font-medium">${s.lbl}</span>${ret}</div>`;
            });
        }
    }
};
window.copyMatchPreview = function(matchId) {
    const m = (window.matches || []).find(x => x && x.id === matchId);
    if (!m) return window.showToast('No hay partido seleccionado', true);

    const mod = m.modality === 'f7' ? 'Fútbol 7' : 'Fútbol 11';
    const dStr = m.date && m.date.includes('-')
        ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()
        : 'FECHA POR DEFINIR';
    const tStr = typeof window.formatMatchTime === 'function' ? window.formatMatchTime(m.time) : (m.time || '');
    const kitTxt = m.kit === 'black' ? 'Negra (Visitante) 🖤' : 'Blanca / Azul (Local) 🤍💙';
    const tourney = [m.tournament || 'Amistoso', m.matchday ? `Jornada ${m.matchday}` : ''].filter(Boolean).join(' · ');

    let msg = `*⚽ PRÓXIMO PARTIDO · NISUS FC*\n\n`;
    msg += `🆚 *NISUS FC vs ${m.opponent || 'Rival'}* (${mod})\n`;
    msg += `🏆 ${tourney}\n`;
    msg += `📅 ${dStr}${tStr ? ` · ⏰ ${tStr}` : ''}\n`;
    msg += `👕 Uniforme: ${kitTxt}\n`;
    if (m.location) msg += `📍 ${m.location}\n`;
    msg += `\n¡Nos vemos en la cancha, equipo! 💙⚽`;

    navigator.clipboard.writeText(msg)
        .then(() => window.showToast('Previa copiada para WhatsApp'))
        .catch(() => window.showToast('Error al copiar', true));
};
window.updateDashboard = function() {
let list = window.matches; if(window.currentFilter !== 'all') list = list.filter(m => m.modality === window.currentFilter); if(window.currentSeason !== 'all') list = list.filter(m => m.season === window.currentSeason);
list.sort((a,b) => new Date(b.date) - new Date(a.date));
window.formatMatchTime = window.formatMatchTime || function(timeStr) {
    if (!timeStr || !timeStr.includes(':')) return '';
    const [hRaw, mRaw] = timeStr.split(':');
    const h = parseInt(hRaw, 10);
    if (isNaN(h)) return timeStr;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${mRaw} ${ampm}`;
};

const nx = list.filter(m => m.status === 'pending').sort((a, b) => `${a.date || ''} ${a.time || '23:59'}`.localeCompare(`${b.date || ''} ${b.time || '23:59'}`))[0];
const btn = document.getElementById('btn-tactics-next');
const btnCopy = document.getElementById('btn-copy-next-preview');    
const cdEl = document.getElementById('next-match-countdown');
const oppVis = document.getElementById('next-match-opp-visual');

if (nx) {
    document.getElementById('next-match-vs').textContent = nx.opponent;
    if (oppVis) {
        oppVis.innerHTML = window.generateKitSVG(nx.oppColor || '#ef4444', nx.oppColor || '#ef4444', nx.oppShorts || nx.oppColor || '#ef4444', nx.oppSocks || nx.oppColor || '#ef4444');
    }
    if (cdEl && nx.date) {
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const mDay = new Date(nx.date + 'T00:00:00');
        const diff = Math.round((mDay - today) / (1000 * 60 * 60 * 24));
        if (diff === 0) cdEl.innerHTML = '<i class="fas fa-fire mr-1"></i> ¡HOY!';
        else if (diff === 1) cdEl.innerHTML = '<i class="fas fa-bolt mr-1"></i> MAÑANA';
        else if (diff > 1) cdEl.innerHTML = `<i class="fas fa-clock mr-1"></i> EN ${diff} DÍAS`;
        else cdEl.innerHTML = '<i class="fas fa-bolt mr-1"></i> PRÓXIMO';
    }
    const dateTxt = new Date(nx.date + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
    const timeTxt = window.formatMatchTime(nx.time);
    const timeBadge = timeTxt ? `<span class="inline-flex items-center gap-1 bg-amber-400/20 text-amber-200 border border-amber-300/30 px-2.5 py-0.5 rounded-full text-xs font-black"><i class="far fa-clock"></i> ${timeTxt}</span>` : '';
    let loc = '';
    if (nx.location) loc = nx.location.startsWith('http')
        ? `<a href="${nx.location}" target="_blank" class="inline-flex items-center justify-center gap-1.5 text-white hover:text-brand-100 text-xs font-bold bg-white/15 hover:bg-white/25 px-3 py-1 rounded-full transition"><i class="fas fa-map-marker-alt text-amber-300"></i> Abrir Mapa</a>`
        : `<p class="text-brand-100/80 flex items-center justify-center gap-1 text-[11px] font-bold"><i class="fas fa-map-marker-alt text-amber-300"></i> ${nx.location}</p>`;

    document.getElementById('next-match-date').innerHTML = `
        <div class="flex flex-wrap items-center justify-center gap-2">
            <span class="text-white font-bold text-sm capitalize">${dateTxt}</span>
            ${timeBadge}
        </div>
        ${loc ? `<div class="pt-1">${loc}</div>` : ''}`;
    document.getElementById('next-match-type').innerHTML = `<i class="fas fa-trophy mr-1"></i> ${nx.tournament || 'Amistoso'}`;
    btn.classList.remove('hidden'); btn.onclick = () => window.editMatch(nx.id);
    if (btnCopy) { btnCopy.classList.remove('hidden'); btnCopy.onclick = () => window.copyMatchPreview(nx.id); }
} else {
    document.getElementById('next-match-vs').textContent = "Sin rival";
    if (oppVis) oppVis.innerHTML = '<div class="w-11 h-11 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-white/60 font-black text-base"><i class="fas fa-calendar-times"></i></div>';
    if (cdEl) cdEl.innerHTML = '<i class="fas fa-bolt mr-1"></i> Próximo';
    document.getElementById('next-match-date').innerHTML = '<p class="text-brand-100/80 text-xs font-medium">Programa un encuentro en Partidos</p>';
    document.getElementById('next-match-type').innerHTML = `-`;
    btn.classList.add('hidden');
    if (btnCopy) btnCopy.classList.add('hidden');
}
    if (typeof window.startNextMatchCountdown === 'function') window.startNextMatchCountdown(nx);
if (typeof window.renderBirthdayBanner === 'function') window.renderBirthdayBanner();
if (typeof window.renderDashboardQuickActions === 'function') window.renderDashboardQuickActions();    
const fin = list.filter(m => ['finished', 'forfait', 'archived'].includes(m.status)).slice(0, 3);
const rD = document.getElementById('latest-results');
if (rD) {
    rD.innerHTML = '';
    if (fin.length === 0) {
        rD.innerHTML = '<div class="text-center py-6 bg-slate-50/70 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700"><p class="text-xs text-slate-400 italic font-bold">No hay resultados registrados</p></div>';
    } else {
        fin.forEach(m => {
            const isForfait = m.status === 'forfait';
            const us = isForfait ? 3 : (parseInt(m.goalsUs) || 0);
            const them = isForfait ? 0 : (parseInt(m.goalsThem) || 0);

            let rC = 'E',
                badgeCls = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
                stripCls = 'bg-amber-400',
                usCls = 'text-amber-500';

            if (isForfait) {
                rC = 'V';
                badgeCls = 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30';
                stripCls = 'bg-gradient-to-b from-purple-500 to-emerald-500';
                usCls = 'text-emerald-500';
            } else if (us > them) {
                rC = 'V';
                badgeCls = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
                stripCls = 'bg-emerald-500';
                usCls = 'text-emerald-500';
            } else if (us < them) {
                rC = 'D';
                badgeCls = 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30';
                stripCls = 'bg-red-500';
                usCls = 'text-red-500';
            }

            const dStr = m.date && m.date.includes('-')
                ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
                : '';
            const isF11 = m.modality === 'f11';
            const modCls = isF11
                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
            const metaTxt = [dStr, m.tournament || 'Amistoso', isForfait ? 'Forfait' : ''].filter(Boolean).join(' · ');

            rD.innerHTML += `
                <div onclick="window.editMatch('${m.id}')" class="group relative flex items-center justify-between gap-3 p-3.5 pl-4 bg-white/75 dark:bg-slate-900/55 hover:bg-white dark:hover:bg-slate-800/80 rounded-xl cursor-pointer border border-slate-200/80 dark:border-slate-800 transition-all hover:shadow-md overflow-hidden">
                    <div class="absolute left-0 top-0 bottom-0 w-1.5 ${stripCls}"></div>
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="w-8 h-8 rounded-xl border ${badgeCls} flex items-center justify-center font-sport text-base font-black shrink-0">${rC}</span>
                        <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                                <p class="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">vs ${m.opponent || 'Rival'}</p>
                                <span class="text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0 ${modCls}">F${isF11 ? 11 : 7}</span>
                            </div>
                            <p class="text-[10px] font-bold text-slate-400 truncate mt-0.5">${metaTxt}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <div class="px-3 py-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 flex items-center gap-1.5">
                            <span class="font-sport text-2xl font-black leading-none ${usCls}">${us}</span>
                            <span class="text-slate-300 dark:text-slate-600 font-black text-xs">-</span>
                            <span class="font-sport text-2xl font-black leading-none text-slate-700 dark:text-slate-200">${them}</span>
                        </div>
                        <i class="fas fa-chevron-right text-[10px] text-slate-300 dark:text-slate-600 group-hover:text-brand-500 group-hover:translate-x-0.5 transition"></i>
                    </div>
                </div>`;
        });
    }
}
if (typeof window.renderBirthdaysAvailability === 'function') {
window.renderBirthdaysAvailability();
}
let tG=0, tA=0, pL = (window.players || []).filter(p => p && !p.isStaff && p.status !== 'inactive');
if(window.currentFilter==='f11') pL = pL.filter(p=>p.availableF11);
if(window.currentFilter==='f7') pL = pL.filter(p=>p.availableF7);
let aG = 0; list.forEach(m => { if(m.status === 'forfait') aG += 3; });
pL.forEach(p => { tG += window.getPlayerStat(p, 'goals'); tA += window.getPlayerStat(p, 'assists'); });
const eTG = document.getElementById('stat-total-goals'); if(eTG) window.animateCounter(eTG, tG + aG);
const eTA = document.getElementById('stat-total-assists'); if(eTA) window.animateCounter(eTA, tA);
let tCS=0, maxGames=0, ironMan="--";
pL.forEach(p => {
const g = window.getPlayerStat(p, 'games');
if(g > maxGames) { maxGames = g; ironMan = (p.showAlias && p.alias) ? p.alias : (p.name || 'N/A').split(' ')[0]; }
tCS += window.getPlayerStat(p, 'cleanSheets');
});
const eTGm = document.getElementById('stat-total-games');
if(eTGm) { if(eTGm.previousElementSibling) eTGm.previousElementSibling.textContent = "MÁS PARTIDOS (JUGADOR)"; eTGm.innerHTML = `${maxGames} <span class="text-sm font-bold text-brand-500 ml-1 truncate">${ironMan}</span>`; }
const eTCS = document.getElementById('stat-total-cleansheets'); if(eTCS) window.animateCounter(eTCS, tCS);
const rL = (arr, k, el, opts = null) => {
    const d = document.getElementById(el); if (!d) return; d.innerHTML = '';
    const valid = arr.map(p => ({ p, v: window.getPlayerStat(p, k) })).filter(x => x.v > 0);
    const tbl = d.closest('table');

    let podiumEl = document.getElementById(el + '-podium');
    if (opts && tbl) {
        if (!podiumEl) {
            podiumEl = document.createElement('div');
            podiumEl.id = el + '-podium';
            tbl.parentNode.insertBefore(podiumEl, tbl);
        }
        if (valid.length === 0) {
            podiumEl.innerHTML = '';
            podiumEl.className = 'hidden';
            tbl.classList.remove('hidden');
        } else {
            const top3 = valid.slice(0, 3);
            const rest = valid.slice(3);
            const slots = [];
            if (top3[1]) slots.push({ item: top3[1], rank: 2, medal: '🥈', h: 'h-12', ring: 'ring-slate-300 dark:ring-slate-500', bar: 'from-slate-300 to-slate-400 dark:from-slate-600 dark:to-slate-700 text-slate-800 dark:text-white', avatar: 'w-12 h-12 text-base' });
            if (top3[0]) slots.push({ item: top3[0], rank: 1, medal: '🥇', h: 'h-16', ring: 'ring-amber-400', bar: 'from-amber-400 to-yellow-500 text-slate-950', avatar: 'w-14 h-14 text-lg' });
            if (top3[2]) slots.push({ item: top3[2], rank: 3, medal: '🥉', h: 'h-9', ring: 'ring-orange-400', bar: 'from-orange-400 to-amber-600 text-white', avatar: 'w-11 h-11 text-sm' });

            podiumEl.className = 'px-4 pt-5 pb-3 border-b border-slate-100 dark:border-slate-800';
            podiumEl.innerHTML = `
                <div class="flex items-end justify-center gap-2.5 sm:gap-4">
                    ${slots.map(s => {
                        const pl = s.item.p;
                        const fullName = (typeof pl.name === 'string' && pl.name.trim() !== '') ? pl.name.trim() : '?';
                        const shortName = (pl.showAlias && pl.alias) ? pl.alias : fullName.split(' ')[0];
                        const av = pl.image
                            ? `<img src="${pl.image}" class="${s.avatar} rounded-2xl object-cover ring-2 ${s.ring} shadow-md bg-white dark:bg-slate-800">`
                            : `<div class="${s.avatar} rounded-2xl bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-300 font-black flex items-center justify-center ring-2 ${s.ring} shadow-md">${fullName.charAt(0).toUpperCase()}</div>`;
                        return `
                            <div onclick="window.openPlayerProfile('${pl.id}')" class="flex-1 max-w-[115px] flex flex-col items-center cursor-pointer group">
                                <div class="relative mb-2 transition-transform group-hover:-translate-y-1">
                                    ${av}
                                    <span class="absolute -top-2 -right-2 text-base leading-none drop-shadow">${s.medal}</span>
                                </div>
                                <p class="text-[11px] font-black text-slate-800 dark:text-slate-100 truncate w-full text-center leading-tight">${shortName}</p>
                                <p class="text-[10px] font-bold ${opts.color} mb-1.5">${s.item.v} ${opts.unit}</p>
                                <div class="w-full ${s.h} rounded-t-xl bg-gradient-to-b ${s.bar} flex items-center justify-center shadow-inner">
                                    <span class="text-lg font-black italic opacity-85">#${s.rank}</span>
                                </div>
                            </div>`;
                    }).join('')}
                </div>`;

            if (rest.length === 0) {
                tbl.classList.add('hidden');
                return;
            }
            tbl.classList.remove('hidden');
            rest.forEach((x, idx) => {
                const p = x.p;
                const validName = (typeof p.name === 'string' && p.name.trim() !== '') ? p.name.trim() : '?';
                const img = p.image ? `<img src="${p.image}" class="w-8 h-8 rounded-full object-cover shadow-sm">` : `<div class="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-600 font-black flex items-center justify-center text-xs shadow-sm">${validName.charAt(0).toUpperCase()}</div>`;
                d.innerHTML += `<tr onclick="window.openPlayerProfile('${p.id}')" class="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition cursor-pointer"><td class="px-6 py-3 w-10 text-slate-400 font-black">${idx + 4}</td><td class="px-6 py-3 flex items-center gap-3">${img} <span class="font-bold text-xs text-slate-800 dark:text-slate-200">${validName}</span></td><td class="px-6 py-3 text-right font-black text-lg text-slate-900 dark:text-white">${x.v}</td></tr>`;
            });
            return;
        }
    }

    valid.forEach((x, i) => {
        const p = x.p;
        const validName = (typeof p.name === 'string' && p.name.trim() !== '') ? p.name.trim() : '?';
        const img = p.image ? `<img src="${p.image}" class="w-8 h-8 rounded-full object-cover shadow-sm">` : `<div class="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-600 font-black flex items-center justify-center text-xs shadow-sm">${validName.charAt(0).toUpperCase()}</div>`;
        const rankBadge = i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : (i + 1)));
        d.innerHTML += `<tr onclick="window.openPlayerProfile('${p.id}')" class="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition cursor-pointer"><td class="px-6 py-3 w-10 text-slate-400 font-black">${rankBadge}</td><td class="px-6 py-3 flex items-center gap-3">${img} <span class="font-bold text-xs text-slate-800 dark:text-slate-200">${validName}</span></td><td class="px-6 py-3 text-right font-black text-lg text-slate-900 dark:text-white">${x.v}</td></tr>`;
    });
    if (d.innerHTML === '') d.innerHTML = '<tr><td colspan="3" class="px-6 py-5 text-center text-sm text-slate-500 font-medium">Sin registros</td></tr>';
};
rL([...pL].sort((a, b) => window.getPlayerStat(b, 'goals') - window.getPlayerStat(a, 'goals')).slice(0, 4), 'goals', 'top-scorers-list');
rL([...pL].sort((a, b) => window.getPlayerStat(b, 'assists') - window.getPlayerStat(a, 'assists')).slice(0, 4), 'assists', 'top-assists-list');
rL([...pL].sort((a, b) => window.getPlayerStat(b, 'goals') - window.getPlayerStat(a, 'goals')).slice(0, 6), 'goals', 'stats-scorers-list', { unit: 'goles', color: 'text-emerald-600 dark:text-emerald-400' });
rL([...pL].sort((a, b) => window.getPlayerStat(b, 'assists') - window.getPlayerStat(a, 'assists')).slice(0, 6), 'assists', 'stats-assists-list', { unit: 'asist.', color: 'text-sky-600 dark:text-sky-400' });
rL([...pL].sort((a, b) => window.getPlayerStat(b, 'games') - window.getPlayerStat(a, 'games')).slice(0, 6), 'games', 'stats-games-list', { unit: 'PJ', color: 'text-brand-600 dark:text-brand-400' });
let w=0, d=0, l=0, gf=0, ga=0;
list.forEach(m => {
if(['finished', 'forfait', 'archived'].includes(m.status)){
if(m.status==='forfait'){ w++; gf+=3; return; }
const us=parseInt(m.goalsUs)||0, them=parseInt(m.goalsThem)||0; gf+=us; ga+=them;
if(us>them)w++; else if(us<them)l++; else d++;
}
});
const total=w+d+l;
const eW=document.getElementById('perf-wins'),eD=document.getElementById('perf-draws'),eL=document.getElementById('perf-losses');
if(eW)eW.textContent=w; if(eD)eD.textContent=d; if(eL)eL.textContent=l;
const eGF=document.getElementById('perf-gf'),eGA=document.getElementById('perf-ga'),ePP=document.getElementById('perf-played'),ePT=document.getElementById('perf-points');
if(eGF)eGF.textContent=gf; if(eGA)eGA.textContent=ga; if(ePP)ePP.textContent=total; if(ePT)ePT.textContent=(w*3+d);
const donut=document.getElementById('perf-donut');
if(donut){
const wDeg=total>0?(w/total)*360:0, dDeg=total>0?(d/total)*360:0, lDeg=total>0?(l/total)*360:0;
donut.style.background=`conic-gradient(#10b981 0deg ${wDeg}deg, #64748b ${wDeg}deg ${wDeg+dDeg}deg, #ef4444 ${wDeg+dDeg}deg ${wDeg+dDeg+lDeg}deg, #e2e8f0 ${wDeg+dDeg+lDeg}deg 360deg)`;
const ePct=document.getElementById('perf-win-pct'); if(ePct)ePct.textContent=total>0?Math.round((w/total)*100)+'%':'0%';
}
const formEl=document.getElementById('perf-form');
if(formEl){
const recent=list.filter(m=>['finished', 'forfait', 'archived'].includes(m.status)).slice(0,5); formEl.innerHTML='';
if(recent.length===0)formEl.innerHTML='<p class="text-xs text-slate-400 italic">Sin partidos jugados</p>';
else recent.forEach(m=>{
let r='E',col='bg-slate-400 text-white';
if(m.status==='forfait'||parseInt(m.goalsUs)>parseInt(m.goalsThem)){r='V';col='bg-green-500 text-white';}
else if(parseInt(m.goalsUs)<parseInt(m.goalsThem)){r='D';col='bg-red-500 text-white';}
formEl.innerHTML+=`<span class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black ${col}">${r}</span>`;
});
}
const mvpEl=document.getElementById('mvp-card-content');
if(mvpEl){
const mvpList=[...pL].filter(p=>!p.isStaff).map(p=>{
const g = window.getPlayerStat(p, 'goals'), a = window.getPlayerStat(p, 'assists'), gp = window.getPlayerStat(p, 'games'), m = window.getPlayerStat(p, 'mvps');
return {p, score: g*2 + a + gp + m*3, g, a, gp, m};
}).sort((x,y)=>y.score-x.score);
if(mvpList.length>0&&mvpList[0].score>0){
const t=mvpList[0];
const validName = (typeof t.p.name === 'string' && t.p.name.trim() !== '') ? t.p.name.trim() : '?';
const img=t.p.image?`<img src="${t.p.image}" class="w-16 h-16 rounded-full object-cover border-2 border-white/30 shadow-lg">`:`<div class="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-black text-white border-2 border-white/30">${validName.charAt(0).toUpperCase()}</div>`;
const name=t.p.alias&&t.p.showAlias?t.p.alias:validName;
mvpEl.innerHTML=`${img}<div><p class="text-white font-black text-xl leading-tight">${name}</p><p class="text-white/80 text-xs font-bold">${t.p.positions&&t.p.positions.length?t.p.positions[0]:'Jugador'}</p></div>`;
const sEl=document.getElementById('mvp-stats'); if(sEl)sEl.innerHTML=`<div class="bg-white/15 rounded-lg p-2 text-center"><p class="text-white/70 text-[9px] font-bold uppercase">PJ</p><p class="text-white font-black text-lg">${t.gp}</p></div><div class="bg-white/15 rounded-lg p-2 text-center"><p class="text-white/70 text-[9px] font-bold uppercase">Goles</p><p class="text-white font-black text-lg">${t.g}</p></div><div class="bg-white/15 rounded-lg p-2 text-center"><p class="text-white/70 text-[9px] font-bold uppercase">Asis.</p><p class="text-white font-black text-lg">${t.a}</p></div><div class="bg-white/15 rounded-lg p-2 text-center"><p class="text-white/70 text-[9px] font-bold uppercase">MVP</p><p class="text-white font-black text-lg">${t.m}</p></div>`;
} else {
mvpEl.innerHTML=`<div class="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-black text-white border-2 border-white/30"><i class="fas fa-trophy"></i></div><div><p class="text-white font-black text-xl leading-tight">Sin datos</p><p class="text-white/80 text-xs font-bold">Registra partidos</p></div>`;
const sEl=document.getElementById('mvp-stats'); if(sEl)sEl.innerHTML='';
}
}
const rankEl=document.getElementById('attendance-ranking');
if(rankEl){
const totalTrainings=window.trainings?window.trainings.length:0;
if(totalTrainings===0){ rankEl.innerHTML='<p class="text-sm text-slate-500 italic text-center py-6">No hay sesiones registradas</p>'; }
else {
const ranked=[...pL].filter(p=>!p.isStaff).map(p=>{ const attended=window.trainings.filter(t=>t.attendees&&t.attendees.includes(p.id)).length; return {p,attended,pct:Math.round((attended/totalTrainings)*100)}; }).sort((a,b)=>b.pct-a.pct||b.attended-a.attended).slice(0,5);
rankEl.innerHTML=ranked.map((r,i)=>{
const validName = (typeof r.p.name === 'string' && r.p.name.trim() !== '') ? r.p.name.trim() : '?';
const img=r.p.image?`<img src="${r.p.image}" class="w-9 h-9 rounded-full object-cover">`:`<div class="w-9 h-9 rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-600 font-black flex items-center justify-center text-xs">${validName.charAt(0).toUpperCase()}</div>`;
const barColor=r.pct>=75?'bg-green-500':r.pct>=50?'bg-yellow-500':'bg-red-500';
const medal=i===0?'text-yellow-500':i===1?'text-slate-400':i===2?'text-orange-400':'text-slate-300';
return `<div class="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900/50 transition"><span class="w-5 text-center font-black ${medal}"><i class="fas ${i<3?'fa-medal':'fa-hashtag'} text-sm"></i></span>${img}<div class="flex-1 min-w-0"><div class="flex justify-between items-center mb-1"><span class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">${validName}</span><span class="text-[10px] font-black text-slate-500 ml-2">${r.attended}/${totalTrainings}</span></div><div class="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"><div class="${barColor} h-full rounded-full transition-all" style="width:${r.pct}%"></div></div></div><span class="font-black text-sm ${r.pct>=75?'text-green-600':r.pct>=50?'text-yellow-600':'text-red-600'}">${r.pct}%</span></div>`;
}).join('');
}
}
if (typeof window.switchStatsTab === 'function') window.switchStatsTab(window.currentStatsTab || 'resumen');
setTimeout(() => {
    if (typeof window.renderCashflowChart === 'function') window.renderCashflowChart();
    if (typeof window.renderExpensesDonutChart === 'function') window.renderExpensesDonutChart();
    if (typeof window.initComparatorSelects === 'function') window.initComparatorSelects();
    if (typeof window.renderDisciplineSemaphore === 'function') window.renderDisciplineSemaphore();
    if (typeof window.renderBestXI === 'function') window.renderBestXI();
    if (typeof window.switchStatsTab === 'function') window.switchStatsTab(window.currentStatsTab || 'resumen');
}, 400);
};
window.selectedDiscTournament = '';
window.renderDisciplineSemaphore = function() {
    const statsSec = document.getElementById('stats');
    if (!statsSec) return;

    let card = document.getElementById('stats-discipline-card');
    if (!card) {
        card = document.createElement('div');
        card.id = 'stats-discipline-card';
        card.className = 'bg-white dark:bg-darkcard rounded-2xl shadow-soft dark:shadow-soft-dark border border-slate-200 dark:border-slate-800 overflow-hidden';
        const cmpCard = document.getElementById('cmp-player-a')?.closest('.bg-white');
        if (cmpCard && cmpCard.parentNode === statsSec) statsSec.insertBefore(card, cmpCard);
        else statsSec.appendChild(card);
    }

    let matchList = (window.matches || []).filter(m => m && ['finished', 'forfait'].includes(m.status) && typeof m.tournament === 'string' && m.tournament.trim() !== '');
    if (window.currentFilter !== 'all') matchList = matchList.filter(m => m.modality === window.currentFilter);
    if (window.currentSeason !== 'all') matchList = matchList.filter(m => m.season === window.currentSeason);

    const tournaments = [...new Set(matchList.map(m => m.tournament.trim()))];

    if (tournaments.length === 0) {
        card.innerHTML = `
            <div class="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <i class="fas fa-traffic-light text-amber-500"></i>
                <h3 class="font-black text-slate-800 dark:text-white text-lg">Semáforo Disciplinario</h3>
            </div>
            <div class="p-6 text-center text-sm text-slate-400 italic">No hay torneos activos con partidos finalizados</div>`;
        return;
    }

    if (!window.selectedDiscTournament || !tournaments.includes(window.selectedDiscTournament)) {
        window.selectedDiscTournament = tournaments[0];
    }
    const tourney = window.selectedDiscTournament;

    let pList = (window.players || []).filter(p => p && p.status !== 'inactive');
    if (window.currentFilter === 'f11') pList = pList.filter(p => p.availableF11);
    if (window.currentFilter === 'f7') pList = pList.filter(p => p.availableF7);

    const suspended = [], warned = [], oneYellow = [];
    pList.forEach(p => {
        const d = window.getDiscipline(p.id, tourney);
        if (d.suspended) suspended.push({ p, d });
        else if (d.yellows >= 2) warned.push({ p, d });
        else if (d.yellows === 1) oneYellow.push({ p, d });
    });

    suspended.sort((a, b) => (a.p.name || '').localeCompare(b.p.name || ''));
    warned.sort((a, b) => (a.p.name || '').localeCompare(b.p.name || ''));
    oneYellow.sort((a, b) => (a.p.name || '').localeCompare(b.p.name || ''));

    const selectorHtml = tournaments.length > 1
        ? `<select onchange="window.selectedDiscTournament=this.value; window.renderDisciplineSemaphore();" class="public-filter input-premium py-2 px-3 text-xs font-bold sm:w-56 bg-white dark:bg-slate-800 cursor-pointer">
            ${tournaments.map(t => `<option value="${t.replace(/"/g, '&quot;')}" ${t === tourney ? 'selected' : ''}>${t}</option>`).join('')}
           </select>`
        : `<span class="px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 border border-brand-200/70 dark:border-brand-800/50 text-[11px] font-black">${tourney}</span>`;

    const buildRow = (item, isRed) => {
        const p = item.p;
        const nm = (p.name || 'Jugador').trim();
        const av = p.image
            ? `<img src="${p.image}" class="w-9 h-9 rounded-full object-cover ring-2 ${isRed ? 'ring-red-400/60' : 'ring-amber-400/60'} shrink-0">`
            : `<div class="w-9 h-9 rounded-full ${isRed ? 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'} font-black text-xs flex items-center justify-center shrink-0">${nm.charAt(0).toUpperCase()}</div>`;
        const badge = isRed
            ? `<span class="px-2.5 py-1 rounded-lg bg-red-500 text-white text-[10px] font-black uppercase tracking-wider shrink-0 shadow-sm"><i class="fas fa-ban mr-1"></i>${item.d.suspensionsLeft} PJ</span>`
            : `<span class="px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/40 text-[10px] font-black uppercase tracking-wider shrink-0">🟨 2/3</span>`;
        return `
            <div onclick="window.openPlayerProfile('${p.id}')" class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/90 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-800 cursor-pointer transition">
                <div class="flex items-center gap-2.5 min-w-0">
                    ${av}
                    <div class="min-w-0">
                        <p class="text-xs font-black text-slate-800 dark:text-white truncate">${p.number ? `#${p.number} · ` : ''}${nm}</p>
                        <p class="text-[10px] font-bold ${isRed ? 'text-red-500' : 'text-amber-600 dark:text-amber-400'}">${isRed ? 'Cumple suspensión' : 'A 1 amarilla de sanción'}</p>
                    </div>
                </div>
                ${badge}
            </div>`;
    };

    const isAllClean = suspended.length === 0 && warned.length === 0 && oneYellow.length === 0;
    let bodyHtml = '';

    if (isAllClean) {
        bodyHtml = `
            <div class="p-6 text-center">
                <div class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 text-xs font-black">
                    <i class="fas fa-check-circle text-emerald-500"></i> Plantel limpio en ${tourney}: sin sancionados ni apercibidos
                </div>
            </div>`;
    } else {
        bodyHtml = `
            <div class="p-6 space-y-5">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div class="space-y-2.5">
                        <div class="flex items-center justify-between">
                            <span class="text-[11px] font-black uppercase tracking-widest text-red-600 dark:text-red-400 flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-red-500"></span> Sancionados</span>
                            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400">${suspended.length}</span>
                        </div>
                        ${suspended.length > 0 ? suspended.map(x => buildRow(x, true)).join('') : '<p class="text-xs text-slate-400 italic py-3 px-3 rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800">Sin jugadores sancionados</p>'}
                    </div>
                    <div class="space-y-2.5">
                        <div class="flex items-center justify-between">
                            <span class="text-[11px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Apercibidos (Al límite)</span>
                            <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">${warned.length}</span>
                        </div>
                        ${warned.length > 0 ? warned.map(x => buildRow(x, false)).join('') : '<p class="text-xs text-slate-400 italic py-3 px-3 rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800">Ningún jugador al límite de tarjetas</p>'}
                    </div>
                </div>
                ${oneYellow.length > 0 ? `
                    <div class="pt-4 border-t border-slate-100 dark:border-slate-800">
                        <p class="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5">Con 1 amarilla acumulada (${oneYellow.length})</p>
                        <div class="flex flex-wrap gap-2">
                            ${oneYellow.map(({ p }) => `
                                <button type="button" onclick="window.openPlayerProfile('${p.id}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-amber-50 dark:hover:bg-amber-900/20 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold transition">
                                    <span>🟨</span><span>${p.number ? `#${p.number} ` : ''}${(p.name || '?').split(' ')[0]}</span><span class="text-[10px] text-slate-400 font-black">1/3</span>
                                </button>`).join('')}
                        </div>
                    </div>` : ''}
            </div>`;
    }

    card.innerHTML = `
        <div class="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
                <h3 class="font-black text-slate-800 dark:text-white text-lg flex items-center gap-2"><i class="fas fa-traffic-light text-amber-500"></i> Semáforo Disciplinario</h3>
                <p class="text-xs text-slate-400 font-medium">Control automático de sanciones y amarillas acumuladas (3 🟨 = 1 PJ)</p>
            </div>
            ${selectorHtml}
        </div>
        ${bodyHtml}`;
};
window.exportBestXI = async function() {
    const node = document.getElementById('best-xi-export-node');
    const btn = document.getElementById('btn-export-best-xi');
    if (!node || typeof html2canvas === 'undefined') return window.showToast('No se pudo generar la imagen', true);
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generando...'; }

    let clone = null;
    try {
        clone = node.cloneNode(true);
        clone.id = 'best-xi-export-clone';
        clone.style.position = 'fixed';
        clone.style.left = '-9999px';
        clone.style.top = '0';
        clone.style.width = `${node.offsetWidth || 420}px`;
        document.body.appendChild(clone);

        const toSquareDataUrl = async (url) => {
            const resp = await fetch(url, { mode: 'cors', cache: 'reload' });
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const blob = await resp.blob();
            const objUrl = URL.createObjectURL(blob);
            try {
                const img = await new Promise((resolve, reject) => {
                    const im = new Image();
                    im.onload = () => resolve(im);
                    im.onerror = reject;
                    im.src = objUrl;
                });
                const size = 160;
                const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
                const sx = ((img.naturalWidth || img.width) - side) / 2;
                const sy = ((img.naturalHeight || img.height) - side) / 2;
                const c = document.createElement('canvas');
                c.width = size; c.height = size;
                c.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, size, size);
                return c.toDataURL('image/png');
            } finally {
                URL.revokeObjectURL(objUrl);
            }
        };

        const imgs = Array.from(clone.querySelectorAll('img'));
        await Promise.all(imgs.map(async (img) => {
            const src = img.getAttribute('src') || '';
            if (!src || src.startsWith('data:')) return;
            try {
                img.src = await toSquareDataUrl(src);
            } catch (_) {
                const token = img.closest('[onclick*="openPlayerProfile"]');
                if (token) {
                    const nameEl = token.querySelector('p');
                    const ini = (nameEl?.textContent || '?').trim().charAt(0).toUpperCase();
                    const span = document.createElement('span');
                    span.className = 'font-black text-sm text-sky-900';
                    span.textContent = ini;
                    img.replaceWith(span);
                } else {
                    img.style.display = 'none';
                }
            }
        }));

        const cv = await html2canvas(clone, { backgroundColor: '#020617', scale: 2.5, useCORS: true, allowTaint: false });
        const modTag = window.currentFilter === 'f7' ? '7_Ideal_F7' : '11_Ideal';
        const res = await window.shareOrDownloadCanvas(cv, `${modTag}_NISUS_FC.png`, `${window.currentFilter === 'f7' ? '7 Ideal' : 'XI Ideal'} · NISUS FC`);
        if (res !== 'cancelled') window.showToast(res === 'shared' ? 'XI Ideal compartido' : 'XI Ideal descargado');
    } catch (e) {
        window.showToast('Error al exportar XI Ideal', true);
    } finally {
        if (clone && clone.parentNode) clone.parentNode.removeChild(clone);
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-download"></i> Descargar PNG'; }
    }
};

window.renderBestXI = function() {
    const statsSec = document.getElementById('stats');
    if (!statsSec) return;

    let card = document.getElementById('stats-best-xi-card');
    if (!card) {
        card = document.createElement('div');
        card.id = 'stats-best-xi-card';
        card.className = 'bg-white dark:bg-darkcard rounded-2xl shadow-soft dark:shadow-soft-dark border border-slate-200 dark:border-slate-800 overflow-hidden';
        const discCard = document.getElementById('stats-discipline-card');
        const cmpCard = document.getElementById('cmp-player-a')?.closest('.bg-white');
        if (discCard && discCard.parentNode === statsSec) statsSec.insertBefore(card, discCard);
        else if (cmpCard && cmpCard.parentNode === statsSec) statsSec.insertBefore(card, cmpCard);
        else statsSec.appendChild(card);
    }

    const isF7 = window.currentFilter === 'f7';
    const modKey = isF7 ? 'f7' : 'f11';
    const titleLbl = isF7 ? '7 Ideal de la Temporada' : 'XI Ideal de la Temporada';
    const seasonLbl = window.currentSeason === 'all' ? 'Histórico' : `T. ${window.currentSeason}`;
    const modLbl = window.currentFilter === 'all' ? 'Global' : window.currentFilter.toUpperCase();

    // 1. Detectar la formación más usada en los partidos reales de esta modalidad y temporada
    const validFormations = formations[modKey] || {};
    const formCounts = {};
    const formLastDate = {};
    (window.matches || []).forEach(m => {
        if (!m || !['finished', 'forfait', 'archived'].includes(m.status)) return;
        if (m.modality !== modKey) return;
        if (window.currentSeason !== 'all' && m.season !== window.currentSeason) return;
        if (m.formation && validFormations[m.formation]) {
            formCounts[m.formation] = (formCounts[m.formation] || 0) + 1;
            const t = new Date(m.date || 0).getTime();
            if (!formLastDate[m.formation] || t > formLastDate[m.formation]) formLastDate[m.formation] = t;
        }
    });

    const sortedForms = Object.keys(formCounts).sort((a, b) => formCounts[b] - formCounts[a] || (formLastDate[b] || 0) - (formLastDate[a] || 0));
    const formLbl = sortedForms[0] || (isF7 ? '3-2-1' : '4-3-3');
    const formUses = formCounts[formLbl] || 0;
    const formMeta = formUses > 0 ? `${formLbl} (más usada: ${formUses} PJ)` : `${formLbl} (por defecto)`;

    const primaryMap = {
        POR: ['Portero'],
        DFC: ['Defensa Central'],
        LD:  ['Lateral Derecho'],
        LI:  ['Lateral Izquierdo'],
        CAR: ['Carrilero', 'Lateral Derecho', 'Lateral Izquierdo'],
        MCD: ['Mediocentro Defensivo'],
        MC:  ['Mediocentro', 'Interior'],
        MI:  ['Interior', 'Extremo Izquierdo'],
        MD:  ['Interior', 'Extremo Derecho'],
        MCO: ['Mediapunta'],
        ED:  ['Extremo Derecho'],
        EI:  ['Extremo Izquierdo'],
        DC:  ['Delantero Centro', 'Segundo Delantero']
    };

    const rawSlots = validFormations[formLbl] || [];
    const slots = rawSlots.map(c => {
        let role = 'MC';
        for (const k in posValid) {
            if (posValid[k] === c.valid) { role = k; break; }
        }
        return {
            role,
            x: c.x,
            y: c.y,
            primary: primaryMap[role] || [c.valid[0]],
            valid: c.valid || []
        };
    });

    // 2. Evaluar rendimiento y separar posición principal vs secundarias
    let pool = (window.players || []).filter(p => p && !p.isStaff && p.status !== 'inactive');
    if (window.currentFilter === 'f11') pool = pool.filter(p => p.availableF11);
    if (window.currentFilter === 'f7') pool = pool.filter(p => p.availableF7);

    const evaluated = pool.map(p => {
        const games = window.getPlayerStat(p, 'games');
        const goals = window.getPlayerStat(p, 'goals');
        const assists = window.getPlayerStat(p, 'assists');
        const mvps = window.getPlayerStat(p, 'mvps');
        const cleanSheets = window.getPlayerStat(p, 'cleanSheets');
        const yellows = window.getPlayerStat(p, 'yellows');
        const reds = window.getPlayerStat(p, 'reds');
        const posRaw = p.positions || p.position || [];
        const positions = (Array.isArray(posRaw) ? posRaw : (typeof posRaw === 'string' ? posRaw.split(',') : [posRaw]))
            .map(s => String(s || '').trim()).filter(Boolean);
        const mainPos = positions[0] || '';
        const secPos = positions.slice(1);
        const isGK = mainPos === 'Portero';

        let score = games * 2 + mvps * 5 - yellows * 0.5 - reds * 2;
        if (isGK) score += cleanSheets * 6 + goals * 4 + assists * 3;
        else score += goals * 4 + assists * 3;

        return { p, games, goals, assists, mvps, cleanSheets, mainPos, secPos, isGK, score: Math.max(0, score) };
    }).filter(x => x.games > 0).sort((a, b) => b.score - a.score || b.goals - a.goals || b.games - a.games);

    if (evaluated.length === 0) {
        card.innerHTML = `
            <div class="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <i class="fas fa-star text-amber-500"></i>
                <h3 class="font-black text-slate-800 dark:text-white text-lg">${titleLbl}</h3>
            </div>
            <div class="p-6 text-center text-sm text-slate-400 italic">Registra partidos finalizados para calcular el ${isF7 ? '7' : 'XI'} Ideal automáticamente</div>`;
        return;
    }

    const usedIds = new Set();
    const assigned = slots.map(s => ({ ...s, item: null }));

    const fillPass = (matcher) => {
        assigned.forEach(slot => {
            if (slot.item) return;
            const found = evaluated.find(x => !usedIds.has(x.p.id) && matcher(slot, x));
            if (found) { slot.item = found; usedIds.add(found.p.id); }
        });
    };

    // Pasada 1: Posición principal exacta
    fillPass((slot, x) => x.mainPos && slot.primary.includes(x.mainPos));
    // Pasada 2: Posición principal compatible en la misma línea
    fillPass((slot, x) => x.mainPos && slot.valid.includes(x.mainPos));
    // Pasada 3: Posición secundaria exacta
    fillPass((slot, x) => x.secPos.some(pos => slot.primary.includes(pos)));
    // Pasada 4: Posición secundaria compatible
    fillPass((slot, x) => x.secPos.some(pos => slot.valid.includes(pos)));
    // Pasada 5: Relleno (evitando poner porteros fuera del arco si hay jugadores de campo)
    fillPass((slot, x) => slot.role === 'POR' || !x.isGK);
    fillPass(() => true);

    const maxScore = Math.max(...evaluated.map(x => x.score), 1);

    const tokensHtml = assigned.filter(s => s.item).map(slot => {
        const { p, goals, assists, mvps, cleanSheets, isGK, score } = slot.item;
        const rating = Math.min(9.9, Math.max(6.2, 6.2 + (score / maxScore) * 3.5)).toFixed(1);
        const nm = (p.showAlias && p.alias) ? p.alias : (p.name || '?').split(' ')[0];
        const ini = (p.name || '?').trim().charAt(0).toUpperCase();
        const isTop = score === maxScore && score > 0;
        const ringCls = isTop ? 'border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.65)]' : 'border-white/90 shadow-lg';

        const quickStat = isGK && cleanSheets > 0
            ? `🧤${cleanSheets}`
            : (goals > 0 ? `⚽${goals}` : (assists > 0 ? `👟${assists}` : (mvps > 0 ? `⭐${mvps}` : `${slot.item.games}PJ`)));

        const avatarInner = p.image
            ? `<img src="${p.image}" class="w-full h-full object-cover rounded-full">`
            : `<span class="font-black text-sm text-sky-900">${ini}</span>`;

        return `
            <div onclick="window.openPlayerProfile('${p.id}')" style="position:absolute; left:${slot.x}%; top:${slot.y}%; transform:translate(-50%,-50%); z-index:20;" class="flex flex-col items-center cursor-pointer group">
                <div class="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border-2 ${ringCls} flex items-center justify-center transition-transform group-hover:scale-110">
                    ${avatarInner}
                    <span class="absolute -top-1.5 -right-2 px-1.5 py-0.5 rounded-md text-[9px] font-black leading-none shadow ${isTop ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-emerald-400 border border-white/20'}">${rating}</span>
                    ${p.number ? `<span class="absolute -bottom-1 -left-1.5 w-4 h-4 rounded-full bg-brand-600 text-white text-[8px] font-black flex items-center justify-center border border-white shadow">${p.number}</span>` : ''}
                </div>
                <div class="mt-1 px-2 py-0.5 rounded-md bg-slate-950/85 border border-white/15 text-center backdrop-blur-sm max-w-[82px]">
                    <p class="text-[10px] font-black text-white leading-tight truncate">${nm}</p>
                    <p class="text-[8px] font-bold text-sky-300 leading-none mt-0.5">${slot.role} · ${quickStat}</p>
                </div>
            </div>`;
    }).join('');

    card.innerHTML = `
        <div class="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
                <h3 class="font-black text-slate-800 dark:text-white text-lg flex items-center gap-2"><i class="fas fa-star text-amber-500"></i> ${titleLbl}</h3>
                <p class="text-xs text-slate-400 font-medium">Alineación por posición principal y rendimiento · ${formMeta} · ${modLbl} · ${seasonLbl}</p>
            </div>
            <button type="button" id="btn-export-best-xi" onclick="window.exportBestXI()" class="px-3.5 py-2 rounded-xl bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 border border-brand-200/80 dark:border-brand-800/50 text-xs font-black transition flex items-center gap-2 shrink-0">
                <i class="fas fa-download"></i> Descargar PNG
            </button>
        </div>
        <div class="p-4 sm:p-6 flex justify-center bg-slate-100/60 dark:bg-slate-950/40">
            <div id="best-xi-export-node" class="w-full max-w-[440px] rounded-3xl p-4 pb-5 relative overflow-hidden shadow-2xl border border-sky-400/25" style="background:linear-gradient(160deg, #020617 0%, #082f49 55%, #0f172a 100%);">
                <div class="flex items-center justify-between mb-3 px-1">
                    <div class="flex items-center gap-2">
                        <div class="w-7 h-7 rounded-full bg-white p-0.5 flex items-center justify-center overflow-hidden shadow">
                            <img src="escudo.png" class="w-full h-full object-cover" onerror="this.style.display='none'">
                        </div>
                        <div>
                            <p class="text-[11px] font-black text-white tracking-wider uppercase leading-none">NISUS FC · ${isF7 ? '7 IDEAL' : 'XI IDEAL'}</p>
                            <p class="text-[9px] font-bold text-sky-300/80 uppercase tracking-widest mt-0.5">${modLbl} · ${seasonLbl}</p>
                        </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[10px] font-black text-amber-300 tracking-wider">${formLbl}</span>
                </div>

                <div class="relative w-full rounded-2xl overflow-hidden border-2 border-white/30 shadow-inner" style="aspect-ratio: 3 / 4; background: repeating-linear-gradient(180deg, #15803d 0%, #15803d 10%, #166534 10%, #166534 20%);">
                    <div style="position:absolute; inset:10px; border:1.5px solid rgba(255,255,255,0.45); border-radius:6px; pointer-events:none;"></div>
                    <div style="position:absolute; left:10px; right:10px; top:50%; height:1.5px; background:rgba(255,255,255,0.45); pointer-events:none;"></div>
                    <div style="position:absolute; left:50%; top:50%; width:72px; height:72px; transform:translate(-50%,-50%); border:1.5px solid rgba(255,255,255,0.45); border-radius:9999px; pointer-events:none;"></div>
                    <div style="position:absolute; left:50%; top:10px; width:56%; height:15%; transform:translateX(-50%); border:1.5px solid rgba(255,255,255,0.45); border-top:none; pointer-events:none;"></div>
                    <div style="position:absolute; left:50%; bottom:10px; width:56%; height:15%; transform:translateX(-50%); border:1.5px solid rgba(255,255,255,0.45); border-bottom:none; pointer-events:none;"></div>
                    ${tokensHtml}
                </div>
            </div>
        </div>`;
};
window.renderClubRecords = function() {
    const el = document.getElementById('stats-records-card');
    if (!el) return;

    let list = (window.matches || []).filter(m => m && ['finished', 'forfait', 'archived'].includes(m.status));
    if (window.currentFilter !== 'all') list = list.filter(m => m.modality === window.currentFilter);
    if (window.currentSeason !== 'all') list = list.filter(m => m.season === window.currentSeason);
    list.sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    if (list.length === 0) {
        el.innerHTML = `
            <div class="bg-slate-50 dark:bg-slate-900 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
                <h3 class="font-black text-slate-800 dark:text-white text-base"><i class="fas fa-medal text-amber-500 mr-2"></i>Récords del Club</h3>
            </div>
            <div class="p-6 text-center text-xs text-slate-400 italic font-bold">Registra partidos finalizados para desbloquear los récords del club</div>`;
        return;
    }

    let bestWin = null, bestDiff = 0;
    let curUnbeaten = 0, maxUnbeaten = 0;
    let curWins = 0, maxWins = 0;
    let totalGF = 0, totalGA = 0;

    list.forEach(m => {
        const isForfait = m.status === 'forfait';
        const us = isForfait ? 3 : (parseInt(m.goalsUs) || 0);
        const them = isForfait ? 0 : (parseInt(m.goalsThem) || 0);
        totalGF += us;
        totalGA += them;

        if (!isForfait && us > them) {
            const diff = us - them;
            if (diff > bestDiff || (diff === bestDiff && bestWin && us > (parseInt(bestWin.goalsUs) || 0))) {
                bestDiff = diff;
                bestWin = m;
            }
        }

        if (us >= them) {
            curUnbeaten++;
            if (curUnbeaten > maxUnbeaten) maxUnbeaten = curUnbeaten;
        } else {
            curUnbeaten = 0;
        }

        if (us > them) {
            curWins++;
            if (curWins > maxWins) maxWins = curWins;
        } else {
            curWins = 0;
        }
    });

    const avgGF = (totalGF / list.length).toFixed(1);
    const goalDiff = totalGF - totalGA;
    const diffTxt = goalDiff > 0 ? `+${goalDiff}` : `${goalDiff}`;
    const winScore = bestWin ? `${bestWin.goalsUs} - ${bestWin.goalsThem}` : '--';
    const winSub = bestWin ? `vs ${bestWin.opponent || 'Rival'}` : 'Sin victorias aún';

    el.innerHTML = `
        <div class="bg-slate-50 dark:bg-slate-900 px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <h3 class="font-black text-slate-800 dark:text-white text-base flex items-center gap-2"><i class="fas fa-medal text-amber-500"></i> Récords del Club</h3>
            <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">${list.length} PJ analizados</span>
        </div>
        <div class="p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div ${bestWin ? `onclick="window.editMatch('${bestWin.id}')"` : ''} class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 ${bestWin ? 'cursor-pointer hover:border-emerald-300 dark:hover:border-emerald-700 transition' : ''}">
                <p class="text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400"><i class="fas fa-bolt mr-1"></i>Mayor Goleada</p>
                <p class="font-sport text-3xl font-black text-slate-900 dark:text-white leading-none mt-1.5">${winScore}</p>
                <p class="text-[10px] font-bold text-slate-400 truncate mt-1">${winSub}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800">
                <p class="text-[9px] font-black uppercase tracking-widest text-sky-600 dark:text-sky-400"><i class="fas fa-shield-alt mr-1"></i>Racha Invicta</p>
                <p class="font-sport text-3xl font-black text-slate-900 dark:text-white leading-none mt-1.5">${maxUnbeaten} <span class="text-sm font-bold text-slate-400">PJ</span></p>
                <p class="text-[10px] font-bold text-slate-400 mt-1">Actual: ${curUnbeaten} sin perder</p>
            </div>
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800">
                <p class="text-[9px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400"><i class="fas fa-fire mr-1"></i>Victorias Seguidas</p>
                <p class="font-sport text-3xl font-black text-slate-900 dark:text-white leading-none mt-1.5">${maxWins} <span class="text-sm font-bold text-slate-400">PJ</span></p>
                <p class="text-[10px] font-bold text-slate-400 mt-1">Actual: ${curWins} al hilo</p>
            </div>
            <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800">
                <p class="text-[9px] font-black uppercase tracking-widest text-brand-600 dark:text-brand-400"><i class="fas fa-futbol mr-1"></i>Prom. Goles / PJ</p>
                <p class="font-sport text-3xl font-black text-slate-900 dark:text-white leading-none mt-1.5">${avgGF}</p>
                <p class="text-[10px] font-bold text-slate-400 mt-1">Dif. gol: ${diffTxt} (${totalGF}:${totalGA})</p>
            </div>
        </div>`;
};

window.currentStatsTab = 'resumen';

window.switchStatsTab = function(tab) {
    window.currentStatsTab = tab || 'resumen';
    const statsSec = document.getElementById('stats');
    if (!statsSec) return;

    const children = Array.from(statsSec.children);
    const headerEl = children.find(el =>
        el.id !== 'stats-subtabs-bar' &&
        (el.querySelector('#stats-season-label') || el.tagName === 'HEADER' || (el.querySelector('h2') && !el.querySelector('table, canvas')))
    ) || children[0];

    let bar = document.getElementById('stats-subtabs-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'stats-subtabs-bar';
        bar.className = 'flex items-center gap-1.5 overflow-x-auto bg-white dark:bg-darkcard p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm w-full sm:w-auto sm:inline-flex';
        if (headerEl && headerEl.parentNode === statsSec) headerEl.insertAdjacentElement('afterend', bar);
        else statsSec.prepend(bar);
    }

    const tabs = [
        { id: 'resumen',    lbl: 'Resumen',    icon: 'fa-chart-pie' },
        { id: 'rankings',   lbl: 'Rankings',   icon: 'fa-trophy' },
        { id: 'xi',         lbl: 'XI Ideal',   icon: 'fa-star' },
        { id: 'disciplina', lbl: 'Disciplina', icon: 'fa-traffic-light' },
        { id: 'comparador', lbl: 'Comparador', icon: 'fa-balance-scale' }
    ];

    const activeCls = 'bg-brand-600 text-white shadow-sm';
    const idleCls = 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800';

    bar.innerHTML = tabs.map(t => `
        <button type="button" onclick="window.switchStatsTab('${t.id}')" class="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap shrink-0 transition ${window.currentStatsTab === t.id ? activeCls : idleCls}">
            <i class="fas ${t.icon} text-[11px]"></i>
            <span>${t.lbl}</span>
        </button>
    `).join('');

    Array.from(statsSec.children).forEach(el => {
        if (el === headerEl || el.id === 'stats-subtabs-bar') {
            el.classList.remove('hidden');
            return;
        }

        let group = 'resumen';
        if (el.id === 'stats-best-xi-card') group = 'xi';
        else if (el.id === 'stats-discipline-card') group = 'disciplina';
        else if (el.querySelector('#cmp-player-a, #cmp-radar-chart')) group = 'comparador';
        else if (el.querySelector('#stats-scorers-list, #stats-assists-list, #stats-games-list')) group = 'rankings';

        if (group === window.currentStatsTab) el.classList.remove('hidden');
        else el.classList.add('hidden');
    });

    if (window.currentStatsTab === 'resumen' && typeof window.renderClubRecords === 'function') {
        window.renderClubRecords();
    }
    if (window.currentStatsTab === 'comparador' && typeof window.renderPlayerComparator === 'function') {
        setTimeout(() => window.renderPlayerComparator(), 60);
    }
};
window._nextMatchTimer = null;

window.startNextMatchCountdown = function(nx) {
    if (window._nextMatchTimer) {
        clearInterval(window._nextMatchTimer);
        window._nextMatchTimer = null;
    }

    const dateEl = document.getElementById('next-match-date');
    const cdEl = document.getElementById('next-match-countdown');
    if (!dateEl || !dateEl.parentNode) return;

    let box = document.getElementById('next-match-live-timer');
    if (!nx || !nx.date || !nx.time || !nx.time.includes(':')) {
        if (box) box.classList.add('hidden');
        return;
    }

    if (!box) {
        box = document.createElement('div');
        box.id = 'next-match-live-timer';
        box.className = 'mt-3 flex justify-center';
        dateEl.insertAdjacentElement('afterend', box);
    }
    box.classList.remove('hidden');

    const targetMs = new Date(`${nx.date}T${nx.time}:00`).getTime();
    if (isNaN(targetMs)) {
        box.classList.add('hidden');
        return;
    }

    const renderTick = () => {
        const diff = targetMs - Date.now();

        if (diff <= 0) {
            if (diff > -7200000) {
                box.innerHTML = `
                    <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-300/50 text-emerald-200 text-xs font-black uppercase tracking-wider animate-pulse">
                        <span class="w-2 h-2 rounded-full bg-emerald-400"></span> ¡Es hora del partido!
                    </div>`;
                if (cdEl) cdEl.innerHTML = '<i class="fas fa-circle text-emerald-400 mr-1 animate-pulse"></i> EN JUEGO';
            } else {
                box.classList.add('hidden');
            }
            if (window._nextMatchTimer) {
                clearInterval(window._nextMatchTimer);
                window._nextMatchTimer = null;
            }
            return;
        }

        const totalSec = Math.floor(diff / 1000);
        const days = Math.floor(totalSec / 86400);
        const hrs = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        const pad = (n) => String(n).padStart(2, '0');

        const units = [
            { val: pad(days), lbl: 'DÍAS' },
            { val: pad(hrs),  lbl: 'HRS' },
            { val: pad(mins), lbl: 'MIN' },
            { val: pad(secs), lbl: 'SEG' }
        ];

        box.innerHTML = `
            <div class="inline-grid grid-cols-4 gap-1.5 sm:gap-2">
                ${units.map(u => `
                    <div class="min-w-[48px] sm:min-w-[54px] px-2 py-1.5 rounded-xl bg-slate-950/35 border border-white/15 backdrop-blur-sm text-center shadow-inner">
                        <p class="font-sport text-xl sm:text-2xl font-black text-white leading-none">${u.val}</p>
                        <p class="text-[8px] font-black tracking-widest text-sky-200/80 mt-0.5">${u.lbl}</p>
                    </div>
                `).join('')}
            </div>`;
    };

    renderTick();
    window._nextMatchTimer = setInterval(renderTick, 1000);
};

window.shareBirthdayWhatsApp = function(playerId) {
    const p = (window.players || []).find(x => x && x.id === playerId);
    if (!p) return;
    const name = (p.name || 'Compañero').trim();
    const aliasPart = p.alias ? ` ("${p.alias}")` : '';
    const msg = `🎂🎉 *¡FELIZ CUMPLEAÑOS, ${name.toUpperCase()}!*${aliasPart}\n\nDe parte de toda la familia de *NISUS FC* ⚽💙 te deseamos un excelente día, mucha salud y muchos goles más juntos. ¡A celebrar! 🥳🙌`;
    navigator.clipboard.writeText(msg)
        .then(() => window.showToast('Felicitación copiada para WhatsApp'))
        .catch(() => window.showToast('No se pudo copiar', true));
};
window.initHoloCard = function() {
    const card = document.getElementById('pp-card-export-node');
    if (!card || card._holoReady) return;
    card._holoReady = true;
    card.classList.add('nisus-holo-card', 'nisus-holo-idle');

    if (!card.querySelector('.nisus-holo-glare')) {
        const glare = document.createElement('div');
        glare.className = 'nisus-holo-glare';
        card.appendChild(glare);
    }

    const updateTilt = (clientX, clientY) => {
        const r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
        const py = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
        const ry = ((px - 0.5) * 18).toFixed(2);
        const rx = ((0.5 - py) * 18).toFixed(2);
        card.classList.remove('nisus-holo-idle');
        card.style.setProperty('--rx', `${rx}deg`);
        card.style.setProperty('--ry', `${ry}deg`);
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-op', '0.95');
    };

    const resetTilt = () => {
        card.classList.add('nisus-holo-idle');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--glare-op', '0');
    };

    card.addEventListener('pointermove', (e) => updateTilt(e.clientX, e.clientY));
    card.addEventListener('pointerleave', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
    card.addEventListener('pointerup', resetTilt);
};

window.launchBirthdayConfetti = function(force = false) {
    if (!force && sessionStorage.getItem('nisus_bday_confetti') === '1') return;
    sessionStorage.setItem('nisus_bday_confetti', '1');

    const colors = ['#0ea5e9', '#38bdf8', '#facc15', '#f472b6', '#ffffff', '#10b981'];
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed; inset:0; pointer-events:none; z-index:9998; overflow:hidden;';

    for (let i = 0; i < 42; i++) {
        const piece = document.createElement('div');
        piece.className = 'nisus-confetti-piece';
        const w = 6 + Math.random() * 6;
        const h = w * (1.2 + Math.random() * 0.9);
        piece.style.left = `${Math.random() * 100}vw`;
        piece.style.width = `${w}px`;
        piece.style.height = `${h}px`;
        piece.style.background = colors[i % colors.length];
        piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 140}px`);
        piece.style.setProperty('--rot', `${(Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 480)}deg`);
        piece.style.setProperty('--dur', `${2.2 + Math.random() * 1.4}s`);
        piece.style.setProperty('--delay', `${Math.random() * 0.45}s`);
        wrap.appendChild(piece);
    }

    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 4200);
};

window.animateCounter = function(el, target) {
    if (!el) return;
    const end = parseInt(target, 10) || 0;
    if (el.dataset.lastVal === String(end)) {
        el.textContent = end;
        return;
    }
    el.dataset.lastVal = String(end);
    if (end === 0) { el.textContent = '0'; return; }

    const startTime = performance.now();
    const duration = 550;
    const step = (now) => {
        const p = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * end);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = end;
    };
    requestAnimationFrame(step);
};
window.renderBirthdayBanner = function() {
    const dash = document.getElementById('dashboard');
    if (!dash) return;

    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const todayMD = `${mm}-${dd}`;
    const curYear = now.getFullYear();

    const birthdayPeople = (window.players || []).filter(p => {
        if (!p || p.status === 'inactive' || typeof p.birthdate !== 'string') return false;
        const parts = p.birthdate.trim().split('-');
        return parts.length === 3 && `${parts[1]}-${parts[2]}` === todayMD;
    }).sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    let banner = document.getElementById('dash-birthday-banner');
    if (birthdayPeople.length === 0) {
        if (banner) banner.remove();
        return;
    }

    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'dash-birthday-banner';
        banner.className = 'rounded-2xl p-4 sm:p-5 relative overflow-hidden shadow-lg border border-amber-300/40 mb-2';
        const firstChild = dash.firstElementChild;
        if (firstChild && (firstChild.querySelector('#dash-season-label') || firstChild.querySelector('h2'))) {
            firstChild.insertAdjacentElement('afterend', banner);
        } else {
            dash.prepend(banner);
        }
    }

    banner.style.background = 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 45%, #7c2d12 100%)';

    const cardsHtml = birthdayPeople.map(p => {
        const nm = (p.name || 'Jugador').trim();
        const birthYear = parseInt(p.birthdate.split('-')[0], 10);
        const turningAge = (!isNaN(birthYear) && birthYear > 1920) ? (curYear - birthYear) : null;
        const ageTxt = turningAge ? `Cumple ${turningAge} años hoy` : '¡Está de cumpleaños hoy!';
        const av = p.image
            ? `<img src="${p.image}" class="w-12 h-12 rounded-2xl object-cover ring-2 ring-amber-400 shadow-md shrink-0">`
            : `<div class="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-300 font-black text-lg flex items-center justify-center ring-2 ring-amber-400 shrink-0">${nm.charAt(0).toUpperCase()}</div>`;

        return `
            <div class="flex items-center justify-between gap-3 bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-3">
                <div onclick="window.openPlayerProfile('${p.id}')" class="flex items-center gap-3 min-w-0 cursor-pointer flex-1">
                    ${av}
                    <div class="min-w-0">
                        <p class="text-sm font-black text-white truncate">${p.number ? `#${p.number} · ` : ''}${nm}</p>
                        <p class="text-[11px] font-bold text-amber-300">${ageTxt}</p>
                    </div>
                </div>
                <button type="button" onclick="window.shareBirthdayWhatsApp('${p.id}')" class="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black transition flex items-center gap-1.5 shrink-0 shadow-sm" title="Copiar felicitación para WhatsApp">
                    <i class="fab fa-whatsapp text-sm"></i><span class="hidden sm:inline">Felicitar</span>
                </button>
            </div>`;
    }).join('');

    banner.innerHTML = `
        <div style="position:absolute; top:0; left:0; right:0; height:3px; background:linear-gradient(90deg, #facc15, #f472b6, #38bdf8);"></div>
        <div class="relative z-10">
            <div class="flex items-center gap-2 mb-3">
                <button type="button" onclick="window.launchBirthdayConfetti(true)" class="text-lg leading-none hover:scale-125 transition cursor-pointer" title="¡Celebrar!">🎂</button>
                <p class="text-xs font-black uppercase tracking-widest text-amber-300">
                    ${birthdayPeople.length === 1 ? '¡Hoy está de cumpleaños en NISUS FC!' : `¡Hoy hay ${birthdayPeople.length} cumpleañeros en NISUS FC!`}
                </p>
            </div>
            <div class="grid grid-cols-1 ${birthdayPeople.length > 1 ? 'md:grid-cols-2' : ''} gap-2.5">
                ${cardsHtml}
           </div>
        </div>`;
    window.launchBirthdayConfetti(false);
};
window.renderDashboardQuickActions = function() {
    const bar = document.getElementById('dash-quick-actions');
    if (!bar) return;

    const today = new Date().toISOString().split('T')[0];
    const upTrainings = (window.trainings || []).filter(t => t && t.date && t.date >= today).length;
    const trainBadge = upTrainings > 0
        ? `<span class="ml-0.5 px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300 text-[9px] font-black leading-none">${upTrainings}</span>`
        : '';

    const pills = [
        { lbl: 'Estadísticas',   icon: 'fa-chart-bar',   color: 'text-amber-500',   action: "window.showSection('stats')" },
        { lbl: 'Entrenamientos', icon: 'fa-running',     color: 'text-purple-500',  action: "window.showSection('attendance')", extra: trainBadge },
        { lbl: 'Reportar Pago',  icon: 'fa-paper-plane', color: 'text-emerald-500', action: 'window.openReportPaymentModal()' },
        { lbl: 'Utilería',       icon: 'fa-boxes',       color: 'text-orange-500',  action: "window.showSection('inventory')" }
    ];

    bar.innerHTML = pills.map(p => `
        <button type="button" onclick="${p.action}" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white dark:bg-darkcard hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-sm text-xs font-black text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition active:scale-95">
            <i class="fas ${p.icon} ${p.color} text-xs"></i>
            <span>${p.lbl}</span>
            ${p.extra || ''}
        </button>
    `).join('');
};
window.checkAutoActivations = async function() {
if (!window.isAdmin) return; const t = new Date().toISOString().split('T')[0]; const u = [];
window.players.forEach(p => { if ((p.status === 'injured' || p.status === 'absent' || p.status === 'inactive') && p.returnDate && t >= p.returnDate) u.push(db.collection(window.playersPath).doc(p.id).set({ status: 'active', returnDate: null }, { merge: true })); });
if (u.length > 0) { try { await Promise.all(u); window.showToast(`Se activaron automáticamente ${u.length} jugador(es)`); } catch (e) { console.error(e); } }
};
function debounceRender(func, wait = 150) {
    let timeout;
    return function(...args) { clearTimeout(timeout); timeout = setTimeout(() => func.apply(this, args), wait); };
}
const safeUpdateDashboard = debounceRender(() => { if(!document.getElementById('dashboard').classList.contains('hidden') || !document.getElementById('stats').classList.contains('hidden')) window.updateDashboard(); });
const safeRenderPlayers = debounceRender(() => { if(!document.getElementById('players').classList.contains('hidden')) { window.renderPlayers(); window.renderBirthdaysAvailability(); } });
const safeRenderMatches = debounceRender(() => { if(!document.getElementById('matches').classList.contains('hidden')) { window.renderMatches(); if(typeof window.renderArchivedMatches === 'function') window.renderArchivedMatches(); } });
const safeRenderTrainings = debounceRender(() => { if(!document.getElementById('attendance').classList.contains('hidden')) window.renderTrainings(); });
const safeRenderFinances = debounceRender(() => { if(!document.getElementById('finances').classList.contains('hidden')) window.renderFinances(); });
const safeRenderInventory = debounceRender(() => { if(!document.getElementById('inventory').classList.contains('hidden')) window.renderInventory(); });

function setupRealtimeListeners() {
    const el = document.getElementById('next-match-date');
    if (el) el.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Conectando datos...';

    const sId = window.generateId();
    const pRef = db.collection('sistema').doc('presencia_' + sId);
    setInterval(() => { if(document.visibilityState === 'visible') pRef.set({ lastSeen: Date.now() }).catch(()=>{}); }, 30000);
    pRef.set({ lastSeen: Date.now() }).catch(()=>{});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') pRef.delete().catch(()=>{}); else pRef.set({ lastSeen: Date.now() }).catch(()=>{}); });
    window.addEventListener('beforeunload', () => pRef.delete().catch(()=>{}));

    db.collection('sistema').onSnapshot((s) => {
        let o = 0; const n = Date.now();
        s.forEach(d => {
            if (d.id.startsWith('presencia_')) {
                if (n - d.data().lastSeen < 120000) o++;
                else d.ref.delete().catch(() => {});
            } else if (d.id === 'config_pago_movil') {
                const cfg = d.data() || {};
                window.PAGO_MOVIL_INFO = {
                    banco: cfg.banco || window.PAGO_MOVIL_INFO.banco,
                    telefono: cfg.telefono || window.PAGO_MOVIL_INFO.telefono,
                    titularId: cfg.titularId || window.PAGO_MOVIL_INFO.titularId
                };
            }
        });
        const c = document.getElementById('online-count'); if (c) c.textContent = Math.max(1, o);
    });

    const loaded = { p: false, m: false, t: false, f: false, i: false };
    const checkInitialReady = () => {
        if (!window.isReady && loaded.p && loaded.m && loaded.t && loaded.f && loaded.i) {
            window.isReady = true;
            window.updateSeasonDropdown();
            window.checkAutoActivations();
            window.showSection('dashboard');
        }
    };

    db.collection(window.playersPath).onSnapshot((s) => {
        window.players = []; s.forEach(d => window.players.push({ ...d.data(), id: d.id }));
        loaded.p = true;
        if (!window.isReady) { checkInitialReady(); return; }
        window.checkAutoActivations(); safeRenderPlayers(); safeUpdateDashboard(); safeRenderFinances();
        if(!document.getElementById('matchForm').classList.contains('hidden')) window.renderCallupList();
        if(!document.getElementById('attendanceForm').classList.contains('hidden')) window.renderAttendanceChecklist();
    });

    db.collection(window.matchesPath).onSnapshot((s) => {
        window.matches = []; s.forEach(d => window.matches.push({ ...d.data(), id: d.id }));
        loaded.m = true;
        if (!window.isReady) { checkInitialReady(); return; }
        window.updateSeasonDropdown(); safeRenderMatches(); safeUpdateDashboard(); safeRenderPlayers(); safeRenderFinances();
    });

    db.collection(window.trainingsPath).onSnapshot((s) => {
        window.trainings = []; s.forEach(d => window.trainings.push({ ...d.data(), id: d.id }));
        loaded.t = true;
        if (!window.isReady) { checkInitialReady(); return; }
        safeRenderTrainings(); safeRenderPlayers(); safeUpdateDashboard();
    });

    db.collection(window.financesPath).onSnapshot((s) => {
        window.finances = []; s.forEach(d => window.finances.push({ ...d.data(), id: d.id }));
        loaded.f = true;
        if (!window.isReady) { checkInitialReady(); return; }
        safeRenderFinances();
    });

    db.collection(window.inventoryPath).onSnapshot((s) => {
        window.inventory = []; s.forEach(d => window.inventory.push({ ...d.data(), id: d.id }));
        loaded.i = true;
        if (!window.isReady) { checkInitialReady(); return; }
        safeRenderInventory();
    });

    db.collection('pagos_reportados').onSnapshot((s) => {
        window.paymentReports = [];
        s.forEach(d => window.paymentReports.push({ ...d.data(), id: d.id }));
        if (typeof window.renderPendingPaymentReports === 'function') window.renderPendingPaymentReports();
        safeRenderFinances();
        if (window.currentPlayer360 && !document.getElementById('playerProfile')?.classList.contains('hidden')) {
            window.renderProfileFinanzas(window.currentPlayer360);
        }
    });
    }
window.populateInventoryCustodianSelect = function(selectedId = '') {
    const sel = document.getElementById('inv-custodian');
    if (!sel) return;
    const members = (window.players || [])
        .filter(p => p && (p.status === 'active' || !p.status))
        .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    sel.innerHTML = '<option value="">En el Club / Sin asignar</option>' +
        members.map(p => `<option value="${p.id}">${p.isStaff ? '(CT) ' : ''}${p.name}</option>`).join('');
    sel.value = selectedId || '';
};

window.newInventoryItem = function() {
    document.getElementById('inventory-form').reset();
    document.getElementById('inv-id').value = '';
    window.populateInventoryCustodianSelect('');
    window.updateAdminUI();
    window.showSection('inventoryForm');
};

window.editInventoryItem = function(id) {
    const item = window.inventory.find(x => x.id === id); if (!item) return;
    document.getElementById('inv-id').value = item.id;
    document.getElementById('inv-name').value = item.name;
    document.getElementById('inv-category').value = item.category || 'Balones';
    document.getElementById('inv-total').value = item.total || 0;
    document.getElementById('inv-lost').value = item.lost || 0;
    document.getElementById('inv-notes').value = item.notes || '';
    window.populateInventoryCustodianSelect(item.custodianId || '');
    window.updateAdminUI();
    window.showSection('inventoryForm');
};

window.saveInventoryItem = async function(e) {
    e.preventDefault(); if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const btn = document.getElementById('btn-save-inv'); btn.disabled = true; btn.textContent = "Guardando...";
    const id = document.getElementById('inv-id').value || window.generateId();
    const data = {
        id: id,
        name: document.getElementById('inv-name').value,
        category: document.getElementById('inv-category').value,
        total: parseInt(document.getElementById('inv-total').value) || 0,
        lost: parseInt(document.getElementById('inv-lost').value) || 0,
        custodianId: document.getElementById('inv-custodian')?.value || '',
        notes: document.getElementById('inv-notes').value,
        lastUpdated: new Date().toISOString().split('T')[0]
    };
    try {
        await db.collection(window.inventoryPath).doc(id).set(data);
        window.showToast('Material guardado'); window.showSection('inventory');
    } catch (err) { window.showToast('Error', true); }
    finally { btn.disabled = false; btn.textContent = "Guardar"; }
};

window.deleteInventoryItem = function(id) {
    window.showConfirm('¿Eliminar material permanentemente?', async () => {
        try { await db.collection(window.inventoryPath).doc(id).delete(); window.showToast('Eliminado'); }
        catch (e) { window.showToast('Error', true); }
    });
};

window.inventoryCategoryFilter = 'all';
window.setInventoryCategoryFilter = function(cat) {
    window.inventoryCategoryFilter = cat;
    window.renderInventory();
};

window.adjustInventoryLost = async function(id, delta) {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const item = (window.inventory || []).find(x => x && x.id === id);
    if (!item) return;

    const total = Math.max(0, parseInt(item.total) || 0);
    const curLost = Math.max(0, parseInt(item.lost) || 0);
    const nextLost = Math.max(0, Math.min(total, curLost + delta));
    if (nextLost === curLost) return;

    try {
        await db.collection(window.inventoryPath).doc(id).set({
            lost: nextLost,
            lastUpdated: new Date().toISOString().split('T')[0]
        }, { merge: true });
        window.showToast(`Stock actualizado (${total - nextLost}/${total} disponibles)`);
    } catch (e) {
        window.showToast('Error al actualizar stock', true);
    }
};

window.quickChangeCustodian = async function(id, custodianId) {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    try {
        await db.collection(window.inventoryPath).doc(id).set({
            custodianId: custodianId || '',
            lastUpdated: new Date().toISOString().split('T')[0]
        }, { merge: true });
        const cust = custodianId ? (window.players || []).find(p => p && p.id === custodianId) : null;
        window.showToast(cust ? `Asignado a ${cust.name}` : 'Devuelto al Club');
    } catch (e) {
        window.showToast('Error al cambiar custodio', true);
    }
};

window.renderInventory = function() {
    const grid = document.getElementById('inventory-grid'); if (!grid) return; grid.innerHTML = '';

    const catStyles = {
        'Balones': { icon: 'fa-futbol',               bg: 'bg-slate-900/10 dark:bg-white/10 text-slate-800 dark:text-white' },
        'Petos':   { icon: 'fa-tshirt',               bg: 'bg-brand-500/15 text-brand-600 dark:text-brand-400' },
        'Conos':   { icon: 'fa-exclamation-triangle', bg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400' },
        'Médico':  { icon: 'fa-medkit',               bg: 'bg-red-500/15 text-red-600 dark:text-red-400' },
        'Otro':    { icon: 'fa-box-open',             bg: 'bg-slate-500/15 text-slate-600 dark:text-slate-300' }
    };

    let toolbar = document.getElementById('inventory-toolbar');
    if (!toolbar && grid.parentNode) {
        toolbar = document.createElement('div');
        toolbar.id = 'inventory-toolbar';
        toolbar.className = 'space-y-4';
        grid.parentNode.insertBefore(toolbar, grid);
    }

    const allItems = (window.inventory || []).filter(Boolean);
    if (allItems.length === 0) {
        if (toolbar) toolbar.innerHTML = '';
        grid.innerHTML = '<div class="col-span-full text-center text-slate-500 py-10 bg-white dark:bg-darkcard rounded-2xl border border-slate-200 dark:border-slate-800">No hay utilería registrada</div>';
        return;
    }

    let totalStock = 0, totalLost = 0, inCustodyCount = 0, lowStockCount = 0;
    const catCounts = { all: allItems.length, Balones: 0, Petos: 0, Conos: 0, Médico: 0, Otro: 0, custody: 0 };

    allItems.forEach(i => {
        const tot = Math.max(0, parseInt(i.total) || 0);
        const lst = Math.max(0, parseInt(i.lost) || 0);
        const stk = Math.max(0, tot - lst);
        const pct = tot > 0 ? Math.round((stk / tot) * 100) : 0;

        totalStock += stk;
        totalLost += lst;
        if (stk === 0 || pct < 50) lowStockCount++;

        const hasCustodian = Boolean(i.custodianId && (window.players || []).some(p => p && p.id === i.custodianId));
        if (hasCustodian) {
            inCustodyCount++;
            catCounts.custody++;
        }

        const catKey = catCounts[i.category] !== undefined ? i.category : 'Otro';
        catCounts[catKey]++;
    });

    if (toolbar) {
        const cur = window.inventoryCategoryFilter || 'all';
        const chips = [
            { val: 'all',     lbl: 'Todos',       icon: 'fa-layer-group',          activeCls: 'bg-brand-600 text-white border-brand-500 shadow-sm' },
            { val: 'Balones', lbl: 'Balones',     icon: 'fa-futbol',               activeCls: 'bg-slate-800 text-white border-slate-700 shadow-sm' },
            { val: 'Petos',   lbl: 'Petos',       icon: 'fa-tshirt',               activeCls: 'bg-sky-600 text-white border-sky-500 shadow-sm' },
            { val: 'Conos',   lbl: 'Conos',       icon: 'fa-exclamation-triangle', activeCls: 'bg-orange-500 text-white border-orange-400 shadow-sm' },
            { val: 'Médico',  lbl: 'Médico',      icon: 'fa-medkit',               activeCls: 'bg-red-500 text-white border-red-400 shadow-sm' },
            { val: 'Otro',    lbl: 'Otro',        icon: 'fa-box-open',             activeCls: 'bg-slate-600 text-white border-slate-500 shadow-sm' },
            { val: 'custody', lbl: 'En Custodia', icon: 'fa-user-shield',          activeCls: 'bg-purple-600 text-white border-purple-500 shadow-sm' }
        ];
        const idleCls = 'bg-white/65 dark:bg-slate-800/65 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800';

        toolbar.innerHTML = `
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0"><i class="fas fa-boxes"></i></div>
                    <div class="min-w-0">
                        <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">Disponibles</p>
                        <p class="font-sport text-2xl font-black text-emerald-600 dark:text-emerald-400 leading-none mt-0.5">${totalStock}</p>
                    </div>
                </div>
                <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-red-500/15 text-red-500 flex items-center justify-center shrink-0"><i class="fas fa-heart-broken"></i></div>
                    <div class="min-w-0">
                        <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">Pérdidas</p>
                        <p class="font-sport text-2xl font-black text-red-500 leading-none mt-0.5">${totalLost}</p>
                    </div>
                </div>
                <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0"><i class="fas fa-user-shield"></i></div>
                    <div class="min-w-0">
                        <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">En Custodia</p>
                        <p class="font-sport text-2xl font-black text-purple-600 dark:text-purple-400 leading-none mt-0.5">${inCustodyCount}</p>
                    </div>
                </div>
                <div class="bg-white dark:bg-darkcard rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl ${lowStockCount > 0 ? 'bg-amber-500/15 text-amber-500' : 'bg-slate-200/70 dark:bg-slate-800 text-slate-400'} flex items-center justify-center shrink-0"><i class="fas fa-exclamation-circle"></i></div>
                    <div class="min-w-0">
                        <p class="text-[9px] font-bold uppercase tracking-widest text-slate-400 truncate">Stock Bajo</p>
                        <p class="font-sport text-2xl font-black ${lowStockCount > 0 ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'} leading-none mt-0.5">${lowStockCount}</p>
                    </div>
                </div>
            </div>
            <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
                ${chips.map(c => {
                    const isAct = cur === c.val;
                    const cnt = catCounts[c.val] || 0;
                    const badgeCls = isAct ? 'bg-white/25 text-white' : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300';
                    return `
                        <button type="button" onclick="window.setInventoryCategoryFilter('${c.val}')" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-black whitespace-nowrap shrink-0 transition ${isAct ? c.activeCls : idleCls}">
                            <i class="fas ${c.icon} text-[10px]"></i>
                            <span>${c.lbl}</span>
                            <span class="px-1.5 rounded-full text-[9px] font-black ${badgeCls}">${cnt}</span>
                        </button>`;
                }).join('')}
            </div>`;
    }

    let list = [...allItems];
    if (window.inventoryCategoryFilter === 'custody') {
        list = list.filter(i => i.custodianId && (window.players || []).some(p => p && p.id === i.custodianId));
    } else if (window.inventoryCategoryFilter !== 'all') {
        list = list.filter(i => (i.category || 'Otro') === window.inventoryCategoryFilter);
    }

    if (list.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-10 px-4 text-slate-500 bg-white dark:bg-darkcard rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <p class="text-sm font-bold">No hay artículos en esta categoría</p>
                <button type="button" onclick="window.setInventoryCategoryFilter('all')" class="px-4 py-2 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-xs font-black hover:bg-brand-100 transition">Ver todo el inventario</button>
            </div>`;
        return;
    }

    const delCls = window.isAdmin ? '' : 'force-hidden';
    const activeMembers = (window.players || [])
        .filter(p => p && p.status !== 'inactive')
        .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    list.sort((a, b) => (a.category || '').localeCompare(b.category || '')).forEach(i => {
        const total = Math.max(0, parseInt(i.total) || 0);
        const lost = Math.max(0, parseInt(i.lost) || 0);
        const stock = Math.max(0, total - lost);
        const pct = total > 0 ? Math.min(100, Math.round((stock / total) * 100)) : 0;

        let topBar = 'from-emerald-500 to-green-400';
        let barColor = 'bg-emerald-500';
        let stockColor = 'text-emerald-600 dark:text-emerald-400';
        let healthPill = `<span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50">${pct}% disp.</span>`;

        if (stock === 0) {
            topBar = 'from-red-500 to-rose-400';
            barColor = 'bg-red-500';
            stockColor = 'text-red-500';
            healthPill = `<span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-800/50">Agotado</span>`;
        } else if (pct < 50) {
            topBar = 'from-amber-400 to-orange-500';
            barColor = 'bg-amber-400';
            stockColor = 'text-amber-600 dark:text-amber-400';
            healthPill = `<span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/50">${pct}% disp.</span>`;
        }

        const st = catStyles[i.category] || catStyles['Otro'];
        const custodian = i.custodianId ? (window.players || []).find(p => p && p.id === i.custodianId) : null;

        let custodianHtml = '';
        if (window.isAdmin) {
            const opts = `<option value="">🏠 En el Club</option>` + activeMembers.map(p =>
                `<option value="${p.id}" ${p.id === i.custodianId ? 'selected' : ''}>👤 ${p.name}${p.isStaff ? ' (CT)' : ''}</option>`
            ).join('');
            custodianHtml = `
                <div class="mt-3.5">
                    <label class="block text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">Custodia rápida</label>
                    <select onchange="window.quickChangeCustodian('${i.id}', this.value)" class="input-premium py-2 px-3 text-xs font-bold w-full cursor-pointer">
                        ${opts}
                    </select>
                </div>`;
        } else if (custodian) {
            const cName = (custodian.name || '?').trim();
            const cAvatar = custodian.image
                ? `<img src="${custodian.image}" class="w-6 h-6 rounded-full object-cover ring-1 ring-brand-300 dark:ring-brand-700 shrink-0">`
                : `<div class="w-6 h-6 rounded-full bg-brand-200 dark:bg-brand-800 text-brand-700 dark:text-brand-200 font-black text-[10px] flex items-center justify-center shrink-0">${cName.charAt(0).toUpperCase()}</div>`;
            custodianHtml = `<div class="mt-3.5 flex items-center gap-2.5 bg-brand-50/80 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 px-3 py-2 rounded-xl border border-brand-200/70 dark:border-brand-800/40 text-xs font-bold">${cAvatar}<span class="truncate">Custodia: ${cName}</span></div>`;
        } else {
            custodianHtml = `<div class="mt-3.5 flex items-center gap-2.5 bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs font-bold"><span class="w-6 h-6 rounded-full bg-slate-200/80 dark:bg-slate-700 flex items-center justify-center text-[10px] shrink-0"><i class="fas fa-warehouse"></i></span><span>En el Club</span></div>`;
        }

        const lostControls = window.isAdmin
            ? `<div class="flex items-center justify-center gap-1.5 mt-1">
                   <button type="button" onclick="window.adjustInventoryLost('${i.id}', -1)" ${lost <= 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-200/80 dark:bg-slate-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-slate-600 dark:text-slate-200 disabled:opacity-35 text-[10px] font-black flex items-center justify-center transition" title="Recuperar 1 unidad"><i class="fas fa-minus"></i></button>
                   <span class="font-sport font-black text-2xl text-red-500 leading-none min-w-[20px]">${lost}</span>
                   <button type="button" onclick="window.adjustInventoryLost('${i.id}', 1)" ${lost >= total ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 disabled:opacity-35 text-[10px] font-black flex items-center justify-center transition" title="Registrar 1 pérdida"><i class="fas fa-plus"></i></button>
               </div>`
            : `<p class="font-sport font-black text-2xl text-red-500 leading-none mt-1">${lost}</p>`;

        grid.innerHTML += `
        <div class="bg-white dark:bg-darkcard rounded-2xl shadow-soft dark:shadow-soft-dark border border-slate-200 dark:border-slate-800 p-5 pt-6 relative overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${topBar}"></div>
            <div class="admin-only ${delCls} absolute top-4 right-4 flex gap-1.5 z-10">
                <button onclick="window.editInventoryItem('${i.id}')" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-brand-500 hover:bg-brand-50 transition"><i class="fas fa-edit text-xs"></i></button>
                <button onclick="window.deleteInventoryItem('${i.id}')" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-red-400 hover:bg-red-50 transition"><i class="fas fa-trash text-xs"></i></button>
            </div>

            <div class="flex items-center gap-3 mb-4 pr-14">
                <div class="w-11 h-11 rounded-xl ${st.bg} flex items-center justify-center text-lg shrink-0"><i class="fas ${st.icon}"></i></div>
                <div class="min-w-0">
                    <h3 class="font-black text-slate-900 dark:text-white leading-tight truncate">${i.name}</h3>
                    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">${i.category || 'Otro'}</p>
                </div>
            </div>

            <div class="mb-3.5">
                <div class="flex justify-between items-center mb-1.5">
                    <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Stock Disponible</span>
                    ${healthPill}
                </div>
                <div class="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div class="${barColor} h-full rounded-full transition-all duration-500" style="width:${pct}%"></div>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-center bg-slate-50 dark:bg-slate-900/50 rounded-xl p-2.5 border border-slate-100 dark:border-slate-800">
                <div><p class="text-[9px] font-bold uppercase text-slate-400">Total</p><p class="font-sport font-black text-2xl text-slate-700 dark:text-slate-300 leading-none mt-1">${total}</p></div>
                <div class="border-l border-slate-200 dark:border-slate-700"><p class="text-[9px] font-bold uppercase text-slate-400">Pérdida</p>${lostControls}</div>
                <div class="border-l border-slate-200 dark:border-slate-700"><p class="text-[9px] font-bold uppercase text-slate-400">Stock</p><p class="font-sport font-black text-2xl ${stockColor} leading-none mt-1">${stock}</p></div>
            </div>

            <div class="mt-auto">
                ${custodianHtml}
                ${i.notes ? `<p class="mt-3 text-[11px] font-medium text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">"${i.notes}"</p>` : ''}
            </div>
        </div>`;
    });
};
window.exportMatchResult = function(id) {
    const m = (window.matches || []).find(x => x.id === id);
    if (!m) return;
    const container = document.getElementById('result-render-container');
    const modal = document.getElementById('modalMatchResult');
    if (!container || !modal) return;

    const us = m.status === 'forfait' ? 3 : (parseInt(m.goalsUs) || 0);
    const them = m.status === 'forfait' ? 0 : (parseInt(m.goalsThem) || 0);
    const isWin = us > them, isDraw = us === them;

    const outcomeLabel = m.status === 'forfait' ? 'VICTORIA POR FORFAIT' : (isWin ? 'VICTORIA' : (isDraw ? 'EMPATE' : 'RESULTADO FINAL'));
    const accentColor = m.status === 'forfait' ? '#a855f7' : (isWin ? '#10b981' : (isDraw ? '#f59e0b' : '#f43f5e'));
    const scoreGlow = isWin ? 'text-emerald-400' : (isDraw ? 'text-amber-300' : 'text-white');

    const dStr = m.date ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase() : '';
    const tStr = typeof window.formatMatchTime === 'function' ? window.formatMatchTime(m.time) : (m.time || '');
    const metaLine = [dStr, tStr, `FÚTBOL ${m.modality === 'f7' ? '7' : '11'}`].filter(Boolean).join(' · ');

    const scorersArr = (m.events || []).filter(e => ['goals', 'penalty', 'freekick'].includes(e.type)).map(e => {
        const p = (window.players || []).find(x => x.id === e.playerId);
        const pName = p ? (p.showAlias && p.alias ? p.alias : (p.name || '').split(' ')[0]) : 'Gol';
        const tag = e.type === 'penalty' ? ' (P)' : (e.type === 'freekick' ? ' (TL)' : '');
        return `⚽ ${pName}${tag}${e.minute ? ` ${e.minute}'` : ''}`;
    });

    const mvpObj = (m.status === 'finished' && m.mvp) ? (window.players || []).find(x => x.id === m.mvp) : null;
    const mvpName = mvpObj ? (mvpObj.showAlias && mvpObj.alias ? mvpObj.alias : mvpObj.name) : '';
    const oppColor = m.oppColor || '#ef4444';

    container.innerHTML = `
        <div id="match-result-node" class="match-result-export" style="height:auto; min-height:440px; padding:26px 22px 46px; background:linear-gradient(155deg, #020617 0%, #082f49 55%, #0f172a 100%); border:2px solid rgba(56,189,248,0.35); position:relative; overflow:hidden;">
            <div style="position:absolute; top:0; left:0; right:0; height:5px; background:${accentColor};"></div>
            <div style="position:absolute; top:-50px; left:50%; transform:translateX(-50%); width:240px; height:150px; border-radius:9999px; background:radial-gradient(circle, rgba(14,165,233,0.3) 0%, transparent 70%); pointer-events:none;"></div>

            <span class="relative z-10 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.22em] text-white mb-2" style="background:${accentColor}; box-shadow:0 4px 12px rgba(0,0,0,0.3);">${outcomeLabel}</span>
            <p class="relative z-10 text-xs font-black uppercase tracking-[0.18em] text-sky-200 text-center">${m.tournament || 'PARTIDO OFICIAL'}${m.matchday ? ` · J${m.matchday}` : ''}</p>
            <p class="relative z-10 text-[9px] font-bold text-slate-300/75 uppercase tracking-widest mt-1 mb-6 text-center">${metaLine}</p>

            <div class="relative z-10 flex items-center justify-between w-full px-3 py-5 rounded-2xl mb-5" style="background:rgba(15,23,42,0.65); border:1px solid rgba(255,255,255,0.12);">
                <div class="flex flex-col items-center w-[34%]">
                    <div class="w-16 h-16 rounded-full bg-white p-1.5 shadow-xl mb-2 flex items-center justify-center overflow-hidden">
                        <img src="escudo.png" class="w-full h-full object-cover" onerror="this.style.display='none'">
                    </div>
                    <span class="font-black text-[11px] uppercase tracking-wider text-white text-center leading-tight">NISUS FC</span>
                </div>
                <div class="flex items-center justify-center gap-2.5 w-[32%]">
                    <span class="text-5xl font-black leading-none ${scoreGlow}" style="text-shadow:0 4px 14px rgba(0,0,0,0.45);">${us}</span>
                    <span class="text-2xl font-black text-white/30">-</span>
                    <span class="text-5xl font-black leading-none text-white" style="text-shadow:0 4px 14px rgba(0,0,0,0.45);">${them}</span>
                </div>
                <div class="flex flex-col items-center w-[34%]">
                    <div class="w-16 h-16 rounded-full shadow-xl mb-2 flex items-center justify-center text-2xl font-black text-white" style="background:${oppColor}; border:3px solid rgba(255,255,255,0.35); text-shadow:0 2px 6px rgba(0,0,0,0.45);">
                        ${(m.opponent || 'R').charAt(0).toUpperCase()}
                    </div>
                    <span class="font-black text-[11px] uppercase tracking-wider text-white text-center leading-tight truncate w-full">${m.opponent || 'Rival'}</span>
                </div>
            </div>

            ${scorersArr.length > 0 && m.status !== 'forfait' ? `
                <div class="relative z-10 w-full rounded-xl px-3.5 py-2.5 mb-3 text-center" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1);">
                    <p class="text-[8px] font-black uppercase tracking-[0.25em] text-sky-300/80 mb-1">GOLEADORES</p>
                    <p class="text-[11px] font-bold text-white leading-relaxed">${scorersArr.join(' · ')}</p>
                </div>` : ''}

            ${mvpName ? `
                <div class="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full mt-1" style="background:rgba(250,204,21,0.16); border:1px solid rgba(250,204,21,0.45);">
                    <span class="text-xs">⭐</span>
                    <span class="text-[10px] font-black uppercase tracking-widest text-amber-300">MVP: ${mvpName}</span>
                </div>` : ''}

            <p style="position:absolute; bottom:14px; left:0; right:0; text-align:center;" class="text-[8px] font-black tracking-[0.3em] text-slate-400/70 uppercase">NISUS FC · RESULTADO OFICIAL</p>
        </div>`;

    modal.classList.remove('hidden');
    document.getElementById('btn-download-result').onclick = function() {
        const node = document.getElementById('match-result-node');
        const btn = this;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generando...';
        html2canvas(node, { backgroundColor: null, scale: 3, useCORS: true }).then(async cv => {
            const res = await window.shareOrDownloadCanvas(cv, `Resultado_NISUS_vs_${(m.opponent || 'Rival').replace(/\s+/g, '_')}.png`, `NISUS FC vs ${m.opponent || 'Rival'}`);
            btn.innerHTML = res === 'shared' ? '<i class="fas fa-check"></i> ¡Compartido!' : '<i class="fas fa-share-alt"></i> Compartir Resultado';
            if (res === 'shared') setTimeout(() => btn.innerHTML = '<i class="fas fa-share-alt"></i> Compartir Resultado', 2000);
        }).catch(() => {
            window.showToast('Error al generar imagen', true);
            btn.innerHTML = '<i class="fas fa-share-alt"></i> Compartir Resultado';
        });
    };
};

window.openPlayerFinancialReport = function(playerId) {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const p = (window.players || []).find(x => x.id === playerId);
    if (!p) return;

    const dData = window.getPlayerDebts(playerId);
    const totalSym = typeof window.getDebtsListSymbol === 'function' ? window.getDebtsListSymbol(dData.debts) : '$';
    const paidTxs = (window.finances || []).filter(t => t.playerId === playerId && t.type === 'income' && window.getValidCashAmount(t) > 0);
    const totalPaid = paidTxs.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);

    document.getElementById('pf-player-name').textContent = p.name;
    document.getElementById('pf-debt').textContent = `${totalSym}${dData.total.toFixed(2)}`;
    document.getElementById('pf-paid').textContent = `$${totalPaid.toFixed(2)}`;

    const listEl = document.getElementById('pf-transactions-list');
    listEl.innerHTML = '';

    dData.debts.forEach(d => {
        const sym = typeof window.getDebtCurrencySymbol === 'function' ? window.getDebtCurrencySymbol(d) : '$';
        const dStr = (d.date && d.date.includes('-')) ? new Date(d.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Pendiente';
        listEl.innerHTML += `
            <li class="px-5 py-3.5 flex justify-between items-center bg-red-50/40 dark:bg-red-900/10">
                <div class="pr-3 min-w-0">
                    <p class="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">${d.desc}</p>
                    <p class="text-[10px] text-red-500 font-bold uppercase">${dStr} · Por Pagar</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="font-black text-sm text-red-600 dark:text-red-400">${sym}${d.amount.toFixed(2)}</span>
                    <button onclick="window.forgiveSpecificDebt('${p.id}', '${d.id}', ${d.amount}); document.getElementById('modal-player-finances').classList.add('hidden');" class="text-slate-400 hover:text-red-500 text-xs p-1" title="Anular deuda"><i class="fas fa-trash-alt"></i></button>
                </div>
            </li>`;
    });

    paidTxs.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).forEach(t => {
        const dStr = (t.date && t.date.includes('-')) ? new Date(t.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
        listEl.innerHTML += `
            <li class="px-5 py-3.5 flex justify-between items-center">
                <div class="pr-3 min-w-0">
                    <p class="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">${t.description || t.category}</p>
                    <p class="text-[10px] text-slate-400">${dStr} · Pagado</p>
                </div>
                <span class="font-black text-sm text-green-600 dark:text-green-400">+$${(t.amount || 0).toFixed(2)}</span>
            </li>`;
    });

    if (listEl.innerHTML === '') {
        listEl.innerHTML = '<li class="p-6 text-center text-sm text-slate-500 italic">Sin movimientos registrados para este jugador</li>';
    }

    const btnWa = document.getElementById('pf-btn-wa');
    const btnPay = document.getElementById('pf-btn-pay');
    if (dData.total > 0.01) {
        btnWa.classList.remove('hidden'); btnWa.classList.add('flex');
        btnPay.classList.remove('hidden'); btnPay.classList.add('flex');
        btnWa.onclick = () => window.sendDirectWhatsApp(p.id);
        btnPay.onclick = () => {
            document.getElementById('modal-player-finances').classList.add('hidden');
            window.openPaySpecific(p.id);
        };
    } else {
        btnWa.classList.add('hidden'); btnWa.classList.remove('flex');
        btnPay.classList.add('hidden'); btnPay.classList.remove('flex');
    }

    document.getElementById('modal-player-finances').classList.remove('hidden');
};

window.switchMatchesTab = function(tab) {
    const vActive = document.getElementById('view-active-matches');
    const vArch = document.getElementById('view-archived-matches');
    const bActive = document.getElementById('btn-tab-active');
    const bArch = document.getElementById('btn-tab-archived');
    const activeCls = "flex-1 sm:flex-none px-5 py-2.5 rounded-lg text-xs font-black transition bg-white dark:bg-slate-700 text-brand-600 dark:text-brand-400 shadow-sm";
    const inactiveCls = "flex-1 sm:flex-none px-5 py-2.5 rounded-lg text-xs font-black transition text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200";

    if (tab === 'archived') {
        vActive.classList.add('hidden'); vArch.classList.remove('hidden');
        bActive.className = inactiveCls; bArch.className = activeCls;
        window.renderArchivedMatches();
    } else {
        vArch.classList.add('hidden'); vActive.classList.remove('hidden');
        bArch.className = inactiveCls; bActive.className = activeCls;
        window.renderMatches();
    }
};

window.toggleArchivedTournament = function(idx) {
    const list = document.getElementById(`arch-list-${idx}`);
    const chev = document.getElementById(`arch-chev-${idx}`);
    const lbl = document.getElementById(`arch-lbl-${idx}`);
    if (!list) return;
    const isHidden = list.classList.toggle('hidden');
    if (chev) chev.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
    if (lbl) lbl.textContent = isHidden ? 'Ver partidos' : 'Ocultar partidos';
};

window.renderArchivedMatches = function() {
    const container = document.getElementById('archived-tournaments-list');
    if (!container) return;
    const archived = (window.matches || []).filter(m => m && m.status === 'archived');
    if (archived.length === 0) {
        container.innerHTML = '<div class="col-span-full text-center py-10 text-slate-500 bg-white dark:bg-darkcard rounded-2xl border border-slate-200 dark:border-slate-800">No hay torneos cerrados todavía</div>';
        return;
    }

    const groups = {};
    archived.forEach(m => {
        const key = (m.tournament || 'Torneo Sin Nombre').trim();
        if (!groups[key]) groups[key] = [];
        groups[key].push(m);
    });

    // Ordenar torneos del más reciente al más antiguo según su último partido
    const sortedTourneys = Object.keys(groups).sort((a, b) => {
        const maxA = Math.max(...groups[a].map(m => new Date(m.date || 0).getTime()));
        const maxB = Math.max(...groups[b].map(m => new Date(m.date || 0).getTime()));
        return maxB - maxA;
    });

    container.innerHTML = '';
    sortedTourneys.forEach((tName, idx) => {
        const ms = [...groups[tName]].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        let w = 0, d = 0, l = 0, gf = 0, ga = 0;
        ms.forEach(m => {
            const us = parseInt(m.goalsUs) || 0, them = parseInt(m.goalsThem) || 0;
            gf += us; ga += them;
            if (us > them) w++; else if (us < them) l++; else d++;
        });
        const pts = w * 3 + d;

        const matchesRows = ms.map(m => {
            const us = parseInt(m.goalsUs) || 0, them = parseInt(m.goalsThem) || 0;
            const res = us > them ? 'V' : (us < them ? 'D' : 'E');
            const badgeCls = res === 'V'
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : (res === 'D'
                    ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30');
            const usCol = res === 'V' ? 'text-emerald-500' : (res === 'D' ? 'text-red-500' : 'text-amber-500');
            const dStr = m.date && m.date.includes('-')
                ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
                : 'S/F';
            const isF11 = m.modality === 'f11';
            const subMeta = [dStr, m.matchday ? `J${m.matchday}` : '', `F${isF11 ? 11 : 7}`].filter(Boolean).join(' · ');

            return `
                <div onclick="window.editMatch('${m.id}')" class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/70 dark:border-slate-800 cursor-pointer transition">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="w-7 h-7 rounded-lg border ${badgeCls} flex items-center justify-center font-sport text-sm font-black shrink-0">${res}</span>
                        <div class="min-w-0">
                            <p class="text-xs font-black text-slate-800 dark:text-white truncate">vs ${m.opponent || 'Rival'}</p>
                            <p class="text-[10px] font-bold text-slate-400 truncate">${subMeta}</p>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        <span class="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 font-sport text-lg font-black leading-none">
                            <span class="${usCol}">${us}</span><span class="text-slate-300 dark:text-slate-600 mx-0.5">-</span><span class="text-slate-700 dark:text-slate-200">${them}</span>
                        </span>
                        <button type="button" onclick="event.stopPropagation(); window.exportMatchResult('${m.id}')" class="w-7 h-7 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 hover:bg-brand-100 flex items-center justify-center transition" title="Ver placa de resultado">
                            <i class="fas fa-share-alt text-[10px]"></i>
                        </button>
                    </div>
                </div>`;
        }).join('');

        container.innerHTML += `
            <div class="bg-white dark:bg-darkcard rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft flex flex-col self-start">
                <div onclick="window.toggleArchivedTournament(${idx})" class="cursor-pointer select-none">
                    <div class="flex justify-between items-start gap-2 mb-4">
                        <div class="min-w-0">
                            <span class="text-[9px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-500 px-2.5 py-1 rounded-lg"><i class="fas fa-archive mr-1"></i>Archivado</span>
                            <h3 class="text-lg font-black text-slate-900 dark:text-white mt-2 leading-tight">${tName}</h3>
                        </div>
                        <div class="text-right shrink-0">
                            <span class="text-xs font-black text-brand-600 dark:text-brand-400 block">${ms.length} PJ</span>
                            <span class="text-[10px] font-bold text-slate-400">${pts} pts</span>
                        </div>
                    </div>
                    <div class="grid grid-cols-4 gap-2 text-center bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                        <div><p class="text-[9px] font-bold text-slate-400">V</p><p class="font-sport text-2xl font-black text-emerald-500 leading-none mt-0.5">${w}</p></div>
                        <div><p class="text-[9px] font-bold text-slate-400">E</p><p class="font-sport text-2xl font-black text-slate-500 leading-none mt-0.5">${d}</p></div>
                        <div><p class="text-[9px] font-bold text-slate-400">D</p><p class="font-sport text-2xl font-black text-red-500 leading-none mt-0.5">${l}</p></div>
                        <div><p class="text-[9px] font-bold text-slate-400">GF/GC</p><p class="font-sport text-2xl font-black text-slate-700 dark:text-slate-200 leading-none mt-0.5">${gf}:${ga}</p></div>
                    </div>
                </div>
                <button type="button" onclick="window.toggleArchivedTournament(${idx})" class="mt-4 w-full py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 hover:bg-brand-50 dark:hover:bg-brand-900/30 text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 text-xs font-bold transition flex items-center justify-center gap-2">
                    <span id="arch-lbl-${idx}">Ver partidos</span>
                    <i id="arch-chev-${idx}" class="fas fa-chevron-down text-[10px] transition-transform duration-200"></i>
                </button>
                <div id="arch-list-${idx}" class="hidden mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 max-h-72 overflow-y-auto custom-scroll pr-1">
                    ${matchesRows}
                </div>
            </div>`;
    });
};

window.openArchiveCompetition = function() {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const activeTourneys = [...new Set((window.matches || []).filter(m => m && m.status !== 'archived' && m.tournament).map(m => m.tournament.trim()))];
    if (activeTourneys.length === 0) return window.showToast('No hay torneos activos para cerrar', true);

    const sel = document.getElementById('comp-archive-select');
    sel.innerHTML = activeTourneys.map(t => `<option value="${t}">${t}</option>`).join('');
    document.getElementById('modal-archive-comp').classList.remove('hidden');
};

window.confirmArchiveCompetition = async function() {
    if (!window.isAdmin) return;
    const tName = document.getElementById('comp-archive-select').value;
    if (!tName) return;
    const toArchive = (window.matches || []).filter(m => m && m.status !== 'archived' && (m.tournament || '').trim() === tName);
    if (toArchive.length === 0) return;

    const btn = document.getElementById('btn-archive-comp');
    btn.disabled = true;
    try {
        const batch = db.batch();
        toArchive.forEach(m => {
            const goalsUs = m.status === 'forfait' ? 3 : (m.goalsUs ?? 0);
            const goalsThem = m.status === 'forfait' ? 0 : (m.goalsThem ?? 0);
            batch.update(db.collection(window.matchesPath).doc(m.id), { status: 'archived', goalsUs, goalsThem });
        });
        await batch.commit();
        document.getElementById('modal-archive-comp').classList.add('hidden');
        window.showToast(`Torneo "${tName}" archivado (${toArchive.length} partidos)`);
        window.switchMatchesTab('archived');
    } catch (e) {
        window.showToast('Error al archivar torneo', true);
    } finally {
        btn.disabled = false;
    }
};

window.openSeasonCloseModal = function() {
    if (!window.isAdmin) return window.showToast('Solo Lectura', true);
    const activeMatches = (window.matches || []).filter(m => m && m.status !== 'archived');
    if (activeMatches.length === 0) return window.showToast('No hay partidos activos para archivar', true);

    const finished = activeMatches.filter(m => m.status === 'finished' || m.status === 'forfait').length;
    document.getElementById('season-close-name').value = '';
    document.getElementById('season-close-summary').innerHTML = `
        <p class="font-bold text-purple-800 dark:text-purple-300"><i class="fas fa-futbol mr-1"></i> Partidos a archivar: ${activeMatches.length}</p>
        <p class="text-xs text-purple-600 dark:text-purple-400 mt-1">Finalizados: ${finished} · Pendientes: ${activeMatches.length - finished}</p>`;
    document.getElementById('modalSeasonClose').classList.remove('hidden');
};

window.executeSeasonClose = async function() {
    if (!window.isAdmin) return;
    const seasonName = document.getElementById('season-close-name').value.trim();
    if (!seasonName) return window.showToast('Ingresa el nombre oficial de la temporada', true);

    const activeMatches = (window.matches || []).filter(m => m && m.status !== 'archived');
    const btn = document.getElementById('btn-confirm-season');
    btn.disabled = true;
    try {
        const batch = db.batch();
        activeMatches.forEach(m => {
            batch.update(db.collection(window.matchesPath).doc(m.id), {
                status: 'archived',
                season: m.season || seasonName
            });
        });
        await batch.commit();
        document.getElementById('modalSeasonClose').classList.add('hidden');
        window.showToast(`Temporada "${seasonName}" archivada con éxito`);
    } catch (e) {
        window.showToast('Error al cerrar temporada', true);
    } finally {
        btn.disabled = false;
    }
};

window.clearFinancialHistory = function() {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    if (!window.finances || window.finances.length === 0) return window.showToast('El historial ya está vacío', true);

    window.showConfirm('¿Borrar TODO el historial financiero y dejar las deudas en $0.00? Esta acción no se puede deshacer.', async () => {
        try {
            const batch = db.batch();
            window.finances.forEach(t => batch.delete(db.collection(window.financesPath).doc(t.id)));
            window.players.forEach(p => batch.set(db.collection(window.playersPath).doc(p.id), { debtAmount: 0, isPaidUp: true }, { merge: true }));
            await batch.commit();
            window.showToast('Historial financiero reiniciado');
        } catch (e) {
            window.showToast('Error al limpiar historial', true);
        }
    });
};

window.migrarFotosAStorage = async function() {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const pending = (window.players || []).filter(p => p && typeof p.image === 'string' && p.image.startsWith('data:image'));
    if (pending.length === 0) return window.showToast('Todas las fotos ya están optimizadas en la nube');

    const btn = document.getElementById('btn-migrar-fotos');
    if (btn) { btn.disabled = true; btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Migrando (0/${pending.length})...`; }

    let migrated = 0;
    for (const p of pending) {
        try {
            const res = await fetch(p.image);
            const blob = await res.blob();
            const ref = firebase.storage().ref(`jugadores/${p.id}.jpg`);
            await ref.put(blob);
            const url = await ref.getDownloadURL();
            await db.collection(window.playersPath).doc(p.id).update({ image: url });
            migrated++;
            if (btn) btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Migrando (${migrated}/${pending.length})...`;
        } catch (err) {
            console.error('Error migrando foto de', p.name, err);
        }
    }
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-cloud-upload-alt"></i> Migrar Fotos'; }
    window.showToast(`Se migraron ${migrated} foto(s) a Firebase Storage`);
};
window.buildSmoothTicker = function(itemsHtmlArray, speedPerItem = 4) {
    if (!itemsHtmlArray || itemsHtmlArray.length === 0) return '';
    const reps = Math.max(1, Math.ceil(6 / itemsHtmlArray.length));
    let half = '';
    for (let i = 0; i < reps; i++) half += itemsHtmlArray.join('');
    const duration = Math.max(18, itemsHtmlArray.length * reps * speedPerItem);
    return `<div class="ticker-track" style="--ticker-speed: ${duration}s;">${half}${half}</div>`;
};

window.renderFinancesTicker = function() {
    const el = document.getElementById('finances-ticker');
    if (!el) return;
    const debtors = [];
    (window.players || []).filter(p => p && !p.isStaff && (p.status === 'active' || !p.status)).forEach(p => {
        const d = window.getPlayerDebts(p.id);
        if (d.total > 0.01) {
            const sym = typeof window.getDebtsListSymbol === 'function' ? window.getDebtsListSymbol(d.debts) : '$';
            debtors.push({ id: p.id, name: (p.name || 'Jugador').trim(), total: d.total, sym });
        }
    });
    debtors.sort((a, b) => b.total - a.total);

    if (debtors.length === 0) {
        el.innerHTML = `<span class="px-4 text-xs font-bold text-green-600 dark:text-green-400"><i class="fas fa-check-circle mr-1"></i> Todo el plantel está solvente y al día</span>`;
        return;
    }

    const items = debtors.map(d => {
        const bsTxt = window.currentExchangeRate ? ` <span class="text-[10px] text-slate-400 font-medium">(≈ ${(d.total * window.currentExchangeRate).toFixed(2)} Bs)</span>` : '';
        const clickAttr = window.isAdmin ? `onclick="window.openPaySpecific('${d.id}')" class="inline-flex items-center gap-2 px-5 text-xs cursor-pointer hover:opacity-75 transition"` : `class="inline-flex items-center gap-2 px-5 text-xs"`;
        return `<div ${clickAttr}><span class="w-2 h-2 rounded-full bg-red-500"></span><span class="font-bold text-slate-700 dark:text-slate-200">${d.name}:</span><span class="font-black text-red-600 dark:text-red-400">${d.sym}${d.total.toFixed(2)}</span>${bsTxt}<span class="text-slate-300 dark:text-slate-700 ml-3">•</span></div>`;
    });
    el.innerHTML = window.buildSmoothTicker(items, 4);
};

window.renderMatchesTicker = function() {
    const el = document.getElementById('matches-ticker');
    if (!el) return;
    let pending = (window.matches || []).filter(m => m && m.status === 'pending');
    if (window.currentFilter !== 'all') pending = pending.filter(m => m.modality === window.currentFilter);
    pending.sort((a, b) => new Date(a.date) - new Date(b.date));

    const nx = pending[0];
    if (!nx) {
        el.innerHTML = `<span class="px-4 text-xs font-bold text-brand-100 dark:text-slate-400 italic">No hay próximos partidos agendados en esta modalidad</span>`;
        return;
    }

    const dStr = nx.date ? new Date(nx.date + 'T12:00:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' }).toUpperCase() : 'FECHA POR DEFINIR';
    const mod = nx.modality === 'f7' ? 'Fútbol 7' : 'Fútbol 11';
    const kit = nx.kit === 'black' ? 'Uniforme Negro' : 'Uniforme Blanco/Azul';
    const loc = nx.location ? (nx.location.startsWith('http') ? 'Ubicación con Mapa' : nx.location) : 'Cancha por confirmar';

    const segment = `<div onclick="window.editMatch('${nx.id}')" class="inline-flex items-center gap-3 px-6 text-xs cursor-pointer hover:opacity-85 transition"><span class="font-black text-amber-300 uppercase tracking-wide">VS ${nx.opponent}</span><span class="text-white/40">|</span><span class="font-bold"><i class="far fa-calendar-alt mr-1 text-brand-300"></i>${dStr}</span><span class="text-white/40">|</span><span class="font-bold"><i class="fas fa-trophy mr-1 text-amber-300"></i>${nx.tournament || 'Amistoso'} (${mod})</span><span class="text-white/40">|</span><span class="font-medium text-brand-100"><i class="fas fa-tshirt mr-1"></i>${kit}</span><span class="text-white/40">|</span><span class="font-medium text-brand-100"><i class="fas fa-map-marker-alt mr-1"></i>${loc}</span><span class="text-amber-400 ml-4">⚡</span></div>`;
    el.innerHTML = window.buildSmoothTicker([segment], 7);
};
window.setupKeyboardShortcuts = function() {
    if (window._nisusKeyShortcutsReady) return;
    window._nisusKeyShortcutsReady = true;

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const pinModal = document.getElementById('pinModal');
            if (pinModal && !pinModal.classList.contains('hidden') && document.activeElement?.id === 'admin-pin') {
                e.preventDefault();
                if (typeof window.verifyPin === 'function') window.verifyPin();
            }
            return;
        }

        if (e.key !== 'Escape') return;

        const receiptModal = document.getElementById('nisusReceiptPreviewModal');
        if (receiptModal && !receiptModal.classList.contains('hidden')) {
            if (typeof window.closeReceiptPreview === 'function') window.closeReceiptPreview();
            return;
        }
        const proofModal = document.getElementById('nisusProofViewerModal');
        if (proofModal && !proofModal.classList.contains('hidden')) {
            if (typeof window.closeProofViewer === 'function') window.closeProofViewer();
            return;
        }
        const confirmModal = document.getElementById('confirmModal');
        if (confirmModal && !confirmModal.classList.contains('hidden')) {
            if (typeof window.closeConfirm === 'function') window.closeConfirm();
            return;
        }
        const pinModal = document.getElementById('pinModal');
        if (pinModal && !pinModal.classList.contains('hidden')) {
            if (typeof window.closePinModal === 'function') window.closePinModal();
            return;
        }

        const genericModals = ['modalPaySpecific', 'modalMatchResult', 'modal-player-finances', 'modal-archive-comp', 'modalSeasonClose', 'modal-report-payment'];
        for (const mId of genericModals) {
            const el = document.getElementById(mId);
            if (el && !el.classList.contains('hidden')) {
                el.classList.add('hidden');
                return;
            }
        }

        const sideMenu = document.getElementById('side-menu');
        if (sideMenu && !sideMenu.classList.contains('-translate-x-full')) {
            if (typeof window.toggleMenu === 'function') window.toggleMenu();
        }
    });
};
window._globalSearchActions = [];

window.closeGlobalSearch = function() {
    const modal = document.getElementById('nisusGlobalSearchModal');
    if (modal) modal.classList.add('hidden');
};

window.openGlobalSearch = function() {
    let modal = document.getElementById('nisusGlobalSearchModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'nisusGlobalSearchModal';
        modal.className = 'hidden fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-[85] flex items-start justify-center p-4 pt-14 sm:pt-20 modal-animate';
        modal.onclick = (e) => { if (e.target === modal) window.closeGlobalSearch(); };
        modal.innerHTML = `
            <div class="bg-white dark:bg-darkcard w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col max-h-[80vh]">
                <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3 bg-slate-50/90 dark:bg-slate-900/80">
                    <i class="fas fa-search text-brand-500 text-base pl-1"></i>
                    <input type="text" id="global-search-input" autocomplete="off" placeholder="Buscar jugador, dorsal, rival, torneo o utilería..." oninput="window.renderGlobalSearchResults()" class="public-filter flex-1 bg-transparent border-0 outline-none text-sm sm:text-base font-bold text-slate-900 dark:text-white placeholder-slate-400">
                    <kbd class="hidden sm:inline-block px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-black">ESC</kbd>
                    <button type="button" onclick="window.closeGlobalSearch()" class="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-500 hover:text-red-500 flex items-center justify-center transition shrink-0" title="Cerrar">
                        <i class="fas fa-times text-xs"></i>
                    </button>
                </div>
                <div id="global-search-results" class="p-3 overflow-y-auto custom-scroll space-y-4"></div>
                <div class="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex items-center justify-between text-[10px] font-bold text-slate-400">
                    <span><i class="fas fa-bolt text-amber-500 mr-1"></i>Enter abre el primer resultado</span>
                    <span class="hidden sm:inline">Atajo: Ctrl + K</span>
                </div>
            </div>`;
        document.body.appendChild(modal);

        const inp = document.getElementById('global-search-input');
        if (inp) {
            inp.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && window._globalSearchActions.length > 0) {
                    e.preventDefault();
                    window.runGlobalSearchAction(0);
                }
            });
        }
    }

    modal.classList.remove('hidden');
    const inp = document.getElementById('global-search-input');
    if (inp) {
        inp.value = '';
        setTimeout(() => inp.focus(), 30);
    }
    window.renderGlobalSearchResults();
};

window.runGlobalSearchAction = function(idx) {
    const fn = window._globalSearchActions[idx];
    window.closeGlobalSearch();
    if (typeof fn === 'function') fn();
};

window.renderGlobalSearchResults = function() {
    const box = document.getElementById('global-search-results');
    const inp = document.getElementById('global-search-input');
    if (!box || !inp) return;

    const q = inp.value.trim().toLowerCase();
    window._globalSearchActions = [];

    const addAction = (fn) => {
        const idx = window._globalSearchActions.length;
        window._globalSearchActions.push(fn);
        return idx;
    };

    const quickSections = [
        { id: 'dashboard',  lbl: 'Inicio',         icon: 'fa-home',           color: 'text-brand-500' },
        { id: 'players',    lbl: 'Plantilla',      icon: 'fa-users',          color: 'text-sky-500' },
        { id: 'matches',    lbl: 'Partidos',       icon: 'fa-futbol',         color: 'text-emerald-500' },
        { id: 'stats',      lbl: 'Estadísticas',   icon: 'fa-chart-bar',      color: 'text-amber-500' },
        { id: 'finances',   lbl: 'Finanzas',       icon: 'fa-wallet',         color: 'text-green-500' },
        { id: 'attendance', lbl: 'Entrenamientos', icon: 'fa-running',        color: 'text-purple-500' },
        { id: 'inventory',  lbl: 'Utilería',       icon: 'fa-boxes',          color: 'text-orange-500' }
    ];

    if (!q) {
        box.innerHTML = `
            <div>
                <p class="px-2 mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Accesos Rápidos</p>
                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    ${quickSections.map(s => {
                        const idx = addAction(() => window.showSection(s.id));
                        return `
                            <button type="button" onclick="window.runGlobalSearchAction(${idx})" class="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 hover:bg-brand-50 dark:hover:bg-brand-900/30 border border-slate-200/70 dark:border-slate-800 text-left transition">
                                <i class="fas ${s.icon} ${s.color} text-sm w-4 text-center"></i>
                                <span class="text-xs font-black text-slate-700 dark:text-slate-200 truncate">${s.lbl}</span>
                            </button>`;
                    }).join('')}
                </div>
            </div>`;
        return;
    }

    const secHits = quickSections.filter(s => s.lbl.toLowerCase().includes(q));

    const playerHits = (window.players || []).filter(p => {
        if (!p) return false;
        const pos = Array.isArray(p.positions) ? p.positions.join(' ') : (p.position || '');
        const hay = `${p.name || ''} ${p.alias || ''} ${p.number || ''} ${pos}`.toLowerCase();
        return hay.includes(q);
    }).slice(0, 6);

    const matchHits = (window.matches || []).filter(m => {
        if (!m) return false;
        const hay = `${m.opponent || ''} ${m.tournament || ''} ${m.season || ''} ${m.matchday || ''} ${m.location || ''}`.toLowerCase();
        return hay.includes(q);
    }).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 6);

    const invHits = (window.inventory || []).filter(i => {
        if (!i) return false;
        const hay = `${i.name || ''} ${i.category || ''} ${i.notes || ''}`.toLowerCase();
        return hay.includes(q);
    }).slice(0, 5);

    let html = '';

    if (playerHits.length > 0) {
        html += `
            <div>
                <p class="px-2 mb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Plantilla (${playerHits.length})</p>
                <div class="space-y-1">
                    ${playerHits.map(p => {
                        const idx = addAction(() => window.openPlayerProfile(p.id));
                        const nm = (p.name || 'Jugador').trim();
                        const posTxt = p.isStaff ? 'Cuerpo Técnico' : (p.mainPosition || (Array.isArray(p.positions) ? p.positions[0] : p.position) || 'Jugador');
                        const av = p.image
                            ? `<img src="${p.image}" class="w-9 h-9 rounded-xl object-cover shrink-0">`
                            : `<div class="w-9 h-9 rounded-xl bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-300 font-black text-xs flex items-center justify-center shrink-0">${nm.charAt(0).toUpperCase()}</div>`;
                        return `
                            <button type="button" onclick="window.runGlobalSearchAction(${idx})" class="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition text-left">
                                <div class="flex items-center gap-3 min-w-0">
                                    ${av}
                                    <div class="min-w-0">
                                        <p class="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">${p.number ? `#${p.number} · ` : ''}${nm}${p.alias ? ` <span class="font-medium italic text-slate-400">"${p.alias}"</span>` : ''}</p>
                                        <p class="text-[10px] font-bold text-slate-400 truncate">${posTxt}</p>
                                    </div>
                                </div>
                                <i class="fas fa-chevron-right text-[10px] text-slate-300 dark:text-slate-600 shrink-0"></i>
                            </button>`;
                    }).join('')}
                </div>
            </div>`;
    }

    if (matchHits.length > 0) {
        html += `
            <div>
                <p class="px-2 mb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Partidos (${matchHits.length})</p>
                <div class="space-y-1">
                    ${matchHits.map(m => {
                        const idx = addAction(() => window.editMatch(m.id));
                        const dStr = m.date && m.date.includes('-') ? new Date(m.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : 'S/F';
                        const isFin = ['finished', 'forfait', 'archived'].includes(m.status);
                        const scorePill = isFin
                            ? `<span class="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-sport text-base font-black text-slate-800 dark:text-white shrink-0">${m.status === 'forfait' ? '3-0' : `${m.goalsUs ?? 0}-${m.goalsThem ?? 0}`}</span>`
                            : `<span class="px-2 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 text-[10px] font-black shrink-0">Por Jugar</span>`;
                        return `
                            <button type="button" onclick="window.runGlobalSearchAction(${idx})" class="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition text-left">
                                <div class="flex items-center gap-3 min-w-0">
                                    <div class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-sm shrink-0"><i class="fas fa-futbol"></i></div>
                                    <div class="min-w-0">
                                        <p class="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">vs ${m.opponent || 'Rival'}</p>
                                        <p class="text-[10px] font-bold text-slate-400 truncate">${dStr} · ${m.tournament || 'Amistoso'}${m.modality ? ` · ${m.modality.toUpperCase()}` : ''}</p>
                                    </div>
                                </div>
                                ${scorePill}
                            </button>`;
                    }).join('')}
                </div>
            </div>`;
    }

    if (invHits.length > 0) {
        html += `
            <div>
                <p class="px-2 mb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Utilería (${invHits.length})</p>
                <div class="space-y-1">
                    ${invHits.map(i => {
                        const idx = addAction(() => {
                            window.inventoryCategoryFilter = i.category || 'all';
                            window.showSection('inventory');
                        });
                        const stock = Math.max(0, (parseInt(i.total) || 0) - (parseInt(i.lost) || 0));
                        return `
                            <button type="button" onclick="window.runGlobalSearchAction(${idx})" class="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition text-left">
                                <div class="flex items-center gap-3 min-w-0">
                                    <div class="w-9 h-9 rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center text-sm shrink-0"><i class="fas fa-box-open"></i></div>
                                    <div class="min-w-0">
                                        <p class="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">${i.name}</p>
                                        <p class="text-[10px] font-bold text-slate-400 truncate">${i.category || 'Otro'}</p>
                                    </div>
                                </div>
                                <span class="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-black text-slate-700 dark:text-slate-200 shrink-0">${stock} disp.</span>
                            </button>`;
                    }).join('')}
                </div>
            </div>`;
    }

    if (secHits.length > 0) {
        html += `
            <div>
                <p class="px-2 mb-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Secciones</p>
                <div class="flex flex-wrap gap-2 px-1">
                    ${secHits.map(s => {
                        const idx = addAction(() => window.showSection(s.id));
                        return `
                            <button type="button" onclick="window.runGlobalSearchAction(${idx})" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-900/30 text-xs font-black text-slate-700 dark:text-slate-200 transition">
                                <i class="fas ${s.icon} ${s.color}"></i> ${s.lbl}
                            </button>`;
                    }).join('')}
                </div>
            </div>`;
    }

    if (!html) {
        html = `
            <div class="py-10 text-center text-slate-400">
                <i class="fas fa-search text-2xl mb-2 opacity-40"></i>
                <p class="text-xs font-bold">No se encontraron resultados para "${inp.value.trim()}"</p>
            </div>`;
    }

    box.innerHTML = html;
};

window.initGlobalSearch = function() {
    const adminBtn = document.getElementById('btn-admin');
    if (adminBtn && adminBtn.parentNode && !document.getElementById('btn-global-search')) {
        const btn = document.createElement('button');
        btn.id = 'btn-global-search';
        btn.type = 'button';
        btn.onclick = window.openGlobalSearch;
        btn.title = 'Buscar en NISUS FC (Ctrl + K)';
        btn.className = adminBtn.className || 'w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition';
        btn.innerHTML = '<i class="fas fa-search text-xs sm:text-sm"></i>';
        adminBtn.parentNode.insertBefore(btn, adminBtn);
    }

    if (window._nisusGlobalSearchKeyReady) return;
    window._nisusGlobalSearchKeyReady = true;

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            const modal = document.getElementById('nisusGlobalSearchModal');
            if (modal && !modal.classList.contains('hidden')) window.closeGlobalSearch();
            else window.openGlobalSearch();
        } else if (e.key === 'Escape') {
            const modal = document.getElementById('nisusGlobalSearchModal');
            if (modal && !modal.classList.contains('hidden')) window.closeGlobalSearch();
        }
    });
};
window._activeSectionId = 'dashboard';
window._returnScrollState = null;

window.initScrollUX = function() {
    if (window._nisusScrollUXReady) return;
    window._nisusScrollUXReady = true;

    const detailSections = ['playerProfile', 'player-profile', 'playerForm', 'matchForm'];

    // 1. Envolver showSection para recordar y restaurar la posición al volver de un detalle
    if (typeof window.showSection === 'function' && !window.showSection._scrollWrapped) {
        const origShowSection = window.showSection;
        const wrappedShowSection = function(sectionId) {
            const visibleSec = Array.from(document.querySelectorAll('section[id]'))
                .find(el => !el.classList.contains('hidden'));
            const prevSec = visibleSec ? visibleSec.id : window._activeSectionId;
            const prevY = window.scrollY || document.documentElement.scrollTop || 0;

            if (detailSections.includes(sectionId) && prevSec && !detailSections.includes(prevSec)) {
                window._returnScrollState = { section: prevSec, scrollY: prevY };
            } else if (!detailSections.includes(sectionId) && window._returnScrollState && sectionId !== window._returnScrollState.section) {
                window._returnScrollState = null;
            }

            const result = origShowSection.apply(this, arguments);
            window._activeSectionId = sectionId;

            if (window._returnScrollState && sectionId === window._returnScrollState.section) {
                const targetY = window._returnScrollState.scrollY;
                window._returnScrollState = null;
                requestAnimationFrame(() => {
                    setTimeout(() => window.scrollTo(0, targetY), 50);
                });
            }

            if (typeof window._updateBackToTopBtn === 'function') {
                setTimeout(window._updateBackToTopBtn, 80);
            }
            return result;
        };
        wrappedShowSection._scrollWrapped = true;
        window.showSection = wrappedShowSection;
    }

    // 2. Crear botón flotante "Subir"
    let btn = document.getElementById('nisus-back-to-top');
    if (!btn) {
        btn = document.createElement('button');
        btn.id = 'nisus-back-to-top';
        btn.type = 'button';
        btn.title = 'Volver arriba';
        btn.setAttribute('aria-label', 'Volver arriba');
        btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
        btn.className = 'fixed bottom-24 sm:bottom-7 right-4 sm:right-7 z-40 w-11 h-11 rounded-full bg-brand-600/95 hover:bg-brand-500 text-white shadow-lg border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-200 opacity-0 translate-y-3 pointer-events-none active:scale-95';
        btn.innerHTML = '<i class="fas fa-arrow-up text-sm"></i>';
        document.body.appendChild(btn);
    }

    window._updateBackToTopBtn = function() {
        const b = document.getElementById('nisus-back-to-top');
        if (!b) return;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        if (y > 380) {
            b.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
            b.classList.add('opacity-100', 'translate-y-0');
        } else {
            b.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
            b.classList.remove('opacity-100', 'translate-y-0');
        }
    };

    window.addEventListener('scroll', window._updateBackToTopBtn, { passive: true });
    window._updateBackToTopBtn();
};

window.clearSectionSearch = function(sectionId) {
    const sec = document.getElementById(sectionId);
    if (!sec) return;
    sec.querySelectorAll('input[type="text"], input[type="search"]').forEach(inp => {
        if (inp.value) {
            inp.value = '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('keyup', { bubbles: true }));
        }
    });
};

window.enhanceEmptyStates = function() {
    const sectionIds = ['dashboard', 'players', 'matches', 'finances', 'stats', 'attendance', 'inventory', 'playerProfile', 'player-profile'];
    const emptyRegex = /(no hay|no se encontr|sin movimientos|sin registros|sin deudas|sin partidos|sin jugadores|sin entrenamientos|sin eventos|sin datos|ningún|ningun|al día|al dia|todo al día|todo al dia|sin resultados|no existen|vacío|vacio)/i;
    const positiveRegex = /(al día|al dia|sin deudas|sin morosos|todo pagado|sin pendientes)/i;

    const getMeta = (secId, text) => {
        if (positiveRegex.test(text)) {
            return {
                icon: 'fa-check-circle',
                badgeCls: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
                sub: 'Todo está en orden por aquí.'
            };
        }
        if (secId === 'matches' || /partido|torneo|jornada/i.test(text)) {
            return {
                icon: 'fa-futbol',
                badgeCls: 'bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/20',
                sub: 'Ajusta los filtros o espera el próximo encuentro.'
            };
        }
        if (secId === 'players' || /jugador|plantilla/i.test(text)) {
            return {
                icon: 'fa-users',
                badgeCls: 'bg-brand-500/12 text-brand-600 dark:text-brand-400 border-brand-500/20',
                sub: 'Prueba cambiando la búsqueda o la modalidad.'
            };
        }
        if (secId === 'finances' || secId === 'playerProfile' || secId === 'player-profile' || /movimiento|pago|finanz|deuda|egreso|ingreso/i.test(text)) {
            return {
                icon: 'fa-receipt',
                badgeCls: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/20',
                sub: 'Los movimientos aparecerán aquí al registrarse.'
            };
        }
        if (secId === 'attendance' || /entrenamiento|asistencia/i.test(text)) {
            return {
                icon: 'fa-running',
                badgeCls: 'bg-purple-500/12 text-purple-600 dark:text-purple-400 border-purple-500/20',
                sub: 'Aún no hay sesiones registradas en esta vista.'
            };
        }
        if (secId === 'inventory' || /utiler|stock|artículo|articulo|equipo/i.test(text)) {
            return {
                icon: 'fa-boxes',
                badgeCls: 'bg-orange-500/12 text-orange-600 dark:text-orange-400 border-orange-500/20',
                sub: 'No hay artículos disponibles en esta categoría.'
            };
        }
        if (secId === 'stats' || /estad|ranking|gol/i.test(text)) {
            return {
                icon: 'fa-chart-bar',
                badgeCls: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/20',
                sub: 'Se actualizará automáticamente al registrar partidos.'
            };
        }
        return {
            icon: 'fa-inbox',
            badgeCls: 'bg-slate-500/12 text-slate-500 dark:text-slate-400 border-slate-500/20',
            sub: 'No hay información para mostrar en este momento.'
        };
    };

    sectionIds.forEach(secId => {
        const sec = document.getElementById(secId);
        if (!sec || sec.classList.contains('hidden')) return;

        const hasActiveSearch = Array.from(sec.querySelectorAll('input[type="text"], input[type="search"]'))
            .some(inp => (inp.value || '').trim().length > 0);

        sec.querySelectorAll('p, div, li, td').forEach(el => {
            if (el.dataset.nisusEmpty === '1' || el.closest('[data-nisus-empty="1"]')) return;
            if (el.closest('button, a, header, nav, select, label, form, #nisus-initial-skeleton')) return;

            // Evitar tocar banners horizontales de próximo partido o tarjetas con contenido complejo
            if (el.children.length > 1) return;
            if (el.children.length === 1 && el.firstElementChild.tagName !== 'I') return;

            const rawText = (el.textContent || '').replace(/\s+/g, ' ').trim();
            if (rawText.length < 8 || rawText.length > 110) return;
            if (!emptyRegex.test(rawText)) return;

            const cls = typeof el.className === 'string' ? el.className : '';
            const isTableEmpty = el.tagName === 'TD' && el.parentElement && el.parentElement.children.length === 1;
            const isListEmpty = el.tagName === 'LI' && el.parentElement && el.parentElement.children.length === 1;
            const isCenteredPlaceholder = cls.includes('text-center') || (cls.includes('italic') && !cls.includes('text-white'));

            if (!isTableEmpty && !isListEmpty && !isCenteredPlaceholder) return;

            // Proteger cintas o banners oscuros (ej. barra de "PRÓXIMO PARTIDO")
            const parentCls = el.parentElement && typeof el.parentElement.className === 'string' ? el.parentElement.className : '';
            if (/bg-(sky|slate|blue|brand)-(800|900|950)/.test(cls + ' ' + parentCls)) return;

            const meta = getMeta(secId, rawText);
            const clearBtn = (hasActiveSearch && !positiveRegex.test(rawText))
                ? `<button type="button" onclick="window.clearSectionSearch('${secId}')" class="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-500/10 hover:bg-brand-500 hover:text-white text-brand-600 dark:text-brand-400 text-[11px] font-black transition"><i class="fas fa-times-circle"></i> Limpiar búsqueda</button>`
                : '';

            el.dataset.nisusEmpty = '1';
            el.classList.remove('italic');

            el.innerHTML = `
                <div class="nisus-empty-state flex flex-col items-center justify-center text-center py-7 px-4 mx-auto max-w-sm">
                    <div class="w-12 h-12 rounded-2xl border ${meta.badgeCls} flex items-center justify-center text-lg mb-3 shadow-sm">
                        <i class="fas ${meta.icon}"></i>
                    </div>
                    <p class="text-sm font-black text-slate-700 dark:text-slate-200 leading-snug">${rawText}</p>
                    <p class="text-xs font-medium text-slate-400 dark:text-slate-500 mt-1">${meta.sub}</p>
                    ${clearBtn}
                </div>
            `;
        });
    });
};

window.initEmptyStates = function() {
    if (window._nisusEmptyStatesReady) return;
    window._nisusEmptyStatesReady = true;

    let rafId = null;
    const schedule = () => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(window.enhanceEmptyStates);
    };

    if (typeof window.showSection === 'function' && !window.showSection._emptyWrapped) {
        const origShow = window.showSection;
        const wrapped = function() {
            const res = origShow.apply(this, arguments);
            setTimeout(schedule, 40);
            return res;
        };
        wrapped._emptyWrapped = true;
        window.showSection = wrapped;
    }

    const root = document.querySelector('main') || document.body;
    if (root && typeof MutationObserver !== 'undefined') {
        const obs = new MutationObserver(schedule);
        obs.observe(root, { childList: true, subtree: true });
    }

    schedule();
};
window._currentProfilePlayerId = null;
window._lastSquadOrderIds = [];

window._getPositionGroupRank = function(p) {
    if (!p) return 9;
    if (p.isStaff) return 5;
    const raw = String(
        p.mainPosition ||
        (Array.isArray(p.positions) ? p.positions[0] : p.position) ||
        ''
    ).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (/(por|arq|gk|guardameta|portero)/.test(raw)) return 1;
    if (/(def|dfc|dfi|dfd|central|lateral|carrilero|\bli\b|\bld\b|\bcb\b|\blb\b|\brb\b)/.test(raw)) return 2;
    if (/(med|volante|pivote|interior|enganche|\bmc\b|\bmcd\b|\bmco\b|\bmi\b|\bmd\b|\bcm\b|\bcdm\b|\bcam\b)/.test(raw)) return 3;
    if (/(del|extremo|punta|atacante|ariete|\bdc\b|\bei\b|\bed\b|\bst\b|\bcf\b|\blw\b|\brw\b)/.test(raw)) return 4;
    return 4;
};

window.captureSquadVisibleOrder = function() {
    const squadSec = document.getElementById('players');
    if (!squadSec) return [];

    const ids = [];
    const seen = new Set();

    const isHiddenInsideSquad = (el) => {
        let cur = el;
        while (cur && cur !== squadSec) {
            if (cur.classList && cur.classList.contains('hidden')) return true;
            cur = cur.parentElement;
        }
        return false;
    };

    squadSec.querySelectorAll('[onclick*="openPlayerProfile("]').forEach(el => {
        if (isHiddenInsideSquad(el)) return;
        const attr = el.getAttribute('onclick') || '';
        const m = attr.match(/openPlayerProfile\(\s*['"]([^'"]+)['"]/);
        if (m && m[1] && !seen.has(m[1])) {
            seen.add(m[1]);
            ids.push(m[1]);
        }
    });

    if (ids.length > 0) window._lastSquadOrderIds = ids;
    return ids;
};

window.getProfileNavSequence = function(currentId) {
    // 1. Respetar exactamente el orden visible en Plantilla (por posiciones, filtros o búsqueda)
    let ids = window.captureSquadVisibleOrder();
    if (!ids.length && window._lastSquadOrderIds.length) {
        ids = window._lastSquadOrderIds.slice();
    }

    if (ids.length > 0 && (!currentId || ids.includes(currentId))) {
        return ids;
    }

    // 2. Respaldo ordenado por posiciones (Porteros -> Defensas -> Mediocampo -> Delanteros -> Staff)
    const fallback = (window.players || [])
        .filter(p => p && p.id && p.status !== 'inactive')
        .sort((a, b) => {
            const ra = window._getPositionGroupRank(a);
            const rb = window._getPositionGroupRank(b);
            if (ra !== rb) return ra - rb;
            const na = parseInt(a.number, 10);
            const nb = parseInt(b.number, 10);
            if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
            return (a.name || '').localeCompare(b.name || '');
        })
        .map(p => p.id);

    if (currentId && !fallback.includes(currentId)) fallback.unshift(currentId);
    return fallback;
};

window.navigateProfileStep = function(delta) {
    const curId = window._currentProfilePlayerId;
    if (!curId) return;

    const seq = window.getProfileNavSequence(curId);
    if (seq.length <= 1) return;

    const idx = seq.indexOf(curId);
    if (idx === -1) return;

    const nextIdx = (idx + delta + seq.length) % seq.length;
    const nextId = seq[nextIdx];
    if (nextId && typeof window.openPlayerProfile === 'function') {
        window.openPlayerProfile(nextId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};

window.renderProfileNavBar = function(playerId) {
    const sec = document.getElementById('playerProfile') || document.getElementById('player-profile');
    if (!sec) return;

    let bar = document.getElementById('nisus-profile-nav-bar');
    const seq = window.getProfileNavSequence(playerId);

    if (seq.length <= 1) {
        if (bar) bar.classList.add('hidden');
        return;
    }

    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'nisus-profile-nav-bar';
        bar.className = 'flex items-center justify-between gap-2 mb-4 px-2 py-2 rounded-2xl bg-white/90 dark:bg-darkcard/90 border border-slate-200 dark:border-slate-800 shadow-sm';
        const firstBlock = sec.firstElementChild;
        if (firstBlock && firstBlock.querySelector('button[onclick*="showSection("]')) {
            firstBlock.insertAdjacentElement('afterend', bar);
        } else {
            sec.prepend(bar);
        }
    }
    bar.classList.remove('hidden');

    const idx = Math.max(0, seq.indexOf(playerId));
    const prevId = seq[(idx - 1 + seq.length) % seq.length];
    const nextId = seq[(idx + 1) % seq.length];

    const pMap = new Map();
    (window.players || []).forEach(p => { if (p && p.id) pMap.set(p.id, p); });

    const shortName = (p) => {
        if (!p || !p.name) return '';
        const parts = String(p.name).trim().split(/\s+/);
        return parts.length > 1 ? `${parts[0]} ${parts[1][0]}.` : parts[0];
    };

    const prevName = shortName(pMap.get(prevId));
    const nextName = shortName(pMap.get(nextId));

    bar.innerHTML = `
        <button type="button" onclick="window.navigateProfileStep(-1)" class="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-black transition active:scale-95 min-w-0" title="Jugador anterior (←)">
            <i class="fas fa-chevron-left text-brand-500 text-[11px] shrink-0"></i>
            <span class="truncate max-w-[110px] sm:max-w-[160px]">${prevName || 'Anterior'}</span>
        </button>

        <span class="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500 dark:text-slate-400 tracking-wider shrink-0 tabular-nums">
            ${idx + 1} / ${seq.length}
        </span>

        <button type="button" onclick="window.navigateProfileStep(1)" class="flex items-center justify-end gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-black transition active:scale-95 min-w-0" title="Siguiente jugador (→)">
            <span class="truncate max-w-[110px] sm:max-w-[160px]">${nextName || 'Siguiente'}</span>
            <i class="fas fa-chevron-right text-brand-500 text-[11px] shrink-0"></i>
        </button>
    `;
};

window.initProfileNavigation = function() {
    if (window._nisusProfileNavReady) return;
    window._nisusProfileNavReady = true;

    if (typeof window.openPlayerProfile === 'function' && !window.openPlayerProfile._navWrapped) {
        const origOpen = window.openPlayerProfile;
        const wrappedOpen = function(playerId) {
            // Capturar el orden visible de Plantilla justo antes de cambiar de sección
            const squadSec = document.getElementById('players');
            if (squadSec && !squadSec.classList.contains('hidden')) {
                window.captureSquadVisibleOrder();
            }
            window._currentProfilePlayerId = playerId;
            const res = origOpen.apply(this, arguments);
            requestAnimationFrame(() => window.renderProfileNavBar(playerId));
            return res;
        };
        wrappedOpen._navWrapped = true;
        window.openPlayerProfile = wrappedOpen;
    }

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (['input', 'textarea', 'select'].includes(tag) || document.activeElement?.isContentEditable) return;

        const sec = document.getElementById('playerProfile') || document.getElementById('player-profile');
        if (!sec || sec.classList.contains('hidden')) return;

        const openModal = document.querySelector('[id^="modal-"]:not(.hidden), #nisus-global-search:not(.hidden)');
        if (openModal) return;

        e.preventDefault();
        window.navigateProfileStep(e.key === 'ArrowRight' ? 1 : -1);
    });
};
window._hasUnsavedChanges = false;

window.initFormGuardAndNetwork = function() {
    if (window._nisusFormGuardReady) return;
    window._nisusFormGuardReady = true;

    const formSections = ['playerForm', 'matchForm', 'attendanceForm', 'financesForm', 'inventoryForm'];
    const formIds = ['player-form', 'match-form', 'attendance-form', 'finances-form', 'inventory-form'];

    const markDirty = (e) => {
        if (!window.isAdmin) return;
        const target = e && e.target;
        if (target && target.classList && target.classList.contains('public-filter')) return;
        window._hasUnsavedChanges = true;
    };

    // 1. Detectar ediciones reales dentro de los 5 formularios
    formIds.forEach(fid => {
        const form = document.getElementById(fid);
        if (!form) return;
        form.addEventListener('input', markDirty);
        form.addEventListener('change', markDirty);
        form.addEventListener('submit', () => {
            window._hasUnsavedChanges = false;
        });
    });

    // Detectar cambios táctiles/botones dentro de la Pizarra y Eventos del partido
    const matchSec = document.getElementById('matchForm');
    if (matchSec) {
        matchSec.addEventListener('click', (e) => {
            if (!window.isAdmin) return;
            const btn = e.target.closest('button');
            if (!btn) return;
            const onclk = btn.getAttribute('onclick') || '';
            if (/(addMatchEvent|removeMatchEvent|applyFormation|copyLastLineup|clearPitchPlayers|selectAllCallup|syncScoreFromEvents|applyOppKitPreset)/.test(onclk)) {
                window._hasUnsavedChanges = true;
            }
        });
        const pitch = document.getElementById('tactical-pitch');
        if (pitch) {
            pitch.addEventListener('mouseup', () => { if (window.isAdmin) window._hasUnsavedChanges = true; });
            pitch.addEventListener('touchend', () => { if (window.isAdmin) window._hasUnsavedChanges = true; });
        }
    }

    // 2. Interceptar showSection para pedir confirmación si hay cambios sin guardar
    if (typeof window.showSection === 'function' && !window.showSection._formGuardWrapped) {
        const origShow = window.showSection;
        const wrappedShow = function(sectionId) {
            const activeForm = formSections.find(id => {
                const el = document.getElementById(id);
                return el && !el.classList.contains('hidden');
            });

            if (activeForm && sectionId !== activeForm && window.isAdmin && window._hasUnsavedChanges) {
                const args = arguments;
                if (typeof window.showConfirm === 'function') {
                    window.showConfirm('Tienes cambios sin guardar. ¿Deseas salir y descartarlos?', () => {
                        window._hasUnsavedChanges = false;
                        origShow.apply(this, args);
                    });
                    return;
                }
            }

            if (formSections.includes(sectionId) || sectionId !== activeForm) {
                window._hasUnsavedChanges = false;
            }
            return origShow.apply(this, arguments);
        };
        wrappedShow._formGuardWrapped = true;
        window.showSection = wrappedShow;
    }

    // Proteger contra cierre accidental de pestaña del navegador
    window.addEventListener('beforeunload', (e) => {
        if (window.isAdmin && window._hasUnsavedChanges) {
            e.preventDefault();
            e.returnValue = '';
        }
    });

    // 3. Aviso discreto de conexión / señal en cancha
    let netBanner = document.getElementById('nisus-offline-banner');
    if (!netBanner) {
        netBanner = document.createElement('div');
        netBanner.id = 'nisus-offline-banner';
        netBanner.className = 'hidden fixed top-[70px] left-1/2 -translate-x-1/2 z-[75] max-w-[92vw] px-4 py-2 rounded-full bg-amber-500/95 text-slate-950 border border-amber-300/60 shadow-lg backdrop-blur-md text-[11px] font-black tracking-wide flex items-center gap-2 whitespace-nowrap';
        netBanner.innerHTML = '<i class="fas fa-wifi"></i><span>Sin señal · Modo local (se sincronizará al reconectar)</span>';
        document.body.appendChild(netBanner);
    }

    let wasOffline = !navigator.onLine;
    const syncNetworkUI = (notifyReconnect = false) => {
        if (!navigator.onLine) {
            wasOffline = true;
            netBanner.classList.remove('hidden');
        } else {
            netBanner.classList.add('hidden');
            if (notifyReconnect && wasOffline) {
                wasOffline = false;
                if (typeof window.showToast === 'function') {
                    window.showToast('Señal restablecida · Datos sincronizados');
                }
            }
        }
    };

    window.addEventListener('offline', () => syncNetworkUI(false));
    window.addEventListener('online', () => syncNetworkUI(true));
    syncNetworkUI(false);
};
window.openHelpModal = function(guideId = '') {
    const sideMenu = document.getElementById('side-menu');
    if (sideMenu && !sideMenu.classList.contains('-translate-x-full') && typeof window.toggleMenu === 'function') {
        window.toggleMenu();
    }

    const modal = document.getElementById('modal-help-guide');
    if (!modal) return;

    const search = document.getElementById('help-search');
    if (search) search.value = '';
    const emptyMsg = document.getElementById('help-empty-msg');
    if (emptyMsg) emptyMsg.classList.add('hidden');

    let targetEl = null;
    modal.querySelectorAll('.help-guide-item').forEach((item, idx) => {
        item.classList.remove('hidden');
        const shouldOpen = guideId ? item.dataset.guideId === guideId : idx === 0;
        item.open = shouldOpen;
        if (shouldOpen) targetEl = item;
    });

    modal.classList.remove('hidden');
    if (targetEl) {
        requestAnimationFrame(() => targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    }
};

window.closeHelpModal = function() {
    const modal = document.getElementById('modal-help-guide');
    if (modal) modal.classList.add('hidden');
};

window.filterHelpGuides = function() {
    const q = (document.getElementById('help-search')?.value || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    let visible = 0;
    document.querySelectorAll('#help-guides-list .help-guide-item').forEach(item => {
        const hay = `${item.dataset.keywords || ''} ${item.textContent || ''}`
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
        const match = !q || hay.includes(q);
        item.classList.toggle('hidden', !match);
        if (match) {
            visible++;
            if (q) item.open = true;
        }
    });

    const emptyMsg = document.getElementById('help-empty-msg');
    if (emptyMsg) emptyMsg.classList.toggle('hidden', visible > 0);
};
window.initApp = async function() {
if (typeof window.initMotionAndSkeleton === 'function') window.initMotionAndSkeleton();
if(window.appInitialized) return; window.appInitialized = true;
if (typeof loadInitialData === 'function') await loadInitialData();
if (typeof setupRealtimeListeners === 'function') setupRealtimeListeners();
if (typeof window.setupPWA === 'function') window.setupPWA();
if (typeof window.updateAdminUI === 'function') window.updateAdminUI();
if (typeof window.setupKeyboardShortcuts === 'function') window.setupKeyboardShortcuts();
if (typeof window.initGlobalSearch === 'function') window.initGlobalSearch();
if (typeof window.initScrollUX === 'function') window.initScrollUX();
if (typeof window.initSquadVisualCards === 'function') window.initSquadVisualCards();
if (typeof window.initMatchVisualCards === 'function') window.initMatchVisualCards();
if (typeof window.initGlassNavigation === 'function') window.initGlassNavigation();    
document.addEventListener('mousemove', window.dragMove);
document.addEventListener('mouseup', window.dragEnd);
const p = document.getElementById('tactical-pitch');
if(p) { p.addEventListener('touchmove', window.dragMove, {passive: false}); p.addEventListener('touchend', window.dragEnd); }
};
window.paymentReports = window.paymentReports || [];
window.PAGO_MOVIL_INFO = {
    banco: 'Banesco (0134)',
    telefono: '0414-3330273',
    titularId: 'V-2766412'
};
window._pendingProofBlob = null;

    window.bcvRatesCache = { usd: null, eur: null, fetchedAt: 0 };
window._lastReportBsCalc = { bsAmount: 0, label: '' };

window.fetchDualBCVRates = async function() {
    const now = Date.now();
    if (window.bcvRatesCache.usd && window.bcvRatesCache.eur && (now - window.bcvRatesCache.fetchedAt < 1800000)) {
        return window.bcvRatesCache;
    }
    try {
        const [resUsd, resEur] = await Promise.all([
            fetch('https://ve.dolarapi.com/v1/dolares/oficial'),
            fetch('https://ve.dolarapi.com/v1/euros/oficial')
        ]);
        const dUsd = await resUsd.json();
        const dEur = await resEur.json();
        const usd = parseFloat(dUsd?.promedio) || null;
        const eur = parseFloat(dEur?.promedio) || null;
        if (usd || eur) {
            window.bcvRatesCache = { usd, eur, fetchedAt: now };
        }
    } catch (e) {
        console.error('Error consultando tasas BCV:', e);
    }
    return window.bcvRatesCache;
};

window.getEffectiveDebtRateType = function(debt) {
    if (!debt) return 'eur';
    if (debt.typeKey === 'arbitraje' || debt.typeKey === 'multa') return 'eur';
    const baseMode = debt.rateMode || (debt.typeKey === 'mensualidad' ? 'usd' : 'eur');
    if (baseMode === 'eur') return 'eur';
    const todayStr = new Date().toISOString().split('T')[0];
    if (debt.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(debt.dueDate)) {
        return todayStr > debt.dueDate ? 'eur' : 'usd';
    }
    if (debt.typeKey === 'mensualidad' && debt.date && typeof debt.date === 'string') {
        const parts = debt.date.split('-');
        if (parts.length === 3 && todayStr > `${parts[0]}-${parts[1]}-25`) return 'eur';
    }
    return 'usd';
};

window.getDebtCurrencySymbol = function(debt) {
    if (!debt) return '$';
    return window.getEffectiveDebtRateType(debt) === 'eur' ? '€' : '$';
};

window.getDebtsListSymbol = function(debts) {
    if (!Array.isArray(debts) || debts.length === 0) return '$';
    return debts.every(d => window.getEffectiveDebtRateType(d) === 'eur') ? '€' : '$';
};

window.getPendingReportsForPlayer = function(playerId, specificDebtId = null) {
    const list = (window.paymentReports || []).filter(r => r && r.status === 'pending' && r.playerId === playerId);
    if (specificDebtId === null) return list;
    return list.filter(r => r.specificDebtId === specificDebtId);
};

window.ensurePagoMovilAdminBtn = function() {};
window.openPagoMovilConfigModal = function() {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    let modal = document.getElementById('nisusPagoMovilConfigModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'nisusPagoMovilConfigModal';
        modal.className = 'hidden fixed inset-0 bg-slate-950/80 z-[95] flex items-center justify-center p-4 modal-animate';
        modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };
        modal.innerHTML = `
            <div class="bg-white dark:bg-darkcard w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700">
                <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900">
                    <div>
                        <h3 class="font-black text-slate-900 dark:text-white text-base flex items-center gap-2"><i class="fas fa-mobile-alt text-sky-500"></i> Datos Pago Móvil</h3>
                        <p class="text-[11px] text-slate-400 font-medium">Se actualizan al instante para todos los jugadores</p>
                    </div>
                    <button type="button" onclick="document.getElementById('nisusPagoMovilConfigModal').classList.add('hidden')" class="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-500 hover:text-red-500 flex items-center justify-center"><i class="fas fa-times"></i></button>
                </div>
                <form onsubmit="window.savePagoMovilConfig(event)" class="p-5 space-y-4">
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Banco *</label>
                        <input type="text" id="cfg-pm-bank" required class="input-premium py-2.5 text-sm" placeholder="Ej. Banesco (0134)">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Teléfono *</label>
                        <input type="text" id="cfg-pm-phone" required class="input-premium py-2.5 text-sm" placeholder="Ej. 0414-0000000">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Cédula / RIF *</label>
                        <input type="text" id="cfg-pm-id" required class="input-premium py-2.5 text-sm" placeholder="Ej. V-00000000">
                    </div>
                    <div class="flex gap-2.5 pt-2">
                        <button type="button" onclick="document.getElementById('nisusPagoMovilConfigModal').classList.add('hidden')" class="flex-1 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs">Cancelar</button>
                        <button type="submit" id="btn-save-pm-cfg" class="flex-1 py-3 rounded-xl font-black text-white bg-brand-600 hover:bg-brand-700 text-xs uppercase tracking-wider shadow-sm">Guardar Cambios</button>
                    </div>
                </form>
            </div>`;
        document.body.appendChild(modal);
    }
    document.getElementById('cfg-pm-bank').value = window.PAGO_MOVIL_INFO.banco || '';
    document.getElementById('cfg-pm-phone').value = window.PAGO_MOVIL_INFO.telefono || '';
    document.getElementById('cfg-pm-id').value = window.PAGO_MOVIL_INFO.titularId || '';
    modal.classList.remove('hidden');
};

window.savePagoMovilConfig = async function(e) {
    e.preventDefault();
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const banco = document.getElementById('cfg-pm-bank').value.trim();
    const telefono = document.getElementById('cfg-pm-phone').value.trim();
    const titularId = document.getElementById('cfg-pm-id').value.trim();
    if (!banco || !telefono || !titularId) return window.showToast('Completa todos los campos', true);

    const btn = document.getElementById('btn-save-pm-cfg');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando...'; }
    try {
        await db.collection('sistema').doc('config_pago_movil').set({ banco, telefono, titularId, updatedAt: Date.now() }, { merge: true });
        window.PAGO_MOVIL_INFO = { banco, telefono, titularId };
        document.getElementById('nisusPagoMovilConfigModal').classList.add('hidden');
        window.showToast('Datos de Pago Móvil actualizados');
    } catch (err) {
        window.showToast('Error al guardar en Firebase', true);
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Guardar Cambios'; }
    }
};

window.updateReportAmountLabel = function(symbol = '$') {
    const amtInput = document.getElementById('rp-amount');
    const lbl = amtInput ? amtInput.previousElementSibling : null;
    if (lbl && lbl.tagName === 'LABEL') {
        lbl.textContent = symbol === '€' ? 'Monto EUR (€) *' : 'Monto USD ($) *';
    }
};

window.updateReportBsPreview = function() {
    const method = document.getElementById('rp-method')?.value || 'Pago Móvil';
    const bsEl = document.getElementById('rp-bs-amount');
    const infoEl = document.getElementById('rp-bs-rate-info');
    if (!bsEl || !infoEl || method !== 'Pago Móvil') return;

    const amount = parseFloat(document.getElementById('rp-amount')?.value) || 0;
    const playerId = document.getElementById('rp-player')?.value || '';
    const debtId = document.getElementById('rp-debt')?.value || '';
    const { usd, eur } = window.bcvRatesCache;

    if (!usd && !eur) {
        bsEl.textContent = 'Tasa no disponible';
        infoEl.textContent = 'No se pudo consultar el BCV ahora';
        window._lastReportBsCalc = { bsAmount: 0, label: '' };
        return;
    }
    if (amount <= 0) {
        bsEl.textContent = '0,00 Bs';
        infoEl.textContent = `BCV $: ${usd ? usd.toFixed(2) : '--'} · BCV €: ${eur ? eur.toFixed(2) : '--'}`;
        window._lastReportBsCalc = { bsAmount: 0, label: '' };
        return;
    }

    const dData = playerId ? window.getPlayerDebts(playerId) : { debts: [] };
    let totalBs = 0;
    let label = '';

    if (debtId && debtId !== '__general__') {
        const target = dData.debts.find(d => d.id === debtId);
        const rType = window.getEffectiveDebtRateType(target);
        const rate = rType === 'usd' ? (usd || eur) : (eur || usd);
        totalBs = amount * rate;
        label = rType === 'usd' ? `Tasa BCV Dólar ($): ${rate.toFixed(2)} Bs` : `Tasa BCV Euro (€): ${rate.toFixed(2)} Bs`;
    } else if (dData.debts.length > 0) {
        let rem = amount;
        let usedUsd = false, usedEur = false;
        dData.debts.forEach(d => {
            if (rem <= 0.01) return;
            const part = Math.min(rem, d.amount);
            const rType = window.getEffectiveDebtRateType(d);
            const rate = rType === 'usd' ? (usd || eur) : (eur || usd);
            totalBs += part * rate;
            if (rType === 'usd') usedUsd = true; else usedEur = true;
            rem -= part;
        });
        if (rem > 0.01) {
            const rate = eur || usd;
            totalBs += rem * rate;
            usedEur = true;
        }
        if (usedUsd && usedEur) label = `Mixto (BCV $ ${(usd||0).toFixed(2)} / BCV € ${(eur||0).toFixed(2)})`;
        else if (usedUsd) label = `Tasa BCV Dólar ($): ${(usd||0).toFixed(2)} Bs`;
        else label = `Tasa BCV Euro (€): ${(eur||0).toFixed(2)} Bs`;
    } else {
        const rate = eur || usd;
        totalBs = amount * rate;
        label = `Tasa BCV Euro (€): ${rate.toFixed(2)} Bs`;
    }

    window._lastReportBsCalc = { bsAmount: Number(totalBs.toFixed(2)), label };
    bsEl.textContent = `${totalBs.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Bs`;
    infoEl.textContent = label;
};

window.copyReportBsAmount = function() {
    const val = window._lastReportBsCalc?.bsAmount || 0;
    if (val <= 0) return window.showToast('Selecciona tu deuda primero', true);
    navigator.clipboard.writeText(val.toFixed(2))
        .then(() => window.showToast(`Monto copiado: ${val.toFixed(2)} Bs`))
        .catch(() => window.showToast('No se pudo copiar', true));
};

window.togglePaymentMethodFields = function() {
    const method = document.getElementById('rp-method')?.value || 'Efectivo ($)';
    const pmInfo = document.getElementById('rp-pm-info');
    const refWrap = document.getElementById('rp-ref-container');
    const refInput = document.getElementById('rp-ref');
    const proofInput = document.getElementById('rp-proof-file');
    const proofLabel = document.getElementById('rp-proof-label');

    if (method === 'Pago Móvil') {
        if (pmInfo) pmInfo.classList.remove('hidden');
        if (refWrap) refWrap.classList.remove('hidden');
        if (refInput) refInput.required = true;
        if (proofInput) proofInput.required = true;
        if (proofLabel) proofLabel.textContent = 'Comprobante (Imagen) *';
        window.updateReportBsPreview();
    } else {
        if (pmInfo) pmInfo.classList.add('hidden');
        if (refWrap) refWrap.classList.add('hidden');
        if (refInput) { refInput.required = false; refInput.value = ''; }
        if (proofInput) proofInput.required = false;
        if (proofLabel) proofLabel.textContent = 'Comprobante (Opcional en Efectivo)';
    }
};

window.copyPagoMovilData = function() {
    const info = window.PAGO_MOVIL_INFO;
    const txt = `Pago Móvil NISUS FC\nBanco: ${info.banco}\nTeléfono: ${info.telefono}\nCI/RIF: ${info.titularId}`;
    navigator.clipboard.writeText(txt)
        .then(() => window.showToast('Datos de Pago Móvil copiados'))
        .catch(() => window.showToast('No se pudo copiar', true));
};

window.handleProofImageChange = function(e) {
    const file = e.target.files?.[0];
    const wrap = document.getElementById('rp-proof-preview-wrap');
    const img = document.getElementById('rp-proof-preview');
    window._pendingProofBlob = null;
    if (!file) { if (wrap) wrap.classList.add('hidden'); return; }
    if (!file.type.startsWith('image/')) { e.target.value = ''; if (wrap) wrap.classList.add('hidden'); return window.showToast('Solo se permiten imágenes', true); }
    const reader = new FileReader();
    reader.onload = function(ev) {
        const im = new Image();
        im.onload = function() {
            const maxDim = 900; let w = im.width, h = im.height;
            if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
            else if (h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
            const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
            const ct = cv.getContext('2d'); ct.imageSmoothingQuality = 'high'; ct.drawImage(im, 0, 0, w, h);
            cv.toBlob(function(blob) {
                if (!blob) return window.showToast('Error al procesar comprobante', true);
                window._pendingProofBlob = blob;
                if (img) img.src = URL.createObjectURL(blob);
                if (wrap) wrap.classList.remove('hidden');
            }, 'image/jpeg', 0.8);
        };
        im.onerror = () => window.showToast('Imagen no válida', true);
        im.src = ev.target.result;
    };
    reader.readAsDataURL(file);
};

window.openReportPaymentModal = function(preselectedPlayerId = '', preselectedDebtId = '') {
    const form = document.getElementById('report-payment-form');
    if (form) form.reset();
    window._pendingProofBlob = null;
    const wrap = document.getElementById('rp-proof-preview-wrap');
    if (wrap) wrap.classList.add('hidden');

    const bEl = document.getElementById('pm-bank'), phEl = document.getElementById('pm-phone'), idEl = document.getElementById('pm-id');
    if (bEl) bEl.textContent = window.PAGO_MOVIL_INFO.banco;
    if (phEl) phEl.textContent = window.PAGO_MOVIL_INFO.telefono;
    if (idEl) idEl.textContent = window.PAGO_MOVIL_INFO.titularId;

    const sel = document.getElementById('rp-player');
    if (!sel) return;

    const list = (window.players || [])
        .filter(p => p && !p.isStaff && p.status !== 'inactive')
        .map(p => {
            const dData = window.getPlayerDebts(p.id);
            return { p, total: dData.total, sym: window.getDebtsListSymbol(dData.debts) };
        })
        .filter(item => item.total > 0.01 || (preselectedPlayerId && item.p.id === preselectedPlayerId))
        .sort((a, b) => (a.p.name || '').localeCompare(b.p.name || ''));

    if (list.length === 0) {
        sel.innerHTML = '<option value="">Todos los jugadores están al día</option>';
    } else {
        sel.innerHTML = '<option value="">Selecciona tu nombre...</option>' + list.map(({ p, total, sym }) =>
            `<option value="${p.id}">${p.name} (Debe: ${sym}${total.toFixed(2)})</option>`
        ).join('');
    }

    document.getElementById('rp-debt').innerHTML = '<option value="">Selecciona primero tu nombre</option>';
    document.getElementById('rp-amount').value = '';
    window.updateReportAmountLabel('$');
    document.getElementById('rp-method').value = 'Pago Móvil';
    window.togglePaymentMethodFields();

    if (preselectedPlayerId && Array.from(sel.options).some(o => o.value === preselectedPlayerId)) {
        sel.value = preselectedPlayerId;
        window.handleReportPlayerChange();
        if (preselectedDebtId) {
            const debtSel = document.getElementById('rp-debt');
            if (debtSel && Array.from(debtSel.options).some(o => o.value === preselectedDebtId)) {
                debtSel.value = preselectedDebtId;
                window.handleReportDebtChange();
            }
        }
    }

    document.getElementById('modal-report-payment').classList.remove('hidden');
    window.fetchDualBCVRates().then(() => window.updateReportBsPreview());
};

window.handleReportPlayerChange = function() {
    const playerId = document.getElementById('rp-player').value;
    const debtSel = document.getElementById('rp-debt');
    const amtInput = document.getElementById('rp-amount');
    if (!playerId) {
        debtSel.innerHTML = '<option value="">Selecciona primero tu nombre</option>';
        amtInput.value = '';
        window.updateReportAmountLabel('$');
        window.updateReportBsPreview();
        return;
    }
    const dData = window.getPlayerDebts(playerId);
    if (dData.debts.length === 0) {
        debtSel.innerHTML = '<option value="__general__">Pago por adelantado / Colaboración</option>';
        amtInput.value = '';
        window.updateReportAmountLabel('$');
    } else {
        const totalSym = window.getDebtsListSymbol(dData.debts);
        debtSel.innerHTML = `<option value="">Selecciona cuenta a pagar...</option>` +
            dData.debts.map(d => {
                const sym = window.getDebtCurrencySymbol(d);
                const tag = sym === '$' ? 'BCV $' : 'BCV €';
                return `<option value="${d.id}">${d.desc} - ${sym}${d.amount.toFixed(2)} (${tag})</option>`;
            }).join('') +
            `<option value="__general__">Abono general a mi cuenta (Total: ${totalSym}${dData.total.toFixed(2)})</option>`;
        amtInput.value = '';
        window.updateReportAmountLabel(totalSym);
    }
    window.updateReportBsPreview();
};

window.handleReportDebtChange = function() {
    const playerId = document.getElementById('rp-player').value;
    const debtId = document.getElementById('rp-debt').value;
    const amtInput = document.getElementById('rp-amount');
    if (!playerId) return;
    const dData = window.getPlayerDebts(playerId);
    if (!debtId) {
        amtInput.value = '';
        window.updateReportAmountLabel('$');
    } else if (debtId === '__general__') {
        amtInput.value = dData.total > 0.01 ? dData.total.toFixed(2) : '';
        window.updateReportAmountLabel(window.getDebtsListSymbol(dData.debts));
    } else {
        const found = dData.debts.find(d => d.id === debtId);
        if (found) {
            amtInput.value = found.amount.toFixed(2);
            window.updateReportAmountLabel(window.getDebtCurrencySymbol(found));
        }
    }
    window.updateReportBsPreview();
};

window.submitPaymentReport = async function(e) {
    e.preventDefault();
    const playerId = document.getElementById('rp-player').value;
    const p = (window.players || []).find(x => x && x.id === playerId);
    if (!p) return window.showToast('Selecciona tu nombre', true);

    const debtSel = document.getElementById('rp-debt');
    const selectedDebtVal = debtSel.value;
    if (!selectedDebtVal) return window.showToast('Selecciona la cuenta a pagar', true);

    const amount = parseFloat(document.getElementById('rp-amount').value);
    if (isNaN(amount) || amount <= 0) return window.showToast('Ingresa un monto válido', true);

    const method = document.getElementById('rp-method').value;
    const reference = (document.getElementById('rp-ref')?.value || '').trim();
    if (method === 'Pago Móvil' && !reference) return window.showToast('Ingresa el número de referencia del Pago Móvil', true);
    if (method === 'Pago Móvil' && !window._pendingProofBlob) return window.showToast('Adjunta la imagen del comprobante', true);

    const isGeneral = selectedDebtVal === '__general__';
    const specificDebtId = isGeneral ? '' : selectedDebtVal;
    const dData = window.getPlayerDebts(playerId);
    const targetDebt = isGeneral ? null : dData.debts.find(d => d.id === specificDebtId);
    const currencySymbol = targetDebt ? window.getDebtCurrencySymbol(targetDebt) : window.getDebtsListSymbol(dData.debts);
    const debtLabel = isGeneral
        ? 'Abono general a cuenta'
        : debtSel.options[debtSel.selectedIndex].text.split(/ - [€$]/)[0];

    const btn = document.getElementById('btn-submit-report');
    btn.disabled = true; btn.textContent = 'Enviando...';

    const id = window.generateId();
    let proofUrl = '';
    if (window._pendingProofBlob) {
        try {
            if (typeof firebase !== 'undefined' && typeof firebase.storage === 'function') {
                const ref = firebase.storage().ref(`comprobantes_pagos/${id}.jpg`);
                await ref.put(window._pendingProofBlob);
                proofUrl = await ref.getDownloadURL();
            } else {
                proofUrl = await new Promise((resolve, reject) => {
                    const fr = new FileReader();
                    fr.onload = () => resolve(fr.result);
                    fr.onerror = reject;
                    fr.readAsDataURL(window._pendingProofBlob);
                });
            }
        } catch (upErr) {
            btn.disabled = false; btn.innerHTML = '<i class="fas fa-check"></i> Enviar Pago';
            return window.showToast('No se pudo subir el comprobante', true);
        }
    }

    const bsInfo = method === 'Pago Móvil' && window._lastReportBsCalc?.bsAmount > 0
        ? `${window._lastReportBsCalc.bsAmount.toFixed(2)} Bs (${window._lastReportBsCalc.label})`
        : '';

    const reportData = {
        id, playerId: p.id, playerName: p.name, amount: Number(amount.toFixed(2)),
        currencySymbol, specificDebtId, debtLabel, method,
        reference: method === 'Pago Móvil' ? reference : 'Efectivo',
        bsInfo, proofUrl,
        date: new Date().toISOString().split('T')[0], createdAt: Date.now(), status: 'pending'
    };

    try {
        await db.collection('pagos_reportados').doc(id).set(reportData);
        window._pendingProofBlob = null;
        document.getElementById('modal-report-payment').classList.add('hidden');
        window.showToast('¡Pago enviado! El administrador lo revisará pronto.');
    } catch (err) {
        window.showToast('Error al enviar el pago', true);
    } finally {
        btn.disabled = false; btn.innerHTML = '<i class="fas fa-check"></i> Enviar Pago';
    }
};

window._currentProofReportId = null;

window.closeProofViewer = function() {
    window._currentProofReportId = null;
    const modal = document.getElementById('nisusProofViewerModal');
    if (modal) modal.classList.add('hidden');
};

window.toggleProofZoom = function() {
    const img = document.getElementById('nisus-proof-img');
    const icon = document.getElementById('nisus-proof-zoom-icon');
    if (!img) return;
    const zoomed = img.dataset.zoomed === '1';
    if (zoomed) {
        img.dataset.zoomed = '0';
        img.className = 'max-h-[55vh] max-w-full object-contain rounded-xl cursor-zoom-in transition-all duration-200 select-none';
        if (icon) icon.className = 'fas fa-search-plus';
    } else {
        img.dataset.zoomed = '1';
        img.className = 'w-[165%] sm:w-[140%] max-w-none h-auto rounded-xl cursor-zoom-out transition-all duration-200 select-none';
        if (icon) icon.className = 'fas fa-search-minus';
    }
};

window.openProofViewer = function(reportId) {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const r = (window.paymentReports || []).find(x => x && x.id === reportId);
    if (!r || !r.proofUrl) return window.showToast('Comprobante no disponible', true);

    window._currentProofReportId = reportId;

    let modal = document.getElementById('nisusProofViewerModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'nisusProofViewerModal';
        modal.className = 'hidden fixed inset-0 bg-slate-950/85 z-[75] flex items-center justify-center p-4 modal-animate';
        modal.onclick = (e) => { if (e.target === modal) window.closeProofViewer(); };
        modal.innerHTML = `
            <div class="bg-white dark:bg-darkcard w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col max-h-[92vh]">
                <div class="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 bg-slate-50/90 dark:bg-slate-900/80 shrink-0">
                    <div class="min-w-0">
                        <p id="pv-player" class="font-black text-slate-900 dark:text-white text-base truncate"></p>
                        <p id="pv-meta" class="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5"></p>
                        <p id="pv-bs" class="text-[10px] font-bold text-brand-600 dark:text-brand-400 mt-0.5 hidden"></p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span id="pv-amount" class="font-sport text-2xl font-black text-emerald-600 dark:text-emerald-400 leading-none"></span>
                        <button type="button" onclick="window.closeProofViewer()" class="w-8 h-8 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-500 hover:text-red-500 flex items-center justify-center transition" title="Cerrar">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <div class="relative bg-slate-950/95 flex-1 overflow-auto custom-scroll p-3 flex items-center justify-center min-h-[260px]">
                    <div class="absolute top-3 right-3 z-20 flex gap-1.5">
                        <button type="button" onclick="window.toggleProofZoom()" class="w-8 h-8 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 flex items-center justify-center text-xs transition" title="Acercar / Alejar">
                            <i id="nisus-proof-zoom-icon" class="fas fa-search-plus"></i>
                        </button>
                        <a id="pv-open-ext" href="#" target="_blank" rel="noopener noreferrer" class="w-8 h-8 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-white border border-white/15 flex items-center justify-center text-xs transition" title="Abrir imagen original">
                            <i class="fas fa-external-link-alt"></i>
                        </a>
                    </div>
                    <img id="nisus-proof-img" src="" alt="Comprobante de pago" data-zoomed="0" onclick="window.toggleProofZoom()" class="max-h-[55vh] max-w-full object-contain rounded-xl cursor-zoom-in transition-all duration-200 select-none">
                </div>

                <div class="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80 flex gap-2.5 shrink-0">
                    <button type="button" id="pv-btn-reject" class="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/25 hover:bg-red-100 text-red-600 dark:text-red-400 font-bold text-xs transition flex items-center justify-center gap-1.5">
                        <i class="fas fa-times"></i> Rechazar
                    </button>
                    <button type="button" id="pv-btn-approve" class="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-wider shadow-sm transition flex items-center justify-center gap-2">
                        <i class="fas fa-check"></i> Aprobar Pago
                    </button>
                </div>
            </div>`;
        document.body.appendChild(modal);
    }

    const dStr = r.date && r.date.includes('-')
        ? new Date(r.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
        : 'Hoy';
    const refPart = r.method === 'Pago Móvil' ? ` · Ref: ${r.reference || 'N/A'}` : '';
    const sym = r.currencySymbol || ((r.bsInfo || '').includes('Euro') ? '€' : '$');

    document.getElementById('pv-player').textContent = `${r.playerName || 'Jugador'} — ${r.debtLabel || 'Abono a cuenta'}`;
    document.getElementById('pv-meta').textContent = `${r.method || 'Pago'}${refPart} · ${dStr}`;
    document.getElementById('pv-amount').textContent = `${sym}${Number(r.amount || 0).toFixed(2)}`;

    const bsEl = document.getElementById('pv-bs');
    if (r.bsInfo) {
        bsEl.textContent = `Calculado: ${r.bsInfo}`;
        bsEl.classList.remove('hidden');
    } else {
        bsEl.textContent = '';
        bsEl.classList.add('hidden');
    }

    const img = document.getElementById('nisus-proof-img');
    img.src = r.proofUrl;
    img.dataset.zoomed = '0';
    img.className = 'max-h-[55vh] max-w-full object-contain rounded-xl cursor-zoom-in transition-all duration-200 select-none';
    const zIcon = document.getElementById('nisus-proof-zoom-icon');
    if (zIcon) zIcon.className = 'fas fa-search-plus';

    document.getElementById('pv-open-ext').href = r.proofUrl;

    document.getElementById('pv-btn-approve').onclick = async () => {
        await window.approvePaymentReport(r.id);
        window.closeProofViewer();
    };
    document.getElementById('pv-btn-reject').onclick = () => {
        window.rejectPaymentReport(r.id);
    };

    modal.classList.remove('hidden');
};

window.renderPendingPaymentReports = function() {
    const reports = (window.paymentReports || [])
        .filter(r => r && r.status === 'pending')
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const badge = document.getElementById('nav-fin-badge');
    const panel = document.getElementById('pending-reports-panel');
    const countEl = document.getElementById('pending-reports-count');
    const listEl = document.getElementById('pending-reports-list');

    if (window._currentProofReportId && !reports.some(r => r.id === window._currentProofReportId)) {
        window.closeProofViewer();
    }

    [badge, document.getElementById('nav-bottom-fin-badge')].forEach(el => {
        if (!el) return;
        el.textContent = reports.length;
        if (reports.length > 0) el.classList.remove('hidden');
        else el.classList.add('hidden');
    });
    if (!panel || !listEl) return;

    if (reports.length === 0) {
        panel.classList.add('hidden');
        panel.removeAttribute('open');
        listEl.innerHTML = '';
        return;
    }

    const totalPending = reports.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
    panel.classList.remove('hidden');
    if (countEl) countEl.textContent = `${reports.length} · $${totalPending.toFixed(2)}`;
    listEl.className = 'space-y-2';

    listEl.innerHTML = reports.map(r => {
        const dStr = r.date && r.date.includes('-')
            ? new Date(r.date + 'T12:00:00').toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
            : 'Hoy';
        const sym = r.currencySymbol || ((r.bsInfo || '').includes('Euro') ? '€' : '$');
        const refTxt = r.method === 'Pago Móvil' ? ` · Ref: <strong>${r.reference || 'N/A'}</strong>` : '';
        const bsTxt = r.bsInfo ? ` · <span class="text-sky-600 dark:text-sky-400 font-bold">${r.bsInfo}</span>` : '';
        const proofBtn = r.proofUrl
            ? `<button type="button" onclick="window.openProofViewer('${r.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-[11px] font-bold transition flex items-center gap-1" title="Ver comprobante"><i class="fas fa-image"></i><span class="hidden sm:inline">Foto</span></button>`
            : '';

        return `
            <div class="bg-white dark:bg-darkcard rounded-xl px-3.5 py-2.5 border border-amber-200/80 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="min-w-0 flex-1">
                    <div class="flex items-center justify-between sm:justify-start gap-2">
                        <p class="font-black text-slate-900 dark:text-white text-sm truncate">${r.playerName || 'Jugador'}</p>
                        <span class="font-black text-sm text-emerald-600 dark:text-emerald-400 shrink-0">${sym}${Number(r.amount || 0).toFixed(2)}</span>
                    </div>
                    <p class="text-[11px] font-bold text-brand-600 dark:text-brand-400 truncate">${r.debtLabel || 'Abono a cuenta'}</p>
                    <p class="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5"><span class="font-bold text-slate-700 dark:text-slate-300">${r.method || 'Efectivo ($)'}</span>${refTxt}${bsTxt} · ${dStr}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                    ${proofBtn}
                    <button type="button" onclick="window.approvePaymentReport('${r.id}')" class="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold transition flex items-center justify-center gap-1 shadow-sm"><i class="fas fa-check"></i> Aprobar</button>
                    <button type="button" onclick="window.rejectPaymentReport('${r.id}')" class="px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-red-500 text-[11px] font-bold transition flex items-center justify-center" title="Rechazar"><i class="fas fa-times"></i></button>
                </div>
            </div>`;
    }).join('');
};

window.approvePaymentReport = async function(reportId) {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const r = (window.paymentReports || []).find(x => x && x.id === reportId);
    if (!r) return;

    const batch = db.batch();
    const txDate = r.date || new Date().toISOString().split('T')[0];
    const refTag = r.method === 'Pago Móvil' ? `[Pago Móvil · Ref: ${r.reference || 'N/A'}]` : `[Efectivo ($)]`;
    const openDebts = window.getPlayerDebts(r.playerId).debts;
    let rem = parseFloat(r.amount) || 0;
    let lastTx = null;

    const applyToDebt = (debtObj) => {
        if (rem <= 0.01 || !debtObj) return;
        const payHere = Math.min(rem, debtObj.amount);
        const isFull = Math.abs(debtObj.amount - payHere) < 0.01;
        const finId = window.generateId();
        const txObj = {
            id: finId,
            type: 'income',
            amount: Number(payHere.toFixed(2)),
            date: txDate,
            category: 'Abono a Deuda (Jugador)',
            description: `${isFull ? 'Pago' : 'Abono'}: ${debtObj.desc} ${refTag}`,
            matchId: null,
            playerId: r.playerId,
            specificDebtId: debtObj.id
        };
        batch.set(db.collection(window.financesPath).doc(finId), txObj);
        lastTx = txObj;

        if (isFull) {
            if (debtObj.id.startsWith('arb_')) {
                const parentId = debtObj.id.slice(4);
                const arbTx = (window.finances || []).find(x => x && x.id === parentId);
                if (arbTx) batch.set(db.collection(window.financesPath).doc(parentId), { paidBy: [...new Set([...(arbTx.paidBy || []), r.playerId])] }, { merge: true });
            } else {
                batch.set(db.collection(window.financesPath).doc(debtObj.id), { isPaid: true }, { merge: true });
            }
        }
        rem -= payHere;
    };

    if (r.specificDebtId) {
        const target = openDebts.find(d => d.id === r.specificDebtId);
        if (target) applyToDebt(target);
        openDebts.filter(d => d.id !== r.specificDebtId).forEach(d => applyToDebt(d));
    } else {
        openDebts.forEach(d => applyToDebt(d));
    }

    if (rem > 0.01) {
        const extraId = window.generateId();
        const extraTx = {
            id: extraId,
            type: 'income',
            amount: Number(rem.toFixed(2)),
            date: txDate,
            category: 'Otro Ingreso',
            description: `Pago adelantado / Excedente ${refTag}`,
            matchId: null,
            playerId: r.playerId
        };
        batch.set(db.collection(window.financesPath).doc(extraId), extraTx);
        lastTx = extraTx;
    }

    batch.delete(db.collection('pagos_reportados').doc(r.id));

    try {
        await batch.commit();
        if (lastTx) window._lastPaidTx = lastTx;
        window.showToast(`Pago de ${r.playerName} aprobado y sumado a caja`);
    } catch (err) {
        window.showToast('Error al aprobar el pago', true);
    }
};

window.rejectPaymentReport = function(reportId) {
    if (!window.isAdmin) return window.showToast('Solo administradores', true);
    const r = (window.paymentReports || []).find(x => x && x.id === reportId);
    if (!r) return;

    let modal = document.getElementById('nisusRejectReportModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'nisusRejectReportModal';
        modal.className = 'hidden fixed inset-0 bg-slate-950/80 z-[95] flex items-center justify-center p-4 modal-animate';
        modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };
        modal.innerHTML = `
            <div class="bg-white dark:bg-darkcard w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
                <div class="flex items-start justify-between gap-2">
                    <div>
                        <h3 class="font-black text-slate-900 dark:text-white text-base flex items-center gap-2"><i class="fas fa-times-circle text-red-500"></i> Rechazar Reporte</h3>
                        <p id="rej-rep-summary" class="text-xs font-bold text-slate-500 mt-1"></p>
                    </div>
                    <button type="button" onclick="document.getElementById('nisusRejectReportModal').classList.add('hidden')" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-red-500 flex items-center justify-center"><i class="fas fa-times text-xs"></i></button>
                </div>
                <div>
                    <label class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Motivo (Opcional para WhatsApp)</label>
                    <input type="text" id="rej-rep-reason" class="input-premium py-2.5 text-xs" placeholder="Ej. Captura borrosa, referencia no coincide...">
                </div>
                <div class="flex flex-col gap-2 pt-1">
                    <button type="button" id="btn-rej-wa" class="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs transition flex items-center justify-center gap-2 shadow-sm"><i class="fab fa-whatsapp text-sm"></i> Rechazar y avisar por WhatsApp</button>
                    <div class="flex gap-2">
                        <button type="button" onclick="document.getElementById('nisusRejectReportModal').classList.add('hidden')" class="flex-1 py-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs">Cancelar</button>
                        <button type="button" id="btn-rej-only" class="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs shadow-sm">Solo rechazar</button>
                    </div>
                </div>
            </div>`;
        document.body.appendChild(modal);
    }

    const sym = r.currencySymbol || ((r.bsInfo || '').includes('Euro') ? '€' : '$');
    document.getElementById('rej-rep-summary').textContent = `${r.playerName || 'Jugador'} · ${sym}${Number(r.amount || 0).toFixed(2)} (${r.debtLabel || 'Abono'})`;
    const reasonInput = document.getElementById('rej-rep-reason');
    reasonInput.value = '';

    const runReject = async (notifyWa) => {
        const reason = reasonInput.value.trim();
        modal.classList.add('hidden');
        if (window._currentProofReportId === reportId) window.closeProofViewer();

        if (notifyWa) {
            const msg = `Hola ${r.playerName || ''}, te escribo de NISUS FC ⚽. No pudimos verificar tu reporte de pago de *${sym}${Number(r.amount || 0).toFixed(2)}* (${r.debtLabel || 'Abono'}).${reason ? `\n\n*Motivo:* ${reason}` : ''}\n\nPor favor revisa los datos y vuelve a enviarlo desde la app. ¡Gracias!`;
            window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
        }

        try {
            if (r.proofUrl && r.proofUrl.includes('firebasestorage') && typeof firebase !== 'undefined' && typeof firebase.storage === 'function') {
                try { await firebase.storage().ref(`comprobantes_pagos/${reportId}.jpg`).delete(); } catch (_) {}
            }
            await db.collection('pagos_reportados').doc(reportId).delete();
            window.showToast('Pago rechazado');
        } catch (err) {
            window.showToast('Error al rechazar', true);
        }
    };

    document.getElementById('btn-rej-only').onclick = () => runReject(false);
    document.getElementById('btn-rej-wa').onclick = () => runReject(true);
    modal.classList.remove('hidden');
    setTimeout(() => reasonInput.focus(), 40);
};
window.cmpRadarChart = null;

window.initComparatorSelects = function() {
    const selA = document.getElementById('cmp-player-a');
    const selB = document.getElementById('cmp-player-b');
    if (!selA || !selB) return;

    let list = (window.players || []).filter(p => p && !p.isStaff && p.status !== 'inactive');
    if (window.currentFilter === 'f11') list = list.filter(p => p.availableF11);
    if (window.currentFilter === 'f7') list = list.filter(p => p.availableF7);
    list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    if (list.length < 2) {
        selA.innerHTML = '<option value="">Faltan jugadores</option>';
        selB.innerHTML = '<option value="">Faltan jugadores</option>';
        const bars = document.getElementById('cmp-stats-bars');
        if (bars) bars.innerHTML = '<p class="text-sm text-slate-400 italic text-center py-6">Se necesitan al menos 2 jugadores activos para comparar</p>';
        return;
    }

    const prevA = selA.value;
    const prevB = selB.value;
    const opts = list.map(p => `<option value="${p.id}">${p.number ? '#' + p.number + ' ' : ''}${p.name}</option>`).join('');
    selA.innerHTML = opts;
    selB.innerHTML = opts;

    selA.value = list.some(p => p.id === prevA) ? prevA : list[0].id;
    selB.value = (list.some(p => p.id === prevB) && prevB !== selA.value) ? prevB : list[1].id;
    window.renderPlayerComparator();
};

window.renderPlayerComparator = function() {
    const idA = document.getElementById('cmp-player-a')?.value;
    const idB = document.getElementById('cmp-player-b')?.value;
    const barsEl = document.getElementById('cmp-stats-bars');
    if (!idA || !idB || !barsEl) return;

    const pA = (window.players || []).find(p => p && p.id === idA);
    const pB = (window.players || []).find(p => p && p.id === idB);
    if (!pA || !pB) return;

    const totalTr = (window.trainings || []).length;
    const getMetrics = (p) => {
        const games = window.getPlayerStat(p, 'games');
        const goals = window.getPlayerStat(p, 'goals');
        const assists = window.getPlayerStat(p, 'assists');
        const mvps = window.getPlayerStat(p, 'mvps');
        const yellows = window.getPlayerStat(p, 'yellows');
        const reds = window.getPlayerStat(p, 'reds');
        const att = (window.trainings || []).filter(t => t?.attendees && t.attendees.includes(p.id)).length;
        const attPct = totalTr > 0 ? Math.round((att / totalTr) * 100) : 0;
        return { games, goals, assists, mvps, yellows, reds, attPct };
    };

    const mA = getMetrics(pA);
    const mB = getMetrics(pB);
    const nameA = (pA.showAlias && pA.alias) ? pA.alias : (pA.name || 'A').split(' ')[0];
    const nameB = (pB.showAlias && pB.alias) ? pB.alias : (pB.name || 'B').split(' ')[0];

    const rows = [
        { label: 'Partidos Jugados', a: mA.games, b: mB.games, suffix: '' },
        { label: 'Goles', a: mA.goals, b: mB.goals, suffix: '' },
        { label: 'Asistencias', a: mA.assists, b: mB.assists, suffix: '' },
        { label: 'Premios MVP', a: mA.mvps, b: mB.mvps, suffix: '' },
        { label: 'Asistencia Entrenos', a: mA.attPct, b: mB.attPct, suffix: '%' },
        { label: 'Tarjetas (🟨/🟥)', a: mA.yellows + mA.reds, b: mB.yellows + mB.reds, suffix: '', lowerBetter: true }
    ];

    barsEl.innerHTML = `
        <div class="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800 text-xs font-black uppercase tracking-wider">
            <span class="text-sky-600 dark:text-sky-400 truncate max-w-[45%]"><i class="fas fa-circle text-[8px] mr-1.5"></i>${nameA}</span>
            <span class="text-amber-600 dark:text-amber-400 truncate max-w-[45%] text-right">${nameB}<i class="fas fa-circle text-[8px] ml-1.5"></i></span>
        </div>` + rows.map(r => {
            const max = Math.max(r.a, r.b, 1);
            const pctA = Math.round((r.a / max) * 100);
            const pctB = Math.round((r.b / max) * 100);
            const winA = r.lowerBetter ? (r.a < r.b) : (r.a > r.b);
            const winB = r.lowerBetter ? (r.b < r.a) : (r.b > r.a);
            return `
                <div>
                    <div class="flex justify-between items-center text-xs mb-1">
                        <span class="font-black ${winA ? 'text-sky-600 dark:text-sky-400' : 'text-slate-500'}">${r.a}${r.suffix}</span>
                        <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400">${r.label}</span>
                        <span class="font-black ${winB ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500'}">${r.b}${r.suffix}</span>
                    </div>
                    <div class="grid grid-cols-2 gap-1.5 h-2">
                        <div class="bg-slate-100 dark:bg-slate-800 rounded-l-full overflow-hidden flex justify-end">
                            <div class="bg-sky-500 h-full rounded-l-full transition-all duration-300" style="width:${pctA}%"></div>
                        </div>
                        <div class="bg-slate-100 dark:bg-slate-800 rounded-r-full overflow-hidden">
                            <div class="bg-amber-500 h-full rounded-r-full transition-all duration-300" style="width:${pctB}%"></div>
                        </div>
                    </div>
                </div>`;
        }).join('');

    if (window.cmpRadarChart) { window.cmpRadarChart.destroy(); window.cmpRadarChart = null; }
    const canvas = document.getElementById('cmp-radar-chart');
    if (typeof Chart !== 'undefined' && canvas) {
        const isDark = document.documentElement.classList.contains('dark');
        const textColor = isDark ? '#cbd5e1' : '#64748b';
        const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
        const toRadar = (m) => [
            Math.min(100, (m.goals / (m.games || 1)) * 120),
            Math.min(100, (m.assists / (m.games || 1)) * 150),
            Math.min(100, m.attPct),
            Math.min(100, (m.mvps / (m.games || 1)) * 400),
            Math.max(0, 100 - (m.yellows * 15) - (m.reds * 30))
        ];
        window.cmpRadarChart = new Chart(canvas, {
            type: 'radar',
            data: {
                labels: ['Goleo', 'Creación', 'Compromiso', 'MVP', 'Disciplina'],
                datasets: [
                    { label: nameA, data: toRadar(mA), backgroundColor: 'rgba(14, 165, 233, 0.22)', borderColor: '#0ea5e9', pointBackgroundColor: '#0ea5e9', borderWidth: 2 },
                    { label: nameB, data: toRadar(mB), backgroundColor: 'rgba(245, 158, 11, 0.22)', borderColor: '#f59e0b', pointBackgroundColor: '#f59e0b', borderWidth: 2 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { color: gridColor },
                        grid: { color: gridColor },
                        pointLabels: { color: textColor, font: { size: 10, weight: 'bold' } },
                        ticks: { display: false, max: 100, min: 0, stepSize: 20 }
                    }
                },
                plugins: {
                    legend: { position: 'bottom', labels: { color: textColor, font: { size: 11, weight: 'bold' }, boxWidth: 12 } }
                }
            }
        });
    }
};
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', window.initApp);
} else {
    window.initApp();
}
