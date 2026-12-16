/* =============================================================
   GTA MATENJACHT — Gemini City · 4BB · H5 Maten omrekenen
   GTA-regels: je mag tegen auto's en mensen aanrijden zonder strafseconden.
   Maar ziet de politie het, of geef je een fout antwoord, dan krijg je een
   Wanted-ster en komt de politie achter je aan.
   4 levels × 5 missies (§5.1 t/m §5.4), 60 vragen, eindeloze bonusmissies
   en een Eindbaas-toets (16 vragen). Opslaan via hetzelfde Supabase-project
   als de oefenapp (config.js).
   ============================================================= */
"use strict";

const MODULE = (window.APP_CONFIG && window.APP_CONFIG.MODULE) || "4BB H5 GTA Matenjacht";
const OPSLAG = "gta-maten";
const CFG = window.APP_CONFIG || {};

/* ---------------- hulpjes ---------------- */
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------------- levels ---------------- */
const BONUS = 4;
const WIJKEN = [
  { id: 0, sec: "5.1", naam: "Level 1: Lengte", sub: "km, hm, dam, m, dm, cm, mm · elke stap × 10", eind: "WI/K/5.1 · lengtematen omrekenen" },
  { id: 1, sec: "5.2", naam: "Level 2: Oppervlakte", sub: "m², are en hectare · elke stap × 100", eind: "WI/K/5.1 · oppervlaktematen omrekenen" },
  { id: 2, sec: "5.3", naam: "Level 3: Inhoud", sub: "m³, dm³, liter, cl, ml · × 1000 en × 10", eind: "WI/K/5.1 · inhoudsmaten omrekenen" },
  { id: 3, sec: "5.4", naam: "Level 4: Gewicht", sub: "ton, kg, g, mg · elke stap × 1000", eind: "WI/K/5.1 · gewichtsmaten omrekenen" },
  { id: 4, sec: "bonus", naam: "⭐ Bonus", sub: "Extra missies: blijf munten verdienen!", eind: "Bonusmissie · herhaling H5" }
];
const BASIS_SCHAAL = { sx: 1, sy: 1, ex: "", ey: "" };

/* ---------------- garage-catalogus staat in gta-garage.js ---------------- */

/* =============================================================
   MISSIES — 4 levels × 5 missies (§5.1 t/m §5.4)
   Elke missie: 3 plekken rijden (gele cirkel) en 3 vragen. 20 × 3 = 60 vragen.
   ============================================================= */
const PLEKKEN = {
  haven: { n: "Haven", e: "⚓", x: 8, y: 8 }, racebaan: { n: "Racebaan", e: "🏁", x: 8, y: 0 }, stadion: { n: "Stadion", e: "🏟️", x: 7, y: 4 },
  depot: { n: "Depot", e: "🚚", x: 6, y: 8 }, mall: { n: "Mall", e: "🏬", x: 2, y: 7 }, school: { n: "School", e: "🏫", x: 3, y: 1 },
  bouwplaats: { n: "Bouwplaats", e: "🏗️", x: 1, y: 5 }, bouwmarkt: { n: "Bouwmarkt", e: "🛠️", x: 2, y: 2 }, fabriek: { n: "Fabriek", e: "🏭", x: 8, y: 6 },
  station: { n: "Station", e: "🚉", x: 4, y: 7 }, ziekenhuis: { n: "Ziekenhuis", e: "🏥", x: 5, y: 2 }, pizzeria: { n: "Pizzeria", e: "🍕", x: 5, y: 5 },
  boerderij: { n: "Boerderij", e: "🌾", x: 0, y: 8 }, villa: { n: "Villa van Rico", e: "🏖️", x: 0, y: 0 }, tankstation: { n: "Tankstation", e: "⛽", x: 6, y: 2 },
  zwembad: { n: "Zwembad", e: "🏊", x: 1, y: 3 }, lab: { n: "Lab", e: "🧪", x: 7, y: 1 }, smoothiebar: { n: "Smoothiebar", e: "🥤", x: 3, y: 6 },
  juwelier: { n: "Juwelier", e: "💎", x: 4, y: 3 }, arcade: { n: "Arcadehal", e: "🕹️", x: 6, y: 6 }, skatepark: { n: "Skatepark", e: "🛹", x: 2, y: 4 }
};
const RIJ = (plek, tijd) => { const p = PLEKKEN[plek]; return { t: "rij", x: p.x, y: p.y, naam: p.e + " " + p.n, emoji: p.e, tijd: tijd || 0 }; };
const VR = q => ({ t: "vraag", q });
/* m(sec, titel, verhaal, doel, [plek1, plek2, plek3], [soort1, soort2, soort3], tijd voor de laatste rit) */
const m = (sec, titel, verhaal, doel, plekken, soorten, tijd) => ({ sec, titel, verhaal, doel, plekken, soorten, tijd: tijd || 0 });
const SJABLONEN = [
  /* §5.1 lengte */
  m("5.1", "Welkom in Gemini City", ["Rico, de baas van de garage, heeft een klus voor je.", "\"In deze stad meet je alles goed, anders ben je de klos. Kilometers, meters, centimeters: elke stap in het schema is × 10.\""], "Haal je eerste opdrachten op bij het <b>Depot</b>, de <b>Bouwmarkt</b> en de <b>School</b>.", ["depot", "bouwmarkt", "school"], ["omreken", "omreken", "optel"]),
  m("5.1", "Straatrace", ["Tess heeft een illegale straatrace geregeld bij de racebaan.", "\"Wie de afstanden snapt, kiest de snelste route. Rijd de laatste rit binnen de tijd voor een bonus!\""], "Rijd naar de <b>Racebaan</b>, de <b>Haven</b> en race naar het <b>Stadion</b>.", ["racebaan", "haven", "stadion"], ["context", "omreken", "vergelijk"], 75),
  m("5.1", "Verhuizing met haast", ["Rico verhuist naar een nieuw appartement. De meubels moeten passen.", "\"Meet in cm, reken in m. En niet tegen de deurpost rijden, die bank is duur!\""], "Haal spullen op bij de <b>Mall</b> en de <b>Bouwmarkt</b> en breng ze naar de <b>Villa van Rico</b>.", ["mall", "bouwmarkt", "villa"], ["optel", "omreken", "context"]),
  m("5.1", "Kabels voor de bouw", ["De bouwplaats heeft kabels nodig. Rico wil precies genoeg, geen meter te veel.", "\"Ik betaal per meter, dus reken goed!\""], "Rijd naar de <b>Fabriek</b>, de <b>Bouwmarkt</b> en de <b>Bouwplaats</b>.", ["fabriek", "bouwmarkt", "bouwplaats"], ["omreken", "context", "vergelijk"]),
  m("5.1", "De snelste route", ["Een patiënt moet snel naar het ziekenhuis. Tess zoekt de kortste route.", "\"Vergelijk de afstanden. Let op: ze staan niet allemaal in dezelfde maat!\""], "Rijd via het <b>Station</b> en de <b>Pizzeria</b> naar het <b>Ziekenhuis</b>, op tijd!", ["station", "pizzeria", "ziekenhuis"], ["vergelijk", "omreken", "context"], 70),
  /* §5.2 oppervlakte */
  m("5.2", "Grond voor de nieuwe garage", ["Rico wil een tweede garage bouwen. Hij koopt grond bij de boer.", "\"Hectare, are, m²… Bij oppervlakte is elke stap × 100. Laat je niet oplichten!\""], "Bezoek de <b>Boerderij</b>, de <b>Mall</b> en de <b>Bouwplaats</b>.", ["boerderij", "mall", "bouwplaats"], ["hectare", "omreken", "stappen"]),
  m("5.2", "Graffiti-opdracht", ["Het stadion wil een enorme graffiti-muur. Legaal, dit keer.", "\"Hoeveel m² moeten we spuiten? Dan weten we hoeveel bussen verf we nodig hebben.\""], "Rijd naar het <b>Skatepark</b>, het <b>Station</b> en het <b>Stadion</b>.", ["skatepark", "station", "stadion"], ["context", "stappen", "omreken"]),
  m("5.2", "Parkeerplaats asfalteren", ["Bij de mall komt een nieuwe parkeerplaats.", "\"De aannemer rekent in are, de gemeente in m². Jij rekent het om.\""], "Rijd naar de <b>Mall</b>, het <b>Depot</b> en de <b>Fabriek</b>.", ["mall", "depot", "fabriek"], ["omreken", "hectare", "context"]),
  m("5.2", "Tegels voor de villa", ["Rico wil een nieuw terras bij zijn villa.", "\"Tegels in cm², het terras in m². Als het niet past, betaal jij het verschil!\""], "Haal tegels bij de <b>Bouwmarkt</b>, langs de <b>Juwelier</b> en naar de <b>Villa van Rico</b>.", ["bouwmarkt", "juwelier", "villa"], ["context", "omreken", "stappen"], 80),
  m("5.2", "Het stadionveld", ["Het gras van het stadion moet vervangen worden.", "\"Zo'n veld is groot. Reken in hectare en in m²!\""], "Rijd naar het <b>Stadion</b>, de <b>Boerderij</b> en de <b>School</b>.", ["stadion", "boerderij", "school"], ["hectare", "stappen", "omreken"]),
  /* §5.3 inhoud */
  m("5.3", "Tank leeg!", ["Je auto staat bijna droog. Tijd om te tanken.", "\"Liters, dl, cl: elke stap × 10. En 1 liter = 1 dm³!\""], "Rijd naar het <b>Tankstation</b>, de <b>Arcadehal</b> en het <b>Depot</b>.", ["tankstation", "arcade", "depot"], ["context", "liter", "kruis"]),
  m("5.3", "Zwembadfeest", ["Rico geeft een feest. Het zwembad moet vol.", "\"Hoeveel liter water is dat? Bij m³ en dm³ is elke stap × 1000!\""], "Rijd naar het <b>Zwembad</b>, de <b>Bouwmarkt</b> en de <b>Villa van Rico</b>.", ["zwembad", "bouwmarkt", "villa"], ["context", "kruis", "omreken"]),
  m("5.3", "Smoothie-run", ["De smoothiebar heeft een grote bestelling voor de arcadehal.", "\"Bekers in cl, flessen in liter. Reken het om, anders loopt alles over!\""], "Rijd naar de <b>Smoothiebar</b>, de <b>Arcadehal</b> en het <b>Skatepark</b>.", ["smoothiebar", "arcade", "skatepark"], ["liter", "liter", "context"], 70),
  m("5.3", "Container naar de haven", ["Een container moet mee met de boot.", "\"De boot rekent in m³, de klant in dm³. Jij zorgt dat het klopt.\""], "Rijd naar het <b>Depot</b>, de <b>Fabriek</b> en de <b>Haven</b>.", ["depot", "fabriek", "haven"], ["omreken", "kruis", "omreken"]),
  m("5.3", "Lek in het lab", ["In het lab lekt een vat. Tess moet weten hoeveel er weg is.", "\"Snel! ml, cl en cm³. Een cm³ is precies 1 ml.\""], "Rijd naar het <b>Lab</b>, het <b>Ziekenhuis</b> en de <b>Fabriek</b>, op tijd!", ["lab", "ziekenhuis", "fabriek"], ["liter", "kruis", "context"], 75),
  /* §5.4 gewicht */
  m("5.4", "Vrachtwagen laden", ["Rico heeft een vrachtwagen gehuurd. Te zwaar laden = boete.", "\"Ton, kg, g, mg: elke stap is × 1000!\""], "Rijd naar het <b>Depot</b>, de <b>Haven</b> en de <b>Bouwmarkt</b>.", ["depot", "haven", "bouwmarkt"], ["context", "omreken", "vergelijk"]),
  m("5.4", "Goudtransport", ["De juwelier laat goud vervoeren. De politie let extra op.", "\"Weeg alles goed na. Elke gram telt!\""], "Rijd naar de <b>Juwelier</b>, de <b>Villa van Rico</b> en de <b>Haven</b>, op tijd!", ["juwelier", "villa", "haven"], ["optel", "omreken", "vergelijk"], 80),
  m("5.4", "Pizzabezorging", ["De pizzeria is overspoeld met bestellingen.", "\"Een pizza in gram, de bezorgbox in kg. Hoeveel passen erin?\""], "Rijd naar de <b>Pizzeria</b>, de <b>School</b> en het <b>Station</b>, op tijd!", ["pizzeria", "school", "station"], ["context", "omreken", "optel"], 70),
  m("5.4", "Medicijnen naar het ziekenhuis", ["Het lab heeft medicijnen gemaakt voor het ziekenhuis.", "\"Pillen in mg, de doos in gram. Precies rekenen is hier heel belangrijk!\""], "Rijd naar het <b>Lab</b>, de <b>Juwelier</b> en het <b>Ziekenhuis</b>.", ["lab", "juwelier", "ziekenhuis"], ["context", "omreken", "vergelijk"]),
  m("5.4", "De grote oogst", ["De boer heeft een recordoogst. Alles moet naar de fabriek en de haven.", "\"Tonnen aardappels! Reken om en laad slim.\""], "Rijd naar de <b>Boerderij</b>, de <b>Fabriek</b> en de <b>Haven</b>.", ["boerderij", "fabriek", "haven"], ["omreken", "context", "optel"])
];
function bouwMissie(sj, wijk, rng, id, nr) {
  const s = SJABLONEN[sj];
  const stappen = [];
  s.plekken.forEach((p, i) => { stappen.push(RIJ(p, i === 2 ? s.tijd : 0)); stappen.push(VR(maakVraag(s.sec, rng, false, s.soorten[i]))); });
  return { id, nr, wijk, sjabloon: sj, sec: s.sec, titel: s.titel, verhaal: s.verhaal, doel: s.doel, stappen, bakens: [], schaal: null };
}
let MISSIES = [];
function bouwMissies() {
  MISSIES = SJABLONEN.map((s, i) => bouwMissie(i, Math.floor(i / 5), maakRng((S.seed || 1) * 31 + i * 977), "M" + (i + 1), i + 1));
  for (let b = 1; b <= (S.bonus || 0); b++) {
    const rng = maakRng((S.seed || 1) + 50000 + b * 131), sj = Math.floor(rng() * SJABLONEN.length);
    MISSIES.push(bouwMissie(sj, BONUS, rng, "B" + b, 20 + b));
  }
}

/* =============================================================
   TOESTAND
   ============================================================= */
let S = null, niveauKeuze = "b", huidig = 0, missieStart = 0;
function nieuweStaat(naam, klas, niv, proef) {
  return {
    app: "gta", module: MODULE, naam, klas, niveau: niv, proef: !!proef, code: null, seed: Math.floor(Math.random() * 1e9),
    start: new Date().toISOString(), huidig: 0, items: {}, bonus: 0, gevonden: 0,
    game: { munten: 0, verdiend: 0, reeks: 0, beste: 0, badges: {}, gekocht: [], levels: {}, straffen: 0 },
    wanted: 0, kleur: "#F8FAFC", auto: null,
    aantalVragen: 60, vragenDoel: 60, vragen: { totaal: 0, inEens: 0, soort: {} }, aantalToets: 16, toetsKlaar: false, toetsOpgeslagen: false
  };
}
const N = () => (S && S.niveau) || "b";
const missie = () => MISSIES[huidig];
const schaalVan = m => m.schaal || BASIS_SCHAAL;
const stapTekst = (m, st) => st.t === "rij" ? `Rijd naar ${st.naam}${st.tijd ? ` (⏱️ binnen ${st.tijd} s voor een bonus)` : ""}` : st.q.vraag;
const stapJuist = (m, st) => st.t === "rij" ? st.naam : st.q.juist;

function item(id) {
  if (!S.items[id]) S.items[id] = { pogingen: [], hint: 0, opgelost: false, tijd: 0, stap: 0, hintStap: -1 };
  const x = S.items[id], m = MISSIES.find(q => q.id === id);
  if (m && !x.label) {
    const w = WIJKEN[m.wijk];
    x.label = (m.wijk === BONUS ? "Bonus " : "Missie ") + (m.wijk === BONUS ? m.nr - 20 : m.nr) + ": " + m.titel;
    x.vraag = m.doel.replace(/<[^>]+>/g, "");
    x.tekst = m.verhaal.concat(m.stappen.map((s, i) => `${i + 1}. ${stapTekst(m, s)}`)).join("\n");
    x.juist = "[" + m.stappen.map(s => stapJuist(m, s)).join(" | ") + "]";
    x.sec = m.wijk === BONUS ? "bonus" : w.sec; x.secTitel = "4BB · " + w.naam;
    x.eind = w.eind; x.toets = false; x.volg = m.nr;
  }
  return x;
}

/* =============================================================
   OPSLAAN: lokaal + Supabase (via config.js)
   ============================================================= */
let DB = null;
function db() {
  if (!DB && CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase) {
    try { DB = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY); } catch (e) { DB = null; }
  }
  return DB;
}
function nieuweCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const r = new Uint32Array(8); crypto.getRandomValues(r);
  const t = Array.from(r, x => abc[x % abc.length]).join(""); return t.slice(0, 4) + "-" + t.slice(4);
}
function normCode(c) { const t = String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return t.length === 8 ? t.slice(0, 4) + "-" + t.slice(4) : ""; }
let wolkTimer = null;
function status(t, kleur) { const e = $("opslaanStatus"); if (e) { e.textContent = t; e.style.color = kleur || "var(--groen)"; } }
function bewaar() {
  if (!S || S.proef) return;
  S.huidig = huidig;
  try { localStorage.setItem(OPSLAG, JSON.stringify(S)); } catch (e) {}
  if (S.code && db()) { clearTimeout(wolkTimer); status("Opslaan…", "var(--grijs)"); wolkTimer = setTimeout(wolkNu, 1200); }
}
async function wolkNu() {
  clearTimeout(wolkTimer);
  if (!S || S.proef || !S.code || !db()) return;
  try {
    const { error } = await db().rpc("voortgang_opslaan", { p_code: S.code, p_leerling: S.naam || "onbekend", p_klas: S.klas || null, p_data: S });
    if (error) throw error;
    status("✓ Opgeslagen");
  } catch (e) { status("⚠ Niet opgeslagen (geen internet?)", "var(--rood)"); }
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") wolkNu(); });

/* =============================================================
   START / LADEN
   ============================================================= */
function kiesNiveau(n) {
  niveauKeuze = n === "kader" ? "k" : "b";
  $("btnKiesBasis").classList.toggle("actief", niveauKeuze === "b");
  $("btnKiesKader").classList.toggle("actief", niveauKeuze === "k");
}
function melding(el, soort, tekst) { const e = $(el); e.className = "feedback " + soort; e.textContent = tekst; }
function startNieuwSpel() {
  const naam = $("inNaam").value.trim(), klas = $("inKlas").value.trim();
  if (!naam) { $("inNaam").focus(); $("inNaam").style.borderColor = "var(--rood)"; return; }
  S = nieuweStaat(naam.slice(0, 100), klas.slice(0, 40), niveauKeuze, false);
  if (db()) S.code = nieuweCode();
  huidig = 0; naarSpel(); bewaar(); wolkNu();
  if (S.code) { $("codeGroot").textContent = S.code; openModal("modalCode"); }
  else status("Online opslaan staat uit — je voortgang blijft alleen op deze computer.", "var(--grijs)");
}
function startProefModus() {
  S = nieuweStaat("Docent (proef)", "", niveauKeuze, true);
  huidig = 0; naarSpel(); status("Proefmodus: er wordt niets opgeslagen.", "var(--grijs)");
}
async function laadVoortgang() {
  const code = normCode($("inCode").value);
  if (!code) return melding("loginMelding", "fout", "Een code heeft 8 tekens, bijvoorbeeld ABCD-2345.");
  if (!db()) return melding("loginMelding", "fout", "Online opslaan staat uit, dus laden met een code lukt hier niet.");
  melding("loginMelding", "hint", "Bezig met laden…");
  try {
    const { data, error } = await db().rpc("voortgang_laden", { p_code: code });
    if (error) throw error;
    if (!data) return melding("loginMelding", "fout", "Deze code bestaat niet. Kijk of je hem goed hebt overgeschreven, of vraag je docent.");
    if (!data.data || data.data.module !== MODULE) return melding("loginMelding", "fout", "Deze code hoort bij een andere oefenapp. Gebruik de code die je bij GTA Matenjacht hebt gekregen.");
    S = Object.assign(nieuweStaat(data.leerling, data.klas, "b", false), data.data, { code, proef: false });
    S.game = Object.assign(nieuweStaat("", "", "b").game, S.game || {});
    huidig = Math.max(0, S.huidig || 0);
    naarSpel(); bewaar(); status("✓ Voortgang geladen");
  } catch (e) { melding("loginMelding", "fout", "Laden lukt niet. Heb je internet?"); }
}
function naarSpel() {
  bouwMissies();
  huidig = Math.min(huidig, MISSIES.length - 1);
  $("schermLogin").classList.add("hidden"); $("schermToets").classList.add("hidden"); $("schermSpel").classList.remove("hidden");
  $("hudBalk").style.display = "flex";
  $("toonCode").textContent = S.proef ? "PROEF" : (S.code || "geen (offline)");
  if (!huidigOpen()) huidig = eersteOpen();
  if (typeof autoVan === "function") autoVan();
  Stad.start(); Stad.zetWanted(S.wanted || 0);
  updateHud(); tekenTabs(); toonMissie();
}

/* =============================================================
   LEVELS EN MISSIES
   ============================================================= */
const afgerond = m => { const x = S.items[m.id]; return !!(x && (x.opgelost || x.overgeslagen)); };
const hoofdMissies = () => MISSIES.filter(m => m.wijk < BONUS);
function wijkOpen(w) {
  if (S.proef || w === 0) return true;
  if (w === BONUS) return hoofdMissies().every(afgerond);
  return MISSIES.filter(m => m.wijk === w - 1).every(afgerond);
}
const huidigOpen = () => wijkOpen(missie().wijk);
function eersteOpen() { const i = MISSIES.findIndex(m => wijkOpen(m.wijk) && !afgerond(m)); return i < 0 ? 0 : i; }
const opgelostAantal = () => hoofdMissies().filter(m => S.items[m.id] && S.items[m.id].opgelost).length;
const TOETS_NODIG = 15;
/* =============================================================
   60 VRAGEN: elke leerling maakt minstens 60 vragen in de missies.
   Elke goede vraag levert munten op (in één keer goed: +5 🪙, anders +2 🪙).
   Energie- en checkpointvragen geven ook munten (+3 / +1), maar tellen niet mee voor de 60.
   De eindtoets gaat pas open als de 60 vragen gemaakt zijn.
   ============================================================= */
const VRAGEN_DOEL = 60;
function vraagGemaakt(soort, eersteKeer, telt) {
  if (!S) return 0;
  if (!S.vragen) S.vragen = { totaal: 0, inEens: 0, soort: {} };
  const munt = telt ? (eersteKeer ? 5 : 2) : (eersteKeer ? 3 : 1);
  S.game.munten += munt; S.game.verdiend += munt; S.game.vraagMunten = (S.game.vraagMunten || 0) + munt;
  if (telt) {
    S.vragen.totaal++; if (eersteKeer) S.vragen.inEens++; S.vragen.soort[soort] = (S.vragen.soort[soort] || 0) + 1;
    if (S.vragen.totaal === VRAGEN_DOEL && !S.proef && window.Stad && Stad.toast) Stad.toast("🏆 60 vragen gemaakt! De Eindbaas-toets is open.");
  }
  updateHud(); if (typeof tekenTabs === "function" && telt) tekenTabs();
  return munt;
}
const vragenAantal = () => (S && S.vragen ? S.vragen.totaal : 0);
const toetsOpen = () => !!S && (S.proef || vragenAantal() >= VRAGEN_DOEL || S.toetsKlaar);
const muntTekst = (munt, telt) => ` <span class="munt-erbij">+${munt} 🪙</span>${telt ? ` <span class="klein">· 📝 ${vragenAantal()}/${VRAGEN_DOEL} vragen</span>` : ""}`;

function openSecs() { return WIJKEN.filter(w => w.id < BONUS && wijkOpen(w.id)).map(w => w.sec); }

function tekenTabs() {
  $("wijkTabs").innerHTML = WIJKEN.map(w => {
    const ms = MISSIES.filter(m => m.wijk === w.id), af = ms.filter(m => S.items[m.id] && S.items[m.id].opgelost).length;
    const open = wijkOpen(w.id), act = missie().wijk === w.id;
    if (w.id === BONUS && !open) return `<button class="tab-btn" disabled title="Haal eerst alle 20 missies">🔒 ⭐ Bonus</button>`;
    return `<button class="tab-btn ${act ? "actief" : ""}" ${open ? "" : "disabled"} onclick="kiesWijk(${w.id})" title="${esc(w.sub)}">${open ? "" : "🔒 "}${esc(w.naam)} · ${af}/${w.id === BONUS ? ms.length : 5}</button>`;
  }).join("");
  const kan = toetsOpen();
  const b = $("btnEindtoets");
  b.textContent = S.toetsKlaar ? "🏆 Eindtoets (ingeleverd)" : kan ? "🏆 Eindtoets (open!)" : `🔒 Eindtoets (${vragenAantal()}/${VRAGEN_DOEL} vragen)`;
  b.disabled = !kan;
}
function kiesWijk(w) {
  if (!wijkOpen(w)) return;
  if (w === BONUS && !MISSIES.some(m => m.wijk === BONUS && !afgerond(m))) nieuweBonus();
  const ms = MISSIES.filter(m => m.wijk === w), m = ms.find(x => !afgerond(x)) || ms[ms.length - 1];
  bewaarTijd(); huidig = MISSIES.indexOf(m); toonMissie(); tekenTabs(); bewaar();
}
/* Er blijven altijd missies: na de 20 missies komt er steeds een nieuwe bonusmissie bij */
function nieuweBonus() { S.bonus = (S.bonus || 0) + 1; bouwMissies(); return MISSIES.length - 1; }
function bewaarTijd() {
  if (!S || !missieStart) return;
  const x = item(missie().id); x.tijd = (x.tijd || 0) + (Date.now() - missieStart); missieStart = Date.now();
}

function toonMissie() {
  { const x0 = item(missie().id); if (!x0.stapStart) x0.stapStart = Date.now(); }
  const m = missie(), w = WIJKEN[m.wijk], x = item(m.id);
  const inWijk = MISSIES.filter(q => q.wijk === m.wijk).indexOf(m) + 1;
  $("missieEindterm").textContent = w.eind;
  $("missieTeller").textContent = m.wijk === BONUS ? `Bonusmissie ${inWijk}` : `Missie ${inWijk} / 5 · ${w.naam.split(":")[1].trim()}`;
  $("missieTitel").textContent = `🎯 ${m.wijk === BONUS ? "Bonus" : "Missie"} ${m.wijk === BONUS ? inWijk : m.nr}: ${m.titel}`;
  $("missieDoel").innerHTML = m.doel + (m.schaal ? `<span class="vraag">⚠️ Let op de assen: 1 straat = ${gt(m.schaal.sx)} ${esc(m.schaal.ex)} (x) en ${gt(m.schaal.sy)} ${esc(m.schaal.ey)} (y)</span>` : "");
  $("missieTekst").innerHTML = m.verhaal.map(t => `<p>${esc(t)}</p>`).join("") + (m.svg ? `<div class="svg-plek">${m.svg}</div>` : "") + (m.tabel ? `<div class="tabel-plek">${m.tabel}</div>` : "");
  $("feedbackBox").className = "feedback"; $("feedbackBox").innerHTML = "";
  missieStart = Date.now();
  toonStappen(); toonStap();
  Stad.nieuweMissie(); zetRekenmachine("rmPlekMissie");
  if (x.opgelost) { $("feedbackBox").className = "feedback goed"; $("feedbackBox").innerHTML = `✅ Deze missie heb je al gehaald (${x.punten} pt).`; }
  $("naMissie").style.display = x.opgelost ? "block" : "none";
  if (!x.opgelost || $("naMissie").style.display === "block") openMissie();
}
function toonStappen() {
  const m = missie(), x = item(m.id), nu = x.opgelost ? -1 : x.stap;
  $("missieStappen").innerHTML = m.stappen.map((s, i) => {
    const klaar = x.opgelost || i < x.stap;
    return `<li class="${klaar ? "klaar" : i === nu ? "nu" : ""}"><span class="nr">${klaar ? "✓" : i + 1}</span>${s.t === "rij" ? "🚗 " : "✍️ "}${esc(stapTekst(m, s))}</li>`;
  }).join("");
}
function huidigeStap() { const m = missie(), x = item(m.id); return x.opgelost ? null : m.stappen[x.stap] || null; }
function toonStap() {
  const m = missie(), st = huidigeStap(), box = $("stapBox");
  if (!st) { box.innerHTML = ""; return; }
  if (st.t === "rij") {
    box.innerHTML = `<div class="rij-doel"><span>🚗 Rijd naar</span><b>${esc(st.naam)}</b>${st.tijd ? `<i>⏱️ binnen ${st.tijd} seconden = +10 🪙 bonus</i>` : ""}</div>
      <p class="klein" style="margin:6px 0 8px">Volg de paarse GPS-lijn en rijd de <b>gele cirkel</b> in. Daarna komt hier de volgende vraag.</p><button type="button" class="btn-primary" style="width:auto; margin-left:6px" onclick="sluitMissie()">🚗 Rijden!</button>`;
  } else {
    box.innerHTML = `<span class="eindterm-tag">${esc(ONDERWERP[st.q.sec] || "")}</span>${vraagBlokHtml(st.q)}${invoerHtml(st.q, "mq")}<label class="ber-lab" for="mqBer">${BER_LABEL}</label><textarea id="mqBer" class="ber-in" placeholder="bijv. 3,5 × 1000 = 3500"></textarea>
      <button type="button" class="btn-primary" style="width:auto; margin-top:10px" onclick="controleerStap()">Controleer ✔</button>`;
    koppelInvoer("mq", controleerStap);
  }
  if (st.t === "vraag") openMissie();
}

/* ---------------- een stap goed of fout ---------------- */
function poging(x, goed, antw, cat) {
  const ms = Date.now() - (x.geopend || missieStart); x.geopend = Date.now();
  const p = { goed, antw: "[" + antw + "]", ms, hint: x.hintStap === x.stap, stap: x.stap + 1 }; if (!goed) p.cat = cat || "Fout";
  x.pogingen.push(p); if (x.pogingen.length > 80) x.pogingen.splice(0, x.pogingen.length - 80);
}
function foutGemaakt(tekst) {
  S.wanted = Math.min(5, (S.wanted || 0) + 1); S.game.reeks = 0; Stad.alarm(S.wanted, "🚨 Fout antwoord!");
  updateHud(); bewaar(); return tekst + `<br>🚔 Je hebt ${S.wanted} Wanted-${S.wanted === 1 ? "ster" : "sterren"}. Rijd weg of ga naar SPUIT & WIS.`;
}
const eersteKeerStap = x => !x.pogingen.some(p => p.stap === x.stap + 1 && !p.goed) && x.hintStap !== x.stap;
function controleerStap() {
  const m = missie(), x = item(m.id), st = huidigeStap(), fb = $("feedbackBox");
  if (!st || st.t !== "vraag") return;
  const v = leesInvoer(st.q, "mq"), r = kijkVraag(st.q, v);
  if (r.leeg) { fb.className = "feedback hint"; fb.textContent = r.bericht; return; }
  bewaarTijd();
  const eersteKeer = eersteKeerStap(x);
  poging(x, !!r.goed, antwTekst(st.q, v), r.cat);
  if (r.goed) {
    const ber = (($("mqBer") || {}).value || "").trim(); if (ber) { x.berekeningen = x.berekeningen || []; x.berekeningen.push(ber.slice(0, 200)); }
    const munt = vraagGemaakt(st.q.sec, eersteKeer, true), extra = berekeningBeloning(ber);
    fb.className = "feedback goed"; fb.innerHTML = `✅ <strong>Goed!</strong>${muntTekst(munt, true)}${extra} ${esc(st.q.uitleg || "")}`; volgendeStap();
  }
  else { fb.className = "feedback fout"; fb.innerHTML = foutGemaakt(`❌ <strong>${esc(r.bericht)}</strong>${x.pogingen.filter(p => !p.goed && p.stap === x.stap + 1).length >= 2 ? "<br>Gebruik de 💡 hint als je vastzit." : ""}`); }
  bewaar();
}
/* Aangeroepen door de 3D-stad als je op HIER IS HET drukt (cx, cy = waar je auto staat, in straten) */
function hierIsHet(cx, cy) {
  if (!S) return null;
  const m = missie(), x = item(m.id), st = huidigeStap();
  if (!st || st.t !== "rij") return null;
  if (Math.hypot(cx - st.x, cy - st.y) > 0.5) return { goed: false, tekst: "Rijd de gele cirkel in." };
  bewaarTijd();
  const sec = x.stapStart ? (Date.now() - x.stapStart) / 1000 : 999, opTijd = st.tijd && sec <= st.tijd;
  x.pogingen.push({ goed: true, antw: "[" + st.naam + "]", ms: Math.round(sec * 1000), stap: x.stap + 1, rit: true });
  let extra = "";
  if (opTijd) { S.game.munten += 10; S.game.verdiend += 10; extra = ` <span class="munt-erbij">+10 🪙 op tijd!</span>`; }
  else if (st.tijd) extra = ` <span class="klein">(${Math.round(sec)} s: net te laat voor de bonus)</span>`;
  const fb = $("feedbackBox"); fb.className = "feedback goed"; fb.innerHTML = `✅ <strong>Aangekomen bij ${esc(st.naam)}!</strong>${extra}`;
  volgendeStap(); updateHud();
  return { goed: true, titel: opTijd ? "Op tijd!" : "Aangekomen", tekst: st.naam + (opTijd ? "  +10 🪙" : "") };
}
function volgendeStap() {
  const m = missie(), x = item(m.id);
  x.stap++; x.geopend = Date.now(); x.stapStart = Date.now();
  if (x.stap >= m.stappen.length) return missieGehaald();
  toonStappen(); toonStap(); Stad.ververs(); bewaar();
  const st = huidigeStap();
  if (st && st.t === "rij") setTimeout(() => { const s2 = huidigeStap(); if (s2 && s2.t === "rij" && $("modalMissie").classList.contains("open")) sluitMissie(); }, 1500);
}
function missieGehaald() {
  const m = missie(), x = item(m.id), fb = $("feedbackBox");
  x.opgelost = true; x.stap = m.stappen.length;
  const fouten = x.pogingen.filter(p => !p.goed).length;
  x.punten = (fouten === 0 && !x.hint) ? 2 : fouten <= 2 ? 1 : 0;
  const munt = x.punten === 2 ? 20 : 10;
  S.game.munten += munt; S.game.verdiend += munt;
  S.game.reeks = fouten === 0 ? S.game.reeks + 1 : 0; S.game.beste = Math.max(S.game.beste, S.game.reeks);
  badges(m);
  fb.className = "feedback goed";
  fb.innerHTML = `✅ <strong>Missie geslaagd!</strong> +${x.punten} punten · +${munt} 🪙 <span class="klein">(munten besteed je in de 🔧 Werkplaats)</span>`;
  toonStappen(); toonStap(); $("naMissie").style.display = "block";
  Stad.geslaagd(munt, m.nr); tekenTabs(); updateHud(); bewaar();
  setTimeout(openMissie, 900);
}
function badges(m) {
  const g = S.game.badges, n = opgelostAantal();
  if (n >= 1) g.eerste = true; if (S.game.reeks >= 3) g.reeks3 = true; if (S.game.reeks >= 5) g.reeks5 = true;
  if (n === 20) g.alles = true;
  const ms = MISSIES.filter(q => q.wijk === m.wijk);
  if (m.wijk < BONUS && ms.every(q => S.items[q.id] && S.items[q.id].opgelost)) {
    const pt = ms.reduce((t, q) => t + (S.items[q.id].punten || 0), 0);
    S.game.levels[WIJKEN[m.wijk].sec] = pt >= 9 ? 3 : pt >= 6 ? 2 : 1;
  }
}
function geefHint() {
  const m = missie(), x = item(m.id), st = huidigeStap(), fb = $("feedbackBox");
  if (!st) return;
  x.hint = (x.hint || 0) + 1; x.hintStap = x.stap;
  fb.className = "feedback hint";
  if (st.t === "rij") {
    fb.innerHTML = "💡 <strong>Hint:</strong> volg de paarse lijn op de kaart en het pijltje boven je auto (🧭). Druk op K voor de grote kaart.";
    x.hint = Math.max(0, x.hint - 1);                                     // een rit-hint kost geen punten
  } else fb.innerHTML = `💡 <strong>Hint:</strong> ${esc(st.q.hint || "Lees de vraag nog eens rustig.")}${st.q.schema ? `<div style="margin-top:6px">${st.q.schema}</div>` : ""}`;
  bewaar();
}
function slaOver() {
  const m = missie(), x = item(m.id);
  if (!x.opgelost) { x.overgeslagen = true; bewaarTijd(); }
  volgendeMissie();
}
function volgendeMissie() {
  bewaarTijd();
  let volgende = MISSIES.findIndex((m, i) => i > huidig && wijkOpen(m.wijk) && !afgerond(m));
  if (volgende < 0) volgende = MISSIES.findIndex(m => wijkOpen(m.wijk) && !afgerond(m));
  if (volgende < 0) volgende = nieuweBonus();                         // alles af? Dan een nieuwe bonusmissie
  huidig = volgende;
  toonMissie(); tekenTabs(); updateHud(); bewaar();
  if (!S.proef && vragenAantal() >= VRAGEN_DOEL && !S.toetsKlaar && !S.toetsMelding) {
    S.toetsMelding = true;
    const fb = $("feedbackBox"); fb.className = "feedback goed"; fb.innerHTML = "🏆 <strong>De Eindbaas-toets is open!</strong> Klik bovenaan op Eindtoets als je er klaar voor bent.";
  }
}
function updateHud() {
  $("hudLeerling").textContent = "👤 " + S.naam + (S.klas ? " · " + S.klas : "") + (S.niveau === "k" ? " · Kader" : " · Basis");
  $("hudBudget").textContent = "🚗 Missies: " + opgelostAantal() + "/20";
  $("hudVragen").textContent = `📝 ${vragenAantal()}/${VRAGEN_DOEL} vragen`; $("hudVragen").classList.toggle("klaar", vragenAantal() >= VRAGEN_DOEL);
  $("hudMunten").textContent = "🪙 " + S.game.munten;
  const pt = MISSIES.reduce((t, m) => t + ((S.items[m.id] && S.items[m.id].punten) || 0), 0);
  $("hudPunten").textContent = `⭐ ${pt} pt`;
  $("hudWanted").textContent = `🚨 Wanted ${S.wanted || 0}/5`;
}
/* ---------------- voorlezen ---------------- */
function spreek(t) {
  try {
    if (!window.speechSynthesis) return; speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, "").replace(/\((-?[\d,]+)[,;] (-?[\d,]+)\)/g, "x is $1, y is $2").replace(/(\d+),(\d+)/g, "$1 komma $2").replace(/°C/g, " graden").replace(/×/g, " keer ").replace(/−/g, " min "));
    u.lang = "nl-NL"; u.rate = 0.95; speechSynthesis.speak(u);
  } catch (e) {}
}
function leesVoor() { const m = missie(), st = huidigeStap(); spreek(m.verhaal.concat([m.doel, st ? stapTekst(m, st) : ""]).join(". ")); }

/* =============================================================
   KOPPELING MET DE 3D-STAD (gta3d.js)
   ============================================================= */
function gepakt() { const boete = 0;   // je raakt nooit munten kwijt als straf
  S.wanted = 0; Stad.zetWanted(0); updateHud(); bewaar(); return boete; }
function ontsnapt() { S.wanted = 0; Stad.zetWanted(0); /* politie gelost: alle sterren weg */ updateHud(); bewaar(); }
function muntGepakt(n) { S.game.munten += n; S.game.verdiend += n; S.game.straat = (S.game.straat || 0) + n; updateHud(); bewaar(); }
window.Spel = {
  staat: () => S, missie: () => (S ? missie() : null), gepakt, ontsnapt, munt: muntGepakt, garage: () => openGarage(), db,
  doel: () => {
    if (!S) return null; const st = huidigeStap();
    return st && st.t === "rij" ? { x: st.x, y: st.y, naam: st.naam, tekst: st.naam, toon: true, label: st.emoji, kleur: 0xF0C000 } : null;
  },
  bakens: () => [],
  lijn: () => [],
  schaal: () => BASIS_SCHAAL,
  straatbordjes: () => false,
  hierIsHet,
  hudTekst: () => {
    if (!S) return ""; const m = missie(), st = huidigeStap(), x = item(m.id);
    let rest = "";
    if (st && st.t === "rij" && st.tijd && x.stapStart) { const s = Math.ceil(st.tijd - (Date.now() - x.stapStart) / 1000); rest = s > 0 ? ` · ⏱️ <b>${s} s</b>` : " · ⏱️ te laat"; }
    return `<b>🎯 ${esc(m.titel)}</b>` + (st ? (st.t === "rij" ? `🚗 Rijd naar ${esc(st.naam)}${rest}` : "✍️ Beantwoord de vraag in het missiescherm →") : "✓ Gehaald! Klik op Volgende missie.");
  },
  overtreding: tekst => { if (!S) return; S.wanted = Math.min(5, (S.wanted || 0) + 1); Stad.alarm(S.wanted, tekst); updateHud(); bewaar(); },
  strafGehad: reden => { if (!S) return; S.game.straffen = (S.game.straffen || 0) + 1; bewaar(); },
  tanken: (m, o) => openTank(m, o), energie: () => (S ? (S.energie == null ? 100 : S.energie) : 100), zetEnergie: v => { if (S) S.energie = Math.max(0, Math.min(100, v)); },
  info: () => ({ missies: opgelostAantal(), punten: MISSIES.reduce((t, m) => t + ((S.items[m.id] && S.items[m.id].punten) || 0), 0) })
};

/* =============================================================
   REKENMACHINE (staat naast de opdracht)
   ============================================================= */
let calc = "", calcHist = [], laatsteVak = null, calcNaIs = false;
const mooi = s => String(s).replace(/\./g, ",").replace(/\*/g, " × ").replace(/\//g, " : ").replace(/\+/g, " + ").replace(/(\d|\))-/g, "$1 − ");
function calcToon() { $("calcDisp").textContent = (calc || "0").replace(/\./g, ",").replace(/\*/g, "×").replace(/\//g, "÷"); }
function tekenHist() { $("calcHist").innerHTML = calcHist.map((h, i) => `<div data-i="${i}" title="Gebruik ${esc(mooi(h.u))}">${esc(mooi(h.s))} = <b>${esc(mooi(h.u))}</b></div>`).join(""); $("calcHist").scrollTop = 9999; }
$("calcHist").addEventListener("click", e => { const d = e.target.closest("[data-i]"); if (!d) return; const h = calcHist[+d.dataset.i]; if (h) { calc = h.u; calcNaIs = true; calcToon(); } });
function zetRekenmachine(plek) { const p = $(plek), r = $("rm"); if (p && r && r.parentNode !== p) p.appendChild(r); }
document.addEventListener("focusin", e => { const t = e.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA") && !t.readOnly && t.closest("#missiePaneel, #modalTank, #schermToets")) laatsteVak = t; });
function calcZetIn() {
  const v = laatsteVak && document.body.contains(laatsteVak) && laatsteVak.offsetParent !== null ? laatsteVak : null;
  if (!v || !calc || calc === "Fout") { const k = $("calcZet"); k.textContent = !calc || calc === "Fout" ? "Reken eerst iets uit" : "Klik eerst op een vakje"; setTimeout(() => k.textContent = "↵ Zet in vak", 1600); return; }
  v.value = String(calc).replace(/\./g, ",");
  v.dispatchEvent(new Event("input", { bubbles: true })); v.dispatchEvent(new Event("change", { bubbles: true }));
  v.classList.remove("vak-gevuld"); void v.offsetWidth; v.classList.add("vak-gevuld");
}
function calcAdd(t) { if (calc === "Fout" || (calcNaIs && /[0-9.(]/.test(t))) calc = ""; calcNaIs = false; calc += t; calcToon(); }
function calcClear() { calc = ""; calcNaIs = false; calcToon(); }
function calcBack() { calc = calc === "Fout" || calcNaIs ? "" : calc.slice(0, -1); calcNaIs = false; calcToon(); }
function calcEval() {
  if (!/^[0-9+\-*/().]+$/.test(calc)) { calc = calc ? "Fout" : ""; return calcToon(); }
  const som = calc;
  try { const u = Function('"use strict";return (' + calc + ")")(); calc = Number.isFinite(u) ? String(Math.round(u * 1e8) / 1e8) : "Fout"; }
  catch (e) { calc = "Fout"; }
  calcToon(); calcNaIs = true;
  if (calc !== "Fout" && som !== calc) { calcHist.push({ s: som, u: calc }); if (calcHist.length > 6) calcHist.shift(); tekenHist(); }
  if (S && !$("schermSpel").classList.contains("hidden")) { const x = item(missie().id); x.rekenmachine = (x.rekenmachine || 0) + 1; }
}
$("rm").addEventListener("pointerdown", () => setTimeout(() => { const a = document.activeElement; if (!a || !$("rm").contains(a)) $("rm").focus({ preventScroll: true }); }, 0));
addEventListener("keydown", e => {
  const a = document.activeElement; if (!a || !$("rm").contains(a)) return;
  let ok = true;
  if (/^[0-9+\-*/().]$/.test(e.key)) calcAdd(e.key); else if (e.key === ",") calcAdd("."); else if (e.key === "x" || e.key === "X") calcAdd("*"); else if (e.key === ":") calcAdd("/");
  else if (e.key === "Enter" || e.key === "=") calcEval(); else if (e.key === "Backspace") calcBack(); else if (e.key === "Escape" || e.key === "Delete") calcClear(); else ok = false;
  if (ok) { e.preventDefault(); e.stopPropagation(); }
}, true);

/* =============================================================
   MODALS
   ============================================================= */
function openModal(id) { $(id).classList.add("open"); if (window.Stad) Stad.loslaten(); }
function sluitModal(id) { $(id).classList.remove("open"); if (id === "modalTank") zetRekenmachine($("schermToets").classList.contains("hidden") ? "rmPlekMissie" : "rmPlekToets"); const a = document.activeElement; if (a && a.blur && $(id).contains(a)) a.blur(); }
document.querySelectorAll(".modal-bg").forEach(b => b.addEventListener("click", e => { if (e.target === b && b.id !== "modalCode" && b.dataset.vast !== "1") sluitModal(b.id); }));

/* =============================================================
   EINDBAAS-TOETS: 15 vragen, 3 per paragraaf, 1 poging
   ============================================================= */
let toetsStart = 0, TOETSV = null;
function toetsVragen() {
  if (TOETSV && TOETSV.seed === S.seed && TOETSV.niv === N()) return TOETSV.v;
  const rng = maakRng((S.seed || 1) + 777), v = [];
  Object.keys(VRAAGSOORTEN).forEach(sec => VRAAGSOORTEN[sec].forEach(soort => v.push(maakVraag(sec, rng, N() === "k", soort))));
  v.forEach((q, i) => { q.id = "T" + (i + 1); q.nr = i + 1; });
  TOETSV = { seed: S.seed, niv: N(), v }; return v;
}
function openEindtoets() {
  if (!toetsOpen()) return;
  bewaarTijd();
  $("schermSpel").classList.add("hidden"); $("schermToets").classList.remove("hidden");
  toetsStart = Date.now(); zetRekenmachine("rmPlekToets"); tekenToets(); scrollTo(0, 0);
}
function sluitEindtoets() { $("schermToets").classList.add("hidden"); zetRekenmachine("rmPlekMissie"); naarSpel(); }
const cijferVan = (goed, tot) => Math.round((goed / tot * 9 + 1) * 10) / 10;
function tekenToets() {
  const vs = toetsVragen(), el = $("toetsInhoud");
  if (S.toetsKlaar) {
    const goed = vs.filter(v => S.items[v.id] && S.items[v.id].toetsGoed).length, cijfer = cijferVan(goed, vs.length);
    el.innerHTML = `<div class="feedback ${cijfer >= 5.5 ? "goed" : "fout"}" style="display:block; font-size:1.05rem;">🏆 Je cijfer: <strong>${cijfer.toFixed(1).replace(".", ",")}</strong> · ${goed} van ${vs.length} goed</div>
      <p id="toetsOpslag" class="klein" style="margin:8px 0 14px;">${S.proef ? "Proefmodus: niet opgeslagen." : S.toetsOpgeslagen ? "✓ Je uitslag is opgeslagen bij je docent." : ""}</p>` +
      vs.map(v => { const x = S.items[v.id] || {}; const p = (x.pogingen || [])[0] || {};
        return `<div class="toets-vraag ${x.toetsGoed ? "goed" : "fout"}"><strong>Vraag ${v.nr}.</strong> ${esc(v.vraag)}
          <div style="margin-top:6px;">Jouw antwoord: <strong>${esc((p.antw || "[–]").slice(1, -1))}</strong> ${x.toetsGoed ? "✅" : `❌ · goed antwoord: <strong>${esc(v.juist)}</strong>`}</div></div>`; }).join("") +
      `<button class="btn-cyaan" onclick="openExport()">📋 Kopieer resultaten voor Forms</button>`;
    if (!S.toetsOpgeslagen && !S.proef) toetsNaarDocent();
    return;
  }
  el.innerHTML = `<div class="feedback hint" style="display:block; margin-bottom:14px;">⚠️ Je hebt <strong>één poging</strong>. Er zijn geen hints. Vul alleen het getal in, de maat staat er al achter.</div>` +
    vs.map(v => `<div class="toets-vraag"><span class="eindterm-tag">${esc(ONDERWERP[v.sec])}</span> <strong>Vraag ${v.nr}.</strong>${vraagBlokHtml(v)}${invoerHtml(v, "t" + v.nr)}</div>`).join("") +
    `<button class="btn-primary" onclick="leverToetsIn()">Lever de toets in 🏁</button><div id="toetsMelding" class="feedback"></div>`;
  vs.forEach(v => koppelInvoer("t" + v.nr, () => {}));
}
function leverToetsIn() {
  const vs = toetsVragen();
  const leeg = vs.filter(v => kijkVraag(v, leesInvoer(v, "t" + v.nr)).leeg).length;
  if (leeg && !confirm(`Je hebt ${leeg} ${leeg === 1 ? "vraag" : "vragen"} nog niet ingevuld. Toch inleveren?`)) return;
  if (!leeg && !confirm("Weet je zeker dat je de toets wilt inleveren? Je hebt maar één poging.")) return;
  const ms = Date.now() - toetsStart;
  vs.forEach(v => {
    const a = leesInvoer(v, "t" + v.nr), r = kijkVraag(v, a), goed = !!r.goed;
    S.items[v.id] = { label: "Toets " + v.nr, vraag: v.vraag, tekst: (v.tekst || []).concat([v.vraag]).join("\n"), toets: true, sec: "toets", secTitel: "Eindbaas-toets",
      volg: 100 + v.nr, juist: "[" + v.juist + "]", opgelost: true, toetsGoed: goed, hint: 0, tijd: Math.round(ms / vs.length), berekeningen: [],
      pogingen: [{ goed, antw: "[" + antwTekst(v, a) + "]", cat: goed ? undefined : (r.leeg ? "Niet ingevuld" : r.cat || "Fout antwoord") }] };
  });
  S.toetsKlaar = true; Stad.toetsKlaar();
  if (vs.filter(v => S.items[v.id].toetsGoed).length >= 11) S.game.badges.toets = true;
  bewaar(); wolkNu(); tekenToets(); scrollTo(0, 0);
}
async function toetsNaarDocent() {
  const el = $("toetsOpslag"), vs = toetsVragen();
  if (!db()) { if (el) el.textContent = "Online opslaan staat uit. Gebruik de kopieerknop."; return; }
  const goed = vs.filter(v => S.items[v.id] && S.items[v.id].toetsGoed).length, cijfer = cijferVan(goed, vs.length);
  try {
    const { error } = await db().from(CFG.TABEL || "resultaten").insert({
      leerling: S.naam, klas: S.klas || null, module: MODULE + " · eindtoets", cijfer, score: goed, totaal: vs.length, gokkans: null,
      samenvatting: `Eindbaas-toets (4BB): ${goed} van ${vs.length} goed. Missies: ${opgelostAantal()} van 20 gehaald.`,
      export_tekst: exportTekst(), sessie_start: S.start, code: S.code || null,
      details: { niveau: S.niveau, vragen: vs.map(v => ({ id: v.id, sec: v.sec, goed: !!S.items[v.id].toetsGoed, antwoord: S.items[v.id].pogingen[0].antw })) }
    });
    if (error) throw error;
    S.toetsOpgeslagen = true; bewaar();
    if (el) { el.style.color = "var(--groen)"; el.textContent = "✓ Je uitslag is opgeslagen bij je docent."; }
  } catch (e) { if (el) { el.style.color = "var(--rood)"; el.textContent = "Opslaan bij je docent lukte niet. Gebruik de kopieerknop."; } }
}

/* =============================================================
   EXPORT VOOR FORMS
   ============================================================= */
function exportTekst() {
  const regels = [`GTW Matenjacht (Grand Theft Wiskunde) – ${MODULE}`, `Leerling: ${S.naam}`, `Klas: ${S.klas || "-"}`, `Klas: 4 Basis (4BB)`,
    `Code: ${S.code || "-"}`, `Datum: ${new Date().toLocaleString("nl-NL")}`, "",
    `Vragen gemaakt: ${vragenAantal()} van ${VRAGEN_DOEL} (${(S.vragen && S.vragen.inEens) || 0} in één keer goed)`,
    `Missies gehaald: ${opgelostAantal()} van 20${S.bonus ? ` · bonusmissies: ${MISSIES.filter(m => m.wijk === BONUS && S.items[m.id] && S.items[m.id].opgelost).length}` : ""}`,
    `Punten missies: ${hoofdMissies().reduce((t, m) => t + ((S.items[m.id] && S.items[m.id].punten) || 0), 0)} van 40`,
    `Munten: ${S.game.munten}`, ""];
  WIJKEN.slice(0, BONUS).forEach(w => {
    regels.push(w.naam + " (" + w.sec + ")");
    MISSIES.filter(m => m.wijk === w.id).forEach(m => {
      const x = S.items[m.id];
      const st = !x || (!x.pogingen.length && !x.overgeslagen) ? "nog niet gemaakt" : x.opgelost ? `goed (${x.punten} pt, ${x.pogingen.filter(p => !p.goed).length} fout${x.hint ? ", hint" : ""})` : x.overgeslagen ? "overgeslagen" : "nog niet af";
      regels.push(`  Missie ${m.nr} ${m.titel}: ${st}`);
    });
  });
  if (S.toetsKlaar) {
    const vs = toetsVragen(), goed = vs.filter(v => S.items[v.id] && S.items[v.id].toetsGoed).length;
    regels.push("", `Eindbaas-toets: ${goed} van ${vs.length} goed · cijfer ${cijferVan(goed, vs.length).toFixed(1).replace(".", ",")}`);
    vs.forEach(v => regels.push(`  Vraag ${v.nr} (${v.sec}): ${S.items[v.id].toetsGoed ? "goed" : "fout"}`));
  } else regels.push("", "Eindbaas-toets: nog niet gemaakt");
  return regels.join("\n") + (typeof tankSamenvatting === "function" ? tankSamenvatting() : "");
}
function openExport() { $("exportTekst").value = exportTekst(); $("exportMelding").textContent = ""; openModal("modalExport"); }
async function kopieerExport() {
  const t = $("exportTekst");
  try { await navigator.clipboard.writeText(t.value); $("exportMelding").textContent = "Gekopieerd! Plak het met Ctrl+V in Forms of Teams."; }
  catch (e) { t.select(); $("exportMelding").textContent = "Kopiëren lukte niet automatisch. De tekst is geselecteerd: druk op Ctrl+C."; }
}
function downloadTxt() {
  try {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([exportTekst()], { type: "text/plain" }));
    a.download = "gta-matenjacht_" + (S.naam || "leerling").replace(/[^A-Za-z0-9_-]+/g, "_") + ".txt";
    document.body.appendChild(a); a.click(); a.remove();
    $("exportMelding").textContent = "Bestand gedownload.";
  } catch (e) { $("exportMelding").textContent = "Downloaden lukt hier niet. Gebruik de kopieerknop."; }
}

/* =============================================================
   OPSTART
   ============================================================= */
$("inCode").addEventListener("keydown", e => { if (e.key === "Enter") laadVoortgang(); });
$("inNaam").addEventListener("input", () => { $("inNaam").style.borderColor = ""; });
(function () {
  let oud = null; try { oud = JSON.parse(localStorage.getItem(OPSLAG)); } catch (e) {}
  if (!oud || !oud.naam || oud.module !== MODULE) return;
  const box = document.createElement("div"); box.style.marginTop = "12px";
  box.innerHTML = `<button class="btn-sec" style="width:100%;">Verder als ${esc(oud.naam)}${oud.code ? " (" + esc(oud.code) + ")" : ""}</button>`;
  box.firstChild.onclick = () => { S = oud; S.game = Object.assign(nieuweStaat("", "", "b").game, S.game || {}); huidig = S.huidig || 0; naarSpel(); };
  $("loginMelding").before(box);
})();

/* =============================================================
   POP-UP: de missie en de vragen verschijnen als pop-up boven de stad.
   Het spel pauzeert zolang de pop-up open is. Klik op de missie linksboven
   in de stad (of op 📋 Missie) om hem weer te openen.
   ============================================================= */
function openMissie() {
  if (!S || $("schermSpel").classList.contains("hidden")) return;
  zetRekenmachine("rmPlekMissie");
  if (!$("modalMissie").classList.contains("open")) openModal("modalMissie");
}
function sluitMissie() { sluitModal("modalMissie"); }

/* =============================================================
   EXTRA MUNTEN VOOR JE BEREKENING: schrijf je berekening op (met een
   getal en een rekenteken, bijv. 3,5 × 1000 = 3500) en je krijgt +2 🪙 extra
   bij een goed antwoord.
   ============================================================= */
const BEREKENING_BONUS = 2;
const berekeningOk = s => { s = String(s || ""); return /\d/.test(s) && /[x×*:\/+\-−=÷]/.test(s) && s.replace(/\s/g, "").length >= 3; };
function berekeningBeloning(ber) {
  if (!S || !berekeningOk(ber)) return "";
  S.game.munten += BEREKENING_BONUS; S.game.verdiend += BEREKENING_BONUS; S.game.berekeningBonus = (S.game.berekeningBonus || 0) + 1;
  updateHud();
  return ` <span class="munt-erbij">+${BEREKENING_BONUS} 🪙 voor je berekening</span>`;
}
const BER_LABEL = `✍️ Je berekening <span class="ber-bonus">+${2} 🪙 extra als je hem opschrijft!</span>`;
