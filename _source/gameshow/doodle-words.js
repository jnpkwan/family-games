// What there is to draw in Easel (doodle in the code), sorted by how hard it is to draw: easy is one thing with a clear shape, medium takes a few parts or a
// little scene, or is an everyday saying, hard is something nobody can point at, or a difficult saying. "|" adds other answers that count. A word is known by its place in WORDS, so phones never carry the
// answer in words. Everybody has the same list, because every page of one version is built together.
import { WORDS as trivia } from './pack-trivia.js';
import { WORDS as songs } from './pack-songs.js';
import { WORDS as church } from './pack-church.js';
import { WORDS as nineties } from './pack-nineties.js';
const EASY = `Cat|kitten,pusa
Dog|puppy,aso
Fish|isda
Elephant|elepante
Giraffe
Snake|ahas
Turtle|pagong
Rabbit|bunny
Chicken|manok,hen
Pig|baboy
Butterfly|paruparo
Spider|gagamba
Ant|langgam
Bee|bubuyog
Frog|palaka
Octopus
Shark|pating
Whale|balyena
Crab|alimango
Penguin
Owl|kuwago
Duck|pato
Lion|leon
Snail|suso
Bat|paniki
Bear|oso
Mouse|rat,daga,mice
Bird|ibon
Worm|uod
Jellyfish
Starfish
Ladybug
Dinosaur|t rex
Unicorn
Airplane|plane,eroplano,aeroplane
Boat|bangka,ship,sailboat
Rocket|spaceship
Car|kotse
Truck|lorry
Bicycle|bike,bisikleta
Bus
Train|mrt,lrt
Hot air balloon|air balloon
House|bahay
Castle|palace,kastilyo
Tent
Igloo
Pyramid
Volcano|bulkan,mayon
Mountain|bundok,hill
Rainbow|bahaghari
Lightning|kidlat,thunder,thunderbolt
Tornado|ipo ipo,twister
Cloud|ulap
Rain|ulan
Sun|araw
Moon|buwan
Star|bituin
Snowman
Tree|puno
Coconut tree|palm tree,niyog
Cactus
Flower|bulaklak
Rose|rosas
Leaf|dahon
Mango|mangga
Apple|mansanas
Orange|dalandan
Banana|saging
Pineapple|pinya
Watermelon|pakwan
Grapes|ubas
Strawberry
Cherry|cherries
Corn|mais
Carrot
Mushroom|kabute
Egg|itlog
Fried egg|sunny side up
Burger|hamburger
Pizza
Hotdog|sausage
French fries|fries
Donut|doughnut
Birthday cake|cake
Cupcake
Ice cream|sorbetes
Popsicle|ice candy,ice pop,ice lolly
Lollipop|lolly
Candy|kendi
Cookie|biscuit,biskwit
Cheese|keso
Spoon|kutsara
Fork|tinidor
Knife|kutsilyo
Cup|mug,tasa
Bottle|bote
Frying pan|pan
Electric fan|fan,bentilador
Television|tv
Computer|pc,desktop
Cellphone|phone,mobile phone,smartphone,iphone
Camera
Headphones|headset,earphones
Guitar|gitara
Drums|drum,drumset,drum set,drum kit
Clock|alarm clock,wall clock,orasan
Light bulb|bulb
Candle|kandila
Umbrella|payong
Slippers|tsinelas,flip flops
Shoe|shoes,sneakers
Socks|sock,medyas
T-shirt|shirt
Pants|jeans,trousers
Dress|gown,bestida
Hat|cap,sumbrero
Crown|korona
Glasses|eyeglasses,salamin
Ring|singsing
Necklace|kwintas
Backpack|school bag,knapsack
Money|pera,cash,peso
Toothbrush
Comb|suklay
Scissors|gunting
Toilet|kubeta,inidoro
Bed|kama
Pillow|unan
Chair|upuan
Table|mesa
Door|pinto
Window|bintana
Stairs|hagdan,staircase,steps
Ladder
Key|susi
Padlock|lock
Hammer|martilyo
Pencil|lapis
Book|libro
Envelope|letter,sobre
Gift|present,regalo
Christmas tree|xmas tree
Parol|christmas lantern,lantern
Balloon|lobo
Kite|saranggola
Teddy bear
Robot
Dice
Basketball
Ghost|multo
Baby|sanggol
Heart|puso
Eye|eyes,mata
Nose|ilong
Ear|tenga
Mouth|lips,bibig
Tooth|teeth,ngipin
Hand|kamay
Foot|feet,paa
Mustache|bigote
Bone|buto
Smile|smiley,ngiti
Bomb
Sword|espada
Bow and arrow
Anchor
Flag|watawat
Fire|apoy,flame
Swing
Slide
Trophy|award
Spider web|cobweb
Fish bowl|aquarium
Ball|bola
Fence|bakod
Arrow
Circle|bilog
Triangle|tatsulok`;
const MEDIUM = `Rooster|tandang
Carabao|kalabaw,water buffalo
Monkey|unggoy
Cockroach|ipis
Mosquito|lamok
Dolphin
Shrimp|hipon,prawn
Eagle|agila
Horse|kabayo
Cow|baka
Zebra
Kangaroo
Crocodile|alligator,buwaya
Dragon
Mermaid|sirena
Gecko|butiki,lizard,tuko
Panda
Peacock
Jeepney|jeep
Tricycle|trike
Helicopter
Submarine
Motorcycle|motorbike,motor
Ambulance
Fire truck
Taxi|cab
Traffic light|stoplight
Skateboard
Bahay kubo|nipa hut
Church|simbahan
School|eskwela,paaralan
Hospital|ospital
Market|palengke,wet market
Airport
Lighthouse
Bridge|tulay
Eiffel Tower
Island|isla
Beach|seaside,dagat
Waterfall|falls
Typhoon|bagyo,storm
Flood|baha
Earthquake|lindol
Planet
Sunflower
Coconut|buko,niyog
Durian
Onion|sibuyas
Garlic|bawang
Chili|sili,chili pepper
Rice|kanin
Lechon|roast pig
Halo-halo
Lumpia|spring roll
Barbecue|bbq
Isaw
Balut
Taho
Spaghetti|pasta
Sandwich
Popcorn
Bread|pandesal,tinapay
Coffee|kape
Milk tea|boba,bubble tea
Beer
Wine
Milk|gatas
Noodles|pancit
Sushi
Taco
Chopsticks
Rice cooker
Refrigerator|ref,fridge,freezer
Washing machine
Aircon|air conditioner
Remote control|remote
Laptop
Charger
Microphone|mic
Karaoke|videoke
Piano
Violin
Trumpet
Watch|wristwatch
Flashlight
Match|matchstick
Raincoat|kapote
High heels|heels
Barong
Swimsuit|bikini
Sunglasses|shades
Handbag|bag,purse
Suitcase|luggage,maleta,baggage
Balikbayan box
Wallet|pitaka
Piggy bank
Lipstick
Toothpaste
Shower
Bathtub
Toilet paper|tissue
Tabo|dipper
Walis tingting|broom,walis,walis tambo
Hammock|duyan
Sofa|couch,settee
Saw|lagari
Paintbrush
Newspaper|dyaryo
Calendar
Santa Claus|santa
Fireworks|paputok
Yoyo
Doll|manika
Playing cards|cards,baraha
Bowling
Volleyball
Boxing
Golf
Tennis
Swimming
Fishing
Surfing
Camping
Vampire
Zombie
Witch
Skeleton|kalansay
Angel|anghel
Devil|demonyo
Pirate
Ninja
Princess
Superhero
Astronaut
Clown|payaso
Police|policeman,pulis,cop
Doctor|doktor,physician
Teacher|guro
Chef|cook
Farmer|magsasaka
Grandmother|lola,grandma,granny,grandmom
Bride|wedding,kasal
Beard|balbas
Muscles|muscle
Brain|utak
Selfie
Haircut|gupit
Massage|masahe
Sleeping|sleep,tulog
Sneeze|sneezing,achoo
Crying|cry,iyak
Kiss|halik
Hug|yakap
Dancing|dance,sayaw
Singing|sing,kanta
Tinikling
Mano po|mano
Jump rope
Tug of war
Treasure chest|treasure
Treasure map|map
Magnet
Trash can|garbage,basurahan,trash bin,trashbin,rubbish bin,dustbin
Campfire
Ferris wheel
Roller coaster
Merry-go-round|carousel
Swimming pool|pool
Medal
Magic wand|wand
Genie
Bird nest|nest
Sandcastle|sand castle
Scarecrow
Parachute
Telescope
Shopping cart|cart
Elevator
Basketball court|court
Sunrise|sunset
Picnic
Mirror|salamin
Shadow|anino
Footprint|footprints`;
const HARD = `Jealousy|jealous,selos,envy,inggit
Falling in love|in love
Broken heart|heartbreak,heartbroken,brokenhearted
Late for work|late
Brownout|blackout,power outage
Bad hair day
Traffic|traffic jam
Hide and seek|taguan
Message in a bottle
Anger|angry,galit
Fear|scared,afraid,takot
Happiness|happy,joy,masaya
Loneliness|lonely,alone
Embarrassed|shy,hiya,embarrassment
Boredom|bored
Stress|stressed
Surprise|surprised,gulat
Homesick|homesickness
Regret|sorry,sisi
Hope|pag asa
Courage|brave,bravery,tapang
Greed|greedy,gahaman
Lazy|laziness,tamad
Friendship|friends,friend
Peace|kapayapaan
Freedom|free,kalayaan
Justice|hustisya
Truth|totoo
Lie|lying,liar,sinungaling
Secret|sikreto
Promise|pangako,pinky swear
Memory|memories,alaala
Dream|dreaming,panaginip
Nightmare|bangungot
Imagination|imagine
Idea
Luck|lucky,swerte
Bad luck|unlucky,malas
Time|oras
Time travel|time machine
Yesterday|kahapon
Tomorrow|bukas
Forever|forevermore,infinity
Future|hinaharap
History|kasaysayan
Birthday|kaarawan
Gravity
Electricity|kuryente
Echo
Silence|quiet,tahimik
Noise|noisy,ingay
Smell|amoy,bad smell
Hungry|hunger,gutom
Thirsty|thirst,uhaw
Full stomach|full,busog
Food coma
Midnight snack
Diet
Hangover
Headache|sakit ng ulo
Toothache|sakit ng ngipin
Fever|lagnat
Allergy|allergies,allergic
Insomnia|cant sleep,sleepless,puyat
Snoring|snore,hilik
Sleepwalking|sleepwalk
Goosebumps
Tickle|kiliti
Deja vu
Gossip|chismis,tsismis,marites
Small talk
Awkward silence|awkward
First date|date
Blind date
Third wheel
Breakup|break up,hiwalay
Ghosting|ghosted
Seen zone|seenzone,seen
Hugot
Crush
Courtship|courting,ligaw
Marriage proposal|proposal
Anniversary
Honeymoon
Divorce|annulment
Family reunion|reunion
Mother-in-law|biyenan
Twins|kambal
Best friend|bff
Generation gap
Peer pressure
Job interview|interview
Overtime|ot
Payday|sweldo,salary
Promotion|promoted
Resignation|resign,quit
Retirement|retired
Deadline
Long meeting|meeting
Coffee break|break time
Procrastination|procrastinate
Teamwork
Rush hour
Road trip
Lost|getting lost,nawawala
Jet lag
Vacation|bakasyon
Staycation
Long weekend
Missed flight|missed the flight,missed plane
Lost luggage|lost baggage
Flat tire
No parking
Detour
Long line|queue,pila
Out of battery|low battery,low batt,dead battery
No signal
Slow internet|slow wifi
Wrong number
Wrong send
Password
Going viral|viral
Online shopping
Group chat
Spoiler
Sale|discount
Haggling|haggle,tawad
Broke|no money,walang pera
Debt|utang
Inflation
Budget
Rich|yaman,mayaman
Lottery|lotto
Magic|magician
Horror movie|scary movie
Love story
Plot twist
Cliffhanger
Stage fright
Standing ovation
Out of tune|sintunado
Talent show
Fashion show
World record
Winning streak
Tie game|tie,tabla
Cheating|cheat,daya
Bad loser|sore loser,pikon
Practical joke|prank
Inside joke
April Fools|april fools day
New Year's resolution|resolution
Noche Buena|christmas eve
Simbang Gabi
Undas|all saints day
Fiesta
Harana|serenade
Bayanihan
Pasalubong
Karma
Pamahiin|superstition
Aswang|manananggal
Kulam|voodoo,curse
Fortune teller|manghuhula
Global warming|climate change
Recycling|recycle
Evolution
Outer space|space
End of the world|apocalypse
Haunted house
Desert island|deserted island
Second chance
Double chin
Growth spurt
Wake-up call
Sleeping on the job
Walking on eggshells
Cold feet
Kilig|butterflies in your stomach,butterflies in my stomach
Raining cats and dogs
Piece of cake
When pigs fly
Elephant in the room
Needle in a haystack
Two left feet
Crocodile tears
Black sheep
Couch potato
Early bird
Night owl`;
// Everyday sayings, for medium: each one is a little picture if you take it word for word. They come last in WORDS, so every other word keeps its place and a game
// that's under way when a new version goes up isn't mixed up.
const SAYINGS = `Spill the beans
Break the ice
Break a leg
Hit the sack|hit the hay
Hit the road
Kick the bucket
Bite the bullet
Under the weather
Over the moon
On cloud nine
Head in the clouds
Once in a blue moon|blue moon
Shoot for the stars|reach for the stars,shoot for the moon
Pie in the sky
Time flies
Time is money
Cat got your tongue
Let the cat out of the bag|cat out of the bag,cats out of the bag
Copycat
Fish out of water
Big fish in a small pond|big fish small pond
Bull in a china shop
Hold your horses
Monkey business
Busy bee|busy as a bee
Bookworm
Puppy love
Party animal
Snake in the grass
Wolf in sheep's clothing
Wild goose chase
Ants in your pants|ants in my pants
Kill two birds with one stone|kill 2 birds with 1 stone,two birds with one stone,two birds one stone,2 birds 1 stone
Open a can of worms|can of worms
Two peas in a pod|peas in a pod
Apple of my eye|apple of the eye,apple of your eye
Bad apple|rotten apple,bad egg
Cherry on top|icing on the cake,cherry on the cake
Hot potato
Cool as a cucumber
Spilled milk|cry over spilled milk,crying over spilled milk,dont cry over spilled milk,spilt milk
Money doesn't grow on trees|money tree,money grows on trees
Sweet tooth
Green thumb
Cold shoulder
Heart of gold
Heart on your sleeve|wear your heart on your sleeve,heart on my sleeve
Costs an arm and a leg|arm and a leg,cost an arm and a leg
Eyes in the back of your head|eyes at the back of your head,eyes in the back of my head
Pulling my leg|pull my leg,pulling your leg,pull your leg
Lend a hand|helping hand,lend me a hand,give a hand
Put a sock in it
Big shoes to fill
Sleep like a baby
Light bulb moment
Think outside the box|outside the box,think out of the box,out of the box
Rock the boat
In the same boat|same boat
On thin ice|walking on thin ice,skating on thin ice
Tip of the iceberg
Burn the midnight oil|midnight oil
Burning bridges|burn bridges,burn your bridges,burning your bridges
Tie the knot
Throw in the towel|throw the towel
Drop the ball
Red flag`;
// And for hard: longer sayings, or ones where the picture doesn't give it away.
const HARD_SAYINGS = `Beating around the bush|beat around the bush
Barking up the wrong tree|bark up the wrong tree
Add fuel to the fire|adding fuel to the fire,fuel to the fire
Between a rock and a hard place
Between the devil and the deep blue sea
The pot calling the kettle black|pot calling the kettle black,pot kettle black
The straw that broke the camel's back|last straw,the last straw,final straw
Put all your eggs in one basket|all your eggs in one basket,all eggs in one basket,dont put all your eggs in one basket
Don't count your chickens before they hatch|counting your chickens before they hatch,count your chickens
Don't judge a book by its cover|judge a book by its cover,judging a book by its cover
Every cloud has a silver lining|silver lining
The grass is always greener on the other side|grass is greener on the other side,the grass is greener,grass is always greener
A penny for your thoughts|penny for your thoughts
Actions speak louder than words
A bird in the hand is worth two in the bush|bird in the hand
The early bird catches the worm|early bird gets the worm
Killing time|kill time
Caught red-handed|red handed
Crossing the line|cross the line
Reading between the lines|read between the lines
Skeleton in the closet|skeletons in the closet
Jumping on the bandwagon|jump on the bandwagon,bandwagon
Jumping to conclusions|jump to conclusions
Letting off steam|let off steam,blow off steam,blowing off steam
Leave no stone unturned|no stone unturned
Missed the boat|miss the boat,that ship has sailed
Biting off more than you can chew|bite off more than you can chew
Back to square one|square one
Back to the drawing board
Back-seat driver|backseat driver
Devil's advocate
Blessing in disguise
Blood is thicker than water
Bury the hatchet
Burning the candle at both ends|burn the candle at both ends
Curiosity killed the cat
Fighting fire with fire|fight fire with fire
Let sleeping dogs lie
Can't teach an old dog new tricks|teach an old dog new tricks,old dog new tricks
Lone wolf
Straight from the horse's mouth|from the horses mouth
Beating a dead horse|beat a dead horse
White elephant
Red herring
Swan song
Sour grapes
Taken with a grain of salt|take it with a grain of salt,grain of salt,pinch of salt
Food for thought
Too many cooks in the kitchen|too many cooks,too many cooks spoil the broth
Selling like hotcakes|sell like hotcakes
Have your cake and eat it too
Born with a silver spoon|silver spoon
Paint the town red|painting the town red
Out of the blue
Green with envy
Through rose-colored glasses|rose colored glasses,rose tinted glasses
Hitting the nail on the head|hit the nail on the head
A slap on the wrist|slap on the wrist
Turning a blind eye|turn a blind eye
Turning over a new leaf|turn over a new leaf,new leaf
Playing with fire|play with fire
Playing it by ear|play it by ear
Stabbed in the back|backstabber,stab in the back,backstabbing
Storm in a teacup|tempest in a teapot
Calm before the storm
Plenty of fish in the sea|other fish in the sea
Sink or swim
Water under the bridge
Weight off my shoulders|weight off your shoulders
Achilles' heel
Domino effect
Vicious cycle
Train of thought
Lost in translation
Rome wasn't built in a day`;
const read = (list, level, pack = '') => list.split('\n').map((l) => { const [text, also] = l.split('|'); return { text, also: also ? also.split(',') : [], level, pack }; });
// The packs' own words (packs.js). A new pack goes last here too, for the same reason.
const PACKED = { trivia, songs, church, nineties };
export const WORDS = [...read(EASY, 'easy'), ...read(MEDIUM, 'medium'), ...read(HARD, 'hard'), ...read(SAYINGS, 'medium'), ...read(HARD_SAYINGS, 'hard'), ...Object.entries(PACKED).flatMap(([pack, W]) => Object.entries(W).flatMap(([level, list]) => read(list, level, pack)))];
