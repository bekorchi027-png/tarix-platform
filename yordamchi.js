// "Yo'lko'rsatgich": a button-driven site guide. No AI and no server calls: every answer comes from
// static files (yordamchi-bilim.json, xarita-davlatlar.js, hukmdorlar.js, davr.js), so it costs nothing
// however many people use it. Pressing "Xarita" on an era or topic opens the borders map of that period.
(function(){
  if(window.OZY) return;
  const M = "/mashqlar.html";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const norm = s => String(s||"").toLowerCase().replace(/[ʻʼ'`‘’]/g, "").replace(/[^a-z0-9а-яё\s-]/gi, " ");
  const load = src => new Promise(res => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => res(); document.head.appendChild(s); });
  let BILIM = null;
  const bilim = () => BILIM || (BILIM = fetch("/yordamchi-bilim.json").then(r => r.json()).catch(() => ({bolimlar:[], savollar:[]})));
  const D = async () => { if(!window.OZDAVR) await load("/davr.js"); await OZDAVR.need(); return OZDAVR; };
  const H = async () => { if(!window.HUKMDORLAR) await load("/hukmdorlar.js"); };
  const I = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    kompas: I('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
    test: I('<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>'),
    xarita: I('<path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4z"/><path d="M8 2v16M16 6v16"/>'),
    yil: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'),
    sinf: I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    takror: I('<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>'),
    savol: I('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>')
  };

  const css = `
#ozy-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:60;border:0;border-radius:999px;background:var(--btn-grad,var(--accent,#1f4f7a));color:#fff;font:700 15px/1 var(--body,system-ui);padding:13px 18px;box-shadow:0 10px 28px -8px rgba(60,90,255,.6);display:flex;gap:8px;align-items:center;cursor:pointer}
#ozy-fab svg{width:20px;height:20px}
#ozy{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:61;width:min(420px,calc(100vw - 24px));height:min(640px,calc(100dvh - 32px));background:var(--sheet,#fff);color:var(--ink,#1b2430);border:1px solid var(--glass-line,#d6dde2);border-radius:22px;box-shadow:var(--shadow-2,0 12px 40px rgba(0,0,0,.25));display:none;flex-direction:column;overflow:hidden;font:15px/1.45 var(--body,system-ui)}
#ozy.on{display:flex}
#ozy .hd{display:flex;align-items:center;gap:8px;padding:12px 12px 12px 16px;border-bottom:1px solid var(--line,#d6dde2)}
#ozy .hd .ti{flex:1;display:flex;gap:9px;align-items:center;font:700 16px/1.2 var(--display,inherit)}
#ozy .hd .ti svg{width:22px;height:22px;color:var(--accent)}
#ozy .hd button{white-space:nowrap;border:0;background:transparent;color:var(--muted,#5d6b78);font:600 14px/1 var(--body);cursor:pointer;padding:8px 10px;border-radius:999px}
#ozy .hd button:hover{background:var(--accent-soft);color:var(--ink)}
#ozy .hd [data-x]{font-size:22px;padding:4px 10px}
#ozy .bd{flex:1;overflow-y:auto;padding:14px 14px 18px;display:grid;gap:12px;align-content:start}
#ozy h3{margin:0;font:700 17px/1.25 var(--display,inherit)}
#ozy p{margin:0}
#ozy .mut{color:var(--muted);font-size:13px}
#ozy .tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#ozy .tile{display:grid;gap:6px;align-content:start;text-align:left;border:1px solid var(--glass-line,#d6dde2);background:color-mix(in srgb,var(--c,#6d7dff) 11%,var(--sheet));color:var(--ink);border-radius:18px;padding:14px 12px;cursor:pointer;font:inherit;min-height:104px;transition:transform .12s,border-color .12s}
#ozy .tile:hover{transform:translateY(-2px);border-color:var(--c)}
#ozy .tile i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--c);color:#fff}
#ozy .tile i svg{width:21px;height:21px}
#ozy .tile b{font-size:15px;line-height:1.2}
#ozy .tile span{font-size:12px;color:var(--muted);line-height:1.3}
#ozy .ctx{display:grid;gap:8px;border-radius:18px;padding:14px;background:linear-gradient(135deg,color-mix(in srgb,#16c2b3 22%,var(--sheet)),color-mix(in srgb,#6d7dff 20%,var(--sheet)));border:1px solid var(--glass-line)}
#ozy .ctx .eb{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
#ozy .list{display:grid;gap:8px}
#ozy .it{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid var(--glass-line,#d6dde2);background:var(--glass,var(--paper));color:var(--ink);border-radius:14px;padding:11px 12px;cursor:pointer;font:inherit;text-decoration:none}
#ozy .it:hover{border-color:var(--c,var(--accent))}
#ozy .it .dot{flex:none;width:10px;height:10px;border-radius:9px;background:var(--c,var(--accent))}
#ozy .it .tx{flex:1;display:grid;gap:2px;min-width:0}
#ozy .it .tx b{font-size:14.5px}
#ozy .it .tx small{font-size:12px;color:var(--muted)}
#ozy .it .go{flex:none;font-weight:700;font-size:13px;color:var(--accent);white-space:nowrap}
#ozy .ocs{display:flex;flex-wrap:wrap;gap:7px}
#ozy .oc{border:1px solid var(--glass-line,#d6dde2);background:var(--glass,var(--paper));color:var(--ink);border-radius:999px;padding:8px 13px;font:700 13.5px/1.2 var(--body);cursor:pointer;text-decoration:none}
#ozy .oc:hover,#ozy .oc.pri{border-color:var(--accent);background:var(--accent-soft)}
#ozy .big{display:flex;justify-content:center;align-items:center;gap:8px;border:0;border-radius:14px;background:var(--btn-grad,var(--accent));color:#fff;font:700 15px/1.2 var(--body);padding:13px 16px;cursor:pointer;text-decoration:none;width:100%}
#ozy .big svg{width:19px;height:19px}
#ozy .yrow{display:flex;gap:8px;align-items:stretch}
#ozy .yrow input{flex:1;min-width:0;border:1px solid var(--line,#d6dde2);border-radius:12px;padding:11px 12px;font:700 18px/1 var(--body);background:var(--paper);color:var(--ink)}
#ozy .yrow label{display:flex;gap:6px;align-items:center;font-size:13px;font-weight:600;white-space:nowrap}
#ozy .srch{border:1px solid var(--line,#d6dde2);border-radius:12px;padding:11px 12px;font:inherit;background:var(--paper);color:var(--ink);width:100%;box-sizing:border-box}
#ozy details{border:1px solid var(--glass-line);border-radius:14px;padding:10px 12px;background:var(--glass,var(--paper))}
#ozy details summary{cursor:pointer;font-weight:700}
#ozy details p{margin-top:8px;font-size:14px}
#ozy details .oc{margin-top:8px;display:inline-block}
#ozy .foot{display:flex;flex-wrap:wrap;gap:7px;padding-top:4px;border-top:1px dashed var(--line);margin-top:2px}
@media print{#ozy,#ozy-fab{display:none!important}}`;
  const style = document.createElement("style"); style.textContent = css; document.head.appendChild(style);

  const fab = document.createElement("button");
  fab.id = "ozy-fab"; fab.type = "button"; fab.setAttribute("aria-label", "Yo'lko'rsatgich: kerakli bo'limni toping");
  fab.innerHTML = IC.kompas + "Yo'lko'rsatgich";
  const box = document.createElement("div");
  box.id = "ozy"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Yo'lko'rsatgich");
  box.innerHTML = `<div class="hd"><button type="button" data-b hidden>← Orqaga</button><span class="ti">${IC.kompas}<span>Yo'lko'rsatgich</span></span><button type="button" data-h hidden>Menyu</button><button type="button" data-x aria-label="Yopish">×</button></div><div class="bd" aria-live="polite"></div>`;
  document.body.append(fab, box);
  const bd = box.querySelector(".bd"), bBack = box.querySelector("[data-b]"), bHome = box.querySelector("[data-h]");

  // Hidden while a timed test runs, so it never becomes a cheating tool.
  const busy = () => !!document.querySelector("#timer") || /^#jonli\/\d/.test(location.hash);
  function guard(){ const b = busy(); fab.style.display = b || box.classList.contains("on") ? "none" : ""; if(b && box.classList.contains("on")) close(); }
  new MutationObserver(guard).observe(document.body, {childList:true, subtree:true});

  // ----- screens: a small stack so "Orqaga" works -----
  const stack = [];
  function show(fn, ...a){ stack.push([fn, a]); paint(); }
  function back(){ if(stack.length > 1) stack.pop(); paint(); }
  function home(){ stack.length = 0; show(sHome); }
  async function paint(){
    const [fn, a] = stack[stack.length-1];
    bBack.hidden = bHome.hidden = stack.length < 2;
    bd.innerHTML = ""; bd.scrollTop = 0;
    await fn(...a);
  }
  bBack.onclick = back; bHome.onclick = home;

  const tile = (c, ic, t, d, on) => { const b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.style.setProperty("--c", c); b.innerHTML = `<i>${ic}</i><b>${t}</b><span>${d}</span>`; b.onclick = on; return b; };
  const item = (c, t, d, go, url) => `<a class="it" href="${esc(url)}" style="--c:${c}"><span class="dot"></span><span class="tx"><b>${esc(t)}</b>${d?`<small>${esc(d)}</small>`:""}</span><span class="go">${esc(go||"Ochish →")}</span></a>`;
  const add = html => { const d = document.createElement("div"); d.innerHTML = html; while(d.firstChild) bd.appendChild(d.firstChild); return bd.lastElementChild; };

  // What page is open now: a topic test gets a "Shu mavzu davri xaritasi" card.
  async function context(){
    const m = location.pathname.endsWith("mashqlar.html") && location.hash.match(/^#mavzu\/([A-Z][\w-]*-M\d+)$/);
    if(!m) return null;
    try{
      const L = await (await fetch("/mavzu/index.json")).json(), t = L.find(x => x.id === m[1]); if(!t) return null;
      const T = Object.assign({}, t, await (await fetch("/" + t.file)).json().catch(() => ({})));
      const d = await D(), r = await d.forTopic(T); return r ? Object.assign(r, {mavzu: t.mavzu}) : null;
    }catch(e){ return null; }
  }

  async function sHome(){
    add(`<div><h3>Nima qilmoqchisiz?</h3><p class="mut">Tugmani bosing, kerakli sahifani ochib beraman.</p></div>`);
    const ctxBox = add(`<div></div>`);
    context().then(c => { if(!c) return; ctxBox.className = "ctx";
      ctxBox.innerHTML = `<span class="eb">Shu mavzu davri</span><b>${esc(c.mavzu)}</b><span class="mut">${esc(OZDAVR.yilTxt(c.yil))}-yil${c.nom ? " · " + esc(c.nom) : ""}</span><a class="big" href="${esc(c.url)}">${IC.xarita}Xaritada ko'rish</a>`; });
    const g = add(`<div class="tiles"></div>`);
    g.append(
      tile("#6d7dff", IC.test, "Test yechaman", "Sertifikat, mavzuli, DTM", () => show(sTest)),
      tile("#16c2b3", IC.xarita, "Davr xaritasi", "Davrni tanlang, xarita ochiladi", () => show(sEras)),
      tile("#f5a623", IC.yil, "Yil bo'yicha", "Shu yili qaysi davlatlar, kim hukmdor", () => show(sYear)),
      tile("#e0607e", IC.sinf, "Sinf bilan o'ynash", "PIN o'yin, g'ildirak", () => show(sSinf)),
      tile("#a77bff", IC.takror, "Takrorlash", "Kartochka, xronologiya", () => show(sTakror)),
      tile("#3fa2e8", IC.savol, "Savol-javob", "Ko'p so'raladigan savollar", () => show(sFaq)));
    add(`<div class="foot"><a class="oc" href="/?oyna=royxat">Ro'yxatdan o'tish</a><a class="oc" href="/?oyna=kabinet">Kabinet</a><a class="oc" href="https://t.me/ozing_organ_bot" target="_blank" rel="noopener">Telegram bot</a></div>`);
  }

  function sTest(){
    add(`<h3>Qaysi testni yechasiz?</h3>`);
    add(`<div class="list">${item("#6d7dff","Milliy sertifikat","110 ta to'liq variant · 45 topshiriq · 90 daqiqa","Variantlar →","/#variantlar")}
      ${item("#3fa2e8","DTM testlari","BMBA namunasidagi 30 talik bloklar","Ochish →",M+"#dtm")}
      ${item("#f5a623","Tezkor viktorina","Vaqtga qarshi savollar, haftalik reyting","Boshlash →",M+"#viktorina")}</div>`);
    add(`<div><h3>Mavzuli testlar: sinfingiz</h3><p class="mut">Darslik bob va mavzulari bo'yicha</p></div>`);
    add(`<div class="ocs">${[5,6,7,8,9,10,11].map(n => `<a class="oc" href="${M}#mavzu?sinf=${n}">${n}-sinf</a>`).join("")}<a class="oc pri" href="${M}#mavzu">Barcha darsliklar</a></div>`);
    let last = ""; try{ last = JSON.parse(localStorage.getItem("oz-mavzu-oxirgi") || '""'); }catch(e){}
    if(last) add(`<a class="big" href="${M}#mavzu/${esc(last)}">Oxirgi mavzuni davom ettirish →</a>`);
  }

  async function sEras(){
    const d = await D();
    add(`<div><h3>Qaysi davr xaritasi kerak?</h3><p class="mut">Davrni bossangiz, o'sha yillardagi davlat chegaralari bilan xarita ochiladi.</p></div>`);
    add(`<div class="list">${d.ERAS.map(e => `<button type="button" class="it" data-e="${e.id}" style="--c:${e.c}"><span class="dot"></span><span class="tx"><b>${esc(e.nom)}</b><small>${esc(e.oraliq)}</small></span><span class="go">›</span></button>`).join("")}</div>`)
      .querySelectorAll("[data-e]").forEach(b => b.onclick = () => show(sEra, b.dataset.e));
    add(`<div><h3>Yoki yilni yozing</h3></div>`);
    yearBox(y => go(d.mapUrl(y, "")), "Xaritani ochish");
  }
  async function sEra(id){
    const d = await D(), e = d.ERAS.find(x => x.id === id);
    add(`<div><h3>${esc(e.nom)}</h3><p class="mut">${esc(e.oraliq)}</p></div>`);
    add(`<a class="big" href="${esc(d.mapUrl(e.yil, ""))}">${IC.xarita}Shu davr xaritasi (${esc(d.yilTxt(e.yil))}-yil)</a>`);
    const S = d.inEra(e);
    if(S.length) add(`<div><h3>Davlat hududini ko'rish</h3><p class="mut">Davlatni bossangiz, xaritada uning hududi ajratib ko'rsatiladi.</p></div>
      <div class="list">${S.map(s => { const y = Math.max(s.boshi, Math.min(Math.min(s.oxiri, 2000), e.yil)); return item(e.c, s.nom, d.yilTxt(s.boshi) + " – " + (s.oxiri > 2025 ? "bugun" : d.yilTxt(s.oxiri)), "Xaritada →", d.mapUrl(y, s.id)); }).join("")}</div>`);
    add(`<div class="ocs"><a class="oc" href="${M}#xarita">Voqealar xaritasi</a><a class="oc" href="${M}#joylar/qayerda">«Qayerda?» o'yini</a><a class="oc" href="${M}#xronologiya">Xronologiya</a></div>`);
  }

  function yearBox(cb, label){
    const f = add(`<form class="yrow"><input type="number" inputmode="numeric" min="1" max="2030" placeholder="Masalan: 1405" aria-label="Yil" required><label><input type="checkbox"> m.a.</label><button class="oc pri" type="submit">${esc(label)}</button></form>`);
    f.onsubmit = ev => { ev.preventDefault(); const v = parseInt(f.querySelector("input[type=number]").value, 10); if(!v) return; cb(f.querySelector("input[type=checkbox]").checked ? -v : v); };
    return f;
  }
  async function sYear(y){
    const d = await D(); await H();
    add(`<div><h3>Bu yilda kim hukmron edi?</h3><p class="mut">Yilni yozing: o'sha yili mavjud davlatlar va hukmdorlari chiqadi.</p></div>`);
    const f = yearBox(v => { stack[stack.length-1][1] = [v]; paint(); }, "Ko'rsatish");
    if(y == null){ add(`<div class="ocs">${[-500, 1000, 1220, 1405, 1600, 1868, 1924].map(v => `<button type="button" class="oc" data-y="${v}">${d.yilTxt(v)}</button>`).join("")}</div>`).querySelectorAll("[data-y]").forEach(b => b.onclick = () => { stack[stack.length-1][1] = [+b.dataset.y]; paint(); }); return; }
    f.querySelector("input[type=number]").value = Math.abs(y); f.querySelector("input[type=checkbox]").checked = y < 0;
    const hk = s => window.hukmdor && hukmdor(s.id, y) ? 1 : 0, S = d.inYear(y).filter(s => s.oxiri - s.boshi < 2500).sort((a, b) => hk(b) - hk(a) || b.boshi - a.boshi);
    add(`<a class="big" href="${esc(d.mapUrl(y, ""))}">${IC.xarita}${esc(d.yilTxt(y))}-yil xaritasi</a>`);
    if(!S.length){ add(`<p class="mut">Bu yil uchun ro'yxatimizda davlat topilmadi. Xaritada shu yilning chegaralari baribir ko'rinadi.</p>`); return; }
    add(`<div class="list">${S.map(s => { const h = window.hukmdor ? hukmdor(s.id, y) : null; return item("#f5a623", s.nom, h ? "Hukmdor: " + h[2] + " (" + d.yilTxt(h[0]) + "–" + d.yilTxt(h[1]) + ")" : (d.yilTxt(s.boshi) + " – " + (s.oxiri > 2025 ? "bugun" : d.yilTxt(s.oxiri))), "Xaritada →", d.mapUrl(y, s.id)); }).join("")}</div>`);
  }

  function sSinf(){
    add(`<h3>Sinf bilan o'ynash</h3>`);
    add(`<div class="list">${item("#e0607e","Jonli o'yinga qo'shilish","O'qituvchi bergan PIN kodni yozasiz","Qo'shilish →",M+"#jonli")}
      ${item("#e0607e","Jonli o'yin yaratish (o'qituvchi)","Savollar ekranda, o'quvchilar telefonidan javob beradi","Yaratish →",M+"#jonli/host")}
      ${item("#2fbf8f","Mavzu bo'yicha sinf o'yini","Mavzuni oching va «Sinf bilan (PIN)»ni bosing","Mavzular →",M+"#mavzu")}
      ${item("#ef7b54","Tasodifiy g'ildirak","Darsda kimga savol tushishini g'ildirak tanlaydi","Ochish →",M+"#carx")}</div>`);
  }
  function sTakror(){
    add(`<h3>Takrorlash</h3>`);
    add(`<div class="list">${item("#a77bff","Kartochkalar","Yozma javoblarni yodlash","Ochish →",M+"#kartochka")}
      ${item("#5fcf7a","Xronologiya","Voqealarni to'g'ri tartibga solish","Ochish →",M+"#xronologiya")}
      ${item("#1fb58a","Xaritada toping","Voqea joyini xaritadan toping","O'ynash →",M+"#xarita/oyin")}
      ${item("#16c2b3","«Qayerda?» va «Nomi nima?»","Qadimgi joy nomlari o'yinlari","O'ynash →",M+"#joylar/qayerda")}</div>`);
  }

  // Static FAQ: fixed questions + a word search over them and the section list.
  async function sFaq(){
    const B = await bilim();
    const Q = (B.savollar || []).concat((B.bolimlar || []).filter(b => b.id !== "natija").map(b => ({q: b.nom, a: b.tavsif, url: b.url, k: b.kalit})));
    add(`<div><h3>Savol-javob</h3><p class="mut">Savolingizni tanlang yoki so'z yozib qidiring.</p></div>`);
    const s = add(`<input class="srch" type="search" placeholder="Masalan: PIN, daraja, kabinet…" aria-label="Qidirish">`);
    const out = add(`<div class="list"></div>`);
    const draw = () => {
      const w = norm(s.value).split(/\s+/).filter(x => x.length > 1);
      const L = w.length ? Q.map(x => { const h = norm(x.q + " " + x.a + " " + (x.k||"")); return {x, n: w.filter(t => h.includes(t.slice(0, Math.max(3, t.length - 2)))).length}; }).filter(o => o.n).sort((a,b) => b.n - a.n).map(o => o.x) : Q.slice(0, 12);
      out.innerHTML = L.length ? L.map(x => `<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p>${x.url ? `<a class="oc pri" href="${esc(x.url)}">Ochish →</a>` : ""}</details>`).join("")
        : `<p class="mut">Hech narsa topilmadi. Bosh menyudagi tugmalardan foydalaning.</p>`;
    };
    s.oninput = draw; draw();
  }

  // ----- opening links -----
  // ?oyna=royxat / ?oyna=kabinet open the sign-up or cabinet dialog from auth.js.
  function oyna(w){
    if(!window.OZ) return;
    (OZ.ready || Promise.resolve()).then(() => {
      if(w === "royxat") OZ.user ? document.querySelector("#ozwho")?.click() : OZ.open("signup");
      if(w === "kabinet") OZ.user ? document.querySelector("#ozwho")?.click() : OZ.open("login");
    });
  }
  function go(url){
    const u = new URL(url, location.origin);
    if(u.origin !== location.origin){ open(u.href, "_blank", "noopener"); return; }
    const same = u.pathname.replace(/index\.html$/, "") === location.pathname.replace(/index\.html$/, "");
    const w = u.searchParams.get("oyna");
    close();
    if(same && w){ oyna(w); return; }
    if(same && u.hash && !u.search){ location.hash = u.hash; return; }
    location.href = u.pathname + u.search + u.hash;
  }
  bd.addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if(!a || a.target === "_blank") return;
    e.preventDefault(); go(a.getAttribute("href"));
  });

  function openP(){ box.classList.add("on"); home(); guard(); }
  function close(){ box.classList.remove("on"); guard(); }
  fab.onclick = openP;
  box.querySelector("[data-x]").onclick = close;
  addEventListener("keydown", e => { if(e.key === "Escape" && box.classList.contains("on")) close(); });
  addEventListener("hashchange", () => { guard(); if(box.classList.contains("on") && stack.length === 1) paint(); });

  // Arriving from a link like /?oyna=royxat
  const w0 = new URLSearchParams(location.search).get("oyna");
  if(w0){ oyna(w0); const p = new URLSearchParams(location.search); p.delete("oyna"); history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : "") + location.hash); }
  guard();
  window.OZY = {open: openP, close, xarita: () => { openP(); show(sEras); }, yil: () => { openP(); show(sYear); }};
})();
