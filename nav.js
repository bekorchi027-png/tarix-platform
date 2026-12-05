// Site navigation (2026-12): main sections in the header on desktop, a bottom tab bar on phones,
// and a "Bo'limlar" sheet that lists every section of the site. Loaded after auth.js on every page.
(function(){
  const I = (p) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    uy: I('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
    ms: I('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>'),
    mavzu: I('<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6M9 12h4"/>'),
    dtm: I('<path d="M4 4h12l4 4v12H4z"/><path d="M8 10h8M8 14h8M8 18h5"/>'),
    yana: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    viktorina: I('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>'),
    xarita: I('<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z"/><path d="M8 2v16M16 6v16"/>'),
    joylar: I('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    xronologiya: I('<path d="M3 12h18"/><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>'),
    kartochka: I('<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>'),
    jonli: I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    carx: I('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>'),
    bot: I('<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l12-9"/>'),
    ai: I('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>'),
    kabinet: I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')
  };
  const M = "/mashqlar.html";
  // Every section of the site, grouped the way a student looks for them.
  const GROUPS = [
    ["Testlar", [
      ["ms", "Milliy sertifikat", "66 ta to'liq variant, 90 daqiqa", "/#variantlar", "#6d7dff"],
      ["mavzu", "Mavzuli testlar", "5–11-sinf darsliklari, bob va mavzular", M+"#mavzu", "#2fbf8f"],
      ["dtm", "DTM testlari", "BMBA namunasidagi 30 talik bloklar", M+"#dtm", "#3fa2e8"],
      ["viktorina", "Tezkor viktorina", "Vaqtga qarshi savollar, reyting", M+"#viktorina", "#f5a623"]]],
    ["Xarita va vaqt", [
      ["joylar", "Joy nomlari xaritasi", "Davlat chegaralari yillar kesimida", M+"#joylar", "#16c2b3"],
      ["xarita", "Tarixiy xarita", "Voqealar xaritada, «joyini top» o'yini", M+"#xarita", "#1fb58a"],
      ["xronologiya", "Xronologiya", "Voqealarni tartibga solish", M+"#xronologiya", "#5fcf7a"]]],
    ["Sinf bilan", [
      ["jonli", "Jonli bellashuv", "PIN kod bilan sinf o'yini", M+"#jonli", "#e0607e"],
      ["carx", "Tasodifiy g'ildirak", "Darsda kimga savol tushadi", M+"#carx", "#ef7b54"]]],
    ["Takrorlash va yordam", [
      ["kartochka", "Kartochkalar", "Savol-javob kartochkalari", M+"#kartochka", "#a77bff"],
      ["ai", "AI yordamchi", "Savol bering, sayt bo'ylab yo'l ko'rsatadi", "#ai", "#8aa4ff"],
      ["bot", "Telegram bot", "Sertifikatingizni Telegramda oling", "https://t.me/ozing_organ_bot", "#2aa7e0"],
      ["kabinet", "Kabinet", "Natijalar, ballar va reyting", "#kabinet", "#97a3bb"]]]
  ];
  const MAIN = [["uy","Asosiy","/"],["ms","Sertifikat","/#variantlar"],["mavzu","Mavzular",M+"#mavzu"],["dtm","DTM",M+"#dtm"]];
  const DESK = [["ms","Milliy sertifikat","/#variantlar"],["mavzu","Mavzuli testlar",M+"#mavzu"],["dtm","DTM",M+"#dtm"],["joylar","Xarita",M+"#joylar"]];

  function here(){
    const onM = location.pathname.endsWith("mashqlar.html"), h = location.hash.replace(/^#/,"").split(/[/?]/)[0];
    if(!onM){
      if(h==="variantlar" || document.querySelector("#timer, .cover #go, .score")) return "ms";
      return "uy";
    }
    if(h==="mavzu") return "mavzu";
    if(h==="dtm") return "dtm";
    if(h==="joylar" || h==="xarita") return "joylar";
    return "yana";
  }

  const css = `
.ozbar nav.oznav a .k{display:none}
.ozbar .ozall{border:0;background:transparent;color:var(--muted);font:600 14px/1 var(--body);padding:8px 14px;border-radius:999px;display:inline-flex;gap:6px;align-items:center;cursor:pointer}
.ozbar .ozall:hover,.ozbar .ozall[aria-expanded="true"]{color:var(--ink);background:var(--accent-soft)}
.ozbar .ozall svg{width:16px;height:16px}
#oztab{display:none}
@media (max-width:760px){
  body .ozbar nav.oznav,body .ozbar .ozall{display:none}
  body .ozbar .sp{display:block;flex:1}
  #oztab{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:58;
    background:color-mix(in srgb,var(--sheet) 82%,transparent);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);
    border:1px solid var(--glass-line);border-radius:22px;box-shadow:var(--shadow-2);padding:6px}
  #oztab a,#oztab button{display:grid;justify-items:center;gap:3px;padding:7px 2px 6px;border:0;background:transparent;color:var(--muted);font:700 11px/1.1 var(--body);text-decoration:none;border-radius:16px;cursor:pointer;min-height:52px}
  #oztab [aria-current="page"]{color:var(--ink);background:var(--accent-soft)}
  #oztab [aria-current="page"] svg{color:var(--accent)}
  body.oztab-on{padding-bottom:calc(84px + env(safe-area-inset-bottom,0px))}
  body.oztab-on #ozy-fab{bottom:calc(84px + env(safe-area-inset-bottom,0px));padding:11px 14px}
  body.oztab-off #oztab{display:none}
}
#ozsheet{position:fixed;inset:0;z-index:70;display:none}
#ozsheet.on{display:block}
#ozsheet .bg{position:absolute;inset:0;background:rgba(3,6,14,.55);backdrop-filter:blur(3px)}
#ozsheet .pn{position:absolute;left:50%;top:76px;transform:translateX(-50%);width:min(980px,calc(100vw - 32px));max-height:calc(100dvh - 100px);overflow:auto;
  background:var(--sheet);border:1px solid var(--glass-line);border-radius:24px;box-shadow:var(--shadow-2);padding:22px 22px 18px;color:var(--ink)}
#ozsheet .hd{display:flex;align-items:center;gap:10px;margin-bottom:6px}
#ozsheet .hd b{font-family:var(--display);font-size:20px;letter-spacing:-.02em;flex:1}
#ozsheet .x{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--ink);font-size:22px;cursor:pointer}
#ozsheet .q{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:14px;padding:0 12px;margin:8px 0 6px;background:var(--paper)}
#ozsheet .q input{flex:1;border:0;background:transparent;color:var(--ink);font:500 15px var(--body);padding:12px 0;outline:0}
#ozsheet .grp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:4px}
#ozsheet h3{font:800 12px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:16px 2px 10px}
#ozsheet .it{--c:#8aa4ff;display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:16px;border:1px solid var(--line);text-decoration:none;color:var(--ink);background:color-mix(in srgb,var(--c) 6%,transparent);cursor:pointer;text-align:left;font:inherit}
#ozsheet .it:hover{border-color:color-mix(in srgb,var(--c) 60%,transparent);background:color-mix(in srgb,var(--c) 14%,transparent)}
#ozsheet .it i{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,var(--c),color-mix(in srgb,var(--c) 55%,#fff))}
#ozsheet .it b{display:block;font-size:14.5px;font-weight:800}
#ozsheet .it span{display:block;font-size:12.5px;color:var(--muted);margin-top:2px;line-height:1.35}
#ozsheet .it[aria-current="page"]{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 70%,transparent)}
#ozsheet .none{color:var(--muted);padding:14px 4px}
@media (max-width:900px){#ozsheet .grp{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){
  #ozsheet .pn{top:auto;bottom:0;left:0;right:0;transform:none;width:auto;border-radius:24px 24px 0 0;max-height:88dvh;padding:16px 14px calc(18px + env(safe-area-inset-bottom,0px))}
  #ozsheet .pn::before{content:"";display:block;width:44px;height:5px;border-radius:9px;background:var(--line);margin:0 auto 10px}
  #ozsheet .it{padding:10px;gap:10px}#ozsheet .it i{width:34px;height:34px}#ozsheet .it span{font-size:12px}
}
`;

  let sheet = null;
  function act(id, e){
    if(id==="ai"){ e.preventDefault(); closeSheet(); if(window.OZY) OZY.open(); return; }
    if(id==="kabinet"){ e.preventDefault(); closeSheet(); const w = document.getElementById("ozwho"); if(w) w.click(); return; }
    closeSheet();
  }
  function itemHtml([id,t,d,href,c], cur){
    const ext = /^https?:/.test(href);
    return `<a class="it" href="${href}" data-id="${id}" style="--c:${c}" ${ext?'target="_blank" rel="noopener"':""} ${cur===id?'aria-current="page"':""}><i>${IC[id]}</i><div><b>${t}</b><span>${d}</span></div></a>`;
  }
  function drawSheet(q){
    const cur = here(), norm = s => s.toLowerCase().replace(/[‘’ʻʼ`']/g,"");
    const box = sheet.querySelector(".body");
    const html = GROUPS.map(([h, items]) => {
      const f = items.filter(x => !q || norm(x[1]+" "+x[2]).includes(norm(q)));
      return f.length ? `<h3>${h}</h3><div class="grp">${f.map(x => itemHtml(x, cur)).join("")}</div>` : "";
    }).join("");
    box.innerHTML = html || `<div class="none">Hech narsa topilmadi.</div>`;
    box.querySelectorAll(".it").forEach(a => a.addEventListener("click", e => act(a.dataset.id, e)));
  }
  function openSheet(){
    if(!sheet){
      sheet = document.createElement("div"); sheet.id = "ozsheet";
      sheet.innerHTML = `<div class="bg"></div><div class="pn" role="dialog" aria-modal="true" aria-label="Barcha bo'limlar">
        <div class="hd"><b>Barcha bo'limlar</b><button class="x" type="button" aria-label="Yopish">×</button></div>
        <label class="q">${I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')}<input type="search" placeholder="Bo'lim qidirish: xarita, DTM, viktorina…" aria-label="Bo'lim qidirish"></label>
        <div class="body"></div></div>`;
      document.body.appendChild(sheet);
      sheet.querySelector(".bg").onclick = closeSheet;
      sheet.querySelector(".x").onclick = closeSheet;
      sheet.querySelector("input").oninput = e => drawSheet(e.target.value.trim());
      document.addEventListener("keydown", e => { if(e.key==="Escape") closeSheet(); });
    }
    sheet.querySelector("input").value = "";
    drawSheet("");
    sheet.classList.add("on"); document.documentElement.style.overflow = "hidden";
    document.querySelectorAll(".ozall,#oztab .yana").forEach(b => b.setAttribute("aria-expanded","true"));
    if(innerWidth > 760) setTimeout(() => sheet.querySelector("input").focus(), 30);
  }
  function closeSheet(){
    if(!sheet || !sheet.classList.contains("on")) return;
    sheet.classList.remove("on"); document.documentElement.style.overflow = "";
    document.querySelectorAll(".ozall,#oztab .yana").forEach(b => b.setAttribute("aria-expanded","false"));
  }

  function paint(){
    const cur = here();
    document.querySelectorAll(".oznav a, #oztab a").forEach(a => a.dataset.id===cur ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"));
    const y = document.querySelector("#oztab .yana"); if(y) cur==="yana" || cur==="joylar" ? y.setAttribute("aria-current","page") : y.removeAttribute("aria-current");
    // The tab bar steps aside while a timed test or a live game is running.
    const busy = !!document.querySelector("#timer, .timer") || /^#jonli\/\d/.test(location.hash);
    document.body.classList.toggle("oztab-off", busy);
    document.body.classList.toggle("oztab-on", !busy);
  }

  function mount(){
    const bar = document.querySelector(".ozbar > .in"); if(!bar || bar.querySelector(".oznav")) return !!bar;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    const old = bar.querySelector("nav"); const nav = document.createElement("nav"); nav.className = "oznav"; nav.setAttribute("aria-label","Asosiy bo'limlar");
    nav.innerHTML = DESK.map(([id,t,href]) => `<a href="${href}" data-id="${id}">${t}</a>`).join("") +
      `<button class="ozall" type="button" aria-haspopup="dialog" aria-expanded="false">${IC.yana}Barcha bo'limlar</button>`;
    old ? old.replaceWith(nav) : bar.insertBefore(nav, bar.querySelector(".sp"));
    nav.querySelector(".ozall").onclick = openSheet;
    const tab = document.createElement("nav"); tab.id = "oztab"; tab.setAttribute("aria-label","Bo'limlar");
    tab.innerHTML = MAIN.map(([id,t,href]) => `<a href="${href}" data-id="${id}">${IC[id]}<span>${t}</span></a>`).join("") +
      `<button class="yana" type="button" aria-haspopup="dialog" aria-expanded="false">${IC.yana}<span>Bo'limlar</span></button>`;
    document.body.appendChild(tab);
    tab.querySelector(".yana").onclick = openSheet;
    paint();
    window.addEventListener("hashchange", () => { closeSheet(); setTimeout(paint, 0); });
    new MutationObserver(() => paint()).observe(document.getElementById("app") || document.body, {childList:true});
    return true;
  }
  window.OZNAV = {open: openSheet, close: closeSheet, groups: GROUPS, icons: IC};
  if(!mount()){ const mo = new MutationObserver(() => { if(mount()) mo.disconnect(); }); mo.observe(document.documentElement, {childList:true, subtree:true}); }
})();
