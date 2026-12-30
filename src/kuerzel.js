/* ---------- Abgekürzte Bon-Namen einer Ware zuordnen ----------
   Kassen kürzen stark: „HAPPY END KUERO“, „PRETZEL TO KRAE“. Erst greifen die Regeln in bon.js, dann diese Liste, dann der Vergleich mit allen bekannten Produkten.
   Geprüft wird der Name ohne Umlaute, Punkte und Zahlen. Je Zeile: Ware ~ passt. Der erste Treffer zählt, darum steht Genaueres oben. */
const KEINE_WARE = /\b(?:tabak|volumentabak|huelsen|marlboro|zigarett\w*|power (?:red|gold)|rover red|west original|trage\w*|mehrwegtasche|penny tasche|beutel o g|leggings|socken|wasserkocher|magenta\w*|guthaben|augentropf\w*|beleg|blumen(?!k)\w*|rosen|strauss|zeitschrift|zeitung|tulpen)\b|\bks st\b/;
const KUERZEL = `
granatapfel ~ granata
gluehwein ~ gluehw
kakaodrink ~ schokodr
leberwurst ~ pommers
schinken ~ lachs ?sch
granola ~ schoko\\w* ?(?:gran|knus)
gouda ~ goud
lebkuchen ~ lebk|spekul
flammkuchen ~ flamm
bratensauce ~ \\bfix sp
fruchtquark ~ frucht ?qua
kraeutertee ~ kirpa|\\byogi
eis ~ ben ?(?:&|n)? ?jer|la pista\\w* ?eis
pfannengericht ~ you ?cook|burrit|kaisersch|eierpf|apfelkue|\\bbowl
gewuerze ~ bohnenkr|gewuerzspez
weissebohnen ~ riesenb|weiss\\w* ?bohn|baked
kapern ~ (?:auberg|papri|artisch|pepper)\\w* in |antipas|kapern|jalap
kefir ~ kefir|molke
kakaodrink ~ trinke|trinkmilch
nektar ~ nekt
multisaft ~ multi|\\bact\\b
limo ~ orange o ?z|rauch c
kuchen ~ quarkku
bohnendose ~ brechb|geb bohn
pizza ~ pizz|piccol|wagner|risto|steinof|\\bst pi|marghe
tortellini ~ tortell|torte(?:l|\\b)
milchreis ~ milchr
alkoholfreibier ~ \\b(?:alk\\w* ?fr|af|0 0|fun|alkfr)\\b
pistazien ~ pistaz
cashews ~ cash
spuelmittel ~ spuel?m|\\bpril\\b|\\bfairy|spueli
flammkuchen ~ flamm
proteinriegel ~ prot\\w* (?:\\w+ )?rieg
mueslieriegel ~ (?:mues\\w*|corny|nue?s\\w*|frucht|obst|\\bnu) ?(?:sch\\w* ?)?ri?e?g|\\bcorny|\\bkw (?:nu|ob)
schokoriegel ~ snick|\\bmars\\b|\\btwix|bounty|kitk|\\brieg|duplo|hanuta|\\blion\\b|knoppers|balisto|\\bm ?m s\\b
kuechenrolle ~ \\bkue?ro\\b|\\bkue?chenr|kue?che?ntu|haushaltst(?:u|ue)ch|haush\\w* ?roll|\\bzewa (?:w|k)
feuchtestoilettenpapier ~ feu\\w* ?toi|toi\\w* ?feu|feuchttoi
klopapier ~ \\btoi ?pa?\\b|\\btoipa|\\btopa\\b|\\bto ?pap|\\btoil\\w*|klopap|\\bwc ?pap|\\d ?lg \\d+x\\d+ ?bl|happy end (?:t|w)
taschentuch ~ \\btaschent|\\btatue?\\b|\\btempo\\b
salzstangen ~ pretzel|bretzel|\\bsalzbre|\\bsalzst|salzgeb|\\bcracker|pufuletti|backstaebchen
backmischung ~ pancak|panca\\b|schuettel|backmisch|muffin ?mi
cerealien ~ nestle? cho|nesquik|\\bcini ?mi|\\bchoco? ?(?:krisp|pops|chip|flak|cereal)|\\blion cer|\\btrio\\b
proteinpudding ~ (?:prot\\w*?|\\bhp|h prot) ?(?:\\w+ )?(?:pud|des|mou|gries)|pud\\w* (?:prot|hp\\b)
proteindrink ~ prot\\w* (?:\\w+ )?(?:drink|shake|milchg)|molkeprot|skyr drink
salzstangen ~ laugengeb
laugenbrezel ~ laug\\w* ?(?:bre|sta)
frischkaese ~ \\bfrischk|\\bfk\\b|\\bfks\\b|bresso|philad|\\bexquisa|almette|brunch
kraeuterquark ~ (?:kraeu|frueh)\\w* ?(?:qua|q\\b)
huettenkaese ~ koern\\w* (?:nat|frisch|kae)|cottage
griechjoghurt ~ \\bgriech\\w* ?(?:jo|art)
fruchtjoghurt ~ (?:frucht|obst|sahne|tri\\w*|knusper) ?j(?:o|gh)|obstig|jogh\\w* ?(?:pf|erd|kir|him|van)|\\bbauer fr|\\bfroop|\\balmighurt|obstghurt|bananequark
joghurt ~ (?:natur|\\balm|landl\\w*) ?j(?:o|gh)|\\bjog\\w* ?(?:nat|mild)
actimel ~ actimel|yakult|probio
fruchtquark ~ (?:erd|obst|frucht|van|genuss)\\w* ?quark|obstgarten|quark (?:erd|frucht|sort)
quark ~ \\bquark(?!ku)|speiseq|\\bqu mager|mager ?q
dessert ~ dess|pud\\b(?!ding)|grand\\w* ?(?:des|pud)|hoehle|monte|\\bpaula\\b|\\bbum\\b|griess? ?traum|\\bmousse|panna|tirami|\\brote gr
buttermilch ~ \\bbutter ?m(?:i|l|\\b)|butterm
butter ~ milg|butter ?mil(?:dg|d)|\\bkerryg|\\bbutter\\b
kraeuterbutter ~ kraeu\\w* ?butt
margarine ~ \\bmarg|\\brama\\b|\\blaetta|deli ?reform
kochsahne ~ koch ?(?:sa|c)|rama crem|cremef
sprossesahne ~ sprueh ?s
schmand ~ schmand|creme ?fr|saure ?sa
sahne ~ schlag ?s|\\bschlag\\b|h ?sahne
kondensmilch ~ konden|baerenm
kakaodrink ~ (?:h m|milch|h milch) (?:schoko|kakao)|muellermi|kakao ?dr
eiskaffee ~ latte|kaffeeget|caff\\w* ?(?:drink|latte)|\\bcapp\\w* ?to ?go|starb\\w* (?:lat|cap|dr)
hafermilch ~ hafer ?(?:b|d|m)|oat|barista ?dr
sojamilch ~ soja ?(?:d|m)
mandelmilch ~ mandel ?(?:d|m)i?
milch ~ \\bh? ?milch\\b|frl? milch|\\bfr mi|\\bh ?mi\\b|\\be ?m ?h\\b|\\bb ?l ?alpen|landmilch
reibekaese ~ reib\\w* ?k|\\bgerieb|\\bgerb\\b|streuk|pizzak
harzer ~ harzer|handk
camembert ~ camem|\\bcam\\b|\\bbrie\\b|limburg|rougette cre|geramont
ofenkaese ~ ofen ?k
feta ~ \\bfeta|hirten ?k|\\bhirte\\b|salatk|\\bpatros
mozzarella ~ mozz?a|\\bmozz?\\b
emmentaler ~ emm ?e?n?t|emment
bergkaese ~ \\bberg ?k|\\bgruy|almkaese
gouda ~ goud|\\bgonda|maasd|\\bconda
schmelzkaese ~ schmelz|toast ?sch|scheibletten|sandw\\w* ?sch
veganerkaese ~ veg\\w* (?:\\w+ )?(?:scheib|kae|sch(?:ei)?b)
parmesan ~ parm|grana(?!t)|\\bpadan
blauschimmel ~ blausch|gorgonz|roquef|cambo
ziegenkaese ~ zieg
halloumi ~ hallou|grillk(?:ae|\\b)
kaese ~ kaes|\\bshb\\b|\\bschb\\b|bergader|wiesenl|leerdam|tilsit|butterk
eier ~ \\beier (?:bo|bh|fr|bio|\\d|l|m|kl|gr|x)|\\bbunte eier|boden ?h|freil
burgerbroetchen ~ (?:burger|hamb\\w*) ?(?:b(?:u|r)|bun)
toastbroetchen ~ toast ?br(?:oe|t)|toastie
milchbroetchen ~ milch ?br|brioch|rosinenbr
burgerpatties ~ \\bburger|patties
toast ~ toast|sandw
wraps ~ \\bwrap|tortilla ?wr
croissant ~ crois|\\bcro n\\b|\\bcroi
fladenbrot ~ ciab|fladen
baguette ~ bague
broetchenfrisch ~ \\b(?:bo|bb|be|me|de|ms) (?:\\w+ )?(?:\\w*broe?t|\\w*krust|rust|toast|schrip|weiz)|kuerbiskernb|sonnenbl\\w* ?br|weizenkr|koernerbr|b o weiz
broetchen ~ broet|\\bbroe\\b|aufback|semmel|schripp
proteinbrot ~ (?:eiw\\w*|prot\\w*|fitness) ?b(?:r|\\b)
vollkornbrot ~ (?:vollk|mehrk|meh|vitam\\w*|korn|schwarz|urkorn|weltm\\w*|balance|kuerb\\w*|sonnen\\w*) ?-?bro
roggenbrot ~ rogg\\w* ?b
knaeckebrot ~ knaec?k|\\bwasa
brot ~ \\bbrot|brot\\b|krust|bauernb
kuchen ~ kuch|panett|stoll(?!w)|krapf|berlin(?!e)|tasche(?!n)|kipferl|donut|muffin|\\bplund|schneck|dreieck|goldst
waffeln ~ waff
kekse ~ keks|cooki|geback|gebaeck|biscot|oreo|prinzen|leibniz|butterk|toffee|ringe kok
lebkuchen ~ lebk|spekul|domino ?st|gewuerzspek
wuerstchen ~ wien(?:er|\\b)|wuerst(?:ch|\\b)|bockw|frankf|gefluegelwi
bratwurst ~ brat ?w|rostbr|\\bnuernb\\w* (?:ro|br)
weisswurst ~ weissw
leberwurst ~ leb(?:er)? ?w
mettwurst ~ mett|teew
lyoner ~ schinkenwurst|lyon|fleischw|mortad|bierw|\\bjagdw
gefluegelaufschnitt ~ (?:haeh?n|pute?n?|gefl|hauchf)\\w* ?-?(?:br\\w*)? ?(?:aufs|auf\\b|hauch|schi)|hauchfein|filetroul|\\bgefl\\w* ?pap
cabanossi ~ caban|bifi|snack ?sal|minisal|landjae|schinkensp\\w*
salami ~ salam|\\bsal\\b|milano|chorizo|fuet
bacon ~ bacon|fruehst\\w* ?speck
speck ~ speck|schink\\w*? ?w(?:ue?)?(?:rf\\w*|\\b)
rohschinken ~ (?:roh|land|bauern|schwarzw|serr|parma|nuss)\\w* ?schi?n?k?|serrano|lachssch|prosciu
schinken ~ schinke?n?\\b|kochsch|koch ?schi|herz\\w* schw? ?sch
kasseler ~ kassel
nuggets ~ nugg
schnitzel ~ schnitz
frikadellen ~ frikad|bulett|hackb|hackst
hack ~ \\bhack|gehackt|rinderh ?fl
geschnetzeltes ~ geschnet
chickenwings ~ wings|h ?fluegel
haehnchenschenkel ~ schenkel|keule
haehnchen ~ hae?h?n\\w* (?:br|fil|mi|st|in)|\\bhaehnch|haeh ?br|chick\\w* (?:br|fi)
pute ~ \\bput
rindersteak ~ \\b(?:rump|huef|rind\\w*|flank|rib) ?(?:st|eye)|entrec|roastb
rinderrouladen ~ (?:rind\\w* ?|\\b)roul
gulasch ~ gulas
braten ~ brate?n?\\b(?! ?s)
kotelett ~ kotel|nackenst
raeucherlachs ~ (?:raeu|stremel|graved)\\w* ?la
lachs ~ lachs
garnelen ~ garn|shrimp|scampi|\\bprawn
fischstaebchen ~ fisch ?st
hering ~ hering|heri?n?g?s?f|bratherin|mat?jes|\\bhefi
sardinen ~ makr|sardi|sprott
thunfisch ~ thunf|\\btuna
seelachs ~ seela|kabelj|\\bseehe
leberkaese ~ leber ?k|fleischk
fleischsalat ~ (?:fleisch|kart\\w*|nudel|eier|gefl|krab|gurk|kraut|farm|karot\\w*|puszta)\\w* ?-?sala?t?
salat ~ salat|eisb|\\broma(?! ?(?:to|ri))|kopfs|feld ?s|herz\\w* rom
rapsoel ~ raps
sonnenblumenoel ~ sonn\\w* ?(?:bl\\w*)? ?oel
olivenoel ~ oliv\\w* ?oe|\\bnativ
oliven ~ oliv
balsamico ~ balsamico|aceto
essig ~ \\bessig|weinsau
tomatenmark ~ tom\\w* ?mark|\\bpomod
tomatendose ~ (?:pass|stuec|geh|gesch|gest)\\w* ?tom|tom\\w* ?(?:pass|geh|stue|gesch|dose|pol)|passata|\\bmutti
getrocknetetomaten ~ getr\\w* ?tom
tomatensauce ~ bologn|napol|arrab|basil\\w* ?sau|tom\\w*(?: ?b\\w*)? ?(?:sau|soss)|miracol|\\btom basil
bbqsauce ~ bbq ?s|\\bbbqs|grill ?s|schaschl|curry ?(?:k|s)|sauce|soss|\\btabasco
bratensauce ~ maggi|knorr|\\bfix\\b|rahmb|braten ?s|jaeger ?s
mayo ~ mayo
remoulade ~ remou
ketchup ~ ketc|\\bheinz to
senf ~ \\bsenf
meerrettich ~ meerr
gewuerzgurken ~ gew\\w* ?-?(?:g|gu)(?:\\b|r)|cornich|party ?g|gurken ?(?:s|gl)
bruehe ~ brueh|bouill
suppe ~ suppe|eintopf|topf\\b|chili (?:s|c)
beutelsuppe ~ tuete|heisse ?t|cup ?a
raviolidose ~ raviol
gnocchi ~ gnoc
schupfnudeln ~ spaetz|schupf
asianudeln ~ glasn|ramen|yum|instantn|mie ?n|noodle
spaghetti ~ spag|\\bspa\\b
nudeln ~ (?<!dampf)nudel|penne|fusil|tagli|rigat|farfal|girand|makka|pasta(?! ?s)|\\bbarilla
basmatireis ~ basm|jasmin
reis ~ \\breis\\b|langk|parbo|risot
kartoffelpueree ~ puer?ee|\\bpfanni p|stampf
kloesse ~ kloe|knoed|dampfn|semmelk
backpulver ~ backp(?!a)
vanillezucker ~ van\\w* ?z
puddingpulver ~ gala|puddingp|\\boetk\\w* pud
puderzucker ~ puder ?z
gelierzucker ~ gelier
rohrzucker ~ (?:rohr|braun)\\w* ?z
zucker ~ zucker\\b|ruebenz|suedz
dinkelmehl ~ dinkel ?m
mehl ~ \\bmehl|weizenm|\\bme? ?typ
hefe ~ \\bhefe(?!x|l)|trockenh
sahnesteif ~ sahne ?(?:fes|st)
grillanzuender ~ grill ?(?:ko|a)|anzuend
haferflocken ~ hafer ?(?:fl|f)|\\bkoelln (?:bl|ke|za)
porridge ~ porrid|haferbr
granola ~ crunchy|knusp\\w* ?m|granola
muesli ~ \\bmuel?sl
cornflakes ~ cornf|\\bflakes
kaugummi ~ kaugu|\\bwrig|\\bairw|\\bextra pr|mentos gum
gummi ~ haribo|harib|gummi|katjes|trolli|gluecksw|pico|sauer\\b|\\bhariboo?|maoam|weingum|\\bjoyb
bonbons ~ bonb|ricola|em euk|\\bwerther|mentos|\\bnimm|toffif?|lutsch
minzpastillen ~ tic ?tac|pastil|fishermans?
lakritz ~ lakri
marshmallows ~ marsh
kinderriegel ~ (?:kinder|ki) (?:mi|pin|mae|ri|cou|cri|bu)|milch ?schn|pingui
pralinen ~ pral|merci|rocher|raffa|\\blindt|choco cr|crossies|moncher|celebr|toffifee|schokob
schokolade ~ schok|ritter|milka|\\btafel|yogur|ed ?zb|kuvert(?!.)
nusscreme ~ nutel|nougat ?c|nuss ?nou|nusspli|haselnussc|ovomal
erdnussbutter ~ erdnu\\w* ?(?:b|c|m)
marmelade ~ konf|marm|\\bgelee|fruchtauf|zentis|schwartau
honig ~ honig|langn\\w* bl
aufstrich ~ aufs(?!ch)|streich|\\btartex|preiselb
tortillachips ~ tortil|nacho|dorit|takis|tex ?mix
flips ~ flips?\\b
reiswaffeln ~ reisw|maisw
popcorn ~ popc
chips ~ chip|pring|lays|clark|funny|\\bcrunch(?!y)|kart\\w* ?ch|erdn\\w* ?locken|snack ?h|ringe\\b|lorenz
nuesse ~ erdnu|nuesse?\\b|\\bnuss
mandeln ~ mandel?
knabberkerne ~ studen|nussm|nuss ?mi
rosinen ~ rosin|dattel|feige|\\baprik\\w* ?g|trocken
lasagne ~ lasag
pommes ~ pomm|frites
wedges ~ wedge|\\btwist
kroketten ~ krok
roesti ~ roest|\\broes\\b|puffer|reibek(?!ae)
tkgemuese ~ rahm\\w* ?g|butterg|pfann\\w* ?g
fruehlingsrollen ~ fruehl\\w* ?r|gyoza
pfannengericht ~ bowl|curry|wok|nasi|bami|you ?cook|tikka|teriy|masala|burrit|kaisersch|eierpf|apfelkue|paella|berrym
stieleis ~ stielei|magn(?:um|er)|cornet|\\bnogg|kakt
eis ~ \\beis\\b|eis$|ben ?(?:&|n)? ?jer|moeve|langnese|cremiss
colazero ~ (?:cola|pepsi|coke)\\w* (?:\\w+ )?(?:zer|ze\\b|light|max|o ?z)
cola ~ \\bcola|coca|pepsi|spezi|\\bcoke
energy ~ energ|red ?bull|monst|rockst|\\bhell en|booster|effect
tonic ~ tonic|\\bton\\b|bitter ?l|schweppes|schwep|ginger
eistee ~ \\beist|ice ?t|teeget|\\bdurstl|arizona|lipton i
apfelschorle ~ (?:apf\\w*|apfels) ?scho|schorle
osaft ~ o ?-?saft|ora?n?g?e?n? ?-?saft|orange [im]\\b|amecke|hohes ?c|valen\\w*
multisaft ~ multi|\\bact\\b
traubensaft ~ traub\\w* ?s
apfelsaft ~ apf\\w* ?s(?:a|\\b)
nektar ~ nekt|kirscho|karotte b
limo ~ limo|\\blim\\b|fanta|sprite|\\bmezzo|gazos|pellegr|bionade|orangina|\\b7 ?up|\\bzitr lim
sirup ~ sirup|soda ?str
wasser ~ \\bmi ?wa|wasser|medium|sprud|still\\b|gerols|volvic|\\bvittel|natural|aquiva|quellb|class\\w* wa
malzbier ~ malz\\b|vitamalz|karamalz
radler ~ radl|naturr
weizenbier ~ (?:weiz\\w*|weiss|hefew)\\w* ?-?b(?:i|\\b)|hefeweiz|\\bpaul\\w* h|erdinger|franzisk
bier ~ bier\\b|pils|helles|\\bexport|jever|kromb|becks|warst|bitbu|veltins|koelsch|oettin|koestr|schwarzb|oranienb|sternb
gluehwein ~ gluehw
spritz ~ spritz|aperol|somersb|mojito|hugo\\b|cider
sekt ~ sekt|secco|rotkaep|freixe
rotwein ~ merlot|primit|dornf|tempra|rotwein|cabern|montep|chianti|rioja|syrah
weisswein ~ riesl|grauburg|\\bpinot|chard|weisswein|sauvig|muell\\w* ?th|weissb
kaffeebohnen ~ (?:kaf\\w*|crema|caffe|cafe)\\w* (?:\\w+ )*(?:boh|ganz)|\\bbohne\\b|caff?e? cr
kaffeekapseln ~ kaps|nespr|dolce ?g|tassimo
kaffeepads ~ \\bpads|senseo
loeslicherkaffee ~ loesl|nescaf\\w*|instantk
cappuccino ~ capp
espresso ~ espr
kaffee ~ kaff?e|\\bcafet|jacobs|kroen|dallm|\\bedu(?:sch\\w*)?\\b|melitta|tchibo|starb|\\blavaz|unser mild
gruenertee ~ gruen\\w* ?t
kraeutertee ~ (?:kraeu\\w*|pfeff\\w*|kami\\w*|fench\\w*|minz\\w*) ?-?t|hot ?k|chai|kirpa|yogi|\\bctk?\\b|ingwer ?t|heisser ?i
fruechtetee ~ fruech\\w* ?t|hagebu
tee ~ \\btee\\b|teek|mess?mer|earl
kakaopulver ~ kakao|kaba|nesq|caotina|\\bcao\\b|trinksch
mundspuelung ~ mundsp|mundw|listerin
zahnbuerste ~ zahnb|dr best
zahnpasta ~ zahn|colg|dentag|odol|elmex|dent\\b
duschgel ~ dusch|\\bdg\\b
shampoo ~ shamp|head ?s(?:h|\\b)|schauma|\\bshamp
spuelung ~ (?:haar)?spuelung|condit|haark
haarspray ~ haarsp|haarg|haarl|\\btaft|wet ?gel
seife ~ seife
handcreme ~ hand ?c
bodylotion ~ bodyl|bodym|koerperm
gesichtscreme ~ gesich|feuch\\w* ?(?:kei|cr|pf)|men ?feuch|tagesc|nachtc|\\bq10
deo ~ \\bdeo|\\brexona|\\baxe\\b|\\b8x4
slipeinlagen ~ slip
binden ~ binden|always
tampons ~ tamp|\\bob\\b
wattepads ~ watte|\\bpads w
rasierer ~ rasier(?!k|sch)|gillet
pflaster ~ pflast|hansapl
vitamine ~ vitamin(?!w)|braus|magnes|abtei|beauty k|altaph
weichspueler ~ weichsp|lenor|kuschelw|\\bvernel
waschmittel ~ waschm|\\bpersil|\\bariel|coral|spee|perwoll|vollw|colorw|\\bwl\\b|feinw
spueltabs ~ tabs|\\bsomat|\\bfinish|claro
klarspueler ~ klarsp|spezials|regener
badreiniger ~ bad ?r|viss|kalk
wcreiniger ~ \\bwc|00 null|urinst
glasreiniger ~ glas ?r|sidol|fensterr
rohrreiniger ~ drano|rohrr|abfluss
putzmittel ~ reinig|\\bblik (?:h|r)|meister ?p|\\bajax|scheuer|sagrot
schwaemme ~ schwam|schwaem|\\bvile|(?:blik|spuel|wisch|boden)\\w* ?tue?ch|\\btopfr
muellbeutel ~ muellb|abfallb|muells|\\bvol quiet
gefrierbeutel ~ gefrierb
backpapier ~ backpa
alufolie ~ \\balu
frischhaltefolie ~ frischh|folie
servietten ~ serv
teelichter ~ teel|kerze
batterien ~ batter|varta|durac
windeln ~ windel|pampers
babypflege ~ babyt|penaten
feuchttuch ~ feucht ?t
babybrei ~ team ?d|hipp|alete|babyb|bebiv
katzenstreu ~ streu\\b
katzenfutter ~ whiska|whisk\\b|felix|katzenf|sheba|gourmet
hundefutter ~ cesar|hundef|pedig|frolic
tiersnack ~ dreamies|kaus|leckerl
paprikapulver ~ paprika ?(?:ed|pu|ge)
pfeffer ~ pfef
salz ~ \\bsalz\\b|jodsal|meersal
gewuerze ~ rosmar|knobl\\w* ?g|chiliflo|zimt|thym|oreg|\\boric|kuemm|muskat|bohnenkr|\\bostm|\\bcarat|gewuerz(?!g)|curry ?p|kurkuma|wuerze?\\b
sojasauce ~ soja ?s|yakin|kikko
falafel ~ falaf
hummus ~ humm|humus
tzatziki ~ tzaz|zazik|tzat
pesto ~ pesto
lauch ~ \\blauch|porree
fruehlingszwiebel ~ fr\\w* ?zwi|lauchz
zwiebel ~ zwieb
knoblauch ~ knobl
suesskartoffel ~ suessk
kartoffel ~ kart(?:of\\w*|\\b)(?! ?c)|erdaepf
cherrytomate ~ (?:cher|kirsch|cock|rispe?n? ?ch|dattel|roma|snack|mini)\\w* ?-?(?:(?:roma|rispen?) ?)?(?:tom|risp)
tomate ~ tomat|\\btom\\b|rispen|roma ?ri
gurke ~ gurk
paprika ~ papri|spitzp
moehre ~ moehr|karot|\\bmoe\\b|penny s wurz
weisskohl ~ weissk|spitzk
rotkohl ~ rotk
blumenkohl ~ blumenk
brokkoli ~ brok|brocc
champignon ~ champ|pilz
zucchini ~ zucc|zuch
aubergine ~ auber
radieschen ~ radie
sellerie ~ seller
spinat ~ spinat
rucola ~ \\bruc
heidelbeere ~ heidelb|blaub
himbeere ~ himb
erdbeere ~ erdb
trauben ~ traub
banane ~ banan|\\bbanan?\\b|\\bba$
apfelmus ~ apfelm
apfel ~ \\bapf|aepf|elstar|braeb|gala\\b|pink l|jonag
birne ~ birn
zitrone ~ zitro
limette ~ limet
orange ~ orang
mandarine ~ mandar|clement
grapefruit ~ grapef|pomel
mango ~ mango
ananas ~ anan
avocado ~ avoc|\\bguac
kiwi ~ kiwi
pfirsich ~ pfirs|nekta?r
bohnendose ~ brechb|geb bohn|\\bbohnen
mais ~ \\bmais|bond\\w* m
kichererbsen ~ kicher
linsen ~ linsen(?! ?c)
obstkonserve ~ obstk|\\bdose obst|goldbee
petersilie ~ peters
schnittlauch ~ schnittl
basilikum ~ \\bbasil
rasierklingen ~ klingen
proteinpulver ~ whey
skyr ~ skyr`.trim().split('\n').map(z => { const [w, r] = z.split(' ~ '); return {w, r: new RegExp(r)}; });
/** „MillionaersBarMandel250g“ -> „millionaers bar mandel“ */
const kurzText = n => falten(String(n).replace(/([a-zäöüß])([A-ZÄÖÜ])/g, '$1 $2').replace(/([A-Za-zäöüß])(\d)/g, '$1 $2')).replace(/\b\d+(?:[.,]\d+)?\s?(?:x\s?\d+(?:[.,]\d+)?\s?)?(?:kg|g|ml|cl|l|er|st|gr|bl|%)?(?![a-z0-9])/g, ' ').replace(/[^a-z0-9&]+/g, ' ').replace(/^(?:g ?& ?g|gg|wuerz ?& ?co|klc|k classic|kveg|kpur|ja|gl|bio) /, '').replace(/&/g, ' ').replace(/\s+/g, ' ').trim();
/** Vergleich mit allen bekannten Produkten: abgekürzte Wörter passen auf Wortanfänge („PRETZ“ -> „Pretzels“). Liefert [{w, g}], das Beste zuerst, g = Sicherheit 0 bis 1 */
let kVer = null, kVon = null;
function kVerzeichnis() {
  if (kVer && kVon === P) return kVer; const m = new Map(), l = [], da = new Set();
  for (const x of [...P, ...VORBEI]) { if (da.has(x.f)) continue; da.add(x.f); const i = l.push(x) - 1; for (const t of new Set(x.f.split(/[^a-z0-9]+/))) if (t.length > 2 && !/^\d/.test(t)) { const a = m.get(t); if (a) a.push(i); else m.set(t, [i]); } }
  kVon = P; return kVer = {l, m, t: [...m.keys()].sort()};
}
function wareVergleich(n, k = '', p = 0) {
  const V = kVerzeichnis(), q = [...new Set(kurzText(n).split(' '))].filter(w => w.length > 2 && !/^(?:sort|mit|und|von|xxl|lose|vkl|hkl|classic|natur|vlog|shb|ogt|gqb)$/.test(w)); if (!q.length || !V.l.length) return [];
  const s = new Map(); let voll = 0;
  for (const w of q) {
    let a = 0, e = V.t.length; while (a < e) { const c = (a + e) >> 1; if (V.t[c] < w) a = c + 1; else e = c; }
    const tr = []; for (let i = a; i < V.t.length && V.t[i].startsWith(w); i++) tr.push(V.t[i]); const n = tr.reduce((z, t) => z + V.m.get(t).length, 0), g = Math.log(V.l.length / (n || 1) + 1) * (n ? 1 : .6); voll += g;
    const je = new Map(); for (const t of tr) for (const i of V.m.get(t)) je.set(i, Math.max(je.get(i) || 0, t === w ? 1 : w.length > 3 ? .85 : .6)); for (const [i, f] of je) s.set(i, (s.get(i) || 0) + f * g);
  }
  const best = [...s].map(([i, g]) => { const x = V.l[i], y = x.p || x.x; return [x, g / voll + (x.k === k ? .04 : 0) + (p && y && Math.abs(y - p) <= p * .1 ? .05 : 0)]; }).sort((a, b) => b[1] - a[1]).slice(0, 12), w = new Map(); let sum = 0;
  for (const [x, g] of best) { const id = x.w || wareFinden(x.f), z = g ** 4; sum += z; if (id) { const o = w.get(id) || {w: id, z: 0, g: 0}; o.z += z; o.g = Math.max(o.g, g); w.set(id, o); } }
  return [...w.values()].map(o => ({w: o.w, g: Math.min(1, o.g) * o.z / sum})).sort((a, b) => b.g - a.g);
}
/** Ware zu einem Bon-Namen: gelernt -> Regeln -> Kürzel -> Produktvergleich. '' = unbekannt */
function wareSuchen(n, k, p, gelernt) {
  const g = gelernt && gelernt(n, k); if (g) return g; const t = kurzText(n); if (KEINE_WARE.test(t)) return ''; const r = wareRaten(n); if (r) return r;
  const z = KUERZEL.find(x => x.r.test(t)); if (z) return z.w; const v = wareVergleich(n, k, p)[0]; return v && v.g >= (/[a-z]{8}/.test(t) ? .6 : .8) ? v.w : '';
}
/** Bis zu drei Vorschläge, wenn die Zuordnung nicht passt */
const wareVorschlaege = (n, k, p, ohne) => [...new Set([wareRaten(n), ...KUERZEL.filter(x => x.r.test(kurzText(n))).map(x => x.w), ...wareVergleich(n, k, p).filter(x => x.g >= .1).map(x => x.w)])].filter(w => w && w !== ohne).slice(0, 3);
/* ---------- Laden erraten, wenn sein Name nicht lesbar ist ----------
   Erst zählen Eigenmarken, die es nur in einem Laden gibt, dann Artikel mit genau dem bekannten Preis. */
const EIGENMARKEN = {penny: /\bpenny\b|happy ?end|naturgut|san fabio|best moments|butcher ?s|\bmuehlenhof|food for future/, rewe: /\brewe\b|\bja ?!|beste wahl|feine welt|w\.? ?brandenb/, edeka: /\bg ?& ?g\b|gut ?& ?g(?:ue|u)nst|\bedeka\b/, kauf: /\bklc\b|k[ -]?classic|\bkbio\b|\bkpur\b|\bkveg\b|k-?take it|\bk[.-](?=[a-z])/, lidl: /milbona|dulano|freeway|saskia|\bcien\b|\bw5\b|combino|vemondo|alesto|solevita|chef select|formil/, nord: /milsani|trader joe|\briver\b|almare|tandil|lacura|gut drei eichen|moser roth|kokett|lyttos|meine metzgerei/, netto: /\bgl[ .]|gutes land|clarkys|bio ?bio|viva vital|mondo ital|beste ernte|\bbe (?=[a-z])|\bpriva\b|korn ?muehle|\bkw (?=[a-z])|\bbo[ -](?=[a-z])/};
function ladenRaten(l, preise = P) {
  const g = {}, z = {}; const plus = (k, n) => { g[k] = (g[k] || 0) + n; z[k] = (z[k] || 0) + 1; };
  const nachPreis = new Map(); for (const x of preise) { const p = x.p || x.x; if (!p || x.r) continue; const a = nachPreis.get(p); if (a) a.push(x); else nachPreis.set(p, [x]); }
  for (const x of l) {
    const f = falten(x.n); for (const k in EIGENMARKEN) if (EIGENMARKEN[k].test(f)) plus(k, 3);
    const w = kurzText(x.n).split(' ').filter(t => t.length > 3); if (!w.length) continue; const da = new Set();
    for (const y of nachPreis.get(x.p) || []) if (!da.has(y.k) && w.filter(t => y.f.split(/[^a-z0-9]+/).some(s => s.startsWith(t))).length >= Math.max(1, w.length * .6)) da.add(y.k);
    for (const k of da) plus(k, 1.5 / da.size);
  }
  const r = Object.entries(g).sort((a, b) => b[1] - a[1]); return r.length && r[0][1] >= 3 && z[r[0][0]] > 1 && r[0][1] >= 1.6 * (r[1] ? r[1][1] : 0) ? r[0][0] : '';
}
