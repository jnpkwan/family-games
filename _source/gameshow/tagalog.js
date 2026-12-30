// Filipino words for Chorus, so an answer counts in either language. Each line is one meaning: the first word is the English one, the rest mean the same.
// Tagalog first, with everyday Bisaya and brand names where people really say them. Verbs are listed by their root; the endings and beginnings come off by themselves (root() below).
const LINES = `
liniment|haplas|pamahid|efficascent|katinko|omega|ointment|vicks|pahid|white flower|efficascent oil|langis
medicine|gamot|tambal|tableta|biogesic
sleep|tulog|idlip|himbing|natulog
nap|idlip|siesta
eat|kain|lamon|kaon|chibog|lafang|tsibog
food|pagkain|ulam|chibog|handa|pagkaon
snack|merienda|kutkutin|pulutan|miryenda
chip|chichirya|sitsirya|tsitsirya|chicharon|kropek|chitchirya
drink|inom|inumin
drunk|lasing|hubog|tipsy|senglot
alcohol|alak|inuman|beer|serbesa|gin
water|tubig|tubig na malamig
rice|kanin|bigas|sinaing|kan on
fried rice|sinangag
bread|tinapay|pandesal
egg|itlog
fish|isda
meat|karne|baboy|baka
chicken|manok
vegetable|gulay
fruit|prutas
banana|saging
mango|mangga
corn|mais
garlic|bawang
onion|sibuyas
salt|asin
sugar|asukal
vinegar|suka
soy sauce|toyo
fish sauce|patis
shrimp paste|bagoong|ginamos
chili|sili
shrimp|hipon
crab|alimango|alimasag|talangka
soup|sabaw|sopas
noodle|pancit|pansit|bihon|mami
dessert|panghimagas|matamis|minatamis
candy|kendi|dulce
coffee|kape
milk|gatas|dede
ice|yelo
leftover|tira|tirang pagkain|natira|tira tira
breakfast|almusal|agahan|pamahaw
lunch|tanghalian|panihapon
dinner|hapunan
money|pera|kwarta|kuwarta|datung|salapi|cash|anda
coin|barya|sensilyo|sinsilyo
debt|utang
salary|sahod|sweldo|suweldo
wallet|pitaka|kalupi
bag|bayong|supot
phone|cellphone|cp|selpon|telepono|cellphone ko|celpon
charger|tsardyer
battery|baterya|lowbat
load|pa load
radio|radyo
tv|telebisyon|tele
fan|bentilador|electric fan
hand fan|abaniko|pamaypay|paypay
aircon|air con|erkon
light|ilaw|suga
candle|kandila
flashlight|lente|plaslayt
key|susi|yabi
door|pinto|pintuan|pultahan
window|bintana
house|bahay|balay
home|uwi|bahay|umuwi
kitchen|kusina
bathroom|cr|banyo|kubeta|palikuran|comfort room|toilet|kasilyas
bed|kama|higaan
blanket|kumot|habol
pillow|unan
table|mesa|lamesa
chair|upuan|silya|bangko
mirror|salamin
glasses|salamin|antipara|salamin sa mata
trash|basura|kalat
dirt|dumi|putik
mud|putik
dust|alikabok|abog
clothes|damit|sanina|kasuotan|bihis
shirt|kamiseta
shoe|sapatos
slipper|tsinelas|sinelas|smagol|chinelas
sock|medyas
pants|pantalon
underwear|panty|brief|salawal|panti
towel|tuwalya
handkerchief|panyo|hanky|bimpo
umbrella|payong
jewelry|alahas|hikaw|kwintas|singsing
gold|ginto
perfume|pabango|cologne
makeup|kolorete|meyk ap
lipstick|lipistik
comb|suklay
hair|buhok
soap|sabon
shampoo|syampu
toothbrush|sipilyo|sepilyo
toothpaste|colgate
tissue|tisyu
false teeth|pustiso|dentures
wash|hugas|hilamos
shower|ligo|paligo|kaligo
laundry|labada|laba|labahin
clean|linis|walis|limpyo|punas
cook|luto|lutuin
chore|gawaing bahay|gawain
cry|iyak|hilak|luha|hagulgol
laugh|tawa|halakhak|katawa
smile|ngiti
shout|sigaw|hiyaw|sinigawan|singhal
sing|kanta|awit|kantahan
song|kanta|awitin|tugtog
karaoke|videoke|magic sing|kantahan
music|musika|tugtog
dance|sayaw|indak|sayawan
talk|usap|kwentuhan|daldal|kwento|kuwentuhan|istorya|salita
gossip|chismis|tsismis|marites|chika|tsika|intriga
secret|sikreto|lihim
story|kwento|kuwento
advice|payo
complain|reklamo|maktol|angal
fight|away|bangayan|sapakan|suntukan
argue|talo|sagutan|bangayan
angry|galit|inis|asar|badtrip|suko
mad|galit|inis
jealous|selos|inggit
shy|hiya|mahiyain|nahihiya
scared|takot|hadlok
nervous|kaba|kabado
panic|taranta|natataranta
tired|pagod|kapoy|pagal|hapo
sleepy|antok|inaantok|puyat
hungry|gutom|gutom na
full|busog
bored|inip|buryong|nababagot|bagot
boring|nakakaantok|walang kwenta|nakakabagot
sick|sakit|may sakit|lagnat|masama pakiramdam|karamdaman
headache|sakit ng ulo|sakit sa ulo|migraine
stomach ache|sakit ng tiyan|sakit sa tiyan|masakit tiyan
stomach|tiyan
belly|tiyan|bilbil
weight|timbang|taba
fat|taba|tumaba
throat|lalamunan
sore throat|paos|namamaos|masakit lalamunan
cough|ubo
sneeze|bahing|hatsing
fart|utot|kabag
poop|tae|dumi|jebs|ebak
pee|ihi|wiwi|jingle
burp|dighay
smell|amoy|baho
bad breath|mabahong hininga|bad breath
nose|ilong
booger|kulangot
hand|kamay
foot|paa
feet|paa
face|mukha
eye|mata
age|edad|gulang
mother|nanay|mama|nanay ko|inay|mudra|ermat|mommy
father|tatay|papa|itay|erpat|daddy
grandmother|lola
grandfather|lolo
aunt|tita|tiya|auntie
uncle|tito|tiyo
child|bata|anak|chikiting|bagets
kid|bata|anak|chikiting|tsikiting
baby|sanggol|beybi
brother|kuya|kapatid
sister|ate|kapatid
sibling|kapatid
family|pamilya|mag anak|kapamilya
relative|kamag anak|kamaganak
in law|biyenan|byenan|hipag|bayaw
neighbor|kapitbahay|kapit bahay|silingan
friend|kaibigan|barkada|tropa|amigo|amiga
boyfriend|nobyo|jowa|bf|syota
girlfriend|nobya|jowa|gf|syota
husband|asawa|mister|bana
wife|asawa|misis
ex|dating jowa|ex ko
crush|gusto|natitipuhan|krass
love|mahal|pag ibig|pagmamahal
boss|amo|bossing
teacher|guro|titser
visitor|bisita
waiter|weyter|tagasilbi
driver|tsuper|drayber
police|pulis
wedding|kasal|kasalan
married|kasal|asawa
birthday|kaarawan|bertdey|bday
party|handaan|salu salo|pista|okasyon
fiesta|pista
gift|regalo|aginaldo
prize|premyo|papremyo
game|laro|palaro
toy|laruan
ball|bola
card|baraha
cheat|daya|madaya|dugas
cheating|daya|madaya|dugas
lose|talo
loser|talunan
bad luck|malas|kamalasan
lucky|swerte|suwerte
work|trabaho|obra|opisina
job|trabaho
school|eskwela|paaralan|iskul|skwela
homework|takdang aralin|assignment
church|simbahan
pray|dasal|dalangin|rosaryo|pag dasal
rosary|rosaryo
saint|santo|sto nino|santo nino
store|tindahan|sari sari
market|palengke
buy|bili|pabili|palit
sale|baratilyo
pay|bayad
bill|bayarin|bayad
line|pila
crowd|dami ng tao|matao
people|tao|mga tao
late|huli|tanghali|nahuli
early|aga|maaga
tomorrow|bukas
later|mamaya|maya
far|layo|malayo|layo
near|lapit|malapit
traffic|trapik|buhol na trapik|trapiko
car|kotse|sasakyan|awto|auto
motorcycle|motor|motorsiklo
tricycle|traysikel|trike
jeep|dyip|jeepney|dyipni
road|daan|kalsada|kalye
lost|ligaw|nawala|naliligaw
find|hanap
forget|limot|nakalimutan
remember|alala|naalala
ask|tanong|pagtatanong
question|tanong
answer|sagot
hide|tago
wait|hintay|antay
walk|lakad
run|takbo
jump|talon|lundag
sit|upo
stand|tayo
look|tingin|titig
watch|nood|panood
listen|kinig|pakinig
read|basa
write|sulat
play|laro
hug|yakap|akap
kiss|halik|beso
carry|karga|buhat
steal|nakaw
drop|hulog|laglag
break|basag|sira
broken|sira|basag
fix|ayos|kumpuni
rain|ulan
storm|bagyo|unos
thunder|kulog
wind|hangin
heat|init|alinsangan
hot|init|mainit
sweat|pawis
cold|lamig|ginaw|malamig
sun|araw
beach|dagat|tabing dagat
sea|dagat
flood|baha
smoke|usok
fire|sunog|apoy
fireworks|paputok|kwitis
dog|aso|iro|asong gala|tuta
cat|pusa|iring|kuting
rooster|tandang|manok|sunoy
bird|ibon
rat|daga|ilaga
mouse|daga
cockroach|ipis|uk ok
ant|langgam|hormigas
spider|gagamba|lawa
lizard|butiki|tiki
frog|palaka
snake|ahas
bug|insekto|kulisap|surot
mosquito|lamok
ghost|multo|mumu|white lady|aswang|momo
monster|halimaw|mumu
plant|halaman|tanim
flower|bulaklak
stone|bato
rock|bato
paper|papel
document|papeles|dokumento
book|libro|aklat
notebook|kwaderno
pen|bolpen|panulat|ballpen
scissors|gunting
glue|pandikit
box|kahon
bottle|bote
glass|baso
plate|plato|pinggan
spoon|kutsara
fork|tinidor
knife|kutsilyo
pot|kaldero|kawali
stove|kalan
container|baunan|lalagyan
lunchbox|baon|baunan
picture|litrato|larawan
photo|litrato|larawan
noise|ingay|saba
loud|ingay|maingay
quiet|tahimik|hilom
silence|katahimikan|tahimik
dirty|marumi|dugyot
new|bago
old|luma|matanda
expensive|mahal
free|libre
treat|libre|manlibre
broke|walang pera|dukha|walang wala
lazy|tamad
excuse|palusot|dahilan
mistake|mali|pagkakamali
wrong|mali
rude|bastos|walang modo
weather|panahon
time|oras|panahon
patience|pasensya|pasensiya|tiyaga
energy|lakas|enerhiya
rest|pahinga
vacation|bakasyon
trip|byahe|biyahe
travel|byahe|biyahe|lakbay|lakwatsa
naked|hubad|hubo|nakahubad
wake|gising
stretch|unat|inat
goodbye|paalam|babay|ba bye
take home|balot|pabalot|uwi
naghihilik|hilik|snore
snore|hilik|harok
eyeglasses|salamin
karate|suntok
kneel|luhod
haircut|gupit|pagupit|tabas
swim|langoy|lublob
swimming|langoy
sweep|walis|wawalis
mop|lampaso
fold|tupi|tiklop
spicy|anghang|maanghang
movie|pelikula|sine
slap|sampal|sampalan
airplane|eroplano
plane|eroplano
passport|pasaporte
chocolate|tsokolate
cake|keyk
point|turo
faint|himatay|hilo
freeze|tulala|nanigas
whistle|sipol|sutsot
pout|nguso|simangot
kick|sipa|tadyak
push|tulak
wave|kaway
tease|asar|tukso|kantyaw
brag|yabang|mayabang
wrap|balot
borrow|hiram
return|sauli|soli|balik
pick up|pulot|dampot
spend|gastos
save|ipon|tipid
cheap|mura
discount|tawad|diskwento
bet|taya|pusta
gecko|tuko
horse|kabayo
rabbit|kuneho
turtle|pagong
bee|bubuyog
curtain|kurtina
roof|bubong|bubungan
faucet|gripo
ladder|hagdan
hammer|martilyo
paint|pintura
magazine|magasin
doctor|doktor|duktor
nurse|nars
massage|hilot|masahe
ginger|luya
ginger tea|salabat
fever|lagnat
cemetery|sementeryo
forest|gubat|kagubatan
doll|manika
blood|dugo
pregnant|buntis
earring|hikaw
godfather|ninong
godchild|inaanak
lantern|parol
carolers|nangangaroling|karoling|karolers
mass|misa|simbang gabi
politics|politika|pulitika
government|gobyerno
exam|eksamen|pagsusulit
pencil|lapis
raincoat|kapote
bucket|timba|balde
typhoon|bagyo
earthquake|lindol
giddy|kilig
sweat|pawisan|pinagpapawisan|pinapawisan
mad|nagagalit|magalit
hand fan|paypay|pamaypay|magpaypay|nagpapaypay
clown|payaso
iron|plantsa
beg|makaawa
exercise|ehersisyo
referee|reperi|hurado
cashier|kahera|kahero
cheese|keso
rubber band|goma|lastiko
marble|holen|jolen
white|puti
black|itim
tiger|tigre
lion|leon
king|hari
queen|reyna
prince|prinsipe
princess|prinsesa
bean|munggo|monggo|sitaw
juice|dyus|katas
tea|tsaa
vitamin|bitamina
intestine|bituka
think|isip
dream|panaginip|pangarap|damgo
daydream|pangarap
razor|pang ahit|labaha
shave|ahit
sponge|espongha
sheep|tupa
lamb|tupa|kordero
count|bilang
worry|nag aalala|balisa|problema
problem|problema
tattoo|tato
joke|biro
dark|dilim|madilim
hard|hirap|mahirap|lisod
absent|liban
introduce|pakilala
math|matematika
science|agham|siyensya
history|kasaysayan
english|ingles
draw|guhit|drowing
repeat|ulit
diaper|lampin
crib|kuna|duyan
honk|busina
train|tren
squeeze|siksik
hat|sombrero|sumbrero
ticket|tiket
camera|kamera
hanger|sabitan
sardine|sardinas
tree|puno|kahoy
wood|kahoy
calendar|kalendaryo
knock|katok|tuktok
message|mensahe
clap|palakpak
gas|gasolina
souvenir|pasalubong
star|bituin|tala|bituon
size|sukat
fake|peke
delivery|padala|hatid
number|numero|bilang
name|pangalan|ngalan
reply|tugon
anniversary|anibersaryo
sunset|takipsilim|dapithapon
fridge|pridyider|ref
clock|orasan|relo
sofa|supa
leak|tulo|tagas
nail|kuko
leg|binti|hita
speech|talumpati
alone|mag isa|nag iisa|mag isa lang
lonely|lungkot|malungkot
sad|lungkot|malungkot|guol
hardworking|sipag|masipag
meeting|pulong|miting
cricket|kuliglig
bat|paniki
bark|tahol|kahol
owner|may ari|amo
kidnap|dukot
hostage|bihag
boat|bangka
jacket|dyaket
diet|diyeta
heel|takong
necktie|kurbata
suit|amerikana|terno
muscle|masel
guava|bayabas
price|presyo|magkano|halaga
earth|mundo|daigdig
world|mundo|daigdig
red|pula
blue|asul|bughaw
yellow|dilaw
green|berde|luntian
orange|kahel|dalandan
violet|lila|ube
purple|lila|ube
pink|rosas
hearing|dinig|rinig
taste|lasa|panlasa
tongue|dila
touch|hawak|salat|hipo|pandama
sight|paningin
heart|puso
diamond|dyamante|diyamante|brilyante
peace|kapayapaan|payapa
philippines|pilipinas|pinas
china|tsina
japan|hapon
korea|korya
america|amerika
united state|amerika|estados unidos
russia|rusya
spain|espanya
europe|europa
africa|aprika
asia|asya
brazil|brasil
vatican|batikano
january|enero
february|pebrero
march|marso
april|abril
june|hunyo
july|hulyo
august|agosto
september|setyembre
october|oktubre
november|nobyembre
december|disyembre
monday|lunes
tuesday|martes
wednesday|miyerkules
thursday|huwebes
friday|biyernes
saturday|sabado
sunday|linggo
thousand|libo|sanlibo
fifty|singkwenta|limampu
twenty|bente|dalawampu
sour|asim|maasim
bitter|pait|mapait
sweet|tamis|matamis
salty|alat|maalat
savory|linamnam|malinamnam
joy|saya|tuwa|ligaya|kagalakan
happy|saya|masaya|tuwa|ligaya
disgust|diri|nandidiri|pandidiri
leaf|dahon
root|ugat
stem|tangkay
seed|binhi|buto
caterpillar|uod|higad
butterfly|paruparo|paru paro
north|hilaga
south|timog
east|silangan
west|kanluran
spring|tagsibol
summer|tag init|tag araw
autumn|taglagas
winter|taglamig
carabao|kalabaw
cow|baka
goat|kambing
pig|baboy
duck|itik|bibe|pato
owl|kuwago|kwago
snail|suso|kuhol
monkey|unggoy
elephant|elepante
donkey|asno|buriko
camel|kamelyo
dove|kalapati
fly|langaw
locust|balang
whale|balyena
crocodile|buwaya
eagle|agila
balloon|lobo
hero|bayani
center|gitna|sentro
you|ikaw
forever|habang buhay|magpakailanman|walang hanggan
always|lagi|palagi
night|gabi|gabii
tonight|gabi|mamayang gabi
morning|umaga|buntag
afternoon|hapon
midnight|hatinggabi|hating gabi
stair|hagdan|hagdanan
selfish|damot|madamot|makasarili|sakim
out of tune|sintunado|wala sa tono
blackout|brownout|walang kuryente
electricity|kuryente|koryente
hello|kumusta|kamusta
thank you|salamat
sorry|patawad
drum|tambol
guitar|gitara
violin|biyolin
flute|plauta
trumpet|trumpeta
harp|alpa
microphone|mikropono
bell|kampana
christmas|pasko|kapaskuhan
new year|bagong taon
holy week|mahal na araw|semana santa
independence|kalayaan
graduation|pagtatapos
whisper|bulong
mumble|bulong
cousin|pinsan
nephew|pamangkin
niece|pamangkin
moon|buwan|bulan
sky|langit
heaven|langit
cloud|ulap
die|mamatay|patay
mountain|bundok
river|ilog
island|isla|pulo
memory|alaala|gunita
cigarette|sigarilyo|yosi
smoking|sigarilyo|yosi
kindness|kabaitan|bait|mabait
faith|pananampalataya|pananalig
goodness|kabutihan
gentleness|kahinahunan
self control|pagpipigil|pagtitimpi
salvation|kaligtasan
shield|kalasag
sword|espada|tabak
belt|sinturon
truth|katotohanan
righteousness|katuwiran
poor|dukha|pobre|mahirap
meek|maamo
mercy|awa
mourn|luksa
pure|dalisay
kill|patay|pumatay
lie|sinungaling|kasinungalingan|bakak
swear|mura|pagmumura
worship|samba|pagsamba
animal|hayop|mananap
angel|anghel
blind|bulag
widow|balo|byuda|biyuda
giant|higante
shepherd|pastol
soldier|sundalo|kawal
prophet|propeta
priest|pari
fisherman|mangingisda
farmer|magsasaka
carpenter|karpintero
savior|tagapagligtas
lord|panginoon
cross|krus
bible|bibliya
garden|hardin|halamanan
fig|igos
grape|ubas
apple|mansanas
wine|alak
voice|tinig|boses
wall|pader|dingding
life|buhay|kinabuhi
health|kalusugan
blessing|biyaya|pagpapala
god|diyos
small|liit|maliit|gamay
big|laki|malaki|dako
tight|sikip|masikip
color|kulay
parking|paradahan
musician|musikero
grass|damo
weed|damo
nickname|palayaw
motto|sawikain|kasabihan
typewriter|makinilya
bicycle|bisikleta
bike|bisikleta
braid|tirintas
curl|kulot
necklace|kwintas|kuwintas
blow|hipan|ihip
hit|hampas|palo
shake|alog|kalog
wire|alambre
turn|pihit|ikot
stamp|selyo
kite|saranggola
slingshot|tirador
eraser|pambura
sharpener|pantasa
crayon|krayola
sack|sako
punished|parusa|pinarusahan
closet|aparador
cabinet|aparador
shadow|anino
medal|medalya
ribbon|laso
`;
const byWord = new Map(); // word -> the numbers of the meanings it can have
// norm is how common.js writes every answer down, so the words here are written the same way.
export const learn = (norm) => LINES.trim().split('\n').forEach((l, i) => new Set(l.split('|').map(norm).filter(Boolean)).forEach((w) => { if (!byWord.has(w)) byWord.set(w, new Set()); byWord.get(w).add(i); }));
const FORE = /^(?:nagpapa|magpapa|nakaka|nagka|makaka|nakipag|makipag|pinaka|napaka|nakapag|makapag|nagsi|naka|maka|nagpa|magpa|mapag|pinag|ipinag|ipag|nang|mang|pang|nag|mag|pag|pam|pan|tag|ipa|pina|na|ma|pa|ka|ni|i)-?/;
// natutulog, matulog, tumulog and pagtulog are all tulog: takes beginnings, middles, endings and doubled syllables off until something in the list is left.
const seen = new Map();
export function root(w) {
  if (seen.has(w)) return seen.get(w); let out = byWord.has(w) ? w : '';
  if (!out && w.length > 4) {
    let L = [w];
    const more = (x) => { const m = FORE.exec(x), A = []; if (m && x.length - m[0].length >= 3) A.push(x.slice(m[0].length));
      const f = /^([bcdfghjklmnpqrstvwy]?|ng)(um|in)(.{2,})$/.exec(x); if (f) A.push(f[1] + f[3]); // kumain, sinulat
      const d = /^((?:ng|[bcdfghjklmnpqrstvwy]{0,2})[aeiou])\1/.exec(x); if (d) A.push(x.slice(d[1].length)); // tutulog
      const e = /^(.{3,}?)(?:han|hin|an|in|ng)$/.exec(x); if (e) A.push(e[1], e[1].replace(/u(?=[^aeiou]*$)/, 'o'), `${e[1]}o`, e[1].replace(/r$/, 'd')); return A; };
    for (let k = 0; k < 4 && !out; k++) { L = [...new Set(L.flatMap(more))].filter((x) => x.length >= 3); out = L.find((x) => byWord.has(x) && x.length > 3) || (k < 2 ? L.find((x) => byWord.has(x)) : '') || ''; }
  }
  if (seen.size > 4000) seen.clear(); seen.set(w, out); return out;
}
// Do two words, or two short phrases, mean the same thing?
const ids = (w) => byWord.get(w) || byWord.get(root(w)) || null;
export function sameMeaning(a, b) { const A = ids(a), B = A && ids(b); if (!B) return false; for (const x of A) if (B.has(x)) return true; return false; }
