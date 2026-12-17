# 4BB H5 Maten omrekenen

Oefenapp met Professor Pi Pluis: lengte-, oppervlakte-, inhouds- en gewichtsmaten, met spiekbriefje, uitleg, routes en eindtoets.

- Leerlingen: index.html
- Docenten: docent.html

## GTA Matenjacht (`gta.html`)

Leerlingenlink: https://miekevankemenade.github.io/4BB-H5-maten-omrekenen/gta.html

- 3D-stad Gemini City met **GTA-regels**: botsen en mensen omverrijden geeft geen strafseconden. Maar een fout antwoord, of iemand aanrijden terwijl de politie het ziet, geeft een Wanted-ster en dan komt de politie achter je aan.
- **4 levels × 5 missies** (§5.1 lengte, §5.2 oppervlakte, §5.3 inhoud, §5.4 gewicht). Elke missie: 3 plekken in de stad (rijd de gele cirkel in) en 3 vragen = **60 vragen**. Sommige ritten op tijd = bonusmunten.
- Bij elke omrekenvraag een **📐 schema** (de matentrap). Het spel herkent veelgemaakte fouten: × en : omgedraaid, × 10 in plaats van × 100 of × 1000, verkeerd aantal stappen, komma verkeerd.
- Na de 20 missies: eindeloze **bonusmissies**. **Eindbaas-toets** (16 vragen, 4 per paragraaf) gaat open na 60 vragen.
- Munten per goed antwoord, **Garage & Winkel** om je auto te pimpen, energie/checkpoints, politie, samen rijden per klas, rekenmachine naast de opdracht.
- Resultaten op `docent.html` onder module "4BB H5 GTA Matenjacht".

Bestanden: `gta.js` (missies, opslaan, toets), `gta-maten.js` (vragen en schema), `gta-garage.js`, `gta3d.js` (3D-stad), `config.js` (Supabase + spelregels).

## Update 15 december
- Groot spelscherm; missie en vragen verschijnen als **pop-up** (spel pauzeert). Klik op de missie linksboven of op 📋 Missie om hem te openen.
- **Geen stoplichten** meer; tegen auto's aanrijden geeft geen straf; de **politie rijdt nooit tegen je aan**; je raakt **nooit munten kwijt** als straf (Busted = alleen terug naar het bureau).
- Auto's rijden harder, **driften** (hard insturen of spatie) met **slipsporen** die blijven liggen.
- **💰 Buit jatten**: breng de buit naar de werkplaats voor +15 🪙; klasgenoten kunnen de buit jatten (niet je munten).
- **🔥 Schansen**: spring door de vuurring, maak de opdracht en krijg +50 🪙.
- **🔧 Werkplaats**-knop in de stad (auto aanpassen met verdiende munten).
- **✍️ Berekening opschrijven = +2 🪙 extra** bij een goed antwoord.

## Update 16 december
- **🙂 Makkelijk rijden** (standaard): rustiger, rijstrookhulp en zelf afremmen voor auto's en mensen. 🏁 PRO-stand voor gamers.
- Grotere minikaart. Ronde, mooiere auto's. Motorgeluid kiezen in de werkplaats.
- **🚶 Uitstappen** (U): rondlopen, winkels binnengaan (👕 kleding, 💈 kapper, 🍔 snackbar, 🕹️ arcade). Kleding en kapsels kopen = eerst een rekenvraag goed. **💦 Waterpistool** (spatie): voetgangers worden nat en vallen om; de politie natspuiten = Wanted-ster.

## Update: nieuwe plekken, tuning en de naam GTW
- De game heet nu **GTW – Grand Theft Wiskunde**.
- 🏟️ **Stadion**: mini-voetbal met keepers. Loop of ren tegen de bal, scoor = +3 🪙.
- 🏖️ **Strand** (west, naast de stad): zwemmen in zee, liggen op een handdoek (L) laadt langzaam energie op.
- ⛽ **Tankstation**: rijd onder het dak → vraag → tank vol. Met een shop.
- 🛒 **Supermarkt**: boodschappen kopen voor energie.
- 🐒 **Apenjungle**: parcours (horden, palen, balk, trampoline, toren) met tijd en record, +8 🪙.
- Te voet: spatie = springen, X = waterpistool, V = 🩴 slipper, L = liggen. Knoppen voor tablets.
- 🚀 **Tuning** in de werkplaats: turbo, booster (supernitro) en een compleet tuningpakket.
- 🗺️ **Grote kaart**: alle plekken met naam en icoon, plus een lijst; klik en je auto rijdt erheen.

## Update: eigen huis, auto's jatten, de cel en nieuwe voertuigen
- 🏠 **Mijn huis** (blok linksonder het midden): kopen voor 100 🪙 na een rekenvraag, inrichten met meubels en muurkleur (gta-huis.js). Bed = +50% energie (1× per 3 min), koelkast = +20% (1× per 2 min).
- 🚗 **Auto jatten**: te voet naast een auto op straat staan en U drukken. Inleveren bij Spuit & Wis = +10 🪙. De politie in de buurt = Wanted-ster.
- 🔒 **Busted = de cel**: 15 seconden in de cel bij het politiebureau, of meteen vrij met een goede "borg"-rekenvraag (B).
- 🚌 **Nieuwe voertuigen** in de werkplaats: motor, go-kart, limousine, pick-up, ijscowagen en stadsbus.

## Update: auto terugvinden
- Te voet wijst een groene pijl boven je hoofd naar je auto, de navigatie zegt hoe ver hij is en de minikaart volgt jou (met 🚗 erop).
- J (of de 🚗-knop) = je auto komt op de weg naast je staan.
- 4BB: de paarse GPS-route naar de missieplek staat altijd aan. De navigatiepijl is een duidelijke platte pijl geworden.

## Update: waar is mijn opdracht?
- Gele 🎯-knop (toets O): GPS naar je opdracht. Zwevende bordjes "🎯 OPDRACHT" in de stad, gouden ring op de minikaart en grote kaart, en bovenaan de kaartlijst "Jouw opdracht".
- Klas 1: het punt wordt niet verklapt (de leerling zoekt het zelf met de assen).

## Update: groene looproute naar je auto
- Te voet tekent de minikaart (en de grote kaart) een groene route van jou naar je auto, die steeds opnieuw wordt berekend terwijl je loopt. De paarse missieroute verschijnt weer zodra je instapt.
- Op de grote kaart staat het pijltje JIJ bij jezelf en draait het mee; je auto staat er als 🚗 JOUW AUTO.

## Update: uitgaan, meerijden, wegblazer en beter sturen
- 🪩 Disco (dansbattle), 🎬 Bios (3 eigen korte films + popcorn), 🎳 Bowling en 🎤 Karaoke (eigen liedjes) in gta-uitgaan.js. Entree = een rekenvraag (10 min geldig).
- ⌨️ Alle toetsen in het spel: T of de ⌨️-knop. Uitstappen kan nu ook tijdens het rijden.
- 👥 Meerijden: te voet naast de auto van een klasgenoot staan en U drukken.
- 💨 Wegblazer (G): blaast klasgenoten, politie en voetgangers bij je weg (elke 8 s).
- Sturen reageert sneller, ook bij lage snelheid; de rijstrookhulp trekt niet meer terug als je een bocht maakt.
- Verkeer springt bij afslaan niet meer naar een andere rijbaan.
- Fix (4BB): vlak bij de missieplek liep de stad vast.

## Update: school, burger, zwembad, fiets en meer voertuigen
- 🏫 School (huiswerkclub en kantine), 🍔 Burger Baas met drive-thru, 🏊 binnenzwembad met glijbaan.
- Nieuwe voertuigen: fiets, taxi, cabrio, ambulance, brandweerauto, vrachtwagen.

## Update: huisdieren
- 🐾 Dierenwinkel met hondenpark. Huisdier kopen (rekenvraag), vachtkleur kiezen, naam geven. Het dier volgt je te voet; de papegaai en mini-draak vliegen mee. Klasgenoten zien je huisdier (zonder de naam).
