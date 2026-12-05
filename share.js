// Share buttons (2026-12): a result can be sent to friends in one tap.
// Phones use the system share sheet (Telegram, Instagram, WhatsApp...), computers open Telegram's share page.
// Every shared link carries utm_source=ulash&utm_medium=<kind>, so the analytics show which share brings visitors.
(function(){
  const SITE = "https://ozing-organ.uz";
  function link(path, kind){
    const u = new URL(path || "/", SITE);
    u.searchParams.set("utm_source", "ulash");
    if(kind) u.searchParams.set("utm_medium", kind);
    return u.href;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const TG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg>';
  // Button markup; the click is handled below for every page.
  function btn(text, path, kind, label, cls){
    return `<button type="button" class="btn ${cls||""} ozshare" data-t="${esc(text)}" data-u="${esc(link(path, kind))}">${TG}<span>${esc(label || "Do'stlarga ulashish")}</span></button>`;
  }
  async function share(text, url){
    if(navigator.share && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)){
      try{ await navigator.share({text, url}); return; }catch(e){ if(e && e.name === "AbortError") return; }
    }
    window.open("https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(text), "_blank", "noopener");
  }
  async function copy(s, el){
    try{ await navigator.clipboard.writeText(s); }catch(e){ const t = document.createElement("textarea"); t.value = s; document.body.appendChild(t); t.select(); try{ document.execCommand("copy"); }catch(_){} t.remove(); }
    if(el){ const o = el.textContent; el.textContent = "Nusxa olindi ✓"; setTimeout(() => { el.textContent = o; }, 1600); }
  }
  // QR code as an SVG string (vendor/qrcode-1.4.4.min.js must be loaded first).
  function qr(text, px){
    if(typeof qrcode !== "function") return "";
    const q = qrcode(0, "M"); q.addData(text); q.make();
    const n = q.getModuleCount(), m = 2, s = n + 2*m;
    let d = "";
    for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) if(q.isDark(r, c)) d += `M${c+m} ${r+m}h1v1h-1z`;
    return `<svg class="ozqr" width="${px||220}" height="${px||220}" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges" role="img" aria-label="QR kod"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".ozshare"); if(!b) return;
    e.preventDefault(); share(b.dataset.t, b.dataset.u);
  });
  const st = document.createElement("style");
  st.textContent = `.ozshare{display:inline-flex;gap:8px;align-items:center}.ozshare svg{flex:none}.ozqr{border-radius:12px;display:block;margin:6px auto}
.ozinvite{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px}`;
  document.head.appendChild(st);
  window.OZSHARE = {btn, share, link, copy, qr};
})();
