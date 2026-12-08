// Data of the article finder: the dictionary of common Dutch nouns and the suffix rules.
// A word is written in lower case, the words of one list are separated by spaces.

const split = (s) => s.trim().split(/\s+/);

// Nouns with "de"
export const DE_WORDS = split(`
datum petroleum man vrouw jongen school tafel stoel deur auto fiets straat stad tijd dag week maand nacht avond ochtend morgen middag
kat hond vogel vis boom bloem tuin kamer keuken kerk winkel markt vriend vriendin familie moeder vader zus broer
dochter zoon oma opa tante oom leraar docent dokter student les vraag reden manier kans keuze taal naam stem
hand voet arm neus mond tand rug borst buik hals huid ziel wereld aarde zon maan ster lucht zee rivier berg weg brug
trein bus tram boot luchthaven haven bank brief krant computer televisie radio lamp klok sleutel tas jas broek rok
jurk schoen sok hoed muts trui fles kop beker lepel vork schaal pan pen kaart foto film muziek kunst geschiedenis
wetenschap regering overheid politiek economie maatschappij gemeente regio provincie grens oorlog vrede vrijheid
gezondheid ziekte pijn koorts peer banaan sinaasappel aardappel groente tomaat ui wortel soep saus taart koek
melk koffie thee wijn boter kaas rijst suiker eend koe kip olifant leeuw tijger beer vlieg mug spin muis rat
kikker slang haai walvis lente zomer herfst winter maandag dinsdag woensdag donderdag vrijdag zaterdag zondag vloer
muur trap zolder kelder gang badkamer slaapkamer woonkamer eetkamer tent hut villa flat woning verdieping bakker
slager boer buurman buurvrouw baas chef collega klant gast gids kok ober agent soldaat koning koningin prins prinses
president minister burgemeester rechter advocaat politie brandweer ambulance arts verpleegster apotheker apotheek doos
zak emmer kist kast lade plank spiegel mat deken matras borrel pint limonade cola frisdrank winkelwagen portemonnee
bril ring ketting armband fabriek bakkerij slagerij bibliotheek universiteit kantine kroeg bar disco bioscoop
schouwburg bocht hoek rand zijde richting afstand maat lengte breedte hoogte diepte sneeuw regen wind storm mist
bliksem donder wolk hitte kou vorst vakantie reis reiziger koffer vlucht reservering prijs rekening kassa munt pinpas
baan job carriere sollicitatie vergadering afspraak planning opdracht taak ervaring vaardigheid gedachte mening
oplossing vergelijking som bladzijde pagina regel zin letter klinker serie aflevering omroep zender website app e-mail
mail link video ramp brand ruzie vechtpartij overval diefstal misdaad straf boete gewoonte traditie cultuur religie
god duivel engel hemel hel angst blijdschap vreugde liefde haat woede jaloezie hoop dood begrafenis geboorte bruiloft
verjaardag feestdag plaats ruimte eeuw seconde minuut vorm kleur groep klas ploeg club vereniging bond partij fractie
kom kan schotel theepot koffiepot ketel oven koelkast magnetron wasmachine lift roltrap poort heg sloot dijk dam kust
kade sofa fauteuil rit tocht wandeling fietstocht zaak firma onderneming organisatie instelling stichting mobiel
methode theorie wet norm telefoon
`);

// Nouns with "het"
export const HET_WORDS = split(`
antwoord koekje huis boek water brood kind werk geld bed raam dier ei feest gat glas hart hoofd jaar kantoor licht lied meisje mes
nieuws oog paard papier plein rijk schip spel stuk toilet uur woord weer vlees zout zand haar oor been bad dorp eiland
gebouw gebied geluid gezin gezicht huwelijk idee kasteel klooster koninkrijk leven lichaam meer museum nest net nummer
ontbijt onderwerp plan programma recht resultaat restaurant schilderij seizoen systeem theater tijdschrift
trottoir verhaal vliegtuig voorbeeld weekend ziekenhuis zwembad station stadhuis internet cafe centrum bedrijf beeld
besluit bier blad blok bord bureau dak deel dessert diner einde fruit gedicht gevoel gewicht gras hek hotel
instituut kaartje kamp kruid lam lawaai leger lid lokaal loon middel model monster mysterie nadeel niveau object
ongeluk onderwijs oordeel oppervlak orgaan pak park perk pistool plaatje plastic podium publiek raadsel
rapport schaap scherm schrift signaal slot spoor sprookje stadion standbeeld strand team tekort tempo terras toneel
touw varken veld venster verbod verkeer verlof verleden verschil vest vet vuur wapen wiel wild woud zeil zwaard ijs
tuig ding vak boekje potlood zonlicht gezelschap landschap gebruik gesprek geluk gevaar geheim geschenk gerecht
gebeuren eten drinken wonen werken denken geloof gedrag gebed gehoor gerucht gewest gemoed gewas kruis kruispunt kleed
kleinkind huisdier huishouden hoofdstuk hoofdgerecht voorgerecht nagerecht tafellaken laken behang tapijt meubilair
meubel keukengerei servies bestek glaswerk rund kuiken konijn hert paardrijden vee vogeltje insect koren graan zaad
onkruid hout riet mos broodje beleg ontbijtgraan spek gehakt worstje voedsel menu kwartaal semester trimester moment
ogenblik halfuur kwartier vaderland moederland buitenland binnenland district continent werelddeel schiereiland
gehucht perron kanaal duin gebergte dal plateau toestel apparaat gereedschap instrument hulpmiddel materiaal metaal
ijzer staal goud zilver lood karton cijfer getal bedrag saldo budget tarief percentage aantal gemiddelde totaal
zinnetje voorvoegsel achtervoegsel werkwoord lidwoord voornaamwoord experiment document monument argument element
fundament parlement departement testament toerisme socialisme kapitalisme racisme reisbureau uitje avontuur dagblad
weekblad probleem vraagstuk onderzoek bewijs verslag advies bericht bestaan lot noodlot volk personeel bestuur kabinet
sap gordijn kussen horloge onweer paspoort biljet tijdperk land
`);

// Words that take both articles with different meanings: "word": "hint (in Dutch)"
export const BOTH_WORDS = {
  bal: "de bal (voorwerp om mee te spelen) / het bal (dansfeest)",
  blik: "de blik (manier van kijken) / het blik (metaal, bus)",
  stof: "de stof (materiaal, textiel) / het stof (fijn vuil)",
  mens: "de mens (persoon) / het mens (denigrerend: vrouw)",
  leer: "de leer (leerstelsel) / het leer (gelooide huid)",
  bos: "de bos (bos bloemen, bundel) / het bos (woud)",
  pad: "het pad (weg, route) / de pad (amfibie)",
  wei: "de wei (weiland) / het wei (melkproduct)",
  appel: "de appel (vrucht) / het appel (hoger beroep)",
  doek: "de doek (lap stof) / het doek (schilderij, scherm)",
  kant: "de kant (zijkant) / het kant (weefsel, kantwerk)",
  koper: "de koper (iemand die koopt) / het koper (metaal)",
  patroon: "het patroon (model) / de patroon (baas; huls met lading)",
  punt: "de punt (spits) / het punt (plaats, kwestie, doelpunt)",
};

// Suffix rules: [suffix, article, confidence, minimum length of the word]. The longest suffix wins.
export const SUFFIX_RULES = [
  // "de": almost without exceptions
  ["ing", "de", "high", 5],
  ["heid", "de", "high", 6],
  ["iteit", "de", "high", 7],
  ["teit", "de", "high", 6],
  ["tie", "de", "high", 5],
  ["sie", "de", "high", 5],
  ["theek", "de", "high", 6],
  ["tuur", "de", "high", 6],
  ["ling", "de", "high", 6],
  ["nis", "de", "medium", 6],
  ["ij", "de", "medium", 5],
  ["erij", "de", "high", 6],
  ["eur", "de", "medium", 6],
  ["aar", "de", "medium", 5],
  ["ster", "de", "medium", 6],
  ["ist", "de", "medium", 5],
  ["age", "de", "medium", 6],
  ["ade", "de", "medium", 6],
  ["logie", "de", "high", 7],
  ["sis", "de", "medium", 5],
  ["ie", "de", "medium", 5],
  ["e", "de", "low", 4],
  // "het"
  ["ment", "het", "high", 6],
  ["isme", "het", "high", 6],
  ["asme", "het", "high", 6],
  ["gram", "het", "medium", 6],
  ["sel", "het", "medium", 6],
  ["ium", "het", "high", 5],
  ["eum", "het", "high", 5],
  ["um", "het", "medium", 5],
];

// A word that starts with "ge-" and is long enough is usually "het" (gebouw, gesprek, gevoel)
export const GE_PREFIX = { prefix: "ge", article: "het", confidence: "medium", minLength: 6 };

// Diminutive endings: always "het"
export const DIMINUTIVE_ENDINGS = ["etje", "tje", "pje", "kje", "je"];
