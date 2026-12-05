// Figures for test tasks, drawn in code (2026-12): Euler-Venn diagrams and map excerpts.
// Map excerpts use the site's own map data: coastline, lakes and rivers vendor/xarita-asos.json (Natural Earth 1:50m via
// sane-topojson, public domain; simplified to 0.03 degrees by the build step)
// and state borders by year chegara/<yil>.json (the same files as the "Joy nomlari xaritasi"). Marks: stars and numbers.
// Each figure becomes an <img> with an SVG data URL, so the page's click-to-zoom works the same as for picture tasks.
(function(){
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const FONT = "Georgia, 'Times New Roman', serif";
  const url = svg => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  // Euler-Venn: spec {title, sets:["A","B"]} (2 sets: I, II, III=common) or 3 sets (I..VII).
  function venn(sp){
    const W = 560, sets = sp.sets || [];
    const head = sp.title ? `<text x="${W/2}" y="30" text-anchor="middle" font-size="21" font-weight="700">${esc(sp.title)}</text>` : "";
    if(sets.length === 3){
      const H = 500, r = 120, c = [[200,200],[360,200],[280,335]];
      const circ = c.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#111" stroke-width="2.5"/>`).join("");
      const lab = [[150,68,sets[0]],[410,68,sets[1]],[280,H-8,sets[2]]].map(([x,y,t]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="19">${esc(t)}</text>`).join("");
      const R = [["I",160,185],["II",400,185],["III",280,385],["IV",280,170],["V",215,290],["VI",345,290],["VII",280,245]];
      const rom = R.map(([t,x,y]) => `<text x="${x}" y="${y+10}" text-anchor="middle" font-size="${t.length>2?22:28}">${t}</text>`).join("");
      return url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" fill="#111"><rect width="${W}" height="${H}" fill="#fff"/>${head}${circ}${lab}${rom}</svg>`);
    }
    const H = 330, r = 125, y = 195, x1 = 200, x2 = 360;
    // the common part is shaded, as on the exam sheets
    const lens = `<clipPath id="c1"><circle cx="${x1}" cy="${y}" r="${r}"/></clipPath><circle cx="${x2}" cy="${y}" r="${r}" fill="#d9d9d9" clip-path="url(#c1)"/>`;
    return url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" fill="#111"><rect width="${W}" height="${H}" fill="#fff"/>${head}
<defs></defs>${lens}<circle cx="${x1}" cy="${y}" r="${r}" fill="none" stroke="#111" stroke-width="2.5"/><circle cx="${x2}" cy="${y}" r="${r}" fill="none" stroke="#111" stroke-width="2.5"/>
<text x="${x1-40}" y="${y-r-12}" text-anchor="middle" font-size="19">${esc(sets[0]||"")}</text><text x="${x2+40}" y="${y-r-12}" text-anchor="middle" font-size="19">${esc(sets[1]||"")}</text>
<text x="${x1-60}" y="${y+12}" text-anchor="middle" font-size="34">I</text><text x="${x2+60}" y="${y+12}" text-anchor="middle" font-size="34">II</text><text x="${(x1+x2)/2}" y="${y+12}" text-anchor="middle" font-size="34">III</text></svg>`);
  }

  // Map excerpt: spec {yil, box:[west,south,east,north], marks:[{lng,lat,t:"*"|"1"}], yozuv:[{lng,lat,t,rot}], qadam:10}
  let BASE = null; const BORD = {};
  async function base(){
    if(!BASE) BASE = await (await fetch("vendor/xarita-asos.json")).json();   // {land:[polygon], lakes:[polygon], rivers:[line]}
    return BASE;
  }
  async function borders(y){
    if(y == null) return null;
    const Y = (window.CHEGARA_YILLAR||[]).length ? window.CHEGARA_YILLAR.reduce((a,b) => Math.abs(b-y) < Math.abs(a-y) ? b : a) : y;
    if(!BORD[Y]) BORD[Y] = await (await fetch("chegara/" + Y + ".json")).json();
    return BORD[Y];
  }
  const geoms = f => !f ? [] : f.type === "FeatureCollection" ? f.features.map(x => x.geometry).filter(Boolean) : [f.geometry || f];
  function rings(g){ return g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []; }
  async function xarita(sp){
    const [w,s,e,n] = sp.box, W = 640, k0 = Math.cos((s+n)/2*Math.PI/180);
    const sx = W/((e-w)*k0), H = Math.round((n-s)*sx);
    const P = (lng,lat) => [((lng-w)*k0*sx).toFixed(1), ((n-lat)*sx).toFixed(1)];
    const near = r => r.some(([x,y]) => x>=w-8 && x<=e+8 && y>=s-8 && y<=n+8);
    const path = polys => polys.map(poly => poly.filter(near).map(r => "M" + r.map(([x,y]) => P(x,y).join(",")).join("L") + "Z").join("")).join("");
    const A = await base(); const landD = path(A.land);
    // Natural Earth shows today's shrunken Aral Sea; before 1990 draw its old shoreline (approximate, about 1960).
    const ARAL = [[58.3,45.6],[58.6,46.1],[59.3,46.5],[60.2,46.8],[61.0,46.7],[61.4,46.5],[61.2,46.2],[61.6,45.9],[61.9,45.4],[61.6,44.9],[61.7,44.4],[61.3,44.0],[60.6,43.6],[59.8,43.5],[59.2,43.7],[58.6,44.0],[58.3,44.5],[58.2,45.1],[58.3,45.6]];
    const old = sp.yil == null || sp.yil < 1990;
    const inAral = poly => poly[0].every(([x,y]) => x > 57.9 && x < 62.2 && y > 43.2 && y < 47.2);
    const lakeD = path(old ? A.lakes.filter(p => !inAral(p)) : A.lakes) + (old ? path([[ARAL]]) : "");
    const riverD = A.rivers.filter(near).map(r => "M" + r.map(([x,y]) => P(x,y).join(",")).join("L")).join("");
    let bord = "";
    const B = await borders(sp.yil);
    // States as pale fills clipped to the coastline (their own coasts are coarse, so no outline strokes).
    const PAL = ["#f3d9b1","#cfe3c4","#f2c6c2","#d6d3ee","#f6e7a6","#c9e1ea","#e8cfe3","#dfe6b8"];
    const hue = t => { let h = 0; for(const ch of String(t)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
    if(B) bord = B.features.filter(f => f.geometry).map(f => { const d = path(rings(f.geometry)); return d ? `<path d="${d}" fill="${hue((f.properties||{}).NAME)}" fill-rule="evenodd"/>` : ""; }).join("");
    // graticule
    const st = sp.qadam || 10; let grid = "", lab = "";
    for(let x = Math.ceil(w/st)*st; x <= e; x += st){ const [px] = P(x,n); if(px < 48 || px > W-24) continue; grid += `M${px},0V${H}`; lab += `<g transform="translate(${px},${H-6})"><rect x="-19" y="-15" width="38" height="18" rx="4" fill="#fff" stroke="#555"/><text text-anchor="middle" y="-1" font-size="12">${Math.abs(x)}°</text></g>`; }
    for(let y = Math.ceil(s/st)*st; y <= n; y += st){ const [,py] = P(w,y); if(py < 14 || py > H-30) continue; grid += `M0,${py}H${W}`; lab += `<g transform="translate(26,${py})"><rect x="-19" y="-9" width="38" height="18" rx="4" fill="#fff" stroke="#555"/><text text-anchor="middle" y="4" font-size="12">${Math.abs(y)}°</text></g>`; }
    const star = (cx,cy,R) => { let p=""; for(let i=0;i<10;i++){ const a=Math.PI/5*i-Math.PI/2, r=i%2?R*.45:R; p+=(i?"L":"M")+(+cx+r*Math.cos(a)).toFixed(1)+","+(+cy+r*Math.sin(a)).toFixed(1); } return `<path d="${p}Z" fill="#111" stroke="#fff" stroke-width="1.5"/>`; };
    const marks = (sp.marks||[]).map(m => { const [x,y] = P(m.lng,m.lat); return m.t === "*" ? star(x,y,13) : `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="#111" stroke-width="2"/><text x="${x}" y="${+y+5}" text-anchor="middle" font-size="15" font-weight="700">${esc(m.t)}</text>`; }).join("");
    const yoz = (sp.yozuv||[]).map(m => { const [x,y] = P(m.lng,m.lat); return `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-style="italic" fill="#2b5d8a" transform="rotate(${m.rot||0} ${x} ${y})">${esc(m.t)}</text>`; }).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}">
<defs><clipPath id="q"><path d="${landD}" clip-rule="evenodd"/></clipPath></defs>
<rect width="${W}" height="${H}" fill="#e6eff6"/>
<path d="${landD}" fill="#fbf8f0" stroke="#3a3a3a" stroke-width="1" fill-rule="evenodd"/>
<g clip-path="url(#q)" opacity=".9">${bord}</g>
<path d="${landD}" fill="none" stroke="#3a3a3a" stroke-width="1"/>
<path d="${riverD}" fill="none" stroke="#3f7fb5" stroke-width="1.3" stroke-linejoin="round"/>
<path d="${lakeD}" fill="#e6eff6" stroke="#3a3a3a" stroke-width=".8" fill-rule="evenodd"/>
<path d="${grid}" stroke="#7a8a99" stroke-width=".6" stroke-dasharray="2 4" fill="none"/>
${yoz}${marks}${lab}<rect width="${W}" height="${H}" fill="none" stroke="#111" stroke-width="2"/></svg>`;
    return url(svg);
  }
  // Fill every <img data-fig> placeholder on the page.
  const CACHE = {};
  async function fill(root){
    for(const im of (root||document).querySelectorAll("img[data-fig]")){
      const key = im.dataset.fig, sp = JSON.parse(key); im.removeAttribute("data-fig");
      try{ im.src = CACHE[key] || (CACHE[key] = sp.box ? await xarita(sp) : venn(sp)); }catch(e){ im.alt = "Rasmni chizib bo'lmadi"; }
    }
  }
  window.OZFIG = {venn, xarita, fill};
})();
