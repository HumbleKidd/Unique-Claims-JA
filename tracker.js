// Unique Claims JA - Knutsford Express Tracker
(function() {
  const TRACK_API = "https://cloudcourierapi.knutsfordexpress.com/api/TransactionTracking?query=";
  const SAVED_KEY = "uc_track_codes";

  const modalHTML = `
<div id="trackModal" class="fixed inset-0 z-[100] hidden">
  <div id="trackBackdrop" onclick="window.closeTrackModal()" class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
  <div id="trackSheet" class="absolute bottom-0 left-0 right-0 md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:bottom-auto md:w-full md:max-w-lg bg-white rounded-t-3xl md:rounded-3xl shadow-2xl max-h-[92vh] overflow-hidden flex flex-col transition-all duration-300 ease-out translate-y-full md:translate-y-8 md:opacity-0">
    <div class="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm">
          <i class="fa-solid fa-truck-fast"></i>
        </div>
        <div>
          <h3 class="font-bold text-slate-900 text-base">Track Package</h3>
          <p class="text-[11px] text-slate-500">Knutsford Express</p>
        </div>
      </div>
      <button onclick="window.closeTrackModal()" class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
    <div class="px-5 py-4 overflow-y-auto flex-1">
      <div class="flex gap-2 mb-4">
        <input id="trackCodeInput" type="text" placeholder="Package code (e.g. X4T6Q6HG)" class="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all uppercase tracking-wide" autocomplete="off">
        <button onclick="window.doTrack()" id="trackSubmitBtn" class="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 rounded-xl text-sm shadow-md active:scale-95 transition-all">Track</button>
      </div>
      <div id="savedCodes" class="mb-4 hidden">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Saved Codes</span>
          <button onclick="window.clearAllSaved()" class="text-xs text-rose-500 hover:text-rose-600 font-medium">Clear all</button>
        </div>
        <div id="savedCodesList" class="flex flex-wrap gap-2"></div>
      </div>
      <div id="trackLoading" class="hidden text-center py-8 text-slate-400">
        <i class="fa-solid fa-circle-notch fa-spin text-2xl text-indigo-500"></i>
        <p class="mt-2 text-sm">Looking up package...</p>
      </div>
      <div id="trackError" class="hidden bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl p-4 text-center"></div>
      <div id="trackResult" class="hidden space-y-4">
        <div class="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 border border-indigo-100">
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="text-xs text-indigo-600 font-semibold uppercase tracking-wider">Tracking Number</div>
              <div id="trNum" class="text-xl font-black text-slate-900 tracking-wide mt-0.5"></div>
            </div>
            <div id="trStatus" class="bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap"></div>
          </div>
          <div id="trMeta" class="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-slate-600"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">From</div>
            <div id="trFromCity" class="font-semibold text-slate-800 text-sm mt-1"></div>
            <div id="trFromAddr" class="text-xs text-slate-500 mt-0.5 leading-snug"></div>
          </div>
          <div class="bg-slate-50 rounded-xl p-3 border border-slate-100">
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">To</div>
            <div id="trToCity" class="font-semibold text-slate-800 text-sm mt-1"></div>
            <div id="trToAddr" class="text-xs text-slate-500 mt-0.5 leading-snug"></div>
          </div>
        </div>
        <div>
          <h4 class="text-sm font-bold text-slate-800 mb-3">Tracking History</h4>
          <div id="trTimeline" class="space-y-0"></div>
        </div>
      </div>
    </div>
  </div>
</div>
`;

  const style = document.createElement("style");
  style.textContent = `
    @media (max-width: 639px) { body { padding-bottom: 56px; } }
    #trackSheet.translate-y-0 { transform: translateY(0) !important; opacity: 1 !important; }
    .uc-track-desktop {
      display: inline-flex !important;
      align-items: center;
      gap: 6px;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      font-weight: 700;
      font-size: 13px;
      padding: 8px 16px;
      border-radius: 9999px;
      box-shadow: 0 4px 14px rgba(79,70,229,0.35);
      transition: all 0.15s;
    }
    .uc-track-desktop:hover { transform: scale(1.03); box-shadow: 0 6px 20px rgba(79,70,229,0.45); }
    .uc-track-float {
      position: fixed;
      bottom: 24px;
      left: 24px;
      z-index: 45;
      display: flex;
      align-items: center;
      gap: 8px;
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      color: white;
      font-weight: 700;
      font-size: 14px;
      padding: 12px 18px;
      border-radius: 9999px;
      box-shadow: 0 8px 24px rgba(79,70,229,0.4);
      transition: transform 0.15s;
    }
    .uc-track-float:hover { transform: scale(1.05); }
    @media (max-width: 639px) { .uc-track-float { display: none !important; } }
  `;
  document.head.appendChild(style);
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  // Mobile bottom bar
  const mobileBar = document.createElement("div");
  mobileBar.className = "sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]";
  mobileBar.innerHTML = `<button onclick="window.openTrackModal()" class="w-full flex items-center justify-center gap-2 py-3.5 text-indigo-600 font-bold text-sm active:bg-slate-50"><i class="fa-solid fa-truck-fast text-lg"></i> Track Package</button>`;
  document.body.appendChild(mobileBar);

  // Desktop floating button (bottom-left, easy to find)
  const floatBtn = document.createElement("button");
  floatBtn.className = "uc-track-float";
  floatBtn.innerHTML = `<i class="fa-solid fa-truck-fast text-lg"></i> Track Package`;
  floatBtn.onclick = () => window.openTrackModal();
  document.body.appendChild(floatBtn);

  // Header button - more prominent
  const headerActions = document.querySelector("header .flex.items-center.gap-3") || document.querySelector("header .flex.items-center");
  if (headerActions && !document.querySelector(".uc-track-header")) {
    const btn = document.createElement("button");
    btn.className = "uc-track-desktop uc-track-header";
    btn.innerHTML = `<i class="fa-solid fa-truck-fast"></i> Track Package`;
    btn.onclick = () => window.openTrackModal();
    const cartBtn = headerActions.querySelector("[onclick*='toggleCartDrawer']") || headerActions.querySelector("#cartButton");
    if (cartBtn) headerActions.insertBefore(btn, cartBtn);
    else headerActions.appendChild(btn);
  }

  // Footer link
  const quickNav = document.querySelector("footer ul");
  if (quickNav && !quickNav.innerHTML.includes("Track Package")) {
    const li = document.createElement("li");
    li.innerHTML = `<button onclick="window.openTrackModal()" class="hover:text-rose-500 transition-colors text-left flex items-center gap-2"><i class="fa-solid fa-truck-fast text-indigo-400"></i> Track Package</button>`;
    quickNav.appendChild(li);
  }

  window.getSavedCodes = function() { try { return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]"); } catch { return []; } };
  window.saveCode = function(code) { let list = window.getSavedCodes(); code = code.toUpperCase().trim(); list = list.filter(c => c !== code); list.unshift(code); if (list.length > 12) list = list.slice(0, 12); localStorage.setItem(SAVED_KEY, JSON.stringify(list)); window.renderSavedCodes(); };
  window.removeSavedCode = function(code) { let list = window.getSavedCodes().filter(c => c !== code); localStorage.setItem(SAVED_KEY, JSON.stringify(list)); window.renderSavedCodes(); };
  window.clearAllSaved = function() { localStorage.removeItem(SAVED_KEY); window.renderSavedCodes(); };
  window.renderSavedCodes = function() { const list = window.getSavedCodes(); const wrap = document.getElementById("savedCodes"); const container = document.getElementById("savedCodesList"); if (!wrap || !container) return; if (!list.length) { wrap.classList.add("hidden"); return; } wrap.classList.remove("hidden"); container.innerHTML = list.map(c => `<button onclick="document.getElementById('trackCodeInput').value='${c}'; window.doTrack();" class="group flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full transition-colors">${c}<span onclick="event.stopPropagation(); window.removeSavedCode('${c}')" class="opacity-0 group-hover:opacity-100 text-rose-500 ml-0.5">×</span></button>`).join(""); };

  window.openTrackModal = function() { const modal = document.getElementById("trackModal"); const sheet = document.getElementById("trackSheet"); if (!modal) return; modal.classList.remove("hidden"); requestAnimationFrame(() => { sheet.classList.remove("translate-y-full", "md:translate-y-8", "md:opacity-0"); sheet.classList.add("translate-y-0"); }); window.renderSavedCodes(); setTimeout(() => document.getElementById("trackCodeInput")?.focus(), 280); };
  window.closeTrackModal = function() { const sheet = document.getElementById("trackSheet"); if (!sheet) return; sheet.classList.add("translate-y-full", "md:translate-y-8", "md:opacity-0"); sheet.classList.remove("translate-y-0"); setTimeout(() => document.getElementById("trackModal")?.classList.add("hidden"), 260); };

  window.doTrack = async function() { const input = document.getElementById("trackCodeInput"); const code = (input?.value || "").trim().toUpperCase(); if (!code) { window.showTrackError("Enter a package code"); return; } document.getElementById("trackLoading")?.classList.remove("hidden"); document.getElementById("trackError")?.classList.add("hidden"); document.getElementById("trackResult")?.classList.add("hidden"); const btn = document.getElementById("trackSubmitBtn"); if (btn) btn.disabled = true; try { let data; try { const res = await fetch(TRACK_API + encodeURIComponent(code)); data = await res.json(); } catch { const proxy = "https://corsproxy.io/?" + encodeURIComponent(TRACK_API + code); const res2 = await fetch(proxy); data = await res2.json(); } if (!data.Value || data.Value.CurrentStatusId === 0) { window.showTrackError(data.Message || "Package not found. Check the code."); return; } window.saveCode(code); window.renderTrackResult(data.Value); } catch (e) { window.showTrackError("Could not reach tracking service. Try again."); } finally { document.getElementById("trackLoading")?.classList.add("hidden"); if (btn) btn.disabled = false; } };

  window.renderTrackResult = function(v) { const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt || ""; }; set("trNum", v.TrackingNumber); set("trStatus", v.CurrentStatusName || "Unknown"); const meta = []; if (v.Weight) meta.push(`<span>Weight: <strong>${v.Weight}</strong></span>`); if (v.ProductList?.[0]?.NumberOfPieces) meta.push(`<span>Pieces: <strong>${v.ProductList[0].NumberOfPieces}</strong></span>`); if (v.PaymentType) meta.push(`<span>${v.PaymentType}</span>`); if (v.Cost) meta.push(`<span>$${v.Cost}</span>`); const metaEl = document.getElementById("trMeta"); if (metaEl) metaEl.innerHTML = meta.join(""); set("trFromCity", v.FromCity || "—"); set("trFromAddr", v.FromBranchAddress || ""); set("trToCity", v.ToCity || "—"); set("trToAddr", v.ToBranchAddress || ""); const tl = document.getElementById("trTimeline"); if (!tl) return; const list = [...(v.StatusList || [])].reverse(); if (!list.length) { tl.innerHTML = `<div class="text-center text-slate-400 text-sm py-4">No updates yet</div>`; } else { tl.innerHTML = list.map((item, i) => `<div class="flex gap-3"><div class="flex flex-col items-center"><div class="w-3 h-3 rounded-full ${i===0?'bg-emerald-500 ring-4 ring-emerald-100':'bg-indigo-400'} mt-1.5"></div>${i < list.length-1 ? '<div class="w-0.5 flex-1 bg-slate-200 mt-1"></div>' : ''}</div><div class="pb-4"><div class="font-semibold text-slate-800 text-sm">${item.StatusName||''}</div><div class="text-xs text-slate-500 mt-0.5">${item.StatusLocation||''}</div><div class="text-[11px] text-slate-400 mt-0.5">${item.StatusTimeStamp||''}</div></div></div>`).join(""); } document.getElementById("trackResult")?.classList.remove("hidden"); };

  window.showTrackError = function(msg) { const el = document.getElementById("trackError"); if (el) { el.textContent = msg; el.classList.remove("hidden"); } };

  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && document.activeElement?.id === "trackCodeInput") { e.preventDefault(); window.doTrack(); } if (e.key === "Escape") window.closeTrackModal(); });
  setTimeout(() => window.renderSavedCodes?.(), 500);
})();
