// What there is to draw in Easel (doodle in the code), sorted by how hard it is to draw: easy is one thing with a clear shape, medium takes a few parts or a
// little scene, hard is something nobody can point at. "|" adds other answers that count. A word is known by its place in WORDS, so phones never carry the
// answer in words. Everybody has the same list, because every page of one version is built together.
const EASY = `Cat|kitten,pusa
Dog|puppy,aso
Fish|isda
Elephant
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
Mouse|rat,daga
Bird|ibon
Worm|uod
Jellyfish
Starfish
Ladybug
Dinosaur|t rex
Unicorn
Airplane|plane,eroplano
Boat|bangka
Rocket|spaceship
Car|kotse
Truck
Bicycle|bike,bisikleta
Bus
Train|mrt,lrt
Hot air balloon
House|bahay
Castle|palace,kastilyo
Tent
Igloo
Pyramid
Volcano|bulkan,mayon
Mountain|bundok
Rainbow|bahaghari
Lightning|kidlat
Tornado|ipo ipo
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
Hotdog
French fries|fries
Donut|doughnut
Birthday cake|cake
Cupcake
Ice cream|sorbetes
Popsicle|ice candy
Lollipop
Candy|kendi
Cookie
Cheese|keso
Spoon|kutsara
Fork|tinidor
Knife|kutsilyo
Cup|mug,tasa
Bottle|bote
Frying pan|pan
Electric fan|fan,bentilador
Television|tv
Computer
Cellphone|phone,mobile phone
Camera
Headphones|headset
Guitar|gitara
Drums|drum
Clock|alarm clock,wall clock,orasan
Light bulb|bulb
Candle|kandila
Umbrella|payong
Slippers|tsinelas,flip flops
Shoe|shoes,sneakers
Socks|sock,medyas
T-shirt|shirt
Pants|jeans
Dress
Hat|cap,sumbrero
Crown|korona
Glasses|eyeglasses,salamin
Ring|singsing
Necklace|kwintas
Backpack
Money|pera,cash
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
Stairs|hagdan
Ladder
Key|susi
Padlock|lock
Hammer|martilyo
Pencil|lapis
Book|libro
Envelope|letter,sobre
Gift|present,regalo
Christmas tree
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
Fire|apoy
Swing
Slide
Trophy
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
Taxi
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
Beach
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
Refrigerator|ref,fridge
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
Suitcase|luggage,maleta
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
Sofa|couch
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
Police|policeman,pulis
Doctor|doktor
Teacher|guro
Chef|cook
Farmer|magsasaka
Grandmother|lola,grandma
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
Trash can|garbage,basurahan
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
const read = (list, level) => list.split('\n').map((l) => { const [text, also] = l.split('|'); return { text, also: also ? also.split(',') : [], level }; });
export const WORDS = [...read(EASY, 'easy'), ...read(MEDIUM, 'medium'), ...read(HARD, 'hard')];
