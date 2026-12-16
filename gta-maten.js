/* =============================================================
   MATEN-VRAGEN — 4BB · H5 Maten omrekenen
   - maakVraag(): vragen bij §5.1 lengte, §5.2 oppervlakte, §5.3 inhoud, §5.4 gewicht
   - het schema (de matentrap) als hulp bij elke omrekenvraag
   - invullen, nakijken met veelgemaakte fouten, en het oplaadstation (⚡)
   Gebruikt globals uit gta.js: S, N, $, esc, spreek, openModal, sluitModal,
   bewaar, updateHud, zetRekenmachine, vraagGemaakt, muntTekst.
   ============================================================= */
"use strict";

/* ---------------- toeval dat je kunt herhalen ---------------- */
function maakRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rInt = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const rKies = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function schud(rng, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------- getallen en punten netjes schrijven ---------------- */
const gt = x => String(Math.round(x * 100) / 100).replace(".", ",");
const heel = x => Math.abs(x - Math.round(x)) < 1e-9;
/* (3, 5) — met kommagetallen gebruik je een puntkomma: (2,5; 3) */
const ptTekst = (x, y) => heel(x) && heel(y) ? `(${gt(x)}, ${gt(y)})` : `(${gt(x)}; ${gt(y)})`;

const ONDERWERP = {
  "5.1": "§5.1 Lengtematen",
  "5.2": "§5.2 Oppervlaktematen",
  "5.3": "§5.3 Inhoudsmaten",
  "5.4": "§5.4 Gewichtsmaten"
};
/* nette getallen: nooit 0,30000000004 */
const r6 = x => Math.round(x * 1e6) / 1e6;
const gm = x => { const s = String(r6(x)).split("."); const heelDeel = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, " "); return s[1] ? heelDeel + "," + s[1] : heelDeel; };
const decimalen = x => { const s = String(r6(x)); return s.includes(".") ? s.split(".")[1].length : 0; };

/* =============================================================
   DE MATENTRAPPEN (zoals in het boek)
   lengte: elke stap × 10 · oppervlakte: × 100 · inhoud: × 1000
   liters: elke stap × 10 · gewicht: elke stap × 1000
   ============================================================= */
const TRAPPEN = {
  lengte: { sec: "5.1", eenheden: ["km", "hm", "dam", "m", "dm", "cm", "mm"], f: 10 },
  opp: { sec: "5.2", eenheden: ["km²", "hm²", "dam²", "m²", "dm²", "cm²", "mm²"], f: 100 },
  inhoud: { sec: "5.3", eenheden: ["m³", "dm³", "cm³"], f: 1000 },
  liter: { sec: "5.3", eenheden: ["hl", "dal", "l", "dl", "cl", "ml"], f: 10 },
  gewicht: { sec: "5.4", eenheden: ["ton", "kg", "g", "mg"], f: 1000 }
};
/* het schema als kleine trap, met de stappen die je zet gemarkeerd */
function trapHtml(soort, van, naar) {
  const T = TRAPPEN[soort], i = T.eenheden.indexOf(van), j = T.eenheden.indexOf(naar);
  const lo = Math.min(i, j), hi = Math.max(i, j);
  return `<div class="trap">${T.eenheden.map((e, k) => `<span class="tr-e ${k >= lo && k <= hi ? "aan" : ""}">${e}</span>${k < T.eenheden.length - 1 ? `<span class="tr-p ${k >= lo && k < hi ? "aan" : ""}">${j > i ? "× " + T.f + " →" : "← : " + T.f}</span>` : ""}`).join("")}</div>`;
}
function omrekenen(soort, v, van, naar) {
  const T = TRAPPEN[soort], i = T.eenheden.indexOf(van), j = T.eenheden.indexOf(naar);
  return r6(v * Math.pow(T.f, j - i));
}
/* veelgemaakte fouten herkennen */
function omrekenFouten(soort, v, van, naar) {
  const T = TRAPPEN[soort], i = T.eenheden.indexOf(van), j = T.eenheden.indexOf(naar), n = j - i, uit = [];
  uit.push({ w: r6(v * Math.pow(T.f, -n)), bericht: `Je bent de verkeerde kant op gegaan. Van ${van} naar ${naar} ga je naar ${n > 0 ? "rechts: dan doe je × " + T.f : "links: dan doe je : " + T.f} bij elke stap.`, cat: "Verkeerde kant op (× en : omgedraaid)" });
  if (T.f !== 10) uit.push({ w: r6(v * Math.pow(10, n)), bericht: `Let op: bij ${soort === "opp" ? "oppervlakte (m²)" : soort === "inhoud" ? "inhoud (m³)" : "gewicht"} is elke stap × ${T.f}, niet × 10.`, cat: `Stap × 10 i.p.v. × ${T.f}` });
  [n - 1, n + 1].forEach(m => { if (m !== 0 && m !== -n) uit.push({ w: r6(v * Math.pow(T.f, m)), bericht: `Tel de stappen nog eens: van ${van} naar ${naar} zijn het er ${Math.abs(n)}.`, cat: "Aantal stappen verkeerd" }); });
  return uit;
}
/* een getal kiezen dat bij de omrekening een net antwoord geeft */
function kiesGetal(rng, soort, van, naar) {
  for (let p = 0; p < 200; p++) {
    const vorm = rInt(rng, 0, 3);
    let v = vorm === 0 ? rInt(rng, 2, 95) : vorm === 1 ? rInt(rng, 11, 99) / 10 : vorm === 2 ? rInt(rng, 101, 999) / 100 : rInt(rng, 12, 980) * 10;
    const a = omrekenen(soort, v, van, naar);
    if (decimalen(a) <= 3 && a < 5e7 && a >= 0.001 && decimalen(v) <= 3 && v < 5e7) return v;
  }
  return null;
}
function vraagGetal(sec, tekst, vraag, antw, extra) {
  return Object.assign({ sec, type: "getal", tekst, vraag, antwoord: antw, juist: gm(antw) + (extra && extra.eenheid ? " " + extra.eenheid : ""), fouten: [] }, extra || {});
}
function vraagMk(sec, tekst, vraag, opties, goed, extra) {
  return Object.assign({ sec, type: "mk", tekst, vraag, opties, antwoord: goed, juist: opties[goed] }, extra || {});
}
function mkSchud(rng, goedTekst, fout) { const opties = schud(rng, [goedTekst].concat(fout)); return [opties, opties.indexOf(goedTekst)]; }

/* omreken-vraag: van één maat naar een andere */
function omrekenVraag(rng, soort, maxStap, tekst) {
  const T = TRAPPEN[soort]; let i, j, v;
  do { i = rInt(rng, 0, T.eenheden.length - 1); j = rInt(rng, 0, T.eenheden.length - 1); v = i === j || Math.abs(i - j) > maxStap ? null : kiesGetal(rng, soort, T.eenheden[i], T.eenheden[j]); } while (v == null);
  const van = T.eenheden[i], naar = T.eenheden[j], a = omrekenen(soort, v, van, naar);
  return vraagGetal(T.sec, tekst || [], `${gm(v)} ${van} = … ${naar}`, a, { eenheid: naar, schema: trapHtml(soort, van, naar),
    hint: `Zoek ${van} en ${naar} in het schema. ${j > i ? "Naar rechts: × " + T.f : "Naar links: : " + T.f} bij elke stap. Het zijn ${Math.abs(j - i)} ${Math.abs(j - i) === 1 ? "stap" : "stappen"}.`,
    uitleg: `${gm(v)} ${van} ${j > i ? "× " + T.f : ": " + T.f}${Math.abs(j - i) > 1 ? " (" + Math.abs(j - i) + " keer)" : ""} = ${gm(a)} ${naar}.`, fouten: omrekenFouten(soort, v, van, naar) });
}

const VRAAGSOORTEN = {
  "5.1": ["omreken", "optel", "vergelijk", "context"],
  "5.2": ["omreken", "hectare", "stappen", "context"],
  "5.3": ["omreken", "liter", "kruis", "context"],
  "5.4": ["omreken", "optel", "vergelijk", "context"]
};
const SOORT_VAN = { "5.1": "lengte", "5.2": "opp", "5.3": "inhoud", "5.4": "gewicht" };

function maakVraag(sec, rng, k, soort) {
  rng = rng || Math.random;
  soort = soort || rKies(rng, VRAAGSOORTEN[sec]);
  const S0 = SOORT_VAN[sec];
  switch (sec + soort) {
    /* ---------------- §5.1 lengte ---------------- */
    case "5.1omreken": return omrekenVraag(rng, "lengte", 3);
    case "5.1optel": {
      const a = rInt(rng, 11, 49) / 10, b = rInt(rng, 12, 95);
      return vraagGetal("5.1", [`Een plank is ${gm(a)} m lang. Je zet er een stuk van ${b} cm aan vast.`], "Hoe lang is de plank nu, in cm?", r6(a * 100 + b),
        { eenheid: "cm", schema: trapHtml("lengte", "m", "cm"), hint: `Maak eerst alles cm: ${gm(a)} m = ${gm(a)} × 100 cm. Tel dan op.`, uitleg: `${gm(a)} m = ${gm(a * 100)} cm. ${gm(a * 100)} + ${b} = ${gm(a * 100 + b)} cm.`,
          fouten: [{ w: r6(a + b), bericht: "Je mag m en cm niet zomaar optellen. Maak eerst alles cm.", cat: "Maten niet gelijk gemaakt" }] });
    }
    case "5.1vergelijk": case "5.4vergelijk": {
      const gew = sec === "5.4", T = TRAPPEN[gew ? "gewicht" : "lengte"];
      const basis = gew ? "kg" : "m", waarden = [];
      while (waarden.length < 3) {
        const e = rKies(rng, gew ? ["ton", "kg", "g"] : ["km", "m", "cm", "dm", "hm"]);
        const inBasis = gew ? rInt(rng, 2, 40) * 50 : rInt(rng, 3, 99) * 10;
        if (waarden.some(w => w.b === inBasis)) continue;
        waarden.push({ b: inBasis, t: gm(omrekenen(gew ? "gewicht" : "lengte", inBasis, basis, e)) + " " + e });
      }
      const max = waarden.reduce((a, b) => (b.b > a.b ? b : a));
      const [opties, goed] = mkSchud(rng, max.t, waarden.filter(w => w !== max).map(w => w.t));
      return vraagMk(sec, [gew ? "Drie pakketten liggen in de kofferbak." : "Drie routes naar de schuilplaats."], gew ? "Welk pakket is het zwaarst?" : "Welke route is het langst?", opties, goed,
        { hint: `Maak eerst alles ${basis}. Dan kun je ze vergelijken.`, uitleg: waarden.map(w => `${w.t} = ${gm(w.b)} ${basis}`).join(" · ") + `. Het ${gew ? "zwaarst" : "langst"} is ${max.t}.` });
    }
    case "5.1context": {
      const c = rInt(rng, 0, 2);
      if (c === 0) { const ronde = rKies(rng, [400, 500, 750, 800, 1200, 1500]), n = rInt(rng, 3, 9);
        return vraagGetal("5.1", [`Een rondje over de racebaan is ${ronde} m.`, `Je rijdt ${n} rondjes.`], "Hoeveel km rij je in totaal?", r6(ronde * n / 1000), { eenheid: "km", schema: trapHtml("lengte", "m", "km"), hint: `Reken eerst het aantal meters uit: ${n} × ${ronde}. Van m naar km is : 1000.`, uitleg: `${n} × ${ronde} = ${gm(ronde * n)} m = ${gm(ronde * n / 1000)} km.`, fouten: [{ w: ronde * n, bericht: "Dat is het aantal meter. Gevraagd is km.", cat: "Niet omgerekend" }] }); }
      if (c === 1) { const L = rKies(rng, [2.4, 3, 3.6, 4.8, 1.8]), s = rKies(rng, [20, 30, 40, 60]); const n = r6(L * 100 / s); if (!heel(n)) return maakVraag(sec, rng, k, soort);
        return vraagGetal("5.1", [`Je hebt een plank van ${gm(L)} m.`, `Je zaagt er stukken van ${s} cm uit.`], "Hoeveel stukken kun je zagen?", n, { eenheid: "stukken", hint: `Maak eerst alles cm: ${gm(L)} m = ${gm(L * 100)} cm. Deel dan door ${s}.`, uitleg: `${gm(L * 100)} : ${s} = ${n} stukken.` }); }
      const km = rInt(rng, 12, 89) / 10, m = rInt(rng, 2, 9) * 100;
      return vraagGetal("5.1", [`Je auto heeft nog benzine voor ${gm(km)} km.`, `De schuilplaats is ${m} m verderop.`], "Hoeveel km kun je daarna nog rijden?", r6(km - m / 1000), { eenheid: "km", hint: `${m} m = ${gm(m / 1000)} km. Trek dat eraf.`, uitleg: `${m} m = ${gm(m / 1000)} km. ${gm(km)} − ${gm(m / 1000)} = ${gm(km - m / 1000)} km.` });
    }
    /* ---------------- §5.2 oppervlakte ---------------- */
    case "5.2omreken": return omrekenVraag(rng, "opp", 2);
    case "5.2hectare": {
      const c = rInt(rng, 0, 3);
      if (c === 0) { const ha = rInt(rng, 11, 95) / 10; return vraagGetal("5.2", ["1 hectare (ha) = 1 hm² = 10 000 m²."], `${gm(ha)} ha = … m²`, r6(ha * 10000), { eenheid: "m²", schema: trapHtml("opp", "hm²", "m²"), hint: "1 ha = 1 hm². Van hm² naar m² zijn twee stappen: × 100 × 100.", uitleg: `${gm(ha)} × 10 000 = ${gm(ha * 10000)} m².`, fouten: omrekenFouten("opp", ha, "hm²", "m²") }); }
      if (c === 1) { const m2 = rInt(rng, 3, 95) * 100; return vraagGetal("5.2", ["1 are (a) = 1 dam² = 100 m²."], `${gm(m2)} m² = … are`, r6(m2 / 100), { eenheid: "are", schema: trapHtml("opp", "dam²", "m²"), hint: "Van m² naar are (dam²) is één stap naar links: : 100.", uitleg: `${gm(m2)} : 100 = ${gm(m2 / 100)} are.`, fouten: omrekenFouten("opp", m2, "m²", "dam²") }); }
      if (c === 2) { const a = rInt(rng, 120, 950); return vraagGetal("5.2", ["1 hectare = 100 are."], `${gm(a)} are = … ha`, r6(a / 100), { eenheid: "ha", schema: trapHtml("opp", "hm²", "dam²"), hint: "Van are (dam²) naar ha (hm²) is één stap naar links: : 100.", uitleg: `${gm(a)} : 100 = ${gm(a / 100)} ha.`, fouten: omrekenFouten("opp", a, "dam²", "hm²") }); }
      const ha = rInt(rng, 2, 9); return vraagGetal("5.2", ["1 ha = 100 are."], `${ha} ha = … are`, ha * 100, { eenheid: "are", hint: "1 ha = 100 are.", uitleg: `${ha} × 100 = ${ha * 100} are.`, fouten: omrekenFouten("opp", ha, "hm²", "dam²") });
    }
    case "5.2stappen": {
      const T = TRAPPEN.opp; let i, j; do { i = rInt(rng, 0, 6); j = rInt(rng, 0, 6); } while (i === j || Math.abs(i - j) > 2);
      const n = Math.abs(j - i), naarRechts = j > i, goedT = (naarRechts ? "× " : ": ") + gm(Math.pow(100, n)), fout = [(naarRechts ? "× " : ": ") + gm(Math.pow(10, n)), (naarRechts ? ": " : "× ") + gm(Math.pow(100, n)), (naarRechts ? "× " : ": ") + gm(Math.pow(100, n + 1))];
      const [opties, goed] = mkSchud(rng, goedT, fout);
      return vraagMk("5.2", [], `Je rekent ${T.eenheden[i]} om naar ${T.eenheden[j]}. Wat doe je?`, opties, goed, { schema: trapHtml("opp", T.eenheden[i], T.eenheden[j]), hint: "Bij oppervlakte is elke stap in het schema × 100 (of : 100).", uitleg: `${n} ${n === 1 ? "stap" : "stappen"} naar ${naarRechts ? "rechts" : "links"}: ${goedT}.`, cats: { [opties.indexOf(fout[0])]: "Stap × 10 i.p.v. × 100", [opties.indexOf(fout[1])]: "Verkeerde kant op (× en : omgedraaid)" } });
    }
    case "5.2context": {
      const c = rInt(rng, 0, 1);
      if (c === 0) { const l = rInt(rng, 4, 12), bdm = rInt(rng, 2, 9) * 10; return vraagGetal("5.2", [`De graffitimuur is ${l} m lang en ${bdm} dm hoog.`], "Hoeveel m² is de muur?", r6(l * bdm / 10), { eenheid: "m²", hint: `Maak eerst alles meter: ${bdm} dm = ${gm(bdm / 10)} m. Oppervlakte = lengte × breedte.`, uitleg: `${bdm} dm = ${gm(bdm / 10)} m. ${l} × ${gm(bdm / 10)} = ${gm(l * bdm / 10)} m².`, fouten: [{ w: l * bdm, bericht: "Maak eerst de maten gelijk: dm omrekenen naar m.", cat: "Maten niet gelijk gemaakt" }] }); }
      const tegel = rKies(rng, [20, 25, 50]), m2 = rInt(rng, 2, 9); const per = 10000 / (tegel * tegel);
      return vraagGetal("5.2", [`Een tegel is ${tegel} cm bij ${tegel} cm.`, `Je moet ${m2} m² betegelen.`], "Hoeveel tegels heb je nodig?", r6(per * m2), { eenheid: "tegels", hint: `1 m² = 10 000 cm². Eén tegel is ${tegel} × ${tegel} = ${tegel * tegel} cm².`, uitleg: `In 1 m² passen 10 000 : ${tegel * tegel} = ${gm(per)} tegels. ${m2} × ${gm(per)} = ${gm(per * m2)} tegels.` });
    }
    /* ---------------- §5.3 inhoud ---------------- */
    case "5.3omreken": return omrekenVraag(rng, "inhoud", 2);
    case "5.3liter": return omrekenVraag(rng, "liter", 3);
    case "5.3kruis": {
      const c = rInt(rng, 0, 3);
      if (c === 0) { const d = rInt(rng, 12, 95); return vraagGetal("5.3", ["1 dm³ = 1 liter."], `${d} dm³ = … liter`, d, { eenheid: "l", hint: "1 dm³ is precies 1 liter.", uitleg: `${d} dm³ = ${d} liter.` }); }
      if (c === 1) { const m3 = rInt(rng, 11, 95) / 10; return vraagGetal("5.3", ["1 m³ = 1000 dm³ = 1000 liter."], `${gm(m3)} m³ = … liter`, r6(m3 * 1000), { eenheid: "l", schema: trapHtml("inhoud", "m³", "dm³"), hint: "Eerst m³ → dm³ (× 1000). En 1 dm³ = 1 liter.", uitleg: `${gm(m3)} × 1000 = ${gm(m3 * 1000)} dm³ = ${gm(m3 * 1000)} liter.`, fouten: omrekenFouten("inhoud", m3, "m³", "dm³") }); }
      if (c === 2) { const ml = rInt(rng, 2, 95) * 10; return vraagGetal("5.3", ["1 cm³ = 1 ml."], `${ml} cm³ = … ml`, ml, { eenheid: "ml", hint: "1 cm³ is precies 1 ml.", uitleg: `${ml} cm³ = ${ml} ml.` }); }
      const l = rInt(rng, 12, 95) / 10; return vraagGetal("5.3", ["1 liter = 1 dm³ = 1000 cm³."], `${gm(l)} liter = … cm³`, r6(l * 1000), { eenheid: "cm³", hint: "1 liter = 1 dm³. Van dm³ naar cm³ is × 1000.", uitleg: `${gm(l)} liter = ${gm(l)} dm³ = ${gm(l * 1000)} cm³.`, fouten: omrekenFouten("inhoud", l, "dm³", "cm³") });
    }
    case "5.3context": {
      const c = rInt(rng, 0, 2);
      if (c === 0) { const fles = rKies(rng, [1, 1.5, 2]), glas = rKies(rng, [20, 25, 50]); const n = r6(fles * 100 / glas); if (!heel(n)) return maakVraag(sec, rng, k, soort);
        return vraagGetal("5.3", [`Je hebt een fles cola van ${gm(fles)} liter.`, `Een glas is ${glas} cl.`], "Hoeveel glazen kun je vullen?", n, { eenheid: "glazen", schema: trapHtml("liter", "l", "cl"), hint: `Maak eerst alles cl: ${gm(fles)} l = ${gm(fles * 100)} cl.`, uitleg: `${gm(fles * 100)} : ${glas} = ${n} glazen.` }); }
      if (c === 1) { const l = rInt(rng, 4, 9) * 10, b = rInt(rng, 2, 7) * 5; return vraagGetal("5.3", [`Je tank is leeg. Er past ${l} liter in.`, `Je tankt ${b} liter.`], `Hoeveel dl moet er nog bij om de tank vol te maken?`, (l - b) * 10, { eenheid: "dl", schema: trapHtml("liter", "l", "dl"), hint: `Reken eerst uit hoeveel liter er nog bij moet. Van l naar dl is × 10.`, uitleg: `${l} − ${b} = ${l - b} liter = ${(l - b) * 10} dl.`, fouten: [{ w: l - b, bericht: "Dat is in liter. Gevraagd is dl.", cat: "Niet omgerekend" }] }); }
      const lang = rInt(rng, 5, 12), br = rInt(rng, 3, 6), d = rKies(rng, [1, 1.5, 2]);
      return vraagGetal("5.3", [`Een zwembad is ${lang} m lang, ${br} m breed en ${gm(d)} m diep.`], "Hoeveel liter water past erin?", r6(lang * br * d * 1000), { eenheid: "l", hint: "Inhoud = lengte × breedte × diepte (in m³). 1 m³ = 1000 liter.", uitleg: `${lang} × ${br} × ${gm(d)} = ${gm(lang * br * d)} m³ = ${gm(lang * br * d * 1000)} liter.`, fouten: [{ w: r6(lang * br * d), bericht: "Dat is in m³. Gevraagd is liter: × 1000.", cat: "Niet omgerekend" }] });
    }
    /* ---------------- §5.4 gewicht ---------------- */
    case "5.4omreken": return omrekenVraag(rng, "gewicht", 2);
    case "5.4optel": {
      const kg = rInt(rng, 2, 9), g = rInt(rng, 1, 9) * 50;
      return vraagGetal("5.4", [`In de tas zit ${kg} kg goud en nog een zakje van ${g} gram.`], "Hoeveel kg is dat samen?", r6(kg + g / 1000), { eenheid: "kg", schema: trapHtml("gewicht", "kg", "g"), hint: `${g} g = ${g} : 1000 kg.`, uitleg: `${g} g = ${gm(g / 1000)} kg. ${kg} + ${gm(g / 1000)} = ${gm(kg + g / 1000)} kg.`, fouten: [{ w: kg + g, bericht: "Je mag kg en g niet zomaar optellen. Maak eerst alles kg.", cat: "Maten niet gelijk gemaakt" }] });
    }
    case "5.4context": {
      const c = rInt(rng, 0, 2);
      if (c === 0) { const max = rInt(rng, 8, 20), al = rInt(rng, 25, max * 10 - 5) * 100; return vraagGetal("5.4", [`De vrachtwagen mag ${max} ton laden.`, `Er staat al ${gm(al)} kg in.`], "Hoeveel kg mag er nog bij?", max * 1000 - al, { eenheid: "kg", schema: trapHtml("gewicht", "ton", "kg"), hint: `${max} ton = ${max} × 1000 kg.`, uitleg: `${max} ton = ${gm(max * 1000)} kg. ${gm(max * 1000)} − ${gm(al)} = ${gm(max * 1000 - al)} kg.`, fouten: [{ w: r6(max - al / 1000), bericht: "Dat is in ton. Gevraagd is kg.", cat: "Niet omgerekend" }] }); }
      if (c === 1) { const mg = rKies(rng, [250, 400, 500]), n = rInt(rng, 2, 4), d = rInt(rng, 3, 7); return vraagGetal("5.4", [`Een pil bevat ${mg} mg medicijn.`, `De patiënt neemt ${n} pillen per dag, ${d} dagen lang.`], "Hoeveel gram medicijn is dat in totaal?", r6(mg * n * d / 1000), { eenheid: "g", schema: trapHtml("gewicht", "g", "mg"), hint: `Reken eerst het totaal in mg: ${mg} × ${n} × ${d}. Van mg naar g is : 1000.`, uitleg: `${mg} × ${n} × ${d} = ${gm(mg * n * d)} mg = ${gm(mg * n * d / 1000)} g.`, fouten: [{ w: mg * n * d, bericht: "Dat is in mg. Gevraagd is gram.", cat: "Niet omgerekend" }] }); }
      const pak = rKies(rng, [125, 200, 250, 500]), kg = rInt(rng, 2, 6); return vraagGetal("5.4", [`Een pizza weegt ${pak} gram.`, `In de bezorgbox mag maximaal ${kg} kg.`], "Hoeveel pizza's passen er maximaal in?", Math.floor(kg * 1000 / pak), { eenheid: "pizza's", hint: `${kg} kg = ${kg * 1000} g. Deel door ${pak}.`, uitleg: `${kg * 1000} : ${pak} = ${gm(kg * 1000 / pak)}, dus ${Math.floor(kg * 1000 / pak)} pizza's.` });
    }
  }
  return omrekenVraag(rng, S0 || "lengte", 2);
}

/* =============================================================
   INVULLEN EN NAKIJKEN
   ============================================================= */
function leesGetal(t) {
  let s = String(t == null ? "" : t).trim().replace(/[a-zA-Z²³°€'’]+\.?$/g, "").trim();
  s = s.replace(/\s/g, "");
  if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");        // 15.000 = vijftienduizend
  s = s.replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return parseFloat(s);
}
function invoerHtml(q, pre) {
  if (q.type === "punt") return `<div class="pt-in">( <input id="${pre}X" inputmode="decimal" autocomplete="off" placeholder="x" aria-label="x-coördinaat"> <b>;</b> <input id="${pre}Y" inputmode="decimal" autocomplete="off" placeholder="y" aria-label="y-coördinaat"> )<span class="klein"> eerst x, dan y</span></div>`;
  if (q.type === "mk") return `<div class="mk-rij" id="${pre}M">${q.opties.map((o, i) => `<button type="button" class="mk-knop" data-i="${i}">${esc(o)}</button>`).join("")}</div>`;
  return `<div class="pt-in"><input id="${pre}G" inputmode="decimal" autocomplete="off" placeholder="?" aria-label="antwoord" style="width:110px">${q.eenheid && !String(q.vraag).trim().endsWith(q.eenheid) ? ` <span>${esc(q.eenheid)}</span>` : ""}</div>`;
}
function koppelInvoer(pre, opEnter) {
  const m = $(pre + "M");
  if (m) m.addEventListener("click", e => { const b = e.target.closest(".mk-knop"); if (!b) return; m.querySelectorAll(".mk-knop").forEach(x => x.classList.toggle("gekozen", x === b)); m.dataset.keuze = b.dataset.i; });
  [pre + "X", pre + "Y", pre + "G"].forEach(id => { const i = $(id); if (i) i.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); opEnter(); } }); });
}
function leesInvoer(q, pre) {
  if (q.type === "punt") return [leesGetal(($(pre + "X") || {}).value), leesGetal(($(pre + "Y") || {}).value)];
  if (q.type === "mk") { const m = $(pre + "M"); return m && m.dataset.keuze != null && m.dataset.keuze !== "" ? +m.dataset.keuze : null; }
  return leesGetal(($(pre + "G") || {}).value);
}
const zelfdeG = (a, b) => a != null && Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 1e-9);
function antwTekst(q, v) {
  if (q.type === "punt") return v && v[0] != null && v[1] != null ? ptTekst(v[0], v[1]) : "…";
  if (q.type === "mk") return v == null ? "…" : q.opties[v];
  return v == null ? "…" : gm(v);
}
/* geeft { goed, leeg, bericht, cat } */
function kijkVraag(q, v) {
  if (q.type === "punt") {
    if (!v || v[0] == null || v[1] == null) return { leeg: true, bericht: "Vul de x én de y in (alleen getallen)." };
    const [x, y] = q.antwoord;
    if (zelfdeG(v[0], x) && zelfdeG(v[1], y)) return { goed: true };
    if (zelfdeG(v[0], y) && zelfdeG(v[1], x)) return { bericht: "Je hebt x en y omgedraaid. Eerst x (naar rechts), dan y (omhoog).", cat: "x en y omgedraaid" };
    if (zelfdeG(v[0], x) || zelfdeG(v[1], y)) return { bericht: `Bijna! De ${zelfdeG(v[0], x) ? "x" : "y"} klopt, maar de ${zelfdeG(v[0], x) ? "y" : "x"} niet.`, cat: zelfdeG(v[0], x) ? "y-coördinaat fout" : "x-coördinaat fout" };
    return { bericht: "Dat punt klopt niet. Begin bij de oorsprong: eerst naar rechts (x), dan omhoog (y).", cat: "Ander punt" };
  }
  if (q.type === "mk") {
    if (v == null) return { leeg: true, bericht: "Klik eerst op een antwoord." };
    if (v === q.antwoord) return { goed: true };
    return { bericht: "Dat is niet het goede antwoord.", cat: (q.cats && q.cats[v]) || "Verkeerde keuze: " + q.opties[v] };
  }
  if (v == null) return { leeg: true, bericht: "Typ alleen een getal, bijvoorbeeld 4500 of 2,5." };
  if (zelfdeG(v, q.antwoord)) return { goed: true };
  for (const f of q.fouten || []) if (zelfdeG(v, f.w)) return { bericht: f.bericht, cat: f.cat };
  const k10 = [10, 100, 1000, 1e4, 1e6].some(f => zelfdeG(v * f, q.antwoord) || zelfdeG(v / f, q.antwoord));
  return { bericht: k10 ? "De cijfers kloppen bijna, maar de komma staat op de verkeerde plek. Tel de stappen in het schema nog eens." : "Dat getal klopt niet.", cat: k10 ? "Komma op de verkeerde plek" : "Fout antwoord" };
}
function vraagBlokHtml(q) {
  return `${q.tekst && q.tekst.length ? `<div class="vraag-tekst">${q.tekst.map(z => `<p>${esc(z)}</p>`).join("")}</div>` : ""}${q.svg ? `<div class="svg-plek">${q.svg}</div>` : ""}${q.tabel ? `<div class="tabel-plek">${q.tabel}</div>` : ""}${q.schema ? `<details class="schema-knop"><summary>📐 Schema</summary>${q.schema}</details>` : ""}<p class="opdracht-lijn">${esc(q.vraag)}</p>`;
}

/* =============================================================
   OPLAADSTATION + CHECKPOINTS
   Energie loopt leeg tijdens het rijden. Een vraag goed = opladen.
   Checkpoint (blauwe ring): verplicht, het scherm gaat pas dicht als hij goed is.
   ============================================================= */
const ENERGIE_GOED = 45, ENERGIE_LATER = 30;
let TQ = null, tankPogingen = 0, tankHint = false, tankStart = 0, tankModus = "zelf", tankOpties = {};
const TANK_VERPLICHT = m => m === "checkpoint" || m === "stunt";
function tankStaat() {
  if (S.energie == null) S.energie = 100;
  if (!S.tank) S.tank = { gemaakt: 0, goed: 0, inEens: 0, fout: 0, soort: {}, log: [] };
  return S.tank;
}
/* Vragen over de paragrafen die je al hebt gehad (open wijken) */
function tankSec() { const open = typeof openSecs === "function" ? openSecs() : ["5.1"]; return rKies(Math.random, open); }
function openTank(modus, opties) {
  if (!S) return;
  if (modus === true) modus = "leeg"; else if (modus === false) modus = "zelf";
  if (modus) { tankModus = modus; tankOpties = opties || {}; }
  tankStaat();
  TQ = maakVraag(tankSec(), Math.random, N() === "k"); tankPogingen = 0; tankHint = false; tankStart = Date.now();
  $("tankTitel").textContent = { leeg: "⚡ Energie op! Laad je auto op", zelf: "⚡ Oplaadstation", checkpoint: "🏁 Checkpoint! Los de vraag op", stunt: "🔥 STUNT! Los de vraag op voor +50 🪙", borg: "🚔 Borg betalen: reken dit uit en je bent vrij", aankoop: "🛍️ Reken deze vraag uit om te betalen" }[tankModus] || "⚡ Oplaadstation";
  const vast = TANK_VERPLICHT(tankModus);
  $("tankSluit").style.display = vast ? "none" : ""; $("modalTank").dataset.vast = vast ? "1" : "";
  tekenTank(); zetRekenmachine("rmPlekTank"); openModal("modalTank");
  setTimeout(() => { const i = document.querySelector("#tankInhoud input"); if (i) i.focus(); }, 80);
}
function tekenTank() {
  const q = TQ, t = tankStaat();
  $("tankInhoud").innerHTML = `
    <div class="tank-meter"><span>Energie</span><div class="tank-balk"><i style="width:${Math.round(S.energie)}%"></i></div><b>${Math.round(S.energie)}%</b></div>
    <span class="eindterm-tag">${esc(ONDERWERP[q.sec])}</span>
    ${vraagBlokHtml(q)}
    ${invoerHtml(q, "tq")}
    <label class="ber-lab" for="tqBer">${BER_LABEL}</label><textarea id="tqBer" class="ber-in" placeholder="bijv. 3,5 × 1000 = 3500"></textarea>
    <div class="hulp-balk" style="margin-top:12px">
      <button type="button" class="btn-primary" style="width:auto" onclick="controleerTank()">⚡ Opladen!</button>
      <button type="button" class="btn-sec" onclick="tankHintGeven()">💡 Hint</button>
      <button type="button" class="btn-sec" onclick="spreek((TQ.tekst||[]).concat([TQ.vraag]).join('. '))">🔊 Lees voor</button>
    </div>
    <div id="tankFeedback" class="feedback"></div>
    <p class="klein" id="tankTeller" style="margin-top:8px">Goed antwoord = accu helemaal vol ⚡ (+3 🪙 als hij in één keer goed is) · vandaag ${t.goed} van ${t.gemaakt} goed</p>`;
  koppelInvoer("tq", controleerTank);
}
function tankVerder() {
  $("modalTank").dataset.vast = ""; sluitModal("modalTank");
  const klaar = tankOpties.klaar; tankOpties = {}; tankModus = "zelf";
  if (typeof klaar === "function") klaar();
}
function tankHintGeven() { tankHint = true; const fb = $("tankFeedback"); fb.className = "feedback hint"; fb.innerHTML = "💡 " + esc(TQ.hint || "Lees de vraag nog eens rustig."); }
function controleerTank() {
  const q = TQ, t = tankStaat(), fb = $("tankFeedback"), v = leesInvoer(q, "tq"), r = kijkVraag(q, v);
  if (r.leeg) { fb.className = "feedback hint"; fb.textContent = r.bericht; return; }
  tankPogingen++;
  const s = t.soort[q.sec] = t.soort[q.sec] || { gemaakt: 0, goed: 0, inEens: 0 };
  if (r.goed) {
    const eersteKeer = tankPogingen === 1 && !tankHint, erbij = Math.max(0, Math.round(100 - (S.energie || 0)));   // goed antwoord = accu helemaal vol
    S.energie = Math.min(100, (S.energie || 0) + erbij);
    t.gemaakt++; t.goed++; s.gemaakt++; s.goed++; if (eersteKeer) { t.inEens++; s.inEens++; }
    logTank(q, v, true);
    const munt = vraagGemaakt(q.sec, eersteKeer, false);
    fb.className = "feedback goed"; fb.innerHTML = `✅ <strong>Goed! Je accu is weer helemaal vol ⚡100%.</strong>${muntTekst(munt, false)}${berekeningBeloning((($("tqBer") || {}).value || "").trim())} ${esc(q.uitleg || "")}`;
    if (window.Stad) Stad.energieBijgewerkt(erbij);
    updateHud(); bewaar();
    const vol = S.energie >= 100;
    $("tankInhoud").querySelector(".hulp-balk").innerHTML = `<button type="button" class="btn-primary" style="width:auto" onclick="tankVerder()">🚗 Verder rijden</button>` +
      (vol || TANK_VERPLICHT(tankModus) ? "" : `<button type="button" class="btn-sec" onclick="openTank('zelf')">⚡ Nog een vraag (+energie)</button>`);
    $("tankInhoud").querySelector(".tank-meter").innerHTML = `<span>Energie</span><div class="tank-balk"><i style="width:${Math.round(S.energie)}%"></i></div><b>${Math.round(S.energie)}%</b>`;
    return;
  }
  logTank(q, v, false, r.cat);
  if (tankPogingen >= 2) {
    t.gemaakt++; t.fout++; s.gemaakt++;
    fb.className = "feedback fout";
    fb.innerHTML = `❌ ${esc(r.bericht)}<br><strong>Goed antwoord:</strong> ${esc(q.juist)}. ${esc(q.uitleg || "")}<br>Probeer nu een nieuwe vraag.`;
    $("tankInhoud").querySelector(".hulp-balk").innerHTML = `<button type="button" class="btn-primary" style="width:auto" onclick="openTank()">⚡ Nieuwe vraag</button>`;
    bewaar();
  } else { fb.className = "feedback fout"; fb.innerHTML = `❌ ${esc(r.bericht)} Probeer het nog een keer.`; }
}
function logTank(q, v, goed, cat) {
  const t = tankStaat();
  t.log.push({ soort: q.sec, vraag: (q.tekst || []).join(" ") + " " + q.vraag, antw: antwTekst(q, v), juist: q.juist, goed, cat: cat || null, tijd: Math.round((Date.now() - tankStart) / 1000), niveau: N() });
  if (t.log.length > 60) t.log.splice(0, t.log.length - 60);
}
function tankSamenvatting() {
  const t = S && S.tank; if (!t || !t.gemaakt) return "";
  const regels = ["", `Oplaadvragen (energie): ${t.goed} van ${t.gemaakt} goed, ${t.inEens} in één keer goed`];
  Object.keys(ONDERWERP).forEach(k => { const s = t.soort[k]; if (s) regels.push(`  ${ONDERWERP[k]}: ${s.goed} van ${s.gemaakt} goed (${s.inEens} in één keer)`); });
  return regels.join("\n");
}
