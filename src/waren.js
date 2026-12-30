/* ---------- Warenkatalog: id|Name|Symbol|Gruppe|Menge|Einheit|Richtwert in Cent ~ passt ~ passt nicht ----------
   Geprüft wird „Marke Name“ in Kleinbuchstaben, Umlaute als ae/oe/ue/ss. */
const GRUPPEN = {og: 'Obst & Gemüse', br: 'Brot & Frühstück', mi: 'Milch, Käse & Eier', fl: 'Fleisch & Fisch', vo: 'Vorrat', tk: 'Tiefkühl', sn: 'Süßes & Snacks', ge: 'Getränke', dr: 'Drogerie', ha: 'Haushalt', ti: 'Tier & Baby'};
const WAREN_ROH = `
banane|Bananen|🍌|og|1000|g|119 ~ bananen?\\b ~ chips|saft|milch|quetsch|trocken|schoko|brot|joghurt|smoothie|drink|gelee
apfel|Äpfel|🍎|og|1000|g|199 ~ aepfel|tafelaepfel|\\bapfel (rot|elstar|braeburn|jonagold|gala|pink) ~ saft|mus|chips|kuchen|ring|kompott|granat|strudel|tasche
birne|Birnen|🍐|og|1000|g|249 ~ (?:tafel|nashi)?-?birnen?\\b ~ dose|saft|abate|led |gluehb|getrocknet|halbe
orange|Orangen|🍊|og|2000|g|299 ~ orangen\\b ~ saft|nektar|marmelade|limo|schoko|kuchen|tee|drink|bluete|mandarin|tiramisu
mandarine|Mandarinen|🍊|og|750|g|199 ~ mandarinen|clementinen|satsumas ~ dose|konserve|saft|quark|joghurt|abgetropft
zitrone|Zitronen|🍋|og|500|g|129 ~ zitronen\\b ~ saft|limonade|tee|kuchen|reiniger|joghurt|gras|\\bduft|backmisch|rolle
trauben|Trauben|🍇|og|500|g|199 ~ (tafel|wein)?trauben\\b ~ saft|zucker|wein|schoko|rosinen|kern(?!los)
erdbeere|Erdbeeren|🍓|og|500|g|299 ~ erdbeeren\\b ~ joghurt|tiefk|konf|quark|schoko|getrock|gefriergetr|\\btk\\b|saft|frucht|mix|^k-classic erdbeeren$
heidelbeere|Heidelbeeren|🫐|og|300|g|279 ~ heidelbeeren|blaubeeren ~ joghurt|tiefk|konf|quark|saft|\\btk\\b|glas|gefrier|getrock|schoko|kultur-?joghurt
avocado|Avocado|🥑|og|1|st|99 ~ avocados?\\b ~ oel|creme|guac|dip|aufstrich|shampoo|maske|handcreme|topping|seife
kartoffel|Kartoffeln|🥔|og|2000|g|229 ~ (?:speise|bio-?|frueh)?-?kartoffeln\\b|drillinge ~ suess|chips|salat|puffer|brat|kloss|kroketten|suppe|sticks|ecken|gratin|puree|ofen|schael|stampf|rosmarin|fertig|wedges|air ?fryer
suesskartoffel|Süßkartoffeln|🍠|og|1000|g|199 ~ suesskartoffeln?\\b ~ pommes|chips|fries|suppe|puree
zwiebel|Zwiebeln|🧅|og|1000|g|129 ~ (?:gemuese|speise)?-?zwiebeln\\b ~ roest|ringe|brot|mett|suppe|silber|baguette|gewuerfelt|wurst|perl|blumen|granul|lauch|frueh
knoblauch|Knoblauch|🧄|og|200|g|149 ~ knoblauch\\b ~ brot|baguette|sauce|pulver|butter|granul|dip|wurst|oel|creme|kraeuter|pfeffer|oliven|garnelen|salz|gewuerz|presse
tomate|Tomaten|🍅|og|500|g|149 ~ (rispen|strauch|roma|cherry|datteln?|cocktail|mini|honig|snack|kirsch|fleisch|pflaumen|cherryrispen)?tomaten\\b ~ gehackt|getrocknet|passiert|geschaelt|stueckig|dose|suppe|mark|sauce|ketchup|ganze|mozz|saft|pesto|oel|kidney|feta|reis|creme|pulpo|thunfisch|hering|makrele|sardine|^k-classic tomaten$|mit kraeuter|mit basilikum|italienische tomaten|stueck|gehackt|geschaelt
gurke|Salatgurke|🥒|og|1|st|69 ~ (salat|bio-|schlangen|mini)gurken?\\b|^gurken?\\b ~ gewuerz|glas|essig|senf|cornichon|gewuerzgurken|snack|salz|relish|eingelegt|maske|topf
paprika|Paprika|🫑|og|500|g|179 ~ paprika( mix| rot| spitz|mix| tricolore|, )|^(gemuese|spitz|rote |bio )?paprika$|spitzpaprika|gemuesepaprika|paprikaschoten ~ chips|pulver|gewuerz|sauce|edelsuess|creme|gefuellt|dip|frischkaese|salami|wurst|streifen|flips|geroestet|gegrillt|nuss
moehre|Möhren|🥕|og|1000|g|99 ~ (speise|bio-?|bund|snack)?(moehren|karotten)\\b ~ saft|erbsen|salat|dose|brei|kuchen|suppe|glas|puree|brot
salat|Kopfsalat / Eisberg|🥬|og|1|st|99 ~ eisbergsalat|kopfsalat|romana ?(salat|herzen)|mini-?romana|salatherzen ~ dressing|mix|geschnitten
brokkoli|Brokkoli|🥦|og|500|g|129 ~ (?:stangen)?brok?koli\\b|broccoli ~ tiefk|\\btk\\b|suppe|rahm|auflauf|nugget|gefroren|gemuesemix|roeschen
zucchini|Zucchini|🥒|og|500|g|119 ~ zucchini\\b ~ gegrillt|puffer|antipasti|nudeln|suppe
champignon|Champignons|🍄|og|400|g|169 ~ (?:kultur-?)?champignons?\\b ~ dose|glas|rahm|konserve|geschnitten|suppe|sauce|gefuellt|scheiben|abgetropft|\\btk\\b|backteig|pizza|1\\. wahl
ingwer|Ingwer|🫚|og|250|g|99 ~ ^(bio |speise)?-?ingwer$ ~ tee|shot|saft|keks
toast|Toastbrot|🍞|br|500|g|79 ~ (butter|vollkorn|weizen|american|super|sandwich|mehrkorn|dreikorn|golden|buttermilch)[ -]?toast|toastbrot|^toast\\b ~ kaese|schmelz|toaster|broetchen|schinken|hawaii|geschmack
brot|Brot (geschnitten)|🍞|br|500|g|129 ~ (misch|vollkorn|roggen|bauern|mehrkorn|korn|dinkel|krusten|schwarz|land|sonnenblumen|kuerbiskern|weizen|saaten|haus)[a-z-]*brot\\b|pumpernickel ~ knaecke|back|aufstrich|abend|broetchen|toast|messer|mischung|chips|butter|eiweiss|protein|haehnchen|sandwich|nuss|huhn
broetchen|Brötchen zum Aufbacken|🥖|br|450|g|79 ~ (aufback|weizen|baguette|bauern|mehrkorn|roggen|laugen|ofen|krusten|kaiser|sonntags|knack|frische)[ a-z-]*(broetchen|semmeln|brezeln) ~ milch|burger|mett|hot|rosinen|schoko|frikadelle|toast
nudeln|Nudeln|🍝|vo|500|g|79 ~ spaghetti\\b|penne\\b|fusilli|\\bnudeln\\b|farfalle|spirelli|rigatoni|makkaroni|bandnudeln|\\bpasta\\b ~ sauce|gericht|bolognese|carbonara|instant|sugo|salat|auflauf|mac|suppe|pfanne|snack|asia|mie|gefuellt|linsen|kichererbsen|reis|cup|frisch|pesto|gericht|\\bmit\\b|glasnudel|tiefk|schoko|konjak|gebraten|zucchini|creme|\\bin\\b|geschirr|topf|teller|speisezeit|portionen|tomatensauce
spaghetti|Spaghetti|🍝|vo|500|g|79 ~ spaghetti(?:ni)?\\b|spagetti\\b ~ sauce|sosse|gericht|eis\\b|eis-|fix|bolognese|haribo|balla|\\bmit\\b|miracoli|protein|carbonara|vollkorn|sugo|speisezeit|snack|instant|konjak|pizza|suppe
reis|Reis|🍚|vo|1000|g|149 ~ (langkorn|basmati|parboiled|spitzen|jasmin|risotto|natur|duft|sushi|kochbeutel|milch)[ -]?reis\\b|^reis\\b ~ milchreis mit|dessert|waffel|gericht|fertig|drink|express|topping|minute|becher|vanille|zimt|schoko|muellermilch|kokos|pfanne|express|snack|milchreis|suppe|guten appetit
mehl|Weizenmehl|🌾|vo|1000|g|59 ~ weizenmehl|^mehl\\b ~ vollkorn|mandel|kokos|panier|tortilla
zucker|Zucker|🍚|vo|1000|g|89 ~ (raffinade|fein|kristall|weiss|ruebe?n|haushalts)[ a-z-]*zucker|^zucker\\b ~ puder|vanill|gelier|braun|wuerfel|ohne|rohr|watte|kokos|trauben|hagel|frei|reduziert|ersatz|\\brohr
salz|Salz|🧂|vo|500|g|29 ~ (jod|speise|tafel|meer|stein|siede)[ a-z-]*salz\\b|geschirr ~ brezel|butter|stange|spuelm|regenerier|karamell|erdnu|cracker|maschinen|chips|gebaeck|nuss|kern|mandel|bad|auftau|streu|waffel
haferflocken|Haferflocken|🥣|br|500|g|69 ~ haferflocken ~ keks|schoko|riegel|drink|brot
muesli|Müsli|🥣|br|750|g|229 ~ muesli ~ riegel|joghurt|schale|drink|fries|erdnuss
cornflakes|Cornflakes|🥣|br|500|g|149 ~ corn ?flakes ~ schoko|riegel|panier
marmelade|Marmelade|🍓|br|450|g|149 ~ konfituere|marmelade|fruchtaufstrich ~ glas leer|gelierzucker|kuchen
nusscreme|Nuss-Nougat-Creme|🍫|br|400|g|199 ~ nuss-? ?nougat|nutella|nusspli|haselnuss-?creme|schokocreme ~ eis|riegel|waffel|b ready|biscuit|keks|croissant|kugel|praline|tafel|protein|marzipan|gebaeck|muffin|pudding|berliner|\\bgo\\b|ei\\b|hoernchen
honig|Honig|🍯|br|500|g|349 ~ honig\\b ~ melone|tomate|senf|muesli|nuss|bonbon|lebkuchen|tee|drink|whisk|shampoo|brust|duft|huhn|marinade|bbq|dusch|likoer|creme|wein|salz|milch|tortell|cornichon|quitte|hafer
oel|Speiseöl|🫒|vo|1000|ml|159 ~ (sonnenblumen|raps|speise|pflanzen|brat)oel ~ kern|creme|thunfisch|makrele|spray|\\bin\\b|tomaten|sardine
olivenoel|Olivenöl|🫒|vo|750|ml|599 ~ olivenoel ~ \\bin\\b|\\bmit\\b|thunfisch|seife|creme|sardine|antipasti|chips|dusch|shampoo|cracker|margarine|butter|streich|(raps|sonne) & oliven
essig|Essig|🍶|vo|750|ml|79 ~ (tafel|reis|delikatess|altmeister|weinbrand|apfel|branntwein|kraeuter|weisswein|rotwein)[ -]?essig ~ reiniger|essenz|chips|gurk|creme|zwiebel
tomatenmark|Tomatenmark|🥫|vo|200|g|69 ~ tomatenmark ~ 
tomatendose|Tomaten (Dose/passiert)|🥫|vo|400|g|49 ~ (gehackte|passierte|geschaelte|stueckige|ganze)[ a-z-]*tomaten|passata|tomaten (gehackt|passiert|stueckig|geschaelt) ~ sugo|sauce|getrocknet
kidney|Kidneybohnen|🫘|vo|255|g|69 ~ (rote )?kidney[ -]?bohnen ~ chili|salat|eintopf
mais|Mais (Dose)|🌽|vo|300|g|69 ~ gemuesemais|zuckermais|goldmais|sonnenmais|mais\\b ~ chips|waffel|flips|kolben|snack|popcorn|kidney|griess|staerke|tortilla|mehl|thunfisch|salat|nachos|gebaeck|cracker|frisch|baby|knabber|brot|taco|gebaeck|mix
thunfisch|Thunfisch (Dose)|🐟|vo|195|g|109 ~ thunfisch\\b ~ pizza|salat|steak|creme|katze|wrap|sushi|tatar|aufstrich|snack|brotaufstrich|pasta|\\btk\\b|kaese|sandwich|baguette|felix|whiskas|vegan|dip|\\btopic|gigante|bowl
ketchup|Ketchup|🍅|vo|500|ml|149 ~ (?:tomaten|curry|gewuerz|kinder|bio)?-?ketchup|tomatenket(?:ch)?\\b ~ chips|snack|flips
mayo|Mayonnaise|🥚|vo|500|ml|179 ~ mayonnaise|\\bmayo\\b ~ salat|thunfisch|chips|hering
senf|Senf|🌭|vo|200|ml|59 ~ senf\\b ~ gurk|hering|sauce|dressing|rouladen|honig|eier|kruste|braten|filet|brezel|cracker|matjes|frikadelle|steak|ei\\b
bruehe|Gemüsebrühe|🍲|vo|120|g|129 ~ bruehe\\b|bouillon ~ fertig|suppentopf|wurst|bohne
milch|Milch|🥛|mi|1000|ml|99 ~ (voll|h-|weide|frische|haltbare|fettarme|alpen|land|heu|frisch|bio-?|protein)[ a-z0-9,%-]*milch\\b|^milch\\b ~ butter|kokos|mandel|hafer|soja|reis|schoko|kondens|dose|laktosefrei|kakao|schnitte|pulver|kaffee|joghurt|kefir|dessert|creme|getraenk|shake|eis|ziege|schaf|bonbon|koerper|kaese|mozzarella|sauer|dick|banane|erdbeer|quark|likoer|butterkeks|vanille|brot|condensed|tafel|sahne|lotion|reinigung|muellermilch|geschmack|broetchen
hafermilch|Haferdrink|🌾|mi|1000|ml|99 ~ hafer[ -]?(drink|milch) ~ barista|kakao|schoko|vanille|banane
butter|Butter|🧈|mi|250|g|149 ~ (marken|suessrahm|sauerrahm|weide|irische|mild|deutsche)[a-z -]*butter\\b|^butter\\b|kerrygold (original|butter|ungesalzen) ~ keks|milch|kraeuter|toast|erdnuss|gebaeck|croissant|hoernchen|koerper|streichzart|mit rapsoel|brezel|schmalz|spekulatius|mandel|nuss|kuchen|koch|back|zubereitung|geschmack|stollen|bohnen|butterkaese|chicken|laktosefrei|blaetterteig|body|gipfel|spritz
margarine|Margarine|🧈|mi|500|g|119 ~ margarine|\\brama\\b|lätta|laetta|becel|sanella ~ cremefine|kochcreme|culinaire
eier|Eier (10 Stück)|🥚|mi|10|st|199 ~ \\beier\\b|(freiland|bio-?|bodenhaltungs?|huehner|frische)-?eier ~ likoer|nudeln|salat|schoko|ostern|spaetzle|gefuellt|gekocht|bunt|farbe|kocher|ueberrasch|pfann|waffel|stich|hering|senf|wachtel
joghurt|Joghurt Natur|🥣|mi|500|g|79 ~ (natur-?|griechischer |fettarmer |cremiger |milder |sahne)[ a-z]*joghurt|joghurt (natur|mild|pur|griechischer)|naturjoghurt ~ frucht|erdbeer|drink|honig|vanille|dressing|schoko|muesli|dip|kirsch|pfirsich|hafer|soja|kokos|tzatziki|eis|protein|gums|pflanz|vegan|sahne
fruchtjoghurt|Fruchtjoghurt|🍓|mi|500|g|99 ~ (frucht|erdbeer|kirsch|vanille|pfirsich|sahne|rahm)[ a-z-]*joghurt|joghurt[ a-z]* (erdbeer|frucht|kirsch|vanille|pfirsich|himbeer)|almighurt ~ fruchtzwerge|drink|eis|riegel|schoko|gums|muesli|getrocknet|natur|bonbon|tafel|soja
quark|Quark|🥣|mi|500|g|119 ~ (speise|mager)?quark\\b ~ baellchen|kuchen|dessert|kraeuter|erdbeer|frucht|creme|stollen|tasche|vanille|protein|broetchen|mit |strudel|himbeer|keul|ini
sahne|Schlagsahne|🥛|mi|200|g|89 ~ (schlag|frische )-?sahne|^sahne\\b|schlagsahne ~ kefir|meerrettich|yoghurt|sprueh|joghurt|likoer|torte|sauce|hering|steif|kaese|festiger|pudding|bonbon|vegan|kaffee|geschnetz|vollmilch|eis
schmand|Schmand / Crème fraîche|🥣|mi|200|g|69 ~ schmand|creme fraiche|saure sahne ~ kuchen|kraeuter|flamm|chips
frischkaese|Frischkäse|🧀|mi|200|g|109 ~ frischkaese|philadelphia|miree ~ torte|gefuellt|ravioli|brot|taler|dip|milka|vegan|koernig
kaese|Käse in Scheiben|🧀|mi|250|g|189 ~ (gouda|emmentaler|edamer|butterkaese|tilsiter|maasdamer|leerdammer)|schnittkaese|kaesescheiben|kaeseaufschnitt ~ gerieben|reibe|streukaese|salami|vegan|sandwich|toast|snack|cracker|wuerfel|schmelz|pizza|stueck|ziege|chips|schaf|wurst|burger|gebaeck|stange|panier|baellchen|gebrieben|violife
reibekaese|Geriebener Käse|🧀|mi|200|g|169 ~ gerieben(er|e|)\\b.*|reibekaese|streukaese|pizzakaese|kaese gerieben ~ parmes|padano|grana|hartkaese|vegan|apfel|kartoffel|mandel|nuss|pecorino|zitrone|knoblauch|meerrettich
mozzarella|Mozzarella|🧀|mi|125|g|79 ~ mozzarella ~ gerieben|sticks|pizza|panini|tomaten|baguette|gefuellt|snack|tortelloni|gnocchi|vegan|burger|schnitzel|salat|teig|buffel|bueffel|di bufala|flammk|streif|ravioli
feta|Feta / Hirtenkäse|🧀|mi|200|g|149 ~ \\bfeta\\b|hirtenkaese|salakis|patros ~ creme|oliven|gefuellt|gewuerfelt|dip|wuerfel|tasche|vegan|\\bmit\\b|spinat|burek|pide|salat|krainer
hack|Hackfleisch|🥩|fl|500|g|449 ~ hackfleisch|rinderhack|schweinehack|\\bhack\\b ~ vegan|vegetar|like|sauce|baellchen|gewuerz|topf|(?<!zum )braten|pflanz|soja|erbsen|wurzer|steak|puten|veg|suppe|nudel|kohlroulade|someat|sofine
haehnchen|Hähnchenbrust|🍗|fl|600|g|599 ~ haehnchen-?(brust|innen)[ a-z-]*|haehnchenbrustfilet ~ aufschnitt|hauchzart|wurst|nugget|geraeuch|gebrat|gegart|in scheiben|salat|snack|paniert|schnitzel|curry|minuten|gewuerz|streifen gebr|hauch|spiess|gefuellt|\\bbrustscheiben|delikatess|vegan|trocken|pfanne|wrap|baguette|sandwich|rustipani|toasty|dino|intermezzo|aspik|roulade
lachs|Lachsfilet|🐟|fl|250|g|499 ~ lachsfilets?\\b|lachs-?(filet|portion) ~ geraeuchert|raeucher|kasseler|schinken|burger|katze|sahne|creme|spinat|pfanne|wuerfel|gratin|blaetterteig|stremel|graved|alaska|pastete|salat|seelachs
fischstaebchen|Fischstäbchen|🐟|tk|450|g|249 ~ fischstaebchen ~ vegan|vegetar|burger
salami|Salami|🥓|fl|200|g|189 ~ salami\\b ~ pizza|baguette|snack|vegan|piccolini|sticks|mini|kaese|flammk|vegetar|panini|brot|cabanossi|croissant|stange|chips|taler|bifi|steinofen|mühlen|sandwich|style|wheaty|aufschnitt|intermezzo|big city|rustipani
schinken|Kochschinken|🥓|fl|200|g|199 ~ (koch|hinter|form|delikatess|vorder|saftig)[ a-z-]*schinken\\b ~ nudel|pizza|baguette|wuerfel|wurst|vegan|toast|roh|vegetar|schwarzw|salat|kaese|croissant|kruste|schinkenbraten|bierschinken
speck|Speckwürfel|🥓|fl|250|g|199 ~ speck-?wuerfel|schinken-?wuerfel|bacon-?wuerfel|baconwuerfel ~ vegan|vegetar
wuerstchen|Wiener Würstchen|🌭|fl|400|g|299 ~ wiener\\b|wuerstchen|bockwurst|frankfurter ~ vegan|vegetar|schlafrock|kranz|kaffee|walzer|snack|dose|glas|mini|kaese|hund|kartoffel|katze|eintopf|suppe|boden|sauce|schnitzel|gruene|salat
pommes|Pommes|🍟|tk|1000|g|229 ~ pommes|backofen ?frites ~ suess|chips|sauce|snack|gewuerz|salz|dino|flips|sticks|gemuese|schneider
pizza|Tiefkühlpizza|🍕|tk|350|g|249 ~ (steinofen|holzofen|ristorante|stein|salami|tk|tradizionale|die ofenfrische|unsere natur|big city|margherita|speciale|mozzarella)[ a-z-]*pizza|pizza (salami|margherita|speciale|mozzarella|tonno|hawaii|prosciutto|funghi|spinaci|thunfisch|verdura|4|vier|diavolo)|dr\\.? oetker (ristorante|die ofenfrische|tradizionale)|wagner (big|steinofen|original|die backfrische) ~ teig|snack|broetchen|sauce|gewuerz|baguette|flammk|kaese\\b|schneider|mini|piccolini|chips|stein$|cracker|schnecke|dog|cup|kuchen|tasche|suppe
spinat|Rahmspinat|🥬|tk|450|g|139 ~ (rahm|blatt)?-?spinat\\b ~ gnocchi|tortell|pizza|lachs|tasche|baby|ravioli|feta|ricotta|schupf|lasagne|maultasche|burek|quiche|kaese|pide|borek|nugget|pelmeni
tkgemuese|Buttergemüse / Gemüsemix|🥦|tk|750|g|199 ~ (butter|pfannen|kaiser|suppen|sommer|wok|asia|rahm)[ -]?gemuese|gemuese-?(mix|pfanne|mischung) ~ maultasche|chips|konserve|reis|haehnchen|glas|dose|frites|snack|bruehe|gyoza
eis|Eis (Becher)|🍨|tk|900|ml|299 ~ (vanille|schoko|erdbeer|sahne|familien|eis|cremissimo)[ a-z-]*eis\\b|eiscreme|cremissimo|landliebe eis ~ kaffee|tee|maschine|wuerfel|reis\\b|waffel|schokolinsen|preis|hoernchen|konfekt|stiel|riegel|bergsalat|mix|likoer|weiss|sandwich|protein
schokolade|Schokolade (Tafel)|🍫|sn|100|g|129 ~ schokolade\\b|\\bmilka\\b|ritter sport|tafelschokolade|alpenmilch ~ heiss|trink|keks|eis|pudding|riegel|kuchen|likoer|drink|pralin|getraenk|osterh|weihn|figur|mousse|dragee|banane|croissant|creme|zarte momente|nuss-|kugel|broetchen|waffel|mandeln|loeffel|snack|nikol|brezel|kakao|herzen|linsen|joghurt|dessert|cookie|philadelphia|adventsk|dose|bonbon|lebkuch|muffin|fondue|wuerfel|kuvert|block|back|toffee|spritz|muellermilch|milbona alpenmilch|mandelhoern|brownie|sticks|eszet|\\bvla\\b|woelkchen|porridge|kuesschen
chips|Chips|🥔|sn|150|g|129 ~ (?:kartoffel-?)?chips\\b|chipsfrisch|crunchips|pringles|stapelchips ~ gemuese|tortilla|linsen|banane|kokos|nacho|protein|mais|apfel|cookie|schoko|lauch|kichererb|brot|holz|fish|raeucher|salsa|pita|shrimps|krabben|tomatenchips|poppadom|raffinierte|rote bete|choclait|choco
kekse|Kekse|🍪|sn|300|g|149 ~ \\bkekse?\\b|butterkeks|cookies|leibniz|prinzenrolle|doppelkeks ~ eis|teig|riegel|hund|dose$|glueck|backmisch|ausstech|katze|baby|protein|crunch|creme$|cookie dough|aufstrich|creme|joghurt|muesli
gummi|Fruchtgummi|🍬|sn|200|g|99 ~ fruchtgummis?|haribo|gummibaer|katjes|trolli|weingummi ~ vitamin|handsch|hustenb|calcium|brezel
nuesse|Erdnüsse / Nüsse|🥜|sn|200|g|149 ~ erdnuesse|erdnuss-?kerne|nussmix|nuss-? ?mix|cashew(kerne|s)\\b|studentenfutter ~ schoko|flips|creme|butter|riegel|eis|mus|nougat|drink|keks|locken|wasabi|dragee|sauce|m&m
wasser|Mineralwasser (6 × 1,5 l)|💧|ge|9000|ml|174 ~ mineralwasser|sprudel\\b|(stilles|medium|classic|natuerliches)[ a-z]* ?(mineral)?wasser ~ \\+|mit geschmack|zitrone|koch|badezusatz|flavou?r|aroma|himbeere|spender|sprudler|apfel|gurke
cola|Cola|🥤|ge|1500|ml|139 ~ \\bcola\\b|coca-? ?cola|\\bpepsi\\b ~ gummi|schnaps|bonbon|kracher|whisk|rum\\b|mix$|flaschen haribo|eis|fanta oder$|dose haribo|jack|lutsch|sirup|vodka|korn
limo|Limonade|🥤|ge|1500|ml|89 ~ limonade|\\bfanta\\b|\\bsprite\\b|orangenlimo|zitronenlimo ~ schwip|gummi|sirup|cola|bonbon|eis|tonic|gin|wodka|vodka|bier
apfelsaft|Apfelsaft|🧃|ge|1000|ml|129 ~ apfelsaft ~ schorle|essig|kirsch|punsch|gelee
osaft|Orangensaft|🧃|ge|1000|ml|199 ~ orangensaft|orangen-?direktsaft ~ nektar|limo|sirup|sekt|campari|multi
eistee|Eistee|🧊|ge|1500|ml|119 ~ eistee|ice ?tea ~ pulver|gummi|likoer|vodka|long island|granulat|sirup
energy|Energydrink|⚡|ge|250|ml|89 ~ energy ?-?drink|red bull|\\bmonster\\b|rockstar energy ~ gel|riegel|gummi|pulver|shot|vodka|capri
kaffee|Kaffee (gemahlen)|☕|ge|500|g|599 ~ (filter|roest|crema|gemahlener|bohnen|melitta|jacobs|dallmayr|tchibo|eduscho)[ a-z-]*(kaffee|kroenung|prodomo|bohnen|auslese|crema)\\b|kaffee gemahlen ~ ganze bohnen|kaffeebohnen|caffe crema|pads?\\b|kapsel|loeslich|instant|weisser|becher|tasse|drink|milch|likoer|eis|maschine|latte|cappuccino|kaffeefilter|tabs|filtertuet|creamer|getraenk|muehle|classic mild 3|schoko|bueffel|sahne|3in1|2in1|gold
tee|Tee|🍵|ge|40|g|99 ~ (kraeuter|pfefferminz|fruechte|schwarz|gruen|kamillen|fenchel|rooibos|ingwer|earl)[ a-z-]*tee\\b|teebeutel ~ eistee|ei\\b|licht|tasse|drink|kanne|glas|likoer|kombucha|pulver
bier|Bier (Kasten 20 × 0,5 l)|🍺|ge|10000|ml|1299 ~ \\bpils(e?ner)?\\b|\\bbier\\b|export\\b|\\bhelles\\b|weissbier|krombacher|bitburger|veltins|warsteiner|becks|hasseroeder|radeberger|paulaner|oettinger ~ teig|schinken|wurst|brot|glas|gulasch|shampoo|cola|alkoholfrei|radler|limo|kaese|senf|knacker|spezi|bierfass|\\bmalz\\b|eistee
wein|Wein|🍷|ge|750|ml|299 ~ (rot|weiss|rose)-?wein\\b|merlot|riesling|grauburgunder|dornfelder|chardonnay|primitivo|tempranillo ~ gluehwein|essig|gummi|sauce|hefe|alkoholfrei|schorle|weinpaket|rinder|creme|braten|glas|gulasch|kaese|sekt|frizz|sauerkraut|salami|hering|sprizz|entrecote
klopapier|Toilettenpapier|🧻|dr|10|st|395 ~ toilettenpapier|klopapier|toilettentissue ~ feucht|halter|staender|reiniger
kuechenrolle|Küchenrolle|🧻|ha|4|st|249 ~ kuechenrollen?|kuechentuecher|haushaltsrolle|zewa wisch ~ halter|staender|alu
taschentuch|Taschentücher|🤧|dr|30|st|199 ~ taschentuecher|\\btempo\\b ~ box|feucht|toilett|kuechen|kosmetik
zahnpasta|Zahnpasta|🪥|dr|125|ml|99 ~ zahn(pasta|creme|gel) ~ buerste|spuel|kinder|prothes|haft|junior|dose
duschgel|Duschgel|🚿|dr|300|ml|99 ~ dusch(gel|e|bad|creme)?\\b|cremedusch|duschgel ~ vorhang|kopf|gutschein|schaumbad|matte|stange|abzieher|korb|haube|kabine|armatur|haltegriff|schlauch|system|hocker|regal|tuch
shampoo|Shampoo|🧴|dr|300|ml|129 ~ shampoo\\b ~ trocken|hund|auto|teppich|baby|katze|tier|festes
seife|Handseife|🧼|dr|500|ml|99 ~ (fluessig|hand|creme)-?seife|handwasch ~ spender|nachfuellbeutel gross|no-?touch|buerste
deo|Deo|🧴|dr|150|ml|149 ~ \\bdeo\\b|deodorant|deospray|antitranspirant ~ stein|wc|raum|schuh|duschgel
waschmittel|Waschmittel|🧺|ha|20|st|399 ~ (voll|color|fein|fluessig|universal|bunt)?waschmittel|waschpulver|\\bpersil\\b|\\bariel\\b|\\bspee\\b|\\blenor\\b.*wasch|weisser riese|waschgel ~ hygiene|tablett reini|weichsp|entfaerb|maschinen|wollwasch|duftperl|hand$|waschgel
spuelmittel|Spülmittel|🧽|ha|500|ml|89 ~ spuelmittel|\\bpril\\b|\\bfairy\\b|handspuel ~ tabs|maschinen|klarspuel|caps|all in|platinum|geschirrreiniger|salz|platin|power
spueltabs|Spülmaschinentabs|🧽|ha|40|st|349 ~ (geschirr|spuel|maschinen)[ a-z-]*(tabs|caps)|\\bsomat\\b|finish (quantum|ultimate|power|all) ~ tabs all in|pfleger|klarspuel|salz|deo|reiniger ?gel|wasch|fairy konzentrat|maschinenreiniger(?! tabs)
muellbeutel|Müllbeutel|🗑️|ha|20|st|129 ~ muellbeutel|muellsaecke|abfallbeutel ~ kosmetik|bio-?muell|hund|eimer
putzmittel|Allzweckreiniger|🧽|ha|1000|ml|129 ~ (allzweck|universal|neutral|haushalts)[ -]?reiniger|\\bajax\\b|meister proper|der general ~ tuecher|glas|bad|wc|teppich|backofen|schwamm|pistole
windeln|Windeln|👶|ti|40|st|599 ~ windeln?\\b|pampers|babydream ~ feucht|eimer|schwimm|unterlagen|beutel|wipes|inkontinenz
feuchttuch|Feuchttücher (Baby)|👶|ti|80|st|99 ~ (baby-?)?feuchttuecher|baby-?(?:pflege)?tuecher ~ toilett|boden|allzweck|moebel|brillen|kosmetik|glas|hygiene|bildschirm|swiffer
katzenfutter|Katzenfutter nass|🐱|ti|1200|g|349 ~ katzen-?(futter|nahrung|nass)|whiskas|\\bfelix\\b|\\bsheba\\b|kitekat|\\bcat\\b.*(nass|futter|gelee) ~ trocken|snack|streu|milch|sticks|crunch|dreamies|temptations|kissen|fiitz|broet|knabbermix|felix solis
hundefutter|Hundefutter|🐶|ti|800|g|149 ~ hunde-?(futter|nahrung|nass)|pedigree|\\bcesar\\b|frolic|\\brinti\\b ~ snack|kau|stick|dentastix|leckerli|bett|salat|dressing|matte|biskuit|trocken|spielzeug
proteinbrot|Eiweißbrot (Proteinbrot)|🍞|br|500|g|199 ~ (protein|eiweiss|low.?carb)[a-z -]*brot\\b ~ aufstrich|knaecke|chips|backmisch
vollkornbrot|Vollkornbrot|🍞|br|500|g|129 ~ (weizen|roggen|dinkel|bio-?)*(vollkorn|mehrkorn|saaten|koerner|schwarz)[a-z-]*(brot|schnitten)\\b|pumpernickel|das rustikale saaten ~ knaecke|aufstrich|chips|toast|protein|eiweiss|nuss|backmisch
knaeckebrot|Knäckebrot|🍘|br|250|g|129 ~ knaecke ~ protein
wraps|Wraps|🌯|br|400|g|159 ~ (weizen|vollkorn|protein|tortilla|mais)[ -]*wraps?\\b|^wraps?\\b ~ haehnchen|teriyaki|falafel|chips|huhn|chicken
croissant|Croissants|🥐|br|200|g|129 ~ (butter-?)?croissants?\\b ~ toast|milky|fruehstueck|schinken|meine backwelt
erdnussbutter|Erdnussbutter|🥜|br|350|g|179 ~ erdnuss-?(creme|butter|mus)\\b|peanut ?butter ~ keks|riegel|\\beis\\b|schoko
skyr|Skyr|🥛|mi|500|g|129 ~ skyr\\b ~ drink|frucht|erdbeer|vanille|energy|beere|holunder|kirsch|mango|riegel
huettenkaese|Körniger Frischkäse|🧀|mi|200|g|119 ~ (bio-?)?koerniger frischkaese|huettenkaese|cottage ~ brot
halloumi|Halloumi / Grillkäse|🧀|mi|200|g|229 ~ hal+oumi|grillkaese ~ burger|pfanne
parmesan|Parmesan|🧀|mi|200|g|399 ~ parmigiano|parmesan\\b|grana padano ~ mayo|sauce|pizza|chips|pasta|ravioli|dressing|crema
pudding|Pudding|🍮|mi|200|g|59 ~ (sahne|schoko|vanille)?-?pudding\\b ~ pulver|protein|reis|trifft|wackel|griess|dessert-|schokolinsen|marshm|keks|pistach|topping|smarties
proteinpudding|Proteinpudding|🍮|mi|200|g|89 ~ protein[a-z -]*pudding|pudding[a-z -]*protein ~ pulver
sojamilch|Sojadrink|🥛|mi|1000|ml|99 ~ soja[ -]?(drink|milch) ~ schoko|vanille
mandelmilch|Mandeldrink|🥛|mi|1000|ml|149 ~ mandel[ -]?(drink|milch) ~ gebrannt|schoko
raeucherlachs|Räucherlachs|🐟|fl|200|g|449 ~ raeucherlachs|stremel-?lachs|lachs[ ,]+geraeuchert ~ salat|aufstrich|pizza|frischk|wrap
pute|Putenbrust|🍗|fl|500|g|699 ~ puten-?(brustfilet|brust|schnitzel|minifilet)\\b ~ finesse|aufschnitt|wiener|koch|gebraten|spezialit|wurst
leberwurst|Leberwurst|🥓|fl|200|g|129 ~ (hausmacher wurst|(land|sahne|kalbs|haehnchen|bio-?)*leberwurst) ~ vegan|vegetar|blutwurst
bratwurst|Bratwurst|🌭|fl|400|g|279 ~ (rost|schweine-?|bio-?|grobe |nuernberger )*(rost)?bratwu(e)?rste?\\b ~ vegan|vegetar|brat-?set
tofu|Tofu|🧊|vo|200|g|119 ~ (bio-?)?tofu\\b ~ burrito|wurst|bowl|gyoza
hummus|Hummus|🥣|vo|200|g|89 ~ hummus\\b ~ wrap|falafel|chips
blumenkohl|Blumenkohl|🥦|og|1000|g|199 ~ blumenkohl\\b ~ suppe|sortiment|br[oc]+oli|gemuese|protein
aubergine|Auberginen|🍆|og|300|g|99 ~ auberginen?\\b ~ sauce|pasta|creme|eingelegt|tomat
feldsalat|Feldsalat|🥬|og|100|g|149 ~ feldsalat ~ mischung
rucola|Rucola|🥬|og|125|g|99 ~ rucola(salat)?\\b ~ pizza
couscous|Couscous|🍚|vo|500|g|129 ~ cous ?cous\\b ~ salat|thunf
linsen|Linsen (trocken)|🫘|vo|500|g|149 ~ (rote |berg|teller|beluga|braune |gruene )*linsen\\b ~ chips|eintopf|suppe|schoko|salat|curry|haehn|pasta|nudel
kichererbsen|Kichererbsen|🫘|vo|280|g|99 ~ kichererbsen\\b ~ chips|fusilli|brot|curry|waffel|pasta|snack
pesto|Pesto|🌿|vo|190|g|99 ~ pesto\\b ~ pizza|frisch|almette|sauce|dip|nudel|salami|kaese|chicken|gnocchi
pfeffer|Pfeffer|🧂|vo|50|g|89 ~ (schwarzer |weisser |bunter )pfeffer\\b|pfeffer (gemahlen|ganz)|pfeffermuehle ~ salami|wurst|filet|steak|aufschnitt
backpulver|Backpulver|🧁|vo|150|g|59 ~ backpulver ~ reiniger
hefe|Hefe|🧁|vo|42|g|49 ~ (trocken(back)?|frisch(back)?|back)hefe|backzutaten, hefe|^hefe\\b|frische hefe ~ weiss|bier|kloess|flocken|extrakt
rapsoel|Rapsöl|🫒|vo|1000|ml|169 ~ (bio |kaltgepresstes )?rapsoel\\b|pflanzenoel aus raps ~ remoulade|mayo|butter|streich|\\bin\\b|\\bmit\\b
sonnenblumenoel|Sonnenblumenöl|🫒|vo|1000|ml|169 ~ sonnenblumenoel\\b ~ \\bin\\b|\\bmit\\b|tomaten|thunf
basmatireis|Basmatireis|🍚|vo|1000|g|299 ~ basmati ~ express|gericht|fertig|minute|becher
colazero|Cola Zero|🥤|ge|1500|ml|139 ~ (coca-? ?cola|pepsi|\\bcola)[ a-z/-]*(zero|light|ohne zucker) ~ whisk|jim beam|jack|rum\\b|vodka|fanta
baguette|Baguette|🥖|br|250|g|79 ~ baguettes?\\b ~ kraeuter|bistro|salami|pizza|knoblauch|butter|schinken|belegt|broetchen|thunf|tomate|champignon|salami
puderzucker|Puderzucker|🍚|vo|250|g|49 ~ puderzucker ~ mit
mandeln|Mandeln|🥜|sn|200|g|229 ~ (?:mandeln|mandelkerne|snackmandeln)\\b ~ oliven|honig|schoko|gebrannt|gemahlen|gehackt|gehobelt|gestift|keks|gesalzen|granola
proteinriegel|Proteinriegel|🍫|sn|45|g|119 ~ protein[ -]?(riegel|bars?)\\b ~ pulver
kaffeebohnen|Kaffeebohnen|☕|ge|1000|g|999 ~ kaffeebohnen|barista kaffee|caffe crema|ganze bohnen ~ kapsel|pads|schoko|becher
kaffeekapseln|Kaffeekapseln|☕|ge|104|g|399 ~ kaffee-?kapseln ~ halter
kaffeepads|Kaffeepads|☕|ge|140|g|239 ~ kaffee-?pads|senseo ~ halter|maschine
weichspueler|Weichspüler|🧺|ha|1000|ml|149 ~ weichspueler ~ ohne|waschmittel
backpapier|Backpapier|📜|ha|30|st|99 ~ backpapier ~ (?!)
alufolie|Alufolie|📜|ha|1|st|249 ~ alu(minium)?-?folie ~ (?!)
frischhaltefolie|Frischhaltefolie|📜|ha|1|st|99 ~ frischhaltefolie ~ (?!)
rasierer|Rasierer|🪒|dr|1|st|399 ~ (herren|damen|einweg)[ -]?rasierer ~ haarschneider|elektr
binden|Binden|🩹|dr|32|st|299 ~ (damen|ultra )?-?binden\\b ~ slip|wund|mull
tampons|Tampons|🩹|dr|32|st|275 ~ tampons?\\b ~ (?!)
slipeinlagen|Slipeinlagen|🩹|dr|50|st|249 ~ (hygiene-)?slipeinlagen ~ (?!)
katzenstreu|Katzenstreu|🐱|ti|6000|ml|395 ~ ultra-streu|katzenstreu ~ schaufel
batterien|Batterien (AA)|🔋|ha|8|st|299 ~ (alkaline|mignon|micro|duracell|varta|activ energy)[ a-z,0-9-]*batterien?\\b|batterien? (aa|aaa|mignon|micro)\\b ~ weco|comet|feuerwerk|knopfzell|wiederaufl|akku
kiwi|Kiwis|🥝|og|500|g|299 ~ kiwis?\\b ~ quetsch
ananas|Ananas|🍍|og|1|st|199 ~ ananas\\b ~ beutel|salat|ighurt|stuecke|scheiben|in saft|ringe|getrocknet
mango|Mango|🥭|og|1|st|149 ~ mangos?\\b ~ ighurt|chicken|huhn|stuecke|getrocknet|chutney|maracuja|lassi|curry|scheiben|streifen|sorbet|soja|puere|ananas|kokos|mix
wassermelone|Wassermelone|🍉|og|2000|g|299 ~ wassermelonen?\\b ~ kaugummi
himbeere|Himbeeren|🍓|og|125|g|199 ~ himbeeren\\b ~ konf|gefrier|getrock|quark|glas
pfirsich|Pfirsiche / Nektarinen|🍑|og|1000|g|249 ~ (?:tafel|wein|berg|platt)?pfirsiche?\\b|nektarinen?\\b ~ halbe|haelften|maracuja|gezuckert|dessert|scheiben|soja
pflaume|Pflaumen|🟣|og|500|g|179 ~ pflaumen\\b|zwetschgen\\b ~ trocken|getrock|entstein|tomate|soft
limette|Limetten|🍋|og|250|g|99 ~ limetten?\\b ~ soja|minz|basilikum|chili|ingwer
grapefruit|Grapefruit|🍊|og|1|st|69 ~ grapefruits?\\b|pomelos?\\b ~ (?!)
granatapfel|Granatapfel|🔴|og|1|st|149 ~ granata(?:pfel|epfel)\\b ~ kerne|essig
sellerie|Staudensellerie|🥬|og|1|st|129 ~ (?:stauden|stangen)sellerie|\\bsellerie\\b ~ salat|salz|glas
lauch|Lauch|🥬|og|500|g|149 ~ \\b(?:lauch|porree)\\b ~ suppe|quiche|creme|kaese|hack
fruehlingszwiebel|Frühlingszwiebeln|🧅|og|1|st|69 ~ fruehlingszwiebeln?|lauchzwiebeln? ~ obazda|dip|creme
radieschen|Radieschen|🔴|og|1|st|69 ~ radieschen ~ quark|creme|samen
kohlrabi|Kohlrabi|🥬|og|1|st|69 ~ kohlrabi ~ rahm
weisskohl|Weißkohl / Spitzkohl|🥬|og|1000|g|119 ~ weisskohl|spitzkohl|\\bkraut frisch ~ salat|eingelegt
wirsing|Wirsing|🥬|og|1000|g|149 ~ wirsing ~ rahm|roulade
rosenkohl|Rosenkohl|🥬|og|500|g|149 ~ rosenkohl ~ rahm
chinakohl|Chinakohl|🥬|og|1000|g|149 ~ chinakohl|pak ?choi ~ kimchi
kuerbis|Kürbis|🎃|og|1000|g|189 ~ (?:speise|hokkaido|butternuss?t?-?)?kuerbis\\b|hokkaido ~ meal|linsen|risotto|suppe|kern|brot|creme
cherrytomate|Cherrytomaten|🍅|og|250|g|129 ~ cherry (?:rispen|roma)-?tomaten?\\b|tomaten? cherry|cherrytomate\\b|(?:cherry|kirsch|snack|dattel|cocktail|cherrydattel|dattelcherry|cherrystrauch|cherryrispen)-?tomaten\\b ~ getrocknet|eingelegt|sugo|passiert
rotebete|Rote Bete|🟣|og|500|g|129 ~ rote bee?te\\b ~ creme|aufstrich|salat|chips|scheiben|burger
bohnen|Grüne Bohnen|🫛|og|500|g|199 ~ (?:busch|prinzess|brech)bohnen|gruene bohnen ~ salat|speckmantel
petersilie|Petersilie|🌿|og|25|g|89 ~ petersilie\\b ~ kartoffel|gerebelt|getrocknet|butter
basilikum|Basilikum|🌿|og|1|st|149 ~ basilikum\\b ~ tomate|gerebelt|sosse|mozz|kaese|getrocknet|oel
schnittlauch|Schnittlauch|🌿|og|25|g|89 ~ schnittlauch\\b ~ schinken|vegan|aufschnitt|leberwurst|mortadella|quark|kaese|frisch|creme|getrocknet
suppengruen|Suppengrün|🥕|og|500|g|149 ~ suppengruen|suppengemuese frisch ~ linsen|bohnen
burgerbroetchen|Burgerbrötchen|🍔|br|300|g|119 ~ (?:burger|hamburger|brioche)[ -]?(?:broetchen|buns?)\\b|\\bburger buns ~ protein patt
hotdogbroetchen|Hotdog-Brötchen|🌭|br|250|g|99 ~ hot-? ?dog[ -]?(?:broetchen|buns?|rolls?) ~ (?!)
toastbroetchen|Toastbrötchen|🍞|br|300|g|89 ~ (?:finn-?)?toast-?broetchen|toasties|english muffins? ~ (?!)
milchbroetchen|Milchbrötchen|🥐|br|350|g|149 ~ milch-?broetchen|schoko-?broetchen|brioche\\b|hefezopf ~ burger|buns|schoko-broetchen
laugenbrezel|Laugenbrezeln|🥨|br|400|g|165 ~ laugen-?(?:brezeln?|gebaeck|stangen?|broetchen)|\\bbrezeln?\\b ~ salz-|mini|snack|butter|suess|schoko|joghurt|honig
fladenbrot|Fladenbrot / Ciabatta|🫓|br|400|g|129 ~ fladenbrot|ciabatta|pita\\b|naan\\b|focaccia ~ chips|gefuellt|gewuerz|cracker
dinkelbrot|Dinkelbrot|🍞|br|500|g|199 ~ dinkel[a-z-]*brot\\b ~ backmisch|knaecke
roggenbrot|Roggenbrot|🍞|br|500|g|159 ~ roggen[a-z-]*brot\\b ~ backmisch|knaecke
zwieback|Zwieback|🍞|br|225|g|129 ~ (?:marken-?)?zwieback ~ schoko|kokos
granola|Knuspermüsli|🥣|br|500|g|249 ~ (?:knusper|crunchy)[ -]?mueslis?|granola\\b ~ flocken|riegel|joghurt|bar
aufstrich|Veganer Brotaufstrich|🥪|br|180|g|149 ~ (?:brot)?aufstrich\\b|streichcreme ~ \\bei\\b|eier|bacon|\\bei-|frucht|suess|schoko|nuss|kakao|thunf|frischk|kaese|honig|lachs|karamell|spekulatius|rama|fleisch|gefluegel|marshm
ahornsirup|Ahornsirup|🍁|br|250|ml|399 ~ ahornsirup ~ pancake|beans
buttermilch|Buttermilch|🥛|mi|500|ml|69 ~ buttermilch\\b ~ toast|brot|zitrone|frucht|drink|dessert|limette|erdbeer|multi|orange
kefir|Kefir|🥛|mi|500|ml|109 ~ kefir\\b ~ frucht|erdbeer|mango|wasser|himbeer
laktosefreimilch|Laktosefreie Milch|🥛|mi|1000|ml|119 ~ (?:laktosefrei[a-z]*|minus l)[ a-z0-9,.%-]*milch\\b|milch\\b[ a-z0-9,.%-]*laktosefrei ~ schoko|kaffee|kondens|butter
kondensmilch|Kondensmilch|🥛|mi|340|g|89 ~ kondensmilch|condensed milk ~ gezuckert
kaffeesahne|Kaffeesahne|🥛|mi|200|g|79 ~ kaffeesahne|kaffee-?weisser|kaffeemilch ~ (?!)
kochsahne|Kochsahne|🥛|mi|250|ml|99 ~ kochsahne|kochcreme|cremefine|creme a la cuisine|pflanzencreme ~ schlag|vanille
sprossesahne|Sprühsahne|🥛|mi|250|ml|219 ~ sprueh-?sahne|sahne[ a-z]*(?:spray|dose|spruehdose) ~ (?!)
kakaodrink|Kakao (trinkfertig)|🥛|mi|1000|ml|149 ~ kakao-?(?:drink|milch)|schoko[ -]?(?:drink|milch)\\b|trinkschokolade fertig|muellermilch ~ pulver|eis|riegel|protein
milchreis|Milchreis (Becher)|🍚|mi|200|g|59 ~ milchreis\\b ~ trocken|kochen|rundkorn|oryza|\\b(?:1 kg|500 g)\\b
griechjoghurt|Griechischer Joghurt|🥣|mi|1000|g|249 ~ (?:griechischer?|griech\\.) ?(?:sahne)?joghurt|joghurt (?:nach )?griechischer?(?: art)? ~ kirsch|honig|dressing|frucht|erdbeer|vanille|dip
kraeuterquark|Kräuterquark|🌿|mi|200|g|99 ~ kraeuter-?quark|quark[ a-z,-]*kraeuter ~ (?!)
tzatziki|Tzatziki|🥒|mi|250|g|119 ~ (?:tz|z)atziki|zaziki ~ chips|gewuerz|wrap
gouda|Gouda|🧀|mi|400|g|299 ~ gouda\\b ~ sandwich|schmelz|gerieben|pizza|cracker|toast|wuerfel|snack|vegan|brot|violife
emmentaler|Emmentaler|🧀|mi|250|g|249 ~ emmentaler\\b ~ gebrieben|tasche|schmelz|sandwich|gerieben|vegan|cracker
camembert|Camembert / Brie|🧀|mi|200|g|179 ~ camembert|\\bbrie\\b|weichkaese ~ back|panier|vegan|burger|pfeffer
bergkaese|Bergkäse|🧀|mi|200|g|299 ~ bergkaese|appenzeller|gruyere|alpkaese ~ gerieben|spaetzle|fondue
raclette|Raclettekäse|🧀|mi|400|g|449 ~ raclette[ a-z-]*(?:kaese|scheiben)|raclette\\b ~ mix|kartoffel|gewuerz|grill|sauce|pfaenn|geraet|gemuese|platte|wurst|fleisch|baguette
schmelzkaese|Schmelzkäse / Toastscheiben|🧀|mi|250|g|199 ~ schmelzkaese|schmelz-?scheiben|sandwich-?scheiben|toast-?scheiben|burger-?scheiben|scheibletten|toastkaese ~ vegan
veganerkaese|Veganer Käse|🧀|mi|160|g|179 ~ (?:vegan[a-z]*|pflanzlich[a-z]*)[ a-z-]*(?:kaese|scheiben|genuss|gouda|reibe|cheddar|streukaese)\\b|simply v|violife ~ wurst|schinken|salami|mortadella|lyoner|frikad|aufschnitt|schnitzel|frisch|burger|leber
mascarpone|Mascarpone|🧀|mi|250|g|199 ~ mascarpone ~ sauce|torte|creme|dessert|ravioli|tortell|sugo|joghurt|almighurt
ricotta|Ricotta|🧀|mi|250|g|149 ~ ricotta ~ spinat|ravioli|tortell|cannell|gefuellt|sauce|pesto|sugo
kraeuterbutter|Kräuterbutter|🧈|mi|100|g|119 ~ kraeuter[ a-z/-]*butter ~ baguette|steak|fluegel|haehn|champ
actimel|Joghurtdrink|🥛|mi|800|g|229 ~ actimel|joghurt-?drink|trinkjoghurt|yakult ~ (?!)
blaetterteig|Blätterteig|🥐|mi|275|g|129 ~ blaetterteig\\b ~ gebaeck|stange|snack|gefuellt|tasche|\\bim\\b|schnecken|\\bmit\\b
pizzateig|Pizzateig|🍕|mi|400|g|149 ~ (?:pizza|flammkuchen)-?teig|pizza-?kit ~ (?!)
rindersteak|Rindersteak|🥩|fl|400|g|999 ~ rinder-?(?:hueft|huft|rump|filet|minuten)?-?steaks?|rump-?steaks?|entrecotes?|rib-?eye|hueftsteaks? ~ gewuerz|sauce|vegan|hack|pfeffer|chips|burger
gulasch|Gulasch|🥩|fl|500|g|649 ~ (?:schweine|rinder)?-?gulasch\\b ~ suppe|dose|gewuerz|fertig|pilz|fix|vegan|veget|sauce|wild|topf|nudeln|spaetzle
schnitzel|Schweineschnitzel|🥩|fl|500|g|399 ~ (?:schweine|ober|minuten|schinken|kachel)-?(?:schnitzel|steaks?)\\b ~ rind|bullen|kasseler|vegan|paniert|haehn|puten|gewuerz|\\btk\\b|wiener
paniertesschnitzel|Paniertes Schnitzel|🍗|fl|400|g|399 ~ (?:paniert|wiener|knusper|haehnchen)[a-z]*[ -]*schnitzel|schnitzel[ ,a-z-]*(?:paniert|wiener art) ~ vegan|veget|pflanz|minuten
kotelett|Koteletts / Nackensteaks|🥩|fl|600|g|499 ~ (?:schweine-?)?koteletts?\\b|(?:schweine-?)?nacken-?(?:steaks?|koteletts?) ~ lamm|vegan
schweinefilet|Schweinefilet|🥩|fl|500|g|449 ~ schweine-?(?:filets?|lachs(?:e|braten)?)\\b ~ minuten|gewuerz|pfanne|topf|kasseler
braten|Braten|🥩|fl|1000|g|1199 ~ (?:schweine|rinder|krusten|sauer|roll|nacken|schmor|kamm)-?braten\\b|rouladen ~ sauce|gewuerz|aufschnitt|fertig|fix|kohl|scheiben|hering|fond
haehnchenschenkel|Hähnchenschenkel|🍗|fl|1000|g|499 ~ haehnchen-?(?:unter|ober)?-?(?:schenkel|keulen?|fluegel) ~ pfanne|gericht|snack|vegan|fluegel
ganzeshaehnchen|Ganzes Hähnchen|🍗|fl|1300|g|599 ~ (?:brat|grill)?-?haehnchen(?: ganz)?$|ganzes haehnchen|brathaehnchen|haehnchen frisch|maispoularde|suppenhuhn ~ fondue|gewuerz|sauce|raclette|fruehlingsrolle|mahlzeit|tagliatelle|wagner
nuggets|Chicken Nuggets|🍗|tk|500|g|349 ~ nuggets ~ cheese|schwein|vegan|veget|kaese|broccoli|pflanz|fisch|spinat|gemuese|like|veg
frikadellen|Frikadellen|🍖|fl|500|g|349 ~ frikadellen?\\b|buletten?\\b|hackbaellchen|koettbullar ~ vegan|veget|gewuerz|fix|fisch|pflanz|sauce|pfanne\\b(?!ngeb)
burgerpatties|Burger-Patties|🍔|fl|400|g|499 ~ (?:burger|beef|hamburger)[ -]?patt(?:ies|y)|beefburger|rinder-?burger|hamburger ~ chicken|cornflakes|huhn|vegan|veget|pflanz|gewuerz|sauce|gurken|brot|broet|buns
veganerburger|Vegane Burger / Schnitzel|🌱|fl|200|g|249 ~ (?:vegan|vegetar|veggie|pflanzlich|like ?meat|beyond|garden gourmet|ruegenwalder)[ a-z-]*(?:burger|schnitzel|nuggets|hack|frikadellen|bratwurst|steak|gyros|geschnetzeltes|filet|cordon bleu|baellchen) ~ chili|sauce|kaese|scheiben
bacon|Bacon|🥓|fl|150|g|199 ~ \\bbacon\\b|fruehstuecksspeck|bauchspeck ~ aufstrich|\\bei\\b|wuerfel|chips|burger|snack|sauce|vegan|kaese|dattel|taler|pizza|baguette|mayo|cracker
rohschinken|Rohschinken|🥓|fl|150|g|229 ~ schwarzwaelder[ a-z]*schinken|serrano|parma|prosciutto|rohschinken|lachsschinken|nussschinken|katenschinken ~ wuerfel|pizza|gefuellt|tortell|cracker|kaese|grissini|chips|tomaten|girasoli|sucuk|cotto|vegan
lyoner|Fleischwurst / Lyoner|🥓|fl|200|g|129 ~ lyoner|fleischwurst|jagdwurst|bierschinken|mortadella|gelbwurst ~ sortiment|vegan|veget|salat|pizza
gefluegelaufschnitt|Geflügelaufschnitt|🥓|fl|150|g|159 ~ (?:puten|haehnchen|gefluegel|truthahn)-?(?:brust)?[ a-z-]*(?:aufschnitt|wurst|mortadella|lyoner|salami)\\b|(?:puten|haehnchen)brust[ a-z,-]*(?:scheiben|gebraten|gegart|hauchzart|geraeuchert) ~ vegan|leber|brat|snack|wiener|pizza
mettwurst|Mettwurst / Teewurst|🥓|fl|200|g|189 ~ mett-?wurst|teewurst|zwiebelmett|streich-?mett|schweinemett|mettenden ~ vegan|gewuerz|schweinemett|gruenkohl
leberkaese|Leberkäse|🍖|fl|400|g|349 ~ leberkaese?|fleischkaese ~ semmel|pizza|vegan
cabanossi|Cabanossi / Snacksalami|🥓|fl|200|g|299 ~ cabanossi|kabanos|snack-?salami|mini-?salami|salami-?(?:sticks|snack)|landjaeger|bifi|minisalami|pfefferbeisser ~ vegan|pizza|roll|kaese|vegan|peas of
garnelen|Garnelen|🦐|fl|225|g|449 ~ garnelen|shrimps|riesengarnelen|gambas ~ chips|salat|sushi|wan ?tan|ravioli|cocktailsauce|teig|cracker|pasta|suppe|pfanne|spiess|tempura|panier|dim|gyoza|roll|cocktail|chili|carte|surimi
forelle|Forelle|🐟|fl|125|g|249 ~ forellen?-?(?:filets?)?\\b ~ creme|kaviar|salat
seelachs|Seelachs / Kabeljau|🐟|tk|400|g|379 ~ seelachs|kabeljau|rotbarsch|pangasius|zanderfilet|schollen?filet ~ schnitzel|salat|burger|panier|schlemmer|staebchen|knusper|back|pfanne|brot|gratin|bordelaise|in oel|scheiben|sauce|mit|ersatz
schlemmerfilet|Schlemmerfilet|🐟|tk|380|g|249 ~ schlemmer-?filet|filegro|fischfilet[ a-z]*(?:bordelaise|gratin) ~ (?!)
hering|Hering / Matjes|🐟|fl|200|g|139 ~ herings?-?(?:filets?|happen|stip|salat)?\\b|matjes[a-z]*|rollmops|bismarckhering ~ katze
sardinen|Sardinen / Makrele|🐟|vo|125|g|149 ~ sardinen|makrelen?-?(?:filets?)?\\b ~ creme|katze|salat
maultaschen|Maultaschen|🥟|fl|400|g|249 ~ maultaschen ~ gewuerz
tortellini|Tortellini / Ravioli (Kühlregal)|🥟|mi|500|g|249 ~ tortell?(?:ini|oni)|\\bravioli\\b|agnolotti|cappelletti|girasoli ~ speisezeit|dose|tomatensauce|in |maggi|salat|suppe|sahnesauce|gericht|sosse|bolognese
gnocchi|Gnocchi|🥔|vo|500|g|119 ~ gnocchi ~ sauce|gefuellt|gericht|pfanne|\\bmit\\b|tomate|spinat|sardi
schupfnudeln|Schupfnudeln / Spätzle|🍝|vo|500|g|149 ~ schupfnudeln|spaetzle\\b|knoepfle ~ pfanne|kaese|gericht|\\bmit\\b|rahm|gulasch
lasagneplatten|Lasagneplatten|🍝|vo|500|g|119 ~ lasagne-?(?:platten|blaetter)|lasagne al uovo|lasagne al bronzo ~ (?!)
lasagne|Lasagne (fertig)|🍝|tk|400|g|249 ~ lasagne\\b ~ platten|blaetter|fix|gewuerz|sauce|uovo|suppe|bronzo|barilla|platten|\\bnr\\b
vollkornnudeln|Vollkornnudeln|🍝|vo|500|g|99 ~ vollkorn[ -]*(?:nudeln|spaghetti|penne|fusilli|pasta)|(?:nudeln|spaghetti|penne|fusilli|pasta|spirelli)[ a-z-]*vollkorn|dinkel-?(?:nudeln|spiralen|pasta) ~ sauce|gericht
asianudeln|Instantnudeln|🍜|vo|65|g|69 ~ instant-?nudeln|yum yum|ramen|cup noodles?|gebratene nudeln|nudelsnack|5 minuten terrine|nudelsuppe asia|mie-?nudeln|asia[ -]?nudeln ~ (?!)
milchreistrocken|Milchreis (trocken)|🍚|vo|500|g|129 ~ milchreis\\b ~ protein|mahlzeit|\\bmit\\b|pur\\b|200 g|becher|vanille|zimt|schoko|kirsch|apfel|erdbeer|mueller|karamell|classic|natur|lieblings
griess|Grieß|🌾|vo|500|g|99 ~ (?:weich|hart|mais|dinkel|speise)?-?(?:weizen)?-?griess\\b|polenta ~ pudding|dessert|brei|becher|kloess|zimt|kirsch|fusilli|nudel|spaghetti|penne|pasta|pudding
dinkelmehl|Dinkelmehl|🌾|vo|1000|g|149 ~ dinkel[ a-z-]*mehl\\b ~ brot|mandel
paniermehl|Paniermehl|🍞|vo|400|g|79 ~ paniermehl|semmelbroesel|panko ~ (?!)
staerke|Speisestärke|🥣|vo|400|g|99 ~ (?:speise|mais|kartoffel)-?staerke|mondamin ~ sauce|milchreis|griessbrei|mehlschwitze|teig
vanillezucker|Vanillezucker|🧁|vo|80|g|69 ~ (?:vanill?e|vanillin|bourbon)[ a-z-]*zucker ~ (?!)
rohrzucker|Brauner Zucker|🍬|vo|500|g|149 ~ (?:brauner|roh|rohr|roh-?rohr)[ -]*(?:rohr)?zucker|brauner zucker ~ (?!)
gelierzucker|Gelierzucker|🍬|vo|500|g|139 ~ gelierzucker ~ (?!)
puddingpulver|Puddingpulver|🍮|vo|185|g|49 ~ pudding-?pulver|puddings?[ a-z-]*(?:zum kochen|3er|5er)|dessertcreme pulver|gala pudding ~ protein
kuvertuere|Kuvertüre|🍫|vo|200|g|179 ~ kuvertuere|blockschokolade|kuchenglasur|backschokolade|schoko-?(?:tropfen|raspeln?) ~ (?!)
backmischung|Backmischung|🧁|vo|450|g|279 ~ backmischung|brotbackmischung|kuchenmischung ~ (?!)
gemahlenemandeln|Mandeln (gemahlen)|🥜|vo|200|g|199 ~ (?:mandeln|haselnuess?e|haselnusskerne|nuesse)[ ,a-z-]*gemahlen|gemahlene (?:mandeln|haselnuess?e|haselnusskerne)|mandeln[ ,a-z-]*(?:gehackt|gehobelt|gestiftelt) ~ (?!)
kokosmilch|Kokosmilch|🥥|vo|400|ml|129 ~ kokos-?(?:nuss)?-?milch\\b ~ milchreis|reis|curry|suppe|drink
kokosoel|Kokosöl|🥥|vo|250|ml|299 ~ kokos-?(?:oel|fett)\\b|palmin ~ shampoo|creme|dusch
tomatensauce|Tomatensauce / Bolognese|🥫|vo|400|g|189 ~ (?:kirschtomaten|tomaten|pasta|nudel|spaghetti|bolognese)-?(?:sauce|sosse|sugo)|\\bsugo\\b|sauce bolognese|bolognese\\b ~ bohnen|fix|gericht|lasagne|tortell|pizza|gnocchi|\\bmit\\b|ravioli|hering|veg|fertig|spaghetti bolo|nudeln|fusilli|bohnen|beans|spaghetti in
sojasauce|Sojasauce|🍶|vo|250|ml|149 ~ soja[ -]?(?:sauce|sosse)|soy sauce|kikkoman ~ onigiri|cup noodles|shrimps
bbqsauce|Grillsauce / BBQ|🍖|vo|300|ml|189 ~ (?:bbq|barbecue|grill|knoblauch|burger|curry|chili|cocktail|schaschlik|zigeuner|hot|sweet chili|suess-sauer)[ a-z&-]*(?:sauce|sosse)\\b|sriracha|sambal|tabasco ~ shrimps|garnelen|chips|fleisch|nudeln|haehn|wuerst|schnitz|wings|bohnen|beans|maggi
remoulade|Remoulade|🥚|vo|300|ml|129 ~ remoulade|salatcreme|miracel ~ (?!)
dressing|Salatdressing|🥗|vo|500|ml|129 ~ (?:salat-?)?dressing\\b|vinaigrette|salat-?(?:sauce|fix|kroenung|kraeuter) ~ mit|bowl|menue|kit
balsamico|Balsamico-Essig|🍶|vo|500|ml|299 ~ balsami(?:co|c)|aceto ~ gurken|senf|creme|chips|zwiebel|dressing|glasur
oliven|Oliven|🫒|vo|200|g|149 ~ \\boliven\\b ~ oel|creme|brot|pesto|frischk|kaese|feta|tomaten|ciabatta|cracker|salat|margarine
gewuerzgurken|Gewürzgurken|🥒|vo|360|g|129 ~ gewuerzgurken|cornichons|(?:delikatess|senf|essig|spreewaelder|knax|saure|honig|sandwich|barrel)[ a-z-]*gurken ~ chips|fleischsalat
sauerkraut|Sauerkraut|🥬|vo|520|g|79 ~ (?:wein-?)?sauerkraut|weinkraut ~ saft|pfanne|mit|wurst|suppe
rotkohl|Rotkohl|🟣|vo|650|g|99 ~ rotkohl|apfelrotkohl|rotkraut|blaukraut ~ gericht|roulade|braten|salat|mit kl
erbsen|Erbsen & Möhren (Dose)|🫛|vo|265|g|79 ~ erbsen(?: (?:und|mit|&|,) ?| )?(?:moehren|karotten)|(?:junge |feine |sehr feine )?erbsen\\b|leipziger allerlei ~ kicher|suppe|eintopf|wasabi|snack|chips|\\btk\\b|tiefk|protein|flips|pueree|trocken|brei|mais|brot|hummus|nudel|drink
weissebohnen|Weiße Bohnen / Baked Beans|🫘|vo|400|g|79 ~ weisse[ a-z]*bohnen|baked beans|riesenbohnen|schwarze bohnen|chilibohnen|bohnen in ~ creme|salat|suppe|eintopf|wuerst|schwarze|kidney
bohnendose|Grüne Bohnen (Dose)|🫛|vo|360|g|89 ~ (?:brech|schnitt|prinzess|gruene |wachs)-?bohnen ~ suppe|speck|\\btk\\b|salat|eintopf
obstkonserve|Obst aus der Dose|🍑|vo|480|g|169 ~ (?:ananas|pfirsich|mandarin|birnen|aprikosen|frucht-?cocktail|kirschen|sauerkirschen|schattenmorellen)[ a-z,/-]*(?:stuecke|scheiben|haelften|halbe|orangen|cocktail|in saft|gezuckert|entsteint|glas|dose)|schattenmorellen|fruchtcocktail|mandarin-orangen ~ joghurt|getrocknet|\\btk\\b|quark
apfelmus|Apfelmus|🍎|vo|700|g|159 ~ apfel-?(?:mus|mark|kompott) ~ joghurt|quetsch|kaiser|pancake|puffer
quetschie|Quetschbeutel Obst|🍏|ti|100|g|69 ~ quetsch[a-z]*|fruchtpueree|fruchtmus|quetschies? ~ ketchup
suppe|Suppe / Eintopf|🥣|vo|400|g|199 ~ (?:linsen|erbsen|kartoffel|tomaten|gulasch|huehner|kuerbis|bohnen|nudel|gemuese|zwiebel|champignon|spargel|hochzeits)[ a-z-]*(?:suppe|eintopf|topf)\\b|eintopf\\b|eintoepfe ~ gewuerz|fix|gewuerz|gruen|gemuese$|huhn|instant|teller|nudeln|asia
raviolidose|Ravioli (Dose)|🥫|vo|800|g|199 ~ ravioli[ a-z,-]*(?:in |tomaten|sauce|maggi)|maggi ravioli|eierravioli ~ pesto|prosciutto|frisch
kartoffelpueree|Kartoffelpüree|🥔|vo|240|g|129 ~ kartoffel-?(?:pueree|brei|stampf)|pueree\\b ~ frucht|gericht|mit |fisch|mango|frucht
kloesse|Klöße / Knödel|🥔|vo|400|g|149 ~ (?:kartoffel|semmel|kochbeutel)?-?(?:kloess?e|knoedel)\\b|klossteig|knoedelteig ~ gericht|gulasch|hefe|germ|marillen|braten|\\bmit\\b|pflaumen
bratensauce|Bratensauce / Fix-Tüten|🥣|vo|250|ml|99 ~ braten-?(?:sauce|sosse|saft)|(?:helle|dunkle|jaeger|rahm|pfefferrahm|hollandaise|bechamel)[ -]?(?:sauce|sosse)|hollandaise|\\bfix\\b|fond\\b ~ haehnchen|hackbraten|haarfix|schnitz|wuerst|fondue|vegan pf|spargel|nudel
paprikapulver|Paprikapulver|🌶️|vo|50|g|79 ~ paprika[ ,-]*(?:edelsuess|rosenscharf|pulver|gewuerz|geraeuchert|scharf)|edelsuess ~ chips|wurst|tomatenmark
gewuerze|Gewürze|🌿|vo|40|g|89 ~ ^(?:bio-?)?(?:oregano|curry|zimt|kurkuma|muskat|kreuzkuemmel|kuemmel|thymian|rosmarin|majoran|chili|knoblauch|zwiebel|italienische kraeuter|kraeuter der provence)(?:pulver|granulat|gemahlen|, gemahlen| gemahlen|flocken)?$|gewuerz-?(?:mischung|zubereitung|salz)|kraeutersalz|haehnchengewuerz|grillgewuerz ~ creme|schoko|brust|sauce|gericht|knaecke|geschnetz|aufstrich|cashew|erdnuss|kaese|wurst|quark|chips|tee|snack|knoblauch$|zwiebeln?$
kokosraspel|Kokosraspel|🥥|vo|200|g|119 ~ kokos-?(?:raspeln?|flocken|chips) ~ schoko|pralin|mango|ananas
chiasamen|Chia- & Leinsamen|🌱|vo|300|g|229 ~ (?:chia|lein|hanf|floh)-?samen|flohsamenschalen|\\bsesam\\b ~ broet|bagel|sauce|sonnenblume|brot|knaecke|drink|joghurt|cracker|riegel|tortilla|burger|muesli|ramen|sesam-?oel|wasa|flohsamen
kerne|Sonnenblumen- & Kürbiskerne|🌻|sn|200|g|159 ~ (?:sonnenblumen|kuerbis|pinien)-?kerne|salat-?kerne|kernemix|kernemischung ~ brot|schoko|knaecke|broet|oel|cracker|hummus|dinkel|brot|vollkornbrot|vollkornbot
bulgur|Bulgur / Quinoa|🌾|vo|500|g|229 ~ bulgur|quinoa ~ knaecke|aufstrich|salat|gericht|mit|riegel|chips|bowl|pfanne|express
meerrettich|Meerrettich|🌶️|vo|140|g|129 ~ meerrettich ~ frischk|wurst|quark|lachs|kaese|chips|sauce|hering|senf
nussmus|Nussmus / Tahini|🥜|br|250|g|399 ~ (?:mandel|cashew|haselnuss)-?mus|tahini?|sesammus ~ (?!)
tkbeeren|Beeren (tiefgekühlt)|🫐|tk|500|g|329 ~ beeren-?(?:mix|mischung|cocktail)|(?:himbeeren|heidelbeeren|erdbeeren|waldbeeren|kirschen|mango)\\b ~ ighurt|beutel|quetsch|scheiben|likoer|joghurt|saft|eis|konf|torte|kuchen|tee|quark|muesli|frisch|schale|getrocknet|schoko|gum|viennetta
tkerbsen|Erbsen (tiefgekühlt)|🫛|tk|750|g|229 ~ erbsen\\b|edamame ~ kicher|suppe|mit rahm|protein
tkgemueserein|Brokkoli & Blumenkohl (tiefgekühlt)|🥦|tk|750|g|229 ~ (?:brok?koli|broccoli|blumenkohl|rosenkohl|bohnen|suppengruen|kaisergemuese|zwiebeln|paprika)[ a-z,-]* ~ suppe|matjes|erdnuss|chips|nugget|auflauf|rahm|gratin|suppe|pizza|pfanne|kaese|huhn|ringe|gefuellt|nudel|taler|haehn|reis|salami|zwiebel
tkkraeuter|Kräuter (tiefgekühlt)|🌿|tk|50|g|79 ~ (?:8-?kraeuter|petersilie|basilikum|dill|schnittlauch|italienische kraeuter|kraeuter)[ a-z,-]* ~ creme|tee|zahn|wurst|kaese|schinken|butter|baguette|quark|fisch|filet|haehn|kartoff|frites|lachs|sauce
kroketten|Kroketten|🥔|tk|750|g|199 ~ kroketten|herzoginkartoffeln?|pommes duchesse|rosti-?ecken ~ hund|katze|fisch|kaese|gemuese
wedges|Kartoffelecken / Wedges|🥔|tk|750|g|199 ~ wedges|kartoffel-?(?:ecken|spalten|twister)|country potatoes|bratkartoffeln|rosmarinkartoffeln ~ gewuerz|dip|pfanne|ofenfisch
roesti|Rösti / Kartoffelpuffer|🥔|tk|600|g|199 ~ roesti|kartoffel-?puffer|reibekuchen|reibeplaetzchen ~ toast|gemuese|teig|kaese
stieleis|Stieleis / Waffeleis|🍦|tk|480|ml|249 ~ stiel-?eis|waffel-?eis|waffel-?tuete|hoernchen|\\bmagnum\\b|cornetto|eis-?hoernchen|sandwich-?eis|eis am stiel|\\bnogger\\b|capri|wassereis|\\bcones?\\b ~ capri-sun|saft|schoko-?hoernchen|nuss-?hoernchen|butter|teig|fried
tkbaguette|Belegte Baguettes|🥖|tk|250|g|179 ~ (?:bistro|pizza|salami|schinken|champignon|steinofen)[ a-z,-]*baguettes?|baguettes?[ a-z,-]*(?:salami|bolognese|champignons?|schinken|hawaii|speciale|thunfisch|mozzarella)|piccolini ~ baeckerei steinofen|kernig
kraeuterbaguette|Kräuterbaguette|🥖|br|175|g|79 ~ (?:kraeuter|knoblauch)[ a-z/-]*(?:butter)?-?baguettes?|baguettes?[ a-z,-]*(?:kraeuter|knoblauch) ~ (?!)
fruehlingsrollen|Frühlingsrollen / Gyoza|🥟|tk|500|g|299 ~ fruehlingsrollen?|gyoza|dim sum|wan ?tan|samosa ~ teig|sauce
flammkuchen|Flammkuchen|🍕|tk|280|g|199 ~ flammkuchen ~ teig|creme|chips|gewuerz
pfannengericht|Fertiggericht Pfanne|🍳|tk|750|g|299 ~ (?:gyros|nudel|reis|haehnchen|paella|asia|gemuese|bauern|bami|nasi|kaesespaetzle|huehner|wok)[ a-z-]*(?:pfanne|goreng|topf)|paella|bami goreng|nasi goreng|frosta ~ gewuerz|fix
tktorte|Torte / Kuchen (tiefgekühlt)|🍰|tk|1000|g|499 ~ torte\\b|(?:apfel|kaese|kirsch|blech|streusel|mandarinen|donauwelle)[ a-z-]*kuchen|apfelstrudel|\\bstrudel\\b|windbeutel|donuts? ~ flamm|eis|zwiebel|fisch
kuchen|Kuchen (fertig)|🍰|sn|400|g|279 ~ (?:marmor|zitronen|nuss|schoko|sand|ruehr|kasten|napf|apfel|kaese|rosinen|biskuit)[ a-z-]*kuchen|muffins?|brownies?|biskuitrolle|donuts?|berliner|stollen\\b|gugelhupf ~ teig|backmisch|protein|form|eis|english|toast|almighurt|joghurt
waffeln|Waffeln|🧇|sn|250|g|229 ~ (?:herz|butter|belgische|brussel|bruessel|frische|mini|vollei|neapolitaner|schoko|milch|haselnuss)[ a-z-]*(?:waffeln|schnitten)|\\bwaffeln\\b|\\bhanuta\\b|knoppers|manner ~ reis|mais|eis|linsen|protein|teig|becher|chips|riegel
schokoriegel|Schokoriegel|🍫|sn|250|g|299 ~ snickers|\\bmars\\b|\\btwix\\b|bounty|kitkat|kit kat|\\blion\\b|kinder (?:riegel|bueno|country)|schoko-?riegel|milky way|duplo|\\bcorny schoko|balisto ~ \\beis\\b|protein|drink|pudding|ice|creme|joghurt|getraenk|cereal|crush|croissant
mueslieriegel|Müsliriegel|🌾|sn|150|g|149 ~ mues?li-?riegel|\\bcorny\\b|hafer-?riegel|frucht-?(?:schnitte|riegel)|nuss-?riegel ~ protein|hund
pralinen|Pralinen|🍬|sn|200|g|349 ~ pralinen?|\\bmerci\\b|\\braffaello\\b|ferrero rocher|toffifee|lindor|celebrations|mon cheri|trueffel|schokobons|dragees|weinbrand-? ?bohnen|after eight ~ \\beis\\b|oel|sauce|creme|kaese|salami|leberwurst|pasta|chips|dessert|kaubonbon|lakritz
bonbons|Bonbons|🍬|sn|200|g|129 ~ bonbons?|lutscher|lollis?|hustenbonbons|campino|werthers|toffees?|karamellen|maoam|kaubonbon ~ schoko|konfetti|bade|shampoo
kaugummi|Kaugummi|🫧|sn|70|g|249 ~ kaugummi|wrigley|airwaves|\\bmentos\\b|\\borbit\\b ~ (?!)|kaubonbon|mentos fruit
lakritz|Lakritz|⚫|sn|200|g|129 ~ lakritz|salmiak ~ tee|likoer|eis
schokokuesse|Schokoküsse|🟤|sn|250|g|199 ~ schoko-?kuess?e?|schaumkuess?e?|dickmanns ~ (?!)
marshmallows|Marshmallows|☁️|sn|300|g|199 ~ marsh-?mallows? ~ creme|muesli|eis|kakao
popcorn|Popcorn|🍿|sn|200|g|189 ~ pop-?corn|popcornmais ~ eis|maschine|haehn|chicken|garnelen|shrimps
salzstangen|Salzstangen & Salzgebäck|🥨|sn|250|g|169 ~ salz-?(?:stangen|brezeln|gebaeck|sticks)|laugen-?(?:cracker|knabber|mini|snack)[a-z]*|mini-?brezeln|grissini|goldfischli|\\btuc\\b|cracker\\b|knabber-?gebaeck ~ tafelschoko|kesselchips|milka|reis|hund|protein|vogel|graham|krabben
tortillachips|Tortilla-Chips / Nachos|🌮|sn|200|g|119 ~ (?:tortilla|mais|nacho)-? ?chips|nachos?\\b|doritos|tortillachips ~ dip|sauce|kaese-?sauce|gewuerz|schale
flips|Erdnussflips|🥜|sn|200|g|99 ~ (?:erdnuss-?)?flips\\b|erdnuss-?locken ~ protein|linsen|baby|schoko
reiswaffeln|Reiswaffeln|🍘|sn|100|g|69 ~ (?:reis|mais|linsen)-?waffeln? ~ baby|hund
walnuesse|Walnüsse|🌰|sn|200|g|249 ~ walnuss?-?kerne?|walnuesse ~ brot|eis|oel|schoko|kaese|creme
cashews|Cashewkerne|🥜|sn|200|g|279 ~ cashew(?:-?kerne|s|bruch|-?nuesse)?\\b ~ mix|bite|erdnuss|cranberr|mus|drink|creme|curry|riegel|haehn|schoko|frischk|dip|granola
pistazien|Pistazien|🥜|sn|250|g|399 ~ pistazien\\b ~ mix|lyoner|halva|creme|eis|schoko|pudding|wurst|mortadella|gebaeck|keks|dessert|likoer|pralin|joghurt|pesto|cantuccini
haselnuesse|Haselnüsse|🌰|sn|200|g|279 ~ haselnuss-?kerne|haselnuesse ~ cantucc|gebaeck|schoko|gemahlen|creme|cookie|lindt|schoko|milka
rosinen|Rosinen & Trockenfrüchte|🍇|sn|250|g|149 ~ rosinen|sultaninen|cranberr(?:y|ies)|aprikosen|datteln|feigen|trockenpflaumen|trockenfruechte|soft-?(?:pflaumen|aprikosen|fruechte)|mangostreifen|bananenchips ~ riegel|biscuit|panettone|cashew|nuss|pralin|keks|cookie|brot|broet|schoko|stollen|joghurt|saft|muesli|speck|nektar|frisch|kuchen|konf|drink|kaese|tomate|creme|likoer|senf|eis|mark\\b|mus\\b|haelften|stuten|brot
lebkuchen|Lebkuchen & Spekulatius|🍪|sn|400|g|299 ~ lebkuchen|spekulatius|dominosteine|pfeffernuesse|printen|zimtsterne ~ gewuerz|creme|haus|eis|tee|likoer|pudding|prinzen
apfelschorle|Apfelschorle|🧃|ge|1500|ml|99 ~ apfel-?(?:saft)?-?schorle|fruchtsaft-?schorle|\\blift\\b ~ gin
multisaft|Multivitaminsaft|🧃|ge|1000|ml|159 ~ multi-?vitamin|multi-?frucht|(?:vitamin|fruehstuecks)-?saft ~ tablette|brause|bonbon|gummi|joghurt|kapsel|eis|dusch|shampoo|sirup|quetsch
traubensaft|Traubensaft|🧃|ge|1000|ml|199 ~ trauben-?saft|kirsch-?(?:saft|nektar)|johannisbeer-?nektar|bananen-?nektar|cranberry-?(?:saft|nektar)|maracuja-?nektar|pfirsich-?nektar ~ in trauben|frucht in|halbe
tomatensaft|Tomaten- & Gemüsesaft|🍅|ge|750|ml|149 ~ (?:tomaten|gemuese|moehren|karotten|rote[ -]bete|sauerkraut)-?saft ~ (?!)|sauerkrautsaft|karottensaft
smoothie|Smoothie|🥤|ge|250|ml|169 ~ smoothies?|innocent ~ quetsch|pulver|bowl|joghurt|eis|maker|\\btk\\b|mix
sirup|Getränkesirup|🧃|ge|500|ml|399 ~ (?:getraenke|holunder|himbeer|soda|cola|limetten|waldmeister|zitronen|fruchtsaft)[ a-z-]*sirup|sirup\\b ~ ahorn|agaven|dattel|zuckerrueb|pancake|gluko
tonic|Tonic / Bitter Lemon|🍋|ge|1000|ml|119 ~ \\btonic\\b|bitter lemon|ginger (?:ale|beer)|schweppes ~ gin |gin&|haar|vodka|gesicht|shampoo
isodrink|Isodrink|🥤|ge|500|ml|79 ~ \\biso(?:tonisch[a-z]*)?-? ?(?:drink|sport|getraenk)?\\b|powerade|gatorade|sport-?(?:drink|getraenk)|vitamin ?water ~ pulver|flasche|kanne|\\bbier\\b|alkoholfrei|radler
kakaopulver|Kakaopulver|🍫|ge|400|g|349 ~ kakao-?(?:pulver|getraenke-?pulver|haltiges)|\\bkaba\\b|nesquik|trink-?schokolade|back-?kakao|heisse schokolade|\\bkakao\\b ~ glasur|edelbitter|gefuellte|zartbitter|halva|vollmilch|drink|riegel|cerealien|creme|butter|muesli|keks|cornf|kissen|milch|pudding|nibs|kapsel|pads|shake
loeslicherkaffee|Löslicher Kaffee|☕|ge|200|g|499 ~ loeslich[a-z]* (?:bohnen)?kaffee|instant-?kaffee|nescafe (?:gold|classic)|kaffee[ a-z,-]*loeslich|\\bgold\\b[ a-z]*loeslich|loeslicher ~ cappuccino|3in1|2in1|tee|kakao|eis
cappuccino|Cappuccino-Pulver|☕|ge|250|g|279 ~ cappuccino|latte macchiato|wiener melange|3in1|3 in 1|2in1 ~ eis\\b|becher|drink|kapsel|pads|keks|schoko-?riegel|dessert|tasse|praline|250 ml|joghurt|ice|pudding|shampoo|duschgel
eiskaffee|Kaffeedrink (Becher)|🧋|mi|250|ml|99 ~ eis-?kaffee|kaffee-?drink|caffe drink|latte[ a-z-]*(?:drink|becher)|starbucks|emmi caffe|(?:latte|caffe|espresso|cappuccino)[ a-z-]*(?:macchiato|drink) ~ kapsel|pads|pulver|bohnen|nespresso|roast|roestung
gruenertee|Grüner Tee|🍵|ge|35|g|99 ~ (?:gruener?|gruen|green|matcha|jasmin)[ -]?(?:tee|tea)\\b|sencha|matcha ~ erdbeer|eis|drink|latte|dusch|protein
kraeutertee|Kräutertee|🍵|ge|40|g|99 ~ (?:kraeuter|pfefferminz|kamillen|fenchel|salbei|brennnessel|minz|magen|schlaf|husten|ingwer)[ a-z,/-]*tee\\b ~ eis
fruechtetee|Früchtetee|🍵|ge|50|g|119 ~ (?:fruechte|hagebutten|winter|waldbeer|kirsch|apfel|himbeer)[ a-z,/-]*tee\\b ~ eis
radler|Radler|🍺|ge|3000|ml|399 ~ radler|natur-?radler|\\bv-?plus ~ hose|fahrrad
alkoholfreibier|Alkoholfreies Bier|🍺|ge|3000|ml|449 ~ alkoholfrei[a-z]*[ a-z0-9,.%-]*(?:bier|pils|hell|helles|weizen|weissbier|radler)|(?:bier|pils|hell|helles|weizen|weissbier|krombacher|bitburger|erdinger|paulaner|clausthaler|becks)[ a-z0-9,.%-]*(?:alkoholfrei|0,0|0\\.0) ~ wein|sekt|gin
weizenbier|Weizenbier|🍺|ge|500|ml|99 ~ (?:hefe|kristall)-?weizen|weizen-?bier|weissbier|hefe-?weissbier|franziskaner|erdinger|schoefferhofer ~ 0,0|0\\.0|fass|alkoholfrei|glas|grapefruit|mix
rotwein|Rotwein|🍷|ge|750|ml|299 ~ rot-?wein\\b|merlot|dornfelder|primitivo|tempranillo|cabernet|spaetburgunder|montepulciano|syrah|shiraz|chianti|rioja ~ gluehwein|essig|sauce|creme|braten|glas|gulasch|kaese|salami|hering|marinade|alkoholfrei
weisswein|Weißwein|🥂|ge|750|ml|299 ~ weiss-?wein\\b|riesling|grau-?burgunder|chardonnay|sauvignon blanc|pinot grigio|mueller-thurgau|weissburgunder|silvaner|bacchus|soave|lugana ~ essig|sauce|creme|glas|kaese|sekt|frizz|sauerkraut|hering|alkoholfrei|secco
gluehwein|Glühwein|🍷|ge|1000|ml|249 ~ glueh-?wein|punsch ~ gewuerz|tee|gelee|fix|becher|kind|pralin
sekt|Sekt / Secco|🍾|ge|750|ml|349 ~ \\bsekt\\b|prosecco|\\bcava\\b|cremant|secco\\b|rotkaeppchen|champagner|frizzante|freixenet|mumm ~ 0,0|glas|kaese|essig|pralin|gummi|trueffel|gelee|mandel
spritz|Aperitif / Spritz|🍹|ge|750|ml|499 ~ \\baperol|\\bspritz\\b|\\bhugo\\b|\\blillet|campari|limoncello ~ prosecco|0,0|gebaeck|gummi|eis\\b|pistole|boss|dusch|sekt|chips|rockstar|energy
wodka|Wodka|🍸|ge|700|ml|699 ~ (?:w|v)odka ~ energy|sauce|mix|lemon|gummi|dose|penne|cola|maracuja|effect|sprite
gin|Gin|🍸|ge|700|ml|899 ~ \\bgin\\b ~ tonic|gummi|dose|alkoholfrei|likoer|fizz
whisky|Whisky|🥃|ge|700|ml|1199 ~ whiske?y|bourbon|jack daniels|jim beam|johnnie walker|ballantines ~ cola|vanille|sauce|bbq|marmelade|gummi|pralin|dose|likoer|ginger|zucker|mixgetr|mischgetr|black cherry|lemonade|cocktail
rum|Rum|🥃|ge|700|ml|999 ~ \\brum\\b|havana club|bacardi|captain morgan ~ mix|0,0|alkoholfrei|cola|kugel|pralin|aroma|traube|topf|dose|gummi|stollen|truef|mojito|razz|spezi|rosine
likoer|Likör|🍸|ge|700|ml|799 ~ likoer|jaegermeister|baileys|amaretto|ouzo|korn\\b|weinbrand|obstler|raki|tequila|sambuca|berentzen ~ pralin|bohnen|eis\\b|brot|cola|kirsch-?|gebaeck|vollkorn|torte|dose|reis|kuchen|harry|korn an korn
zahnbuerste|Zahnbürste|🪥|dr|2|st|119 ~ zahn-?buersten?\\b ~ elektr|aufsteck|kinder|halter|schall|oral-b pro
mundspuelung|Mundspülung|🦷|dr|500|ml|249 ~ mund-?(?:spuelung|wasser)|listerine|zahnspuelung ~ (?!)
spuelung|Haarspülung|🧴|dr|300|ml|249 ~ (?:haar|pflege|intensiv|glanz)?-?(?:spuelung|conditioner)\\b|haarkur ~ shampoo|mund|zahn|toil
haarspray|Haarspray & Styling|💇|dr|250|ml|199 ~ haar-?(?:spray|lack|gel|wachs)|schaumfestiger|styling-?(?:gel|spray) ~ (?!)
bodylotion|Bodylotion|🧴|dr|400|ml|249 ~ body-?(?:lotion|milk|butter)|koerper-?(?:lotion|milch|creme) ~ dusch
handcreme|Handcreme|🧴|dr|100|ml|99 ~ hand-?(?:creme|balsam|pflege)|\\bnivea creme|pflegecreme ~ seife|wasch|spuel|dusche
gesichtscreme|Gesichtscreme|🧴|dr|50|ml|299 ~ (?:tages|nacht|gesichts|feuchtigkeits|anti-?falten|augen)-?(?:creme|pflege|fluid) ~ tuch|maske|wasser|wasch
wattepads|Wattepads & Wattestäbchen|⚪|dr|120|st|79 ~ watte-?(?:pads|staebchen|kugeln)|ohrenstaebchen ~ (?!)
rasierschaum|Rasierschaum|🪒|dr|250|ml|129 ~ rasier-?(?:schaum|gel|creme) ~ (?!)
feuchtestoilettenpapier|Feuchtes Toilettenpapier|🧻|dr|70|st|99 ~ feucht[a-z]* (?:toiletten-?(?:papier|tuecher)|toilettentuch)|toilettenpapier[ ,-]*feucht ~ (?!)
pflaster|Pflaster|🩹|dr|20|st|99 ~ \\bpflaster|wundpflaster|hansaplast ~ stein|huehner|splitt|waerme
sonnencreme|Sonnencreme|☀️|dr|200|ml|399 ~ sonnen-?(?:creme|milch|spray|schutz|fluid) ~ auto|brille|segel|schirm|schal
klarspueler|Klarspüler & Spülmaschinensalz|🧂|ha|750|ml|199 ~ klar-?spueler|spuelmaschinen-?(?:salz|pflege|deo|reiniger)|geschirrspuel-?(?:salz|reiniger|deo)|regenerier-?salz|spezialsalz ~ tabs
wcreiniger|WC-Reiniger|🚽|ha|750|ml|129 ~ \\bwc-?[ a-z-]*(?:reiniger|gel|stein|frisch|ente|spueler|duftspueler)|wc-|toiletten-?reiniger ~ buerste|sitz|garnitur|papier|tuecher
badreiniger|Badreiniger|🛁|ha|750|ml|129 ~ bad-?reiniger|kalk-?(?:reiniger|ex)|entkalker|antikal|viss|schimmel-?(?:entferner|ex)|essig-?reiniger|\\bcillit ~ kaffee|wasch
glasreiniger|Glasreiniger|🪟|ha|750|ml|89 ~ glas-?reiniger|fenster-?reiniger|sidolin ~ tuch|tuecher|sauger|abzieher
fleckenentferner|Fleckenentferner|🧺|ha|750|g|299 ~ flecken?-?(?:entferner|salz|spray|zwerg|loeser)|vanish|entfaerber|farb-?(?:schmutz)?fang ~ (?!)
schwaemme|Spülschwämme & Tücher|🧽|ha|10|st|99 ~ (?:topf|spuel|haushalts|reinigungs|putz|glitzi)[ a-z-]*(?:schwaemme?|reiniger$|tuecher|tuch|lappen)|schwammtuecher|mikrofasertue?che?r?|topfkratzer|glitzi ~ haushaltsreiniger|buerste|geschirrtuch|wisch|feucht|kosmetik|pflegende|brillen|erfrischende|neutrogena|reinigungstuecher
gefrierbeutel|Gefrierbeutel|📦|ha|40|st|99 ~ gefrier-?beutel|zip-?(?:beutel|per)|allzweckbeutel|fruehstuecksbeutel|butterbrot-?(?:beutel|tueten|papier) ~ (?!)
kaffeefilter|Kaffeefilter|☕|ha|100|st|129 ~ (?:kaffee)?-?filter-?tueten|kaffeefilter ~ (?!)
teelichter|Teelichter & Kerzen|🕯️|ha|50|st|299 ~ teelichte?r?|(?:duft|stumpen|spitz|tafel)-?kerzen? ~ halter|led|glas|staender|duftkerze
raumduft|Lufterfrischer|🌸|ha|300|ml|349 ~ luft-?erfrischer|raum-?(?:duft|spray)|air ?wick|febreze|duftstecker|glade|textil-?erfrischer ~ fahrzeug|auto|kerze|toilettenpapier
babybrei|Babybrei|🍼|ti|190|g|119 ~ baby-?(?:brei|menue|glaeschen)|(?:abend|milch|getreide|griess|obst|gute-?nacht)-?brei|\\bhipp\\b|\\balete\\b|bebivita|junior-?menue ~ milchnahrung|pre\\b|folgemilch|anfangsmilch|shampoo|tuecher|creme|quetsch|dusch|combiotik|windel|snack
babymilch|Babymilch|🍼|ti|600|g|999 ~ (?:folge|anfangs|kinder|pre)-?(?:milch|nahrung)|milchnahrung|\\baptamil|\\bmilasan|\\bcombiotik|humana ~ brei|riegel|schokolade
katzentrocken|Katzenfutter trocken|🐱|ti|1000|g|249 ~ katzen-?(?:trocken-?(?:futter|nahrung|voll[a-z]*))|trocken-?(?:futter|nahrung)[ a-z-]*katze|(?:whiskas|felix|purina|perfect fit|one)[ a-z-]*trocken ~ hund
hundetrocken|Hundefutter trocken|🐶|ti|3000|g|499 ~ hundenahrung kroketten|hunde-?(?:trocken-?(?:futter|nahrung|voll[a-z]*))|trocken-?(?:futter|nahrung)[ a-z-]*hund ~ katze
tiersnack|Tiersnacks|🦴|ti|100|g|169 ~ (?:hunde|katzen)-?(?:snacks?|leckerli|kuchen|sticks|milch|biskuits?)|dentastix|dreamies|kau-?(?:knochen|stangen|rollen|streifen|snack)|leckerlis? ~ (?!)
fleischsalat|Fleisch- & Feinkostsalat|🥗|fl|400|g|199 ~ (?:fleisch|eier|gefluegel|nudel|kartoffel|kraut|farmer|gurken|thunfisch|feinkost|budapester|krabben)-?salat\\b|cole ?slaw ~ gewuerz|dressing|vegan|creme|mayo|aufstrich
kasseler|Kasseler|🥩|fl|600|g|499 ~ kasseler|kassler ~ aufschnitt|pfanne|gericht|gruenkohl
geschnetzeltes|Hähnchen- / Putengeschnetzeltes|🍗|fl|400|g|449 ~ (?:haehnchen|puten|gefluegel)-?(?:geschnetzeltes|mini-?steaks|steaks|minuten-?schnitzel|schnitzel)|geschnetzeltes ~ vegan|veget|fix|gericht|pfanne|nudeln|reis|paniert|spaetzle|fertig|zuercher
cordonbleu|Cordon bleu|🍗|fl|500|g|399 ~ cordons?[ -]*bleus? ~ vegan|veget
ente|Ente / Gans|🦆|fl|2000|g|1299 ~ enten?-?(?:brust|keulen?|filet)?\\b|gaense?-?(?:brust|keulen?|brustfilet)?\\b|barbarie ~ wc|sauce|nudel|suppe|schmalz|asia|chips|gericht|katze|hund|gebratene|bade|knusper|fond
rinderrouladen|Rouladen|🥩|fl|600|g|1099 ~ (?:rinder-?)?rouladen ~ nadel|gewuerz|sauce|fertig|kohl|wirsing|hering
suppenfleisch|Suppenfleisch|🥩|fl|1000|g|999 ~ suppenfleisch|beinscheiben?|markknochen ~ (?!)
weisswurst|Weißwurst|🌭|fl|400|g|299 ~ weisswu(?:e)?rst[a-z]* ~ senf|maultasche|vegan
blutwurst|Blutwurst / Sülze|🥓|fl|200|g|149 ~ blutwurst|rotwurst|suelze|aspik|presssack|corned beef|fruehstuecksfleisch|fruehstuecks-fleisch ~ (?!)
ziegenkaese|Ziegenkäse|🐐|mi|150|g|199 ~ ziegen-?[a-z-]*(?:kaese|rolle|gouda)|chevre ~ pizza|dip|honig
blauschimmel|Gorgonzola / Blauschimmelkäse|🧀|mi|150|g|199 ~ blau-?schimmel[a-z]*|gorgonzola|roquefort|bavaria blu|cambozola ~ sauce|mascarpone|pizza|gnocchi|penne|nudel|pasta|spinat
cheddar|Cheddar|🧀|mi|200|g|229 ~ cheddar ~ reibe|sandwich|sauce|chips|nacho|burger|snack|cracker|vegan|gerieben|flips|popcorn
harzer|Harzer / Handkäse|🧀|mi|200|g|139 ~ harzer|handkaese|bauernhandkaese|mainzer ~ salami|wurst
ofenkaese|Ofenkäse|🧀|mi|300|g|279 ~ ofen-?kaese|kaese fuer den ofen|back-?camembert|backkaese|kaese-?fondue ~ (?!)
burrata|Burrata / Büffelmozzarella|🧀|mi|125|g|179 ~ burrata|bueffel-?mozzarella|mozzarella di bufala|bufala ~ pizza|ravioli
dessert|Dessert / Grütze|🍮|mi|400|g|129 ~ dessert\\b|gruetze|goetterspeise|mousse|tiramisu|panna cotta|\\bmonte\\b|griess-?pudding|\\bdany ~ sauce|pulver|eis|wein|protein|schokolade|tafel|creme pul|geschmack|topping|riegel|rosato|wein\\b
proteindrink|Proteindrink|💪|mi|330|ml|149 ~ (?:high[ -]?)?protein[a-z -]*(?:drink|shake|milch|kaffeegetraenk) ~ reis|pulver
butterschmalz|Butterschmalz|🧈|vo|250|g|349 ~ butterschmalz|\\bghee\\b|schweineschmalz|griebenschmalz ~ (?!)|grieben|schweineschmalz
frittieroel|Frittieröl|🛢️|vo|2000|ml|499 ~ (?:frittier|brat)-?(?:oel|fett) ~ (?!)
leinoel|Leinöl & andere Öle|🫒|vo|250|ml|299 ~ (?:lein|walnuss|sesam|kuerbiskern|erdnuss|trauben-?kern)-?oel ~ (?!)
sossenbinder|Soßenbinder|🥣|vo|250|g|129 ~ (?:sossen|saucen)-?binder ~ (?!)
suessstoff|Süßstoff / Erythrit|🍬|vo|300|g|299 ~ suessstoff|erythrit|xylit|stevia|birkenzucker|suessungsmittel ~ kaugummi|drink|ketchup
sahnesteif|Sahnesteif & Backzutaten|🧁|vo|40|g|79 ~ sahnesteif|gelatine|agar|tortenguss|natron\\b|backaroma|marzipan-?rohmasse|streusel\\b|zuckerstreusel|raspelschokolade ~ kuchen|backmischung
roestzwiebeln|Röstzwiebeln|🧅|vo|150|g|99 ~ roest-?zwiebeln? ~ brot|chips|wurst|leber|kaese|creme|baguette|broet|pueree|terrine|brei
kapern|Kapern / Antipasti|🫒|vo|100|g|149 ~ \\bkapern|antipasti|peperoni\\b|artischocken|jalapenos? ~ creme|salami|pizza|chips|kaese|wurst|senf|brunch|made for meat
getrocknetetomaten|Getrocknete Tomaten|🍅|vo|280|g|229 ~ getrocknete tomaten|tomaten[ ,a-z-]*getrocknet ~ pesto|creme|brot
rotebeteglas|Rote Bete (Glas)|🟣|vo|330|g|99 ~ rote bee?te[ a-z-]*(?:kugeln|scheiben|glas|eingelegt) ~ (?!)
spargel|Spargel|🥬|og|500|g|499 ~ (?:stangen)?-?spargel\\b ~ suppe|sauce|schinken|creme|glas|pastete
silberzwiebeln|Silberzwiebeln / Mixed Pickles|🧅|vo|190|g|99 ~ silberzwiebeln|mixed pickles|maiskoelbchen ~ (?!)
beutelsuppe|Beutelsuppe|🥣|vo|60|g|79 ~ beutelsuppen?|feinschmeckersuppe|instant-?suppe|quick soup|heisse tasse|suppenliebe ~ (?!)
expressreis|Express-Reis|🍚|vo|250|g|119 ~ express-?reis|(?:reis|basmati)[ a-z,-]*(?:express|2 minuten|mikrowelle)|minuten-?reis ~ (?!)
pinsa|Pinsa|🍕|tk|230|g|199 ~ \\bpinsa ~ (?!)
backfisch|Backfisch & Fischfrikadellen|🐟|tk|400|g|329 ~ back-?fisch|fisch-?frikadellen?|knusper-?(?:filets?|fisch)|fish ?(?:&|and|n) ?chips|calamar[a-z]* ~ (?!)
suesskartoffelpommes|Süßkartoffel-Pommes|🍟|tk|500|g|249 ~ sue?ss-?kartoffel-?(?:pommes|frites|fries) ~ (?!)
eiswuerfel|Eiswürfel|🧊|tk|2000|g|149 ~ eiswuerfel|crushed ice ~ form|maschine|zange
cerealien|Schoko-Cerealien|🥣|br|375|g|199 ~ cerealien|(?:schoko|choco|choko)[ -]?(?:chips|balls|pops|kissen|flakes|krispies)|nougat (?:bits|kissen)|cini minis|smacks|frosties|nesquik fruehst|honey (?:wheat|balls)|caramel crisps|zimt-?chips|cookie crisp|lion cereals ~ cookie\\b(?! crisp)|eis|keks|tafel|riegel|joghurt
porridge|Porridge|🥣|br|350|g|199 ~ porridge|overnight oats|hafer-?brei ~ baby|riegel
agavendicksaft|Agavendicksaft|🍯|br|350|ml|299 ~ agaven-?(?:dicksaft|sirup)|dattel-?sirup|zuckerrueben-?sirup|ruebenkraut|grafschafter ~ sandwich|brot
broetchenfrisch|Brötchen (Backstation)|🥯|br|1|st|29 ~ (?:weltmeister|baecker|fitness|rosen|vollkorn|koerner|kuerbiskern|roggen|walnuss|dinkel|kaiser|mehrkorn|weizen|chia)[a-z -]*broetchen(?: hell| dunkel)? ~ aufback|toast|protein|burger|\\b\\d+ g|knack|tk
kinderriegel|Kinder Milchsnacks|🍫|mi|140|g|179 ~ milch-?schnitte|kinder pingu|\\bpingui|maxi king|paradiso|choco fresh ~ eis
knabberkerne|Nussmischung|🥜|sn|200|g|229 ~ nuss-?(?:mischung|variation|frucht|kern)[a-z -]*|macadamia|pecan|mandelkerne|snack-?mandeln|studentenfutter ~ schoko|riegel|eis|muesli|brot|creme|keks
minzpastillen|Minz-Pastillen|🍬|sn|50|g|129 ~ tic ?tac|fishermans?|\\bmints\\b|pastillen ~ (?!)
malzbier|Malzbier|🍺|ge|500|ml|89 ~ malz-?(?:trunk|bier|getraenk)|vitamalz|karamalz ~ (?!)
nektar|Fruchtnektar|🧃|ge|1000|ml|129 ~ \\bnektar\\b|(?:orangen|maracuja|mango|johannisbeer|cranberry|pfirsich|bananen|kirsch)[a-z -]*nektar|fruchtsaftgetraenk|capri-? ?sun|durstloescher ~ (?!)
vitaminwasser|Wasser mit Geschmack|💧|ge|750|ml|79 ~ vitamin-?wasser|wasser (?:mit|plus)[ a-z]*|near water|apfelspritzer|(?:apfel|zitrone|himbeer|limette)[ a-z-]*(?:wasser|near) ~ baby|kocher|melone
ingwershot|Ingwer-Shot|🫚|ge|350|ml|249 ~ ingwer-?shot|\\bshots?\\b ~ glas|gummi|likoer|energy|wodka
espresso|Espresso|☕|ge|1000|g|1199 ~ espresso\\b ~ kapsel|pads|macchiato|drink|loeslich|maschine|kocher|tasse|becher|martini|schoko|likoer|bohne[nr]? 125|latte|ml|eis|tafel|iced
servietten|Servietten|🧻|ha|50|st|149 ~ servietten ~ ring|halter
kosmetiktuecher|Kosmetiktücher|🤧|dr|100|st|99 ~ kosmetik-?tuecher|taschentuecher[ a-z]*box ~ (?!)
grillanzuender|Grillkohle & Anzünder|🔥|ha|3000|g|499 ~ grill-?(?:kohle|briketts?)|anzuend(?:er|wuerfel)|kaminholz ~ (?!)
rohrreiniger|Rohrreiniger|🧴|ha|1000|ml|149 ~ rohr-?(?:reiniger|frei) ~ (?!)
handschuhe|Einmalhandschuhe|🧤|ha|50|st|299 ~ (?:einmal|haushalts|gummi|einweg)-?handschuhe ~ (?!)
zahnseide|Zahnseide|🦷|dr|1|st|149 ~ zahnseide|interdental ~ (?!)
rasierklingen|Rasierklingen|🪒|dr|4|st|699 ~ rasier-?klingen|ersatz-?klingen|systemklingen ~ (?!)
vitamine|Vitamine & Brausetabletten|💊|dr|20|st|99 ~ brause-?tabletten|magnesium|vitamin (?:c|d|d3|b12|b)\\b|multivitamin-?(?:brause|tabletten)|\\bzink\\b|calcium|elektrolyte ~ shampoo|creme|serum|saft|wasser|drink|bonbon|\\bdeo
babypflege|Babypflegetücher|👶|ti|80|st|129 ~ baby-?pflege-?tuecher|wasser-?tuecher ~ (?!)
babysnack|Baby-Snacks|👶|ti|35|g|99 ~ (?:baby|mini)-?(?:reis-?waffeln|snack)|mais-?stangen|fruechteriegel ~ hund|katze
trinkmahlzeit|Trinkmahlzeit|🥤|ge|500|ml|299 ~ trinkmahlzeit|\\byfood\\b ~ riegel|pulver
proteinpulver|Proteinpulver|💪|vo|500|g|1499 ~ protein-?pulver|whey|protein-?shake pulver ~ drink|riegel|pudding|joghurt
ayran|Ayran|🥛|mi|500|ml|129 ~ ayran\\b ~ (?!)
fruchtquark|Fruchtquark|🍓|mi|500|g|159 ~ frucht-?quark|quark[ a-z,-]*frucht|quark mit fruechten ~ quetsch|baellchen
gefrierfruechte|Gefriergetrocknete Früchte|🍓|sn|100|g|799 ~ gefriergetrocknete (?:bio-?)?(?:fruechte|erdbeer|himbeer|beeren) ~ muesli|schoko
pistaziencreme|Pistaziencreme|🥜|br|200|g|329 ~ pistazien-?(?:creme|aufstrich) ~ eis|likoer|gebaeck|hand|dusch|praline
falafel|Falafel|🧆|vo|200|g|199 ~ falafel ~ wrap|salat|bowl|hummus|teller|pulver|mix
gyros|Gyros|🥩|fl|500|g|379 ~ (?:haehnchen|schweine|puten)?-?gyros\\b|geschnetzeltes[ a-z,-]*gyros ~ vegan|veget|like|alternative|gericht|pfanne|kaese|pizza|suppe|reis|schinken|gewuerz|tasche|wrap
cevapcici|Cevapcici|🥩|fl|400|g|399 ~ cevapcici|cevape ~ vegan|veget|gewuerz
chickenwings|Chicken Wings|🍗|fl|750|g|449 ~ chicken[ -]?wings|haehnchen-?wings ~ vegan|veget|chips|sauce|gewuerz
spareribs|Spareribs|🍖|fl|600|g|799 ~ spare-? ?ribs|\\brippchen ~ chips|sauce|gewuerz
meeresfruechte|Meeresfrüchte-Mischung|🦐|fl|250|g|399 ~ frutti di mare|meeresfruechte-?(?:mix|mischung|cocktail) ~ pizza|pasta|schoko|salat|sauce|choceur
kartoffeltaschen|Kartoffeltaschen|🥔|tk|600|g|219 ~ kartoffel-?taschen ~ (?!)
sushi|Sushi|🍣|fl|200|g|299 ~ sushi\\b|sushi-?box ~ ingwer|reis|essig|noodle|wrap|nori|sauce|matte|set
co2zylinder|CO₂-Zylinder (Tausch)|🫧|ge|425|g|799 ~ tausch-?zylinder|co2-?zylinder ~ (?!)
`;
const falten = t => String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'´`®™*]/g, '').replace(/[^a-z0-9%&+.,\- ]/g, ' ').replace(/\s+/g, ' ').trim();
const WAREN = {};
// Frisches Obst und Gemüse: alles Verarbeitete ausschließen
const OG_NEIN = /saft|smoothie|joghurt|muesli|schoko|\beis\b|mus\b|kuchen|haribo|junior|brei|rotkohl|sahne|riegel|nektar(?!ine)|sirup|\btee\b|dressing|pesto|gnocchi|schupfnudel|ravio|tortell|aufstrich|sortiment|baguette|aufschnitt|filet|rolle|ritter sport|kania|dose|konserve|\btk\b|gewuerz|reiniger|duft|kerze|dusch|shampoo|fruehlingsrolle|suelze|variation|gefuellt|mucci|gourmet|kapern|bake|tofu|tiefgefr|burrito|limo|drink|gin\b|likoer|vodka|aroma/;
/** Diese Waren gelten nur, wenn das Produkt wirklich tiefgekühlt ist (sonst träfen sie auch Frisches) */
const NUR_TK = {tkbeeren: 1, tkerbsen: 1, tkgemueserein: 1, tkkraeuter: 1}, IST_TK = /tiefgefr|tiefgek|\btk\b|gefroren|tiefkuehl|(obst|gemuese)-?sortiment/;
/** Feste Zuordnungen: genau diese Produktnamen („marke name“, gefaltet) gehören zur Ware, auch wenn das Muster oder die Warengruppe des Ladens nicht passt */
const GENAU = {};
for (const z of `braten:meine metzgerei gefuellter putenrollbraten;gefuellter putenrollbraten
champignon:kulturchampignons braun
hundetrocken:romeo high-premium-trockenfutter;romeo premium-trockenfutter
kaffeefilter:barissimo kaffeefilter
kinderriegel:ferrero kinder pingui;ferrero kinder choco fresh;ferrero milch-schnitte
loeslicherkaffee:barissimo classic mild;barissimo gold;barissimo gold entkoffeiniert
pflaster:vitalis pflaster
rinderrouladen:rinderrouladen
dressing:wonnemeyer salatdressing;delikato salatdressing;penny ready salatdressing
sauerkraut:all seasons weinsauerkraut
teelichter:home creation duftkerze im glas
tiersnack:romeo filet-snacks;romeo premium-dental-snacks;romeo premium-dentalsnacks;romeo soft-snacks;romeo classic kausticks;romeo keks-snacks;cachet knusperkissen;cachet schleck-snacks;cachet premium-sticks
tktorte:coppenrath & wiese lust auf kuchen;coppenrath & wiese cafeteria fein & sahnig;coppenrath & wiese cafeteria
tortillachips:chio tortillas
vollkornbrot:goldaehren volles korn
babysnack:hipp bio-knabber-snacks;erdbaer freche freunde bio-fruchtchips
essig:hengstenberg delikatess-essig;hengstenberg altmeister essig;vitasia reisessig
gewuerze:k-classic gewuerze oder -mischungen;maggi wuerzmischung;ostmann gewuerze;k-bio bio-gewuerze
halloumi:gazi grill- und pfannenkaese
ingwer:chin. brasil. bio-ingwer
kotelett:k-purland wertschaetze schweinekotelett;k-purland nacken- kammkotelett;k-purland wertschaetze nacken- kammsteak;k-purland schweinekotelett;k-purland schweinenackensteak mexico style;metzgerfrisch schweinenackensteaks
tkkraeuter:frosta kraeuter
kraeuterquark:milram fruehlingsquark
leinoel:mazola keimoel
schupfnudeln:henglein frische eierspaetzle
wraps:dueruem company dueruem
baguette:bauernbaguette
cherrytomate:dattelcherrytomaten;cherrystrauchtomaten
eis:ben & jerrys eis;gelatelli premium eisbecher;ben&jerry s eisbecher;nutella oder kinder bueno eisbecher;maelzer & fu eis
gulasch:metzgerfrisch frisches schweinegulasch
kakaodrink:milbona schoko drink
kokosoel:vita dor bio natives kokosnussoel
limo:paulaner limooder spezi
meerrettich:kania tafel- sahnemeerrettich
pfirsich:nektarinen
sojasauce:vitasia soja sauce
tomatensauce:italiamo kirschtomatensauce
trauben:helle trauben, kernlos;helle, kernlose trauben;naturgut kernlose bio-tafeltrauben
backpulver:backpulver
flips:erdnussflips
expressreis:express reis;bens original express reis
forelle:lachsforelle
hefe:trockenbackhefe
kaugummi:heyyy gum
toastbroetchen:finntoastbroetchen roggen
tzatziki:zaziki;wonnemeyer zaziki
raviolidose:speisezeit ravioli
vollkornnudeln:bio vollkorn teigwaren
bonbons:storck kau fruechtchen;vivil salbeibonbons;salvita salbeibonbons
cordonbleu:muehlenhof frische schweine-cordons-bleus
gesichtscreme:oliva nacht-odertagescreme
honig:langnese flotte biene
orange:saftorangen
raeucherlachs:berida stremellachs
zwieback:brandt markenzwieback`.split('\n')) { const [id, l] = z.split(':'); GENAU[id] = new Set(l.split(';')); }
/** Passt ein (gefalteter) Produktname zu einer Ware? g = Warengruppe, wenn der Laden sie nennt, h = Name ohne Marke */
const passt = (w, f, g, h = f) => (GENAU[w.id] && GENAU[w.id].has(f)) || (!g || ERLAUBT[w.g].includes(g)) && (w.ja.test(f) || (h !== f && w.ja.test(h))) && !(w.nein && w.nein.test(f)) && !(w.g === 'og' && OG_NEIN.test(f)) && !(NUR_TK[w.id] && g !== 'tk' && !IST_TK.test(f));
/** Welche Warengruppen von ALDI zu welchen eigenen Gruppen passen */
const ERLAUBT = {og: 'og', br: 'br vo', mi: 'mi ge', fl: 'fl tk', vo: 'vo br fl', tk: 'tk fl', sn: 'sn mi br', ge: 'ge', dr: 'dr ha', ha: 'ha dr', ti: 'ti dr'};
/** Zusammengesetzte Namen: „Edelsalami“ ist Salami, „Blütenhonig“ ist Honig. Was davor stehen darf, ist je Ware festgelegt („Schinkenwürstchen“ ja, „Kauwürstchen“ nein) */
const VORN = {};
for (const z of `salami:edel
heidelbeere:kultur
cherrytomate:nasch|miniroma|cocktailrispen|cocktailstrauch
wuerstchen:schinken|saiten|brueh
chips:kessel|riffel
garnelen:party|rot
knaeckebrot:vollkorn
margarine:halbfett|pflanzen|sonnenblumen
forelle:lachs
lachs:wild
hering:brat
osaft:blut
shampoo:pflege|antischuppen
zahnbuerste:premium
schokolade:vollmilch|milch|alpenvollmilch|alpenmilch|bitter|zartbitter
bruehe:kraft|huehner|rinder
bratwurst:rinds|stadion|gefluegel
honig:blueten|bienen|wald
lebkuchen:butter|oblaten|elisen
taschentuch:papier
wedges:kartoffel
toastbroetchen:weizen
lyoner:schinken
bonbons:kraeuter|hals|frucht
kartoffel:speisefrueh
petersilie:blatt
puddingpulver:vanille|schoko
kloesse:sonntags
spuelmittel:geschirr
leberwurst:guts
schupfnudeln:eier
baguette:bauern|steinofen
broetchen:steinofen
marmelade:heidelbeer|erdbeer|kirsch`.split('\n')) { const [id, l] = z.split(':'); VORN[id] = '(?:(?:' + l + ')-?)?'; }
for (const z of WAREN_ROH.trim().split('\n')) {
  const [kopf, ja, nein] = z.split(' ~ '), [id, n, i, g, m, e, r] = kopf.split('|');
  WAREN[id] = {id, n, i, g, m: +m, e, r: +r, ja: new RegExp('(?<![a-z])' + (VORN[id] || '') + '(?:' + ja + ')'), nein: nein ? new RegExp(nein) : null};
}
/** Andere Namen für dieselbe Ware (ohne Leerzeichen und Bindestriche, wie bei falten) */
const ANDERS = {};
for (const z of `proteinbrot:proteinbrot,lowcarbbrot,highproteinbrot
vollkornbrot:koernerbrot,mehrkornbrot,schwarzbrot
broetchen:broetchen,aufbackbroetchen,semmel,weckle,schrippe
huettenkaese:huettenkaese,cottagecheese,koernigerfrischkaese
halloumi:halloumi,grillkaese
trauben:weintrauben,tafeltrauben
heidelbeere:blaubeeren
moehre:karotten,mohrrueben
gummi:gummibaerchen,fruchtgummi,weingummi
quark:magerquark,speisequark
hafermilch:hafermilch,hafergetraenk
sojamilch:sojamilch
mandelmilch:mandelmilch
milch:vollmilch,hmilch,fettarmemilch
hack:hackfleisch,gehacktes,gemischteshackfleisch,rinderhack,rinderhackfleisch,hackfleischgemischt
haehnchen:haehnchenbrust,haehnchenbrustfilet,haehnchenfilet,huehnchen
pute:putenschnitzel,putenbrustfilet
erdnussbutter:erdnusscreme,erdnussmus,peanutbutter
parmesan:parmigiano,granapadano
tomatendose:passiertetomaten,gehacktetomaten,dosentomaten
kidney:kidneybohnen
pizza:tkpizza,pizza
pommes:pommesfrites
wasser:mineralwasser,sprudel
osaft:osaft,orangensaft
klopapier:klopapier,wcpapier,toilettenpapier
kuechenrolle:kuechentuecher,kuechenpapier,zewa
zahnpasta:zahncreme,zahnpasta
spaghetti:spagetti,spagheti,spaghettini
hack:gehacktes,rinderhack,hackepeter
moehre:karotte,mohrruebe,wurzeln
lauch:porree
heidelbeere:blaubeere
mandarine:clementinen
tomatendose:passiertetomaten,dosentomaten,geschaeltetomaten
marmelade:konfituere
beutelsuppe:tuetensuppe
osaft:osaft
asianudeln:ramen
spueltabs:geschirrspueltabs,spuelmaschinentabs,geschirrtabs
muellbeutel:muellsaecke,muelltueten
putzmittel:putzmittel
kaffee:filterkaffee,kaffee
kaffeekapseln:nespresso
aubergine:aubergine
feta:feta,hirtenkaese,schafskaese
mayo:mayo
salat:eisbergsalat,kopfsalat
binden:damenbinden
colazero:colalight,cocacolazero,pepsimax
nuesse:nuesse
batterien:batterien
kuchen:kuchen
tktorte:torte
rotwein:rotwein
tkbeeren:tkbeeren,beerenmischung
burgerpatties:burger,hamburger,burgerfleisch
burgerbroetchen:burgerbuns,hamburgerbroetchen
milchreis:milchreis
kakaopulver:kakaopulver
kakaodrink:kakao,schokomilch
gefluegelaufschnitt:putenaufschnitt,haehnchenaufschnitt,gefluegelwurst
lyoner:fleischwurst,lyoner
haehnchenschenkel:haehnchenkeulen
ganzeshaehnchen:brathaehnchen
rindersteak:steak
schnitzel:schnitzel
seelachs:fisch,fischfilet
kloesse:knoedel,kloesse
griess:griess
staerke:staerke,maisstaerke
rohrzucker:rohrzucker,braunerzucker
stieleis:waffeleis,eisamstiel
tkbaguette:baguettessalami
bonbons:lutscher,bonbons
salzstangen:cracker,salzgebaeck
tortillachips:nachos,tortillachips
cashews:cashews
rosinen:rosinen,trockenobst,trockenfruechte
nuggets:nuggets,haehnchennuggets
veganerburger:veganeschnitzel,veganesschnitzel,veggieburger,veganeburger
schmelzkaese:toastkaese,schmelzkaese,scheiblettenkaese
camembert:camembert,weichkaese
actimel:trinkjoghurt
eiskaffee:eiskaffee
loeslicherkaffee:instantkaffee
alkoholfreibier:alkoholfreiesbier
sekt:sekt
multisaft:multivitaminsaft,saft
sojasauce:sojasosse
bbqsauce:grillsauce,bbqsauce,grillsosse
tomatensauce:pastasauce,nudelsauce,nudelsosse,tomatensosse
bratensauce:sosse,bratensosse
gewuerze:gewuerze
weissebohnen:weissebohnen
obstkonserve:dosenobst
wcreiniger:wcreiniger
badreiniger:badreiniger
klarspueler:klarspueler
schwaemme:schwaemme,spuelschwaemme,schwamm
spuelung:conditioner
babymilch:pre,premilch
fleischsalat:fleischsalat
geschnetzeltes:haehnchengeschnetzeltes,putengeschnetzeltes,haehnchensteak
ente:ente
suessstoff:suessstoff,erythrit
knabberkerne:nussmix
broetchenfrisch:frischebroetchen
cerealien:cerealien,schokokissen
dessert:nachtisch,dessert
vitamine:vitamintabletten
tiersnack:leckerlis`.split('\n')) { const [id, l] = z.split(':'); if (WAREN[id]) for (const n of l.split(',')) ANDERS[n] = id; }
const kern = t => falten(t).replace(/[^a-z0-9]/g, ''), stamm = t => t.length > 5 ? t.replace(/(en|n|s|e)$/, '') : t;
const NAMEN = new Map(); // jede Schreibweise -> Ware
// Bei Sammelwaren wie „Bulgur / Quinoa“ bleibt ein einzelner Begriff eine genaue Suche, außer beides ist austauschbar
const TEILBAR = /^(pfirsich|weisskohl|schmand|feta|salat|fladenbrot|kloesse|roesti|mettwurst|tortellini|schupfnudeln|lyoner|cabanossi|hering|tomatensauce|kotelett|wedges|stieleis|suppe|kuchen|tktorte|burrata|harzer|gewuerze|erbsen|blauschimmel|haarspray|teelichter|schwaemme)$/, SAMMEL = Object.keys(WAREN).slice(Object.keys(WAREN).indexOf('kiwi'));
for (const w of Object.values(WAREN)) for (const n of [...(/ \/ | & /.test(w.n) && SAMMEL.includes(w.id) ? [] : [w.id]), w.n, w.n.replace(/\s*\(.*\)/, ''), ...(!SAMMEL.includes(w.id) || TEILBAR.test(w.id) ? w.n.replace(/\s*\(.*\)/, '').split(/ \/ | & /) : [])]) if (!NAMEN.has(stamm(kern(n)))) NAMEN.set(stamm(kern(n)), w);
for (const [n, id] of Object.entries(ANDERS)) NAMEN.set(stamm(kern(n)), WAREN[id]);
/** Eingetippten Text einer Ware zuordnen: „Milch“ -> Milch, „Eiweiß Brot“ -> Eiweißbrot, „Kerrygold“ bleibt Text */
const wareZu = t => NAMEN.get(stamm(kern(t)));
/** Kein anderer Name, aber die naheliegende Ware: nur als Vorschlag beim Suchen im Katalog */
const NAH = {};
for (const z of `nudeln:penne,fusilli,farfalle,makkaroni,maccheroni,tagliatelle,bandnudeln,rigatoni,spirelli,pasta
nusscreme:nutella
frischkaese:philadelphia
gummi:haribo,gummibaerchen
limo:fanta,sprite
energy:redbull,monster
taschentuch:tempo
gyros:doener
gewuerze:curry,zimt,oregano,muskat,kuemmel
kuchen:muffins,berliner,donuts,krapfen
schokoriegel:kinderschokolade,snickers,mars,twix
wraps:tortillas
bbqsauce:salsa
gefluegelaufschnitt:mortadella
haehnchen:huhn,haehnchen,huehnchen
champignon:pilze`.split('\n')) { const [id, l] = z.split(':'); for (const n of l.split(',')) NAH[n] = id; }
/** Ein bis zwei Tippfehler: wie viele Buchstaben unterscheiden sich? */
const abstand = (a, b) => { let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; };
/** Waren zu einem Suchwort: Name, andere Namen („Porree“), Naheliegendes („Penne“ -> Nudeln), sonst kleine Tippfehler */
function katalogSuche(t) {
  const f = falten(t), k = kern(t), alle = Object.values(WAREN); if (!k) return alle;
  const l = new Set([wareZu(t)]), wort = w => (' ' + falten(w.n)).includes(' ' + f + ' ') || falten(w.n).endsWith(' ' + f) || falten(w.n) === f;
  for (const w of alle) if (wort(w)) l.add(w); for (const w of alle) if (falten(w.n).startsWith(f)) l.add(w); for (const w of alle) if (falten(w.n).includes(f) || kern(w.n).includes(k)) l.add(w);
  if (k.length > 2) { for (const [n, w] of NAMEN) if (n.startsWith(k)) l.add(w); for (const [n, id] of Object.entries(NAH)) if (n.startsWith(k)) l.add(WAREN[id]); }
  l.delete(undefined); if (l.size || k.length < 5) return [...l];
  let b = k.length < 8 ? 1 : 2; for (const [n, w] of [...NAMEN, ...Object.entries(NAH).map(([n, id]) => [n, WAREN[id]])]) { const d = Math.abs(n.length - k.length) > 2 ? 9 : Math.min(abstand(k, n), abstand(stamm(k), n)); if (d < b) { b = d; l.clear(); } if (d === b) l.add(w); }
  return [...l].slice(0, 6);
}
