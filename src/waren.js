/* ---------- Warenkatalog: id|Name|Symbol|Gruppe|Menge|Einheit|Richtwert in Cent ~ passt ~ passt nicht ----------
   Geprüft wird „Marke Name“ in Kleinbuchstaben, Umlaute als ae/oe/ue/ss. */
const GRUPPEN = {og: 'Obst & Gemüse', br: 'Brot & Frühstück', mi: 'Milch, Käse & Eier', fl: 'Fleisch & Fisch', vo: 'Vorrat', tk: 'Tiefkühl', sn: 'Süßes & Snacks', ge: 'Getränke', dr: 'Drogerie', ha: 'Haushalt', ti: 'Tier & Baby'};
const WAREN_ROH = `
banane|Bananen|🍌|og|1000|g|119 ~ bananen?\\b ~ chips|saft|milch|quetsch|trocken|schoko|brot|joghurt|smoothie|drink
apfel|Äpfel|🍎|og|1000|g|199 ~ aepfel|tafelaepfel|\\bapfel (rot|elstar|braeburn|jonagold|gala|pink) ~ saft|mus|chips|kuchen|ring|kompott|granat|strudel|tasche
birne|Birnen|🍐|og|1000|g|249 ~ birnen?\\b ~ dose|saft|abate|led |gluehb|getrocknet|halbe
orange|Orangen|🍊|og|2000|g|299 ~ orangen\\b ~ saft|nektar|marmelade|limo|schoko|kuchen|tee|drink|bluete|mandarin|tiramisu
mandarine|Mandarinen|🍊|og|750|g|199 ~ mandarinen|clementinen|satsumas ~ dose|konserve|saft|quark|joghurt|abgetropft
zitrone|Zitronen|🍋|og|500|g|129 ~ zitronen\\b ~ saft|limonade|tee|kuchen|reiniger|joghurt|gras|\\bduft|backmisch|rolle
trauben|Trauben|🍇|og|500|g|199 ~ (tafel|wein)?trauben\\b ~ saft|zucker|wein|schoko|rosinen|kern
erdbeere|Erdbeeren|🍓|og|500|g|299 ~ erdbeeren\\b ~ joghurt|tiefk|konf|quark|schoko|getrock|gefriergetr|\\btk\\b|saft|frucht|mix
heidelbeere|Heidelbeeren|🫐|og|300|g|279 ~ heidelbeeren|blaubeeren ~ joghurt|tiefk|konf|quark|saft|\\btk\\b|glas|gefrier|getrock|schoko|kultur-?joghurt
avocado|Avocado|🥑|og|1|st|99 ~ avocados?\\b ~ oel|creme|guac|dip|aufstrich|shampoo|maske|handcreme
kartoffel|Kartoffeln|🥔|og|2000|g|229 ~ kartoffeln\\b|drillinge ~ suess|chips|salat|puffer|brat|kloss|kroketten|suppe|sticks|ecken|gratin|puree|ofen|schael|stampf|rosmarin|fertig|wedges
suesskartoffel|Süßkartoffeln|🍠|og|1000|g|199 ~ suesskartoffeln?\\b ~ pommes|chips|fries|suppe|puree
zwiebel|Zwiebeln|🧅|og|1000|g|129 ~ zwiebeln\\b ~ roest|ringe|brot|mett|suppe|silber|baguette|gewuerfelt|wurst|perl|blumen|granul|lauch|frueh
knoblauch|Knoblauch|🧄|og|200|g|149 ~ knoblauch\\b ~ brot|baguette|sauce|pulver|butter|granul|dip|wurst|oel|creme|kraeuter|pfeffer|oliven|garnelen|salz|gewuerz|presse
tomate|Tomaten|🍅|og|500|g|149 ~ (rispen|strauch|roma|cherry|datteln?|cocktail|mini|honig|snack|kirsch|fleisch|pflaumen|cherryrispen)?tomaten\\b ~ gehackt|getrocknet|passiert|geschaelt|stueckig|dose|suppe|mark|sauce|ketchup|ganze|mozz|saft|pesto|oel|kidney|feta|reis|creme|pulpo|thunfisch|hering|makrele|sardine
gurke|Salatgurke|🥒|og|1|st|69 ~ (salat|bio-|schlangen|mini)gurken?\\b|^gurken?\\b ~ gewuerz|glas|essig|senf|cornichon|gewuerzgurken|snack|salz|relish|eingelegt|maske|topf
paprika|Paprika|🫑|og|500|g|179 ~ paprika( mix| rot| spitz|mix| tricolore|, )|^(gemuese|spitz|rote |bio )?paprika$|spitzpaprika|gemuesepaprika|paprikaschoten ~ chips|pulver|gewuerz|sauce|edelsuess|creme|gefuellt|dip|frischkaese|salami|wurst|streifen|flips|geroestet|gegrillt|nuss
moehre|Möhren|🥕|og|1000|g|99 ~ (speise|bio-?|bund|snack)?(moehren|karotten)\\b ~ saft|erbsen|salat|dose|brei|kuchen|suppe|glas|puree|brot
salat|Kopfsalat / Eisberg|🥬|og|1|st|99 ~ eisbergsalat|kopfsalat|romana ?(salat|herzen)|mini-?romana|salatherzen ~ dressing|mix|geschnitten
brokkoli|Brokkoli|🥦|og|500|g|129 ~ brok?koli\\b|broccoli ~ tiefk|\\btk\\b|suppe|rahm|auflauf|nugget|gefroren|gemuesemix|roeschen
zucchini|Zucchini|🥒|og|500|g|119 ~ zucchini\\b ~ gegrillt|puffer|antipasti|nudeln|suppe
champignon|Champignons|🍄|og|400|g|169 ~ champignons?\\b ~ dose|glas|rahm|konserve|geschnitten|suppe|sauce|gefuellt|scheiben|abgetropft|\\btk\\b|backteig|pizza|1\\. wahl
ingwer|Ingwer|🫚|og|250|g|99 ~ ^(bio |speise)?-?ingwer$ ~ tee|shot|saft|keks
toast|Toastbrot|🍞|br|500|g|79 ~ (butter|vollkorn|weizen|american|super|sandwich|mehrkorn|dreikorn|golden|buttermilch)[ -]?toast|toastbrot|^toast\\b ~ kaese|schmelz|toaster|broetchen|schinken|hawaii|geschmack
brot|Brot (geschnitten)|🍞|br|500|g|129 ~ (misch|vollkorn|roggen|bauern|mehrkorn|korn|dinkel|krusten|schwarz|land|sonnenblumen|kuerbiskern|weizen|saaten|haus)[a-z-]*brot\\b|pumpernickel ~ knaecke|back|aufstrich|abend|broetchen|toast|messer|mischung|chips|butter|eiweiss|protein|haehnchen|sandwich|nuss|huhn
broetchen|Brötchen zum Aufbacken|🥖|br|450|g|79 ~ (aufback|weizen|baguette|bauern|mehrkorn|roggen|laugen|ofen|krusten|kaiser|sonntags|knack|frische)[ a-z-]*(broetchen|semmeln|brezeln) ~ milch|burger|mett|hot|rosinen|schoko|frikadelle|toast
nudeln|Nudeln|🍝|vo|500|g|79 ~ spaghetti\\b|penne\\b|fusilli|\\bnudeln\\b|farfalle|spirelli|rigatoni|makkaroni|bandnudeln|\\bpasta\\b ~ sauce|gericht|bolognese|carbonara|instant|sugo|salat|auflauf|mac|suppe|pfanne|snack|asia|mie|gefuellt|linsen|kichererbsen|reis|cup|frisch|pesto|gericht|\\bmit\\b|glasnudel|tiefk|schoko|konjak|gebraten|zucchini|creme|\\bin\\b|geschirr|topf|teller
reis|Reis|🍚|vo|1000|g|149 ~ (langkorn|basmati|parboiled|spitzen|jasmin|risotto|natur|duft|sushi|kochbeutel|milch)[ -]?reis\\b|^reis\\b ~ milchreis mit|dessert|waffel|gericht|fertig|drink|express|topping|minute|becher|vanille|zimt|schoko|muellermilch|kokos|pfanne|express|snack
mehl|Weizenmehl|🌾|vo|1000|g|59 ~ weizenmehl|^mehl\\b ~ vollkorn|mandel|kokos|panier|tortilla
zucker|Zucker|🍚|vo|1000|g|89 ~ (raffinade|fein|kristall|weiss|ruebe?n|haushalts)[ a-z-]*zucker|^zucker\\b ~ puder|vanill|gelier|braun|wuerfel|ohne|rohr|watte|kokos|trauben|hagel|frei|reduziert|ersatz|\\brohr
salz|Salz|🧂|vo|500|g|29 ~ (jod|speise|tafel|meer|stein|siede)[ a-z-]*salz\\b|geschirr ~ brezel|butter|stange|spuelm|regenerier|karamell|erdnu|cracker|maschinen|chips|gebaeck|nuss|kern|mandel|bad|auftau|streu|waffel
haferflocken|Haferflocken|🥣|br|500|g|69 ~ haferflocken ~ keks|schoko|riegel|drink|brot
muesli|Müsli|🥣|br|750|g|229 ~ muesli ~ riegel|joghurt|schale|drink|fries|erdnuss
cornflakes|Cornflakes|🥣|br|500|g|149 ~ corn ?flakes ~ schoko|riegel|panier
marmelade|Marmelade|🍓|br|450|g|149 ~ konfituere|marmelade|fruchtaufstrich ~ glas leer|gelierzucker|kuchen
nusscreme|Nuss-Nougat-Creme|🍫|br|400|g|199 ~ nuss-? ?nougat|nutella|nusspli|haselnuss-?creme|schokocreme ~ eis|riegel|waffel|b ready|biscuit|keks|croissant|kugel|praline|tafel|protein|marzipan|gebaeck|muffin|pudding|berliner|\\bgo\\b|ei\\b|hoernchen
honig|Honig|🍯|br|500|g|349 ~ honig\\b ~ melone|tomate|senf|muesli|nuss|bonbon|lebkuchen|tee|drink|whisk|shampoo|brust|duft|huhn|marinade|bbq|dusch|likoer|creme|wein|salz|milch|tortell
oel|Speiseöl|🫒|vo|1000|ml|159 ~ (sonnenblumen|raps|speise|pflanzen|brat)oel ~ kern|creme|thunfisch|makrele|spray|\\bin\\b|tomaten|sardine
olivenoel|Olivenöl|🫒|vo|750|ml|599 ~ olivenoel ~ \\bin\\b|\\bmit\\b|thunfisch|seife|creme|sardine|antipasti|chips|dusch|shampoo|cracker|margarine|butter|streich
essig|Essig|🍶|vo|750|ml|79 ~ (tafel|weinbrand|apfel|branntwein|kraeuter|weisswein|rotwein)[ -]?essig ~ reiniger|essenz|chips|gurk|creme|zwiebel
tomatenmark|Tomatenmark|🥫|vo|200|g|69 ~ tomatenmark ~ 
tomatendose|Tomaten (Dose/passiert)|🥫|vo|400|g|49 ~ (gehackte|passierte|geschaelte|stueckige|ganze)[ a-z-]*tomaten|passata|tomaten (gehackt|passiert|stueckig|geschaelt) ~ sugo|sauce|getrocknet
kidney|Kidneybohnen|🫘|vo|255|g|69 ~ (rote )?kidney[ -]?bohnen ~ chili|salat|eintopf
mais|Mais (Dose)|🌽|vo|300|g|69 ~ gemuesemais|zuckermais|goldmais|sonnenmais|mais\\b ~ chips|waffel|flips|kolben|snack|popcorn|kidney|griess|staerke|tortilla|mehl|thunfisch|salat|nachos|gebaeck|cracker|frisch|baby|knabber|brot|taco|gebaeck|mix
thunfisch|Thunfisch (Dose)|🐟|vo|195|g|109 ~ thunfisch\\b ~ pizza|salat|steak|creme|katze|wrap|sushi|tatar|aufstrich|snack|brotaufstrich|pasta|\\btk\\b|kaese|sandwich|baguette|felix|whiskas|vegan|dip|\\btopic|gigante
ketchup|Ketchup|🍅|vo|500|ml|149 ~ ketchup ~ chips|snack|flips
mayo|Mayonnaise|🥚|vo|500|ml|179 ~ mayonnaise|\\bmayo\\b ~ salat|thunfisch|chips|hering
senf|Senf|🌭|vo|200|ml|59 ~ senf\\b ~ gurk|hering|sauce|dressing|rouladen|honig|eier|kruste|braten|filet|brezel|cracker|matjes|frikadelle|steak|ei\\b
bruehe|Gemüsebrühe|🍲|vo|120|g|129 ~ bruehe\\b|bouillon ~ fertig|suppentopf|wurst|bohne
milch|Milch|🥛|mi|1000|ml|99 ~ (voll|h-|weide|frische|haltbare|fettarme|alpen|land|heu|frisch|bio-?|protein)[ a-z0-9,%-]*milch\\b|^milch\\b ~ butter|kokos|mandel|hafer|soja|reis|schoko|kondens|dose|laktosefrei|kakao|schnitte|pulver|kaffee|joghurt|kefir|dessert|creme|getraenk|shake|eis|ziege|schaf|bonbon|koerper|kaese|mozzarella|sauer|dick|banane|erdbeer|quark|likoer|butterkeks|vanille|brot|condensed|tafel|sahne|lotion|reinigung|muellermilch|geschmack|broetchen
hafermilch|Haferdrink|🌾|mi|1000|ml|99 ~ hafer-?(drink|milch) ~ barista|kakao|schoko|vanille|banane
butter|Butter|🧈|mi|250|g|149 ~ (marken|suessrahm|sauerrahm|weide|irische|mild|deutsche)[a-z -]*butter\\b|^butter\\b|kerrygold (original|butter|ungesalzen) ~ keks|milch|kraeuter|toast|erdnuss|gebaeck|croissant|hoernchen|koerper|streichzart|mit rapsoel|brezel|schmalz|spekulatius|mandel|nuss|kuchen|koch|back|zubereitung|geschmack|stollen|bohnen|butterkaese|chicken|laktosefrei|blaetterteig|body|gipfel|spritz
margarine|Margarine|🧈|mi|500|g|119 ~ margarine|\\brama\\b|lätta|laetta|becel|sanella ~ cremefine|kochcreme|culinaire
eier|Eier (10 Stück)|🥚|mi|10|st|199 ~ \\beier\\b|(freiland|bio-?|bodenhaltungs?|huehner|frische)-?eier ~ likoer|nudeln|salat|schoko|ostern|spaetzle|gefuellt|gekocht|bunt|farbe|kocher|ueberrasch|pfann|waffel|stich|hering|senf
joghurt|Joghurt Natur|🥣|mi|500|g|79 ~ (natur-?|griechischer |fettarmer |cremiger |milder |sahne)[ a-z]*joghurt|joghurt (natur|mild|pur|griechischer)|naturjoghurt ~ frucht|erdbeer|drink|honig|vanille|dressing|schoko|muesli|dip|kirsch|pfirsich|hafer|soja|kokos|tzatziki|eis|protein|gums|pflanz|vegan
fruchtjoghurt|Fruchtjoghurt|🍓|mi|500|g|99 ~ (frucht|erdbeer|kirsch|vanille|pfirsich|sahne|rahm)[ a-z-]*joghurt|joghurt[ a-z]* (erdbeer|frucht|kirsch|vanille|pfirsich|himbeer)|almighurt ~ fruchtzwerge|drink|eis|riegel|schoko|gums|muesli|getrocknet|natur|bonbon|tafel
quark|Quark|🥣|mi|500|g|119 ~ (speise|mager)?quark\\b ~ baellchen|kuchen|dessert|kraeuter|erdbeer|frucht|creme|stollen|tasche|vanille|protein|broetchen|mit |strudel|himbeer|keul|ini
sahne|Schlagsahne|🥛|mi|200|g|89 ~ (schlag|frische )-?sahne|^sahne\\b|schlagsahne ~ sprueh|joghurt|likoer|torte|sauce|hering|steif|kaese|festiger|pudding|bonbon|vegan|kaffee|geschnetz|vollmilch|eis
schmand|Schmand / Crème fraîche|🥣|mi|200|g|69 ~ schmand|creme fraiche|saure sahne ~ kuchen|kraeuter|flamm|chips
frischkaese|Frischkäse|🧀|mi|200|g|109 ~ frischkaese|philadelphia|miree ~ torte|gefuellt|ravioli|brot|taler|dip|milka|vegan|koernig
kaese|Käse in Scheiben|🧀|mi|250|g|189 ~ (gouda|emmentaler|edamer|butterkaese|tilsiter|maasdamer|leerdammer)|schnittkaese|kaesescheiben|kaeseaufschnitt ~ gerieben|reibe|streukaese|salami|vegan|sandwich|toast|snack|cracker|wuerfel|schmelz|pizza|stueck|ziege|chips|schaf|wurst|burger|gebaeck|stange|panier|baellchen|gebrieben
reibekaese|Geriebener Käse|🧀|mi|200|g|169 ~ gerieben(er|e|)\\b.*|reibekaese|streukaese|pizzakaese|kaese gerieben ~ parmes|padano|grana|hartkaese|vegan|apfel|kartoffel|mandel|nuss|pecorino|zitrone|knoblauch|meerrettich
mozzarella|Mozzarella|🧀|mi|125|g|79 ~ mozzarella ~ gerieben|sticks|pizza|panini|tomaten|baguette|gefuellt|snack|tortelloni|gnocchi|vegan|burger|schnitzel|salat|teig|buffel|bueffel|di bufala|flammk|streif|ravioli
feta|Feta / Hirtenkäse|🧀|mi|200|g|149 ~ \\bfeta\\b|hirtenkaese|salakis|patros ~ creme|oliven|gefuellt|gewuerfelt|dip|wuerfel|tasche|vegan|\\bmit\\b|spinat|burek|pide|salat|krainer
hack|Hackfleisch|🥩|fl|500|g|449 ~ hackfleisch|rinderhack|schweinehack|\\bhack\\b ~ vegan|vegetar|like|sauce|baellchen|gewuerz|topf|braten|pflanz|soja|erbsen|wurzer|steak|puten|veg|suppe|nudel
haehnchen|Hähnchenbrust|🍗|fl|600|g|599 ~ haehnchen-?(brust|innen)[ a-z-]*|haehnchenbrustfilet ~ aufschnitt|hauchzart|wurst|nugget|geraeuch|gebrat|gegart|in scheiben|salat|snack|paniert|schnitzel|curry|minuten|gewuerz|streifen gebr|hauch|spiess|gefuellt|\\bbrustscheiben|delikatess|vegan|trocken|pfanne|wrap|baguette|sandwich
lachs|Lachsfilet|🐟|fl|250|g|499 ~ lachsfilets?\\b|lachs-?(filet|portion) ~ geraeuchert|raeucher|kasseler|schinken|burger|katze|sahne|creme|spinat|pfanne|wuerfel|gratin|blaetterteig|stremel|graved|alaska|pastete|salat|seelachs
fischstaebchen|Fischstäbchen|🐟|tk|450|g|249 ~ fischstaebchen ~ vegan|vegetar|burger
salami|Salami|🥓|fl|200|g|189 ~ salami\\b ~ pizza|baguette|snack|vegan|piccolini|sticks|mini|kaese|flammk|vegetar|panini|brot|cabanossi|croissant|stange|chips|taler|bifi|steinofen|mühlen|sandwich|style|wheaty|aufschnitt
schinken|Kochschinken|🥓|fl|200|g|199 ~ (koch|hinter|form|delikatess|vorder|saftig)[ a-z-]*schinken\\b ~ nudel|pizza|baguette|wuerfel|wurst|vegan|toast|roh|vegetar|schwarzw|salat|kaese|croissant|kruste|schinkenbraten
speck|Speckwürfel|🥓|fl|250|g|199 ~ speck-?wuerfel|schinken-?wuerfel|bacon-?wuerfel|baconwuerfel ~ vegan|vegetar
wuerstchen|Wiener Würstchen|🌭|fl|400|g|299 ~ wiener\\b|wuerstchen|bockwurst|frankfurter ~ vegan|vegetar|schlafrock|kranz|kaffee|walzer|snack|dose|glas|mini|kaese|hund|kartoffel|katze|eintopf|suppe|boden|sauce|schnitzel|gruene
pommes|Pommes|🍟|tk|1000|g|229 ~ pommes|backofen ?frites ~ suess|chips|sauce|snack|gewuerz|salz|dino|flips|sticks|gemuese|schneider
pizza|Tiefkühlpizza|🍕|tk|350|g|249 ~ (steinofen|holzofen|ristorante|stein|salami|tk|tradizionale|die ofenfrische|unsere natur|big city|margherita|speciale|mozzarella)[ a-z-]*pizza|pizza (salami|margherita|speciale|mozzarella|tonno|hawaii|prosciutto|funghi|spinaci|thunfisch|verdura|4|vier|diavolo)|dr\\.? oetker (ristorante|die ofenfrische|tradizionale)|wagner (big|steinofen|original|die backfrische) ~ teig|snack|broetchen|sauce|gewuerz|baguette|flammk|kaese\\b|schneider|mini|piccolini|chips|stein$|cracker|schnecke|dog|cup|kuchen|tasche|suppe
spinat|Rahmspinat|🥬|tk|450|g|139 ~ (rahm|blatt)?-?spinat\\b ~ gnocchi|tortell|pizza|lachs|tasche|baby|ravioli|feta|ricotta|schupf|lasagne|maultasche|burek|quiche|kaese|pide|borek|nugget|pelmeni
tkgemuese|Buttergemüse / Gemüsemix|🥦|tk|750|g|199 ~ (butter|pfannen|kaiser|suppen|sommer|wok|asia|rahm)[ -]?gemuese|gemuese-?(mix|pfanne|mischung) ~ maultasche|chips|konserve|reis|haehnchen|glas|dose|frites|snack|bruehe|gyoza
eis|Eis (Becher)|🍨|tk|900|ml|299 ~ (vanille|schoko|erdbeer|sahne|familien|eis|cremissimo)[ a-z-]*eis\\b|eiscreme|cremissimo|landliebe eis ~ kaffee|tee|maschine|wuerfel|reis\\b|waffel|schokolinsen|preis|hoernchen|konfekt|stiel|riegel|bergsalat|mix|likoer|weiss|sandwich|protein
schokolade|Schokolade (Tafel)|🍫|sn|100|g|129 ~ schokolade\\b|\\bmilka\\b|ritter sport|tafelschokolade|alpenmilch ~ heiss|trink|keks|eis|pudding|riegel|kuchen|likoer|drink|pralin|getraenk|osterh|weihn|figur|mousse|dragee|banane|croissant|creme|zarte momente|nuss-|kugel|broetchen|waffel|mandeln|loeffel|snack|nikol|brezel|kakao|herzen|linsen|joghurt|dessert|cookie|philadelphia|adventsk|dose|bonbon|lebkuch|muffin|fondue|wuerfel|kuvert|block|back|toffee|spritz|muellermilch|milbona alpenmilch
chips|Chips|🥔|sn|150|g|129 ~ chips\\b|chipsfrisch|crunchips|pringles|stapelchips ~ gemuese|tortilla|linsen|banane|kokos|nacho|protein|mais|apfel|cookie|schoko|lauch|kichererb|brot|holz|fish|raeucher|salsa|pita|shrimps|krabben|tomatenchips|poppadom|raffinierte|rote bete
kekse|Kekse|🍪|sn|300|g|149 ~ \\bkekse?\\b|butterkeks|cookies|leibniz|prinzenrolle|doppelkeks ~ eis|teig|riegel|hund|dose$|glueck|backmisch|ausstech|katze|baby|protein|crunch|creme$|cookie dough|aufstrich
gummi|Fruchtgummi|🍬|sn|200|g|99 ~ fruchtgummis?|haribo|gummibaer|katjes|trolli|weingummi ~ vitamin|handsch|hustenb|calcium
nuesse|Erdnüsse / Nüsse|🥜|sn|200|g|149 ~ erdnuesse|erdnuss-?kerne|nussmix|nuss-? ?mix|cashew(kerne|s)\\b|studentenfutter ~ schoko|flips|creme|butter|riegel|eis|mus|nougat|drink|keks|locken|wasabi|dragee|sauce|m&m
wasser|Mineralwasser (6 × 1,5 l)|💧|ge|9000|ml|174 ~ mineralwasser|sprudel\\b|(stilles|medium|classic|natuerliches)[ a-z]* ?(mineral)?wasser ~ \\+|mit geschmack|zitrone|koch|badezusatz|flavou?r|aroma|himbeere|spender|sprudler|apfel|gurke
cola|Cola|🥤|ge|1500|ml|139 ~ \\bcola\\b|coca-? ?cola|\\bpepsi\\b ~ gummi|schnaps|bonbon|kracher|whisk|rum\\b|mix$|flaschen haribo|eis|fanta oder$|dose haribo|jack|lutsch|sirup|vodka|korn
limo|Limonade|🥤|ge|1500|ml|89 ~ limonade|\\bfanta\\b|\\bsprite\\b|orangenlimo|zitronenlimo ~ schwip|gummi|sirup|cola|bonbon|eis|tonic|gin|wodka|vodka|bier
apfelsaft|Apfelsaft|🧃|ge|1000|ml|129 ~ apfelsaft ~ schorle|essig|kirsch|punsch|gelee
osaft|Orangensaft|🧃|ge|1000|ml|199 ~ orangensaft|orangen-?direktsaft ~ nektar|limo|sirup|sekt|campari|multi
eistee|Eistee|🧊|ge|1500|ml|119 ~ eistee|ice ?tea ~ pulver|gummi|likoer|vodka|long island|granulat|sirup
energy|Energydrink|⚡|ge|250|ml|89 ~ energy ?-?drink|red bull|\\bmonster\\b|rockstar energy ~ gel|riegel|gummi|pulver|shot|vodka
kaffee|Kaffee (gemahlen)|☕|ge|500|g|599 ~ (filter|roest|crema|gemahlener|bohnen|melitta|jacobs|dallmayr|tchibo|eduscho)[ a-z-]*(kaffee|kroenung|prodomo|bohnen|auslese|crema)\\b|kaffee gemahlen ~ ganze bohnen|kaffeebohnen|caffe crema|pads?\\b|kapsel|loeslich|instant|weisser|becher|tasse|drink|milch|likoer|eis|maschine|latte|cappuccino|kaffeefilter|tabs|filtertuet|creamer|getraenk|muehle|classic mild 3|schoko|bueffel|sahne|3in1|2in1|gold
tee|Tee|🍵|ge|40|g|99 ~ (kraeuter|pfefferminz|fruechte|schwarz|gruen|kamillen|fenchel|rooibos|ingwer|earl)[ a-z-]*tee\\b|teebeutel ~ eistee|ei\\b|licht|tasse|drink|kanne|glas|likoer|kombucha|pulver
bier|Bier (Kasten 20 × 0,5 l)|🍺|ge|10000|ml|1299 ~ \\bpils(e?ner)?\\b|\\bbier\\b|export\\b|\\bhelles\\b|weissbier|krombacher|bitburger|veltins|warsteiner|becks|hasseroeder|radeberger|paulaner|oettinger ~ teig|schinken|wurst|brot|glas|gulasch|shampoo|cola|alkoholfrei|radler|limo|kaese|senf|knacker|spezi|bierfass
wein|Wein|🍷|ge|750|ml|299 ~ (rot|weiss|rose)-?wein\\b|merlot|riesling|grauburgunder|dornfelder|chardonnay|primitivo|tempranillo ~ gluehwein|essig|gummi|sauce|hefe|alkoholfrei|schorle|weinpaket|rinder|creme|braten|glas|gulasch|kaese|sekt|frizz|sauerkraut|salami|hering|sprizz|entrecote
klopapier|Toilettenpapier|🧻|dr|10|st|395 ~ toilettenpapier|klopapier|toilettentissue ~ feucht|halter|staender|reiniger
kuechenrolle|Küchenrolle|🧻|ha|4|st|249 ~ kuechenrollen?|kuechentuecher|haushaltsrolle|zewa wisch ~ halter|staender|alu
taschentuch|Taschentücher|🤧|dr|30|st|199 ~ taschentuecher|\\btempo\\b ~ box|feucht|toilett|kuechen|kosmetik
zahnpasta|Zahnpasta|🪥|dr|125|ml|99 ~ zahn(pasta|creme|gel) ~ buerste|spuel|kinder|prothes|haft|junior|dose
duschgel|Duschgel|🚿|dr|300|ml|99 ~ dusch(gel|e|bad|creme)?\\b|cremedusch|duschgel ~ vorhang|kopf|gutschein|schaumbad|matte|stange|abzieher|korb|haube|kabine|armatur|haltegriff|schlauch|system|hocker|regal|tuch
shampoo|Shampoo|🧴|dr|300|ml|129 ~ shampoo\\b ~ trocken|hund|auto|teppich|baby|katze|tier|festes
seife|Handseife|🧼|dr|500|ml|99 ~ (fluessig|hand|creme)-?seife|handwasch ~ spender|nachfuellbeutel gross|no-?touch|buerste
deo|Deo|🧴|dr|150|ml|149 ~ \\bdeo\\b|deodorant|deospray|antitranspirant ~ stein|wc|raum|schuh|duschgel
waschmittel|Waschmittel|🧺|ha|20|st|399 ~ (voll|color|fein|fluessig|universal|bunt)?waschmittel|waschpulver|\\bpersil\\b|\\bariel\\b|\\bspee\\b|\\blenor\\b.*wasch|weisser riese|waschgel ~ hygiene|tablett reini|weichsp|entfaerb|maschinen|wollwasch|duftperl|hand$
spuelmittel|Spülmittel|🧽|ha|500|ml|89 ~ spuelmittel|\\bpril\\b|\\bfairy\\b|handspuel ~ tabs|maschinen|klarspuel|caps|all in|platinum|geschirrreiniger|salz|platin|power
spueltabs|Spülmaschinentabs|🧽|ha|40|st|349 ~ (geschirr|spuel|maschinen)[ a-z-]*(tabs|caps)|\\bsomat\\b|finish (quantum|ultimate|power|all) ~ tabs all in|pfleger|klarspuel|salz|deo|reiniger ?gel|wasch|fairy konzentrat
muellbeutel|Müllbeutel|🗑️|ha|20|st|129 ~ muellbeutel|muellsaecke|abfallbeutel ~ kosmetik|bio-?muell|hund|eimer
putzmittel|Allzweckreiniger|🧽|ha|1000|ml|129 ~ (allzweck|universal|neutral|haushalts)[ -]?reiniger|\\bajax\\b|meister proper|der general ~ tuecher|glas|bad|wc|teppich|backofen|schwamm|pistole
windeln|Windeln|👶|ti|40|st|599 ~ windeln?\\b|pampers|babydream ~ feucht|eimer|schwimm|unterlagen|beutel|wipes|inkontinenz
feuchttuch|Feuchttücher (Baby)|👶|ti|80|st|99 ~ (baby-?)?feuchttuecher ~ toilett|boden|allzweck|moebel|brillen|kosmetik|glas|hygiene|bildschirm|swiffer
katzenfutter|Katzenfutter nass|🐱|ti|1200|g|349 ~ katzen-?(futter|nahrung|nass)|whiskas|\\bfelix\\b|\\bsheba\\b|kitekat|\\bcat\\b.*(nass|futter|gelee) ~ trocken|snack|streu|milch|sticks|crunch|dreamies|temptations|kissen|fiitz|broet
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
parmesan|Parmesan|🧀|mi|200|g|399 ~ parmigiano|parmesan\\b|grana padano ~ mayo|sauce|pizza|chips|pasta|ravioli
pudding|Pudding|🍮|mi|200|g|59 ~ (sahne|schoko|vanille)?-?pudding\\b ~ pulver|protein|reis|trifft|wackel|griess|dessert-|schokolinsen|marshm|keks|pistach|topping|smarties
proteinpudding|Proteinpudding|🍮|mi|200|g|89 ~ protein[a-z -]*pudding|pudding[a-z -]*protein ~ pulver
sojamilch|Sojadrink|🥛|mi|1000|ml|99 ~ soja[ -]?(drink|milch) ~ schoko|vanille
mandelmilch|Mandeldrink|🥛|mi|1000|ml|149 ~ mandel[ -]?(drink|milch) ~ gebrannt|schoko
raeucherlachs|Räucherlachs|🐟|fl|200|g|449 ~ raeucherlachs|lachs[ ,]+geraeuchert ~ salat|aufstrich|pizza|frischk|wrap
pute|Putenbrust|🍗|fl|500|g|699 ~ puten-?(brustfilet|brust|schnitzel|minifilet)\\b ~ finesse|aufschnitt|wiener|koch|gebraten|spezialit|wurst
leberwurst|Leberwurst|🥓|fl|200|g|129 ~ (hausmacher wurst|(land|sahne|kalbs|haehnchen|bio-?)*leberwurst) ~ vegan|vegetar|blutwurst
bratwurst|Bratwurst|🌭|fl|400|g|279 ~ (rost|schweine-?|bio-?|grobe |nuernberger )*(rost)?bratwu(e)?rste?\\b ~ vegan|vegetar|brat-?set
tofu|Tofu|🧊|vo|200|g|119 ~ (bio-?)?tofu\\b ~ burrito|wurst|bowl
hummus|Hummus|🥣|vo|200|g|89 ~ hummus\\b ~ wrap|falafel|chips
blumenkohl|Blumenkohl|🥦|og|1000|g|199 ~ blumenkohl\\b ~ suppe|sortiment|br[oc]+oli|gemuese|protein
aubergine|Auberginen|🍆|og|300|g|99 ~ auberginen?\\b ~ sauce|pasta|creme|eingelegt|tomat
feldsalat|Feldsalat|🥬|og|100|g|149 ~ feldsalat ~ mischung
rucola|Rucola|🥬|og|125|g|99 ~ rucola(salat)?\\b ~ pizza
couscous|Couscous|🍚|vo|500|g|129 ~ cous ?cous\\b ~ salat|thunf
linsen|Linsen (trocken)|🫘|vo|500|g|149 ~ (rote |berg|teller|beluga|braune |gruene )*linsen\\b ~ chips|eintopf|suppe|schoko|salat|curry|haehn|pasta|nudel
kichererbsen|Kichererbsen|🫘|vo|280|g|99 ~ kichererbsen\\b ~ chips|fusilli|brot|curry|waffel|pasta|snack
pesto|Pesto|🌿|vo|190|g|99 ~ pesto\\b ~ pizza|frisch|almette|sauce|dip|nudel|salami|kaese|chicken
pfeffer|Pfeffer|🧂|vo|50|g|89 ~ (schwarzer |weisser |bunter )pfeffer\\b|pfeffer (gemahlen|ganz)|pfeffermuehle ~ salami|wurst|filet|steak|aufschnitt
backpulver|Backpulver|🧁|vo|150|g|59 ~ backpulver ~ reiniger
hefe|Hefe|🧁|vo|42|g|49 ~ (trocken(back)?|frisch|back)hefe|backzutaten, hefe|^hefe\\b ~ weiss|bier|kloess|flocken|extrakt
rapsoel|Rapsöl|🫒|vo|1000|ml|169 ~ (bio |kaltgepresstes )?rapsoel\\b ~ remoulade|mayo|butter|streich|\\bin\\b|\\bmit\\b
sonnenblumenoel|Sonnenblumenöl|🫒|vo|1000|ml|169 ~ sonnenblumenoel\\b ~ \\bin\\b|\\bmit\\b|tomaten|thunf
basmatireis|Basmatireis|🍚|vo|1000|g|299 ~ basmati ~ express|gericht|fertig|minute|becher
colazero|Cola Zero|🥤|ge|1500|ml|139 ~ (coca-? ?cola|pepsi|\\bcola)[ a-z/-]*(zero|light|ohne zucker) ~ whisk|jim beam|jack|rum\\b|vodka|fanta
baguette|Baguette|🥖|br|250|g|79 ~ baguettes?\\b ~ kraeuter|bistro|salami|pizza|knoblauch|butter|schinken|belegt|broetchen|thunf
puderzucker|Puderzucker|🍚|vo|250|g|49 ~ puderzucker ~ mit
mandeln|Mandeln|🥜|sn|200|g|229 ~ mandeln\\b ~ oliven|honig|schoko|gebrannt|gemahlen|gehackt|gehobelt|gestift|keks|gesalzen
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
katzenstreu|Katzenstreu|🐱|ti|6000|ml|395 ~ katzenstreu ~ schaufel
batterien|Batterien (AA)|🔋|ha|8|st|299 ~ (alkaline|mignon|micro|duracell|varta|activ energy)[ a-z,0-9-]*batterien?\\b|batterien? (aa|aaa|mignon|micro)\\b ~ weco|comet|feuerwerk|knopfzell|wiederaufl|akku
`;
const falten = t => String(t || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'´`®™*]/g, '').replace(/[^a-z0-9%&+.,\- ]/g, ' ').replace(/\s+/g, ' ').trim();
const WAREN = {};
// Frisches Obst und Gemüse: alles Verarbeitete ausschließen
const OG_NEIN = /saft|smoothie|joghurt|muesli|schoko|\beis\b|mus\b|kuchen|haribo|junior|brei|rotkohl|sahne|riegel|nektar|sirup|\btee\b|dressing|pesto|gnocchi|schupfnudel|ravio|tortell|aufstrich|sortiment|baguette|aufschnitt|filet|rolle|ritter sport|kania|dose|konserve|\btk\b|gewuerz|reiniger|duft|kerze|dusch|shampoo|fruehlingsrolle|suelze|variation|gefuellt|mucci|gourmet|kapern|bake|tofu|tiefgefr|burrito|limo|drink|gin\b|likoer|vodka|aroma/;
/** Welche Warengruppen von ALDI Süd zu welchen eigenen Gruppen passen */
const ERLAUBT = {og: '', br: 'br vo', mi: 'mi', fl: 'fl tk', vo: 'vo br fl', tk: 'tk', sn: 'sn', ge: 'ge', dr: 'dr ha', ha: 'ha dr', ti: 'ti dr'};
for (const z of WAREN_ROH.trim().split('\n')) {
  const [kopf, ja, nein] = z.split(' ~ '), [id, n, i, g, m, e, r] = kopf.split('|');
  WAREN[id] = {id, n, i, g, m: +m, e, r: +r, ja: new RegExp('(?<![a-z])(?:' + ja + ')'), nein: nein ? new RegExp(nein) : null};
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
batterien:batterien`.split('\n')) { const [id, l] = z.split(':'); if (WAREN[id]) for (const n of l.split(',')) ANDERS[n] = id; }
const kern = t => falten(t).replace(/[^a-z0-9]/g, ''), stamm = t => t.length > 5 ? t.replace(/(en|n|s|e)$/, '') : t;
const NAMEN = new Map(); // jede Schreibweise -> Ware
for (const w of Object.values(WAREN)) for (const n of [w.id, w.n, w.n.replace(/\s*\(.*\)/, ''), ...w.n.replace(/\s*\(.*\)/, '').split(/ \/ | & /)]) if (!NAMEN.has(stamm(kern(n)))) NAMEN.set(stamm(kern(n)), w);
for (const [n, id] of Object.entries(ANDERS)) NAMEN.set(stamm(kern(n)), WAREN[id]);
/** Eingetippten Text einer Ware zuordnen: „Milch“ -> Milch, „Eiweiß Brot“ -> Eiweißbrot, „Kerrygold“ bleibt Text */
const wareZu = t => NAMEN.get(stamm(kern(t)));
