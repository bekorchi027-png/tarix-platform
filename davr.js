// Periods ("davrlar") without any AI: era list for the button guide, and a rule-based guess of the
// map year + state for a textbook topic, so a "Shu davr xaritasi" button can open
// mashqlar.html#joylar?yil=Y&davlat=ID. Needs window.DAVLATLAR (xarita-davlatlar.js), loaded lazily if missing.
(function(){
  if(window.OZDAVR) return;
  const norm = s => String(s||"").toLowerCase().replace(/[ʻʼ'`‘’]/g, "").replace(/[–—]/g, "-");

  // Eras a student thinks in (O'zbekiston tarixi first). yil = year the map opens at.
  const ERAS = [
    {id:"qadimgi",  nom:"Eng qadimgi davr va Qadimgi Sharq", oraliq:"m.a. 3000 – m.a. 550", yil:-1000, a:-3100, b:-550, c:"#c8a26b"},
    {id:"ahamoniy", nom:"Ahamoniylar va Iskandar yurishlari", oraliq:"m.a. 550 – m.a. 323",   yil:-500,  a:-550,  b:-300, c:"#d98b5f"},
    {id:"antik",    nom:"Antik davr: Kushonlar, Parfiya, Rim, Xan", oraliq:"m.a. 300 – milodiy 400", yil:100, a:-300, b:400, c:"#e0b25a"},
    {id:"ilk",      nom:"Ilk o'rta asrlar: Turk xoqonligi, Sosoniylar", oraliq:"400 – 750", yil:600, a:400, b:750, c:"#9fbf6a"},
    {id:"arab",     nom:"Arab xalifaligi va Somoniylar", oraliq:"700 – 1000", yil:900, a:660, b:1000, c:"#4fbf8f"},
    {id:"qoraxoniy",nom:"Qoraxoniylar, Saljuqiylar, Xorazmshohlar", oraliq:"1000 – 1220", yil:1100, a:1000, b:1220, c:"#3fb4c8"},
    {id:"mugul",    nom:"Mo'g'ullar istilosi va Chig'atoy ulusi", oraliq:"1220 – 1370", yil:1279, a:1206, b:1370, c:"#6d8dff"},
    {id:"temur",    nom:"Amir Temur va Temuriylar", oraliq:"1370 – 1507", yil:1400, a:1370, b:1507, c:"#8f7bff"},
    {id:"xonlik",   nom:"Xonliklar davri: Buxoro, Xiva, Qo'qon", oraliq:"1500 – 1865", yil:1800, a:1500, b:1865, c:"#c07bf0"},
    {id:"rossiya",  nom:"Rossiya bosqini va Turkiston", oraliq:"1865 – 1917", yil:1900, a:1865, b:1917, c:"#e07ba6"},
    {id:"sovet",    nom:"Sovet davri", oraliq:"1917 – 1991", yil:1945, a:1917, b:1991, c:"#ef6f6f"},
    {id:"mustaqil", nom:"Mustaqil O'zbekiston", oraliq:"1991 – bugun", yil:1994, a:1991, b:2100, c:"#2fbf8f"}
  ];
  // Words in a topic title → state id (most specific first).
  const STEMS = [
    ["muqaddas-rim", /muqaddas rim/], ["yunon-baqtriya", /yunon-baqtriya|yunon baqtriya|baqtriya/], ["ahamoniylar", /ahamoniy/],
    ["iskandar", /iskandar|makedoniya/], ["salavkiylar", /salavkiy/], ["parfiya", /parfiya|parfiy/], ["kushonlar", /kushon/],
    ["xunnlar", /xunn|syunnu/], ["yuechjilar", /yuechji/], ["sosoniylar", /sosoniy/], ["turk-xoqonligi", /turk xoqonlig|turk hoqonlig/],
    ["xorazm", /afrig/], ["abbosiylar", /abbosiy/], ["umaviylar", /arab xalifalig|umaviy/], ["somoniylar", /somoniy/],
    ["qoraxoniylar", /qoraxoniy/], ["gaznaviylar", /gaznaviy/], ["saljuqiylar", /saljuqiy/], ["qoraxitoylar", /qoraxitoy/],
    ["xorazmshohlar", /xorazmshoh|anushteginiy/], ["chigatoy-ulusi", /chigatoy/], ["oltin-orda", /oltin orda|joji ulusi/],
    ["elxoniylar", /elxoniy|hulaguiy/], ["mugul-imperiyasi", /mogul|chingizxon/], ["temuriylar", /temur/],
    ["buxoro-amirligi", /buxoro amirlig|mangit/], ["buxoro-xonligi", /buxoro xonlig|shayboniy|ashtarxoniy|movarounnahr va xuroson/],
    ["xiva-xonligi", /xiva/], ["qoqon-xonligi", /qoqon/], ["qozoq-xonligi", /qozoq xonlig/], ["safaviylar", /safaviy/],
    ["boburiylar", /bobur/], ["usmonlilar", /usmonli/], ["vizantiya", /vizantiya/], ["rim", /\brim\b|rimda|rimning/],
    ["xan", /xan imperiya|xan sulola/], ["misr", /misr/], ["bobil", /bobil/], ["ossuriya", /ossuriya/], ["kiyev-rusi", /kiyev/],
    ["franklar", /frank/], ["rossiya-imperiyasi", /rossiya imperiya|chor rossiya|turkiston general|turkiston olka/],
    ["sssr", /sovet|sssr|ozssr|ittifoq/], ["ozbekiston", /mustaqil|ozbekiston respublika/]
  ];
  const ROM = {I:1,V:5,X:10,L:50};
  // grade → [earliest, latest, default map year] of what its history books cover
  const BOUNDS = {6:[-4000, 600, -500], 7:[300, 1600, 1000], 8:[1300, 1900, 1700], 9:[1500, 1925, 1880], 10:[1860, 1995, 1945], 11:[1940, 2026, 1994]};
  const rom = s => { let n = 0; for(let i = 0; i < s.length; i++){ const v = ROM[s[i]], w = ROM[s[i+1]] || 0; n += v < w ? -v : v; } return n; };

  function need(){
    if(window.DAVLATLAR) return Promise.resolve();
    return new Promise(res => { const s = document.createElement("script"); s.src = "/xarita-davlatlar.js"; s.onload = s.onerror = () => res(); document.head.appendChild(s); });
  }
  const dav = id => (window.DAVLATLAR || []).find(d => d.id === id);

  // Year from a title: "1918–1939-yillarda" → 1918, "XIV asr" → 1350, "Mil. avv. VI asr" → -550.
  function yearOf(text){
    const raw = String(text||""), t = norm(raw);
    const bc = /mil\.? ?avv|miloddan avval/.test(t);
    const y = t.replace(/\d+\s*-\s*(mavzu|§|bob|bolim|sinf)\w*/g, "").match(/\b(\d{3,4})\b/);
    if(y && +y[1] >= 100 && +y[1] <= 2030) return bc ? -(+y[1]) : +y[1];
    const c = raw.match(/\b([IVXL]{1,5})\s*(?:[–-]\s*[IVXL]{1,5}\s*)?asr(\S*\s+\S+(?:\s+\S+)?)?/);
    if(c){
      const n = rom(c[1]); if(!(n > 0 && n < 22)) return null;
      // "XIX asr oxiri" → 1890, "XVI asr boshlarida" → 1510, "XIV asr o'rtalarida" → 1350, "2-yarmi" → 1875
      const w = norm(c[2] || ""), k = /oxir/.test(w) ? 90 : /bosh/.test(w) ? 10 : /ikkinchi yarm|2-yarm/.test(w) ? 75 : /birinchi yarm|1-yarm/.test(w) ? 25 : 50;
      return bc ? -(n*100 - k) : (n-1)*100 + k;
    }
    return null;
  }
  function stateOf(text, uz){
    const t = norm(text);
    for(const [id, re] of STEMS) if(re.test(t) && (id !== "ozbekiston" || uz || /ozbekiston/.test(t))) return id;
    return null;
  }

  // T: a topic ({mavzu, bob, fan, sinf, items?}). Returns {yil, davlat, nom, url} or null (law topics have no map).
  async function forTopic(T){
    if(!T || /huquq|konstitu|davlat va huquq/i.test(T.fan || "")) return null;
    await need();
    const uz = /zbekiston|turkiston/i.test(T.fan || "") || /-U-|-U\d-/.test(T.id || "");
    let yil = yearOf(T.mavzu), src = yil != null ? "mavzu" : "", davlat = stateOf(T.mavzu, uz);
    if(yil == null){ yil = yearOf(T.bob); if(yil != null) src = "bob"; }
    if(!davlat && uz) davlat = stateOf(T.bob, uz);
    // Years a book of this grade can cover; guesses from the questions must fall inside.
    const fr = String(T.fan || "").match(/(\d{4})\s*[–-]\s*(\d{4})/);
    const [lo, hi0, def] = fr ? [+fr[1], +fr[2], +fr[1]] : /istiqlol/i.test(T.fan || "") ? [1991, 2026, 1994] : (BOUNDS[T.sinf] || [-4000, 2026, null]);
    const med = a => { a = a.filter(n => typeof n === "number" && Math.abs(n) >= 100 && n >= lo && n <= hi0).sort((x,y) => x-y); return a.length ? a[Math.floor(a.length/2)] : null; };
    if(yil == null && T.items){
      // answers of "vaqt o'qi" / "tartib" questions, then years written in the questions themselves
      const BC = /mil\.? ?avv|miloddan avval/;
      // a "vaqt" answer counts only when the question asks for a year (some ask for metres or days)
      yil = med(T.items.flatMap(it => { const q = norm(it.q);
        if(it.metod === "vaqt" && /yil/.test(q)) return [BC.test(q) && it.ans > 0 ? -it.ans : it.ans];
        if(it.metod === "tartib" && /yil|ketma|xronolog|tartib/.test(q)) return it.items.map(x => x.y);
        return []; }));
      if(yil == null){
        const ys = [];
        T.items.forEach(it => { const tx = norm(String(it.q||"") + " " + String(it.izoh||"")); for(const m of tx.matchAll(/(mil\.? ?avv\.?|miloddan avvalgi)?\s*\b(\d{3,4})(?=\s*-?\s*yil)/g)) ys.push(m[1] ? -m[2] : +m[2]); });
        yil = med(ys);
      }
    }
    if(yil == null && !davlat) yil = def;
    let d = davlat && dav(davlat);
    if(d && (d.oxiri < lo || d.boshi > hi0)) d = null;   // e.g. "O'zbekiston" in a 7th-grade chapter title
    if(!d && yil == null) yil = def;
    if(d){
      const hi = Math.min(d.oxiri, 2000);
      if(yil == null) yil = Math.round(d.boshi + (hi - d.boshi) / 2);
      else if(yil < d.boshi || yil > hi){
        if(src === "mavzu") d = null;                                   // the title's own year wins
        else if(yil >= d.boshi - 30 && yil <= hi + 30) yil = Math.max(d.boshi, Math.min(hi, yil));
        else yil = Math.round(d.boshi + (hi - d.boshi) / 2);           // chapter century too broad: use the state's years
      }
    }
    if(yil == null) return null;
    return {yil, davlat: d ? d.id : "", nom: d ? d.nom : "", url: mapUrl(yil, d ? d.id : "")};
  }
  const mapUrl = (yil, davlat) => "/mashqlar.html#joylar?yil=" + yil + (davlat ? "&davlat=" + davlat : "");
  const yilTxt = y => y < 0 ? "m.a. " + (-y) : String(y);
  // States alive in year y, and states that overlap an era.
  const inYear = y => (window.DAVLATLAR || []).filter(d => d.boshi <= y && y <= d.oxiri);
  // states born inside the era first, then older ones still alive; skip "forever" entries like Misr outside their era
  const inEra = e => { const own = d => d.boshi >= e.a && d.boshi < e.b ? 0 : 1;
    return (window.DAVLATLAR || []).filter(d => d.boshi < e.b && d.oxiri > e.a && (d.oxiri - d.boshi < 2500 || own(d) === 0)).sort((a,b) => own(a) - own(b) || a.boshi - b.boshi); };

  window.OZDAVR = {ERAS, forTopic, yearOf, stateOf, mapUrl, yilTxt, inYear, inEra, need};
})();
