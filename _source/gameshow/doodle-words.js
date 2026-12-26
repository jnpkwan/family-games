// What there is to draw in Easel (doodle in the code). "|" adds other answers that count. A word is known by its place in this list, so phones never carry
// the answer in words. Everybody has the same list, because every page of one version is built together.
export const WORDS = `Cat|kitten,pusa
Dog|puppy,aso
Fish|isda
Elephant
Giraffe
Snake|ahas
Turtle|pagong
Rabbit|bunny
Chicken|manok,hen
Rooster|tandang
Pig|baboy
Carabao|kalabaw,water buffalo
Monkey|unggoy
Butterfly|paruparo
Spider|gagamba
Cockroach|ipis
Mosquito|lamok
Ant|langgam
Bee
Frog|palaka
Octopus
Shark|pating
Whale
Dolphin
Crab|alimango
Shrimp|hipon,prawn
Penguin
Owl
Duck|pato
Eagle|agila
Horse|kabayo
Cow|baka
Lion
Zebra
Kangaroo
Crocodile|alligator,buwaya
Dinosaur|t rex
Dragon
Unicorn
Mermaid|sirena
Snail|suso
Gecko|butiki,lizard,tuko
Bat|paniki
Bear
Panda
Mouse|rat,daga
Jeepney|jeep
Tricycle|trike
Airplane|plane,eroplano
Helicopter
Boat|bangka
Submarine
Rocket|spaceship
Bicycle|bike,bisikleta
Motorcycle|motorbike,motor
Bus
Train|mrt,lrt
Ambulance
Fire truck
Taxi
Traffic
Traffic light|stoplight
Hot air balloon
Skateboard
House|bahay
Bahay kubo|nipa hut
Church|simbahan
Castle
Tent
Igloo
Lighthouse
Bridge|tulay
Pyramid
Eiffel Tower
Volcano|bulkan,mayon
Mountain|bundok
Island|isla
Beach
Waterfall|falls
Rainbow|bahaghari
Lightning|kidlat
Tornado|ipo ipo
Typhoon|bagyo,storm
Cloud|ulap
Sun|araw
Moon|buwan
Star|bituin
Planet
Snowman
Coconut tree|palm tree,niyog
Cactus
Flower|bulaklak
Sunflower
Rose
Leaf|dahon
Mango|mangga
Banana|saging
Pineapple|pinya
Watermelon|pakwan
Coconut|buko,niyog
Grapes|ubas
Strawberry
Durian
Corn|mais
Carrot
Onion|sibuyas
Garlic|bawang
Mushroom
Chili|sili,chili pepper
Egg|itlog
Fried egg|sunny side up
Rice|kanin
Lechon|roast pig
Halo-halo
Lumpia|spring roll
Barbecue|bbq
Isaw
Balut
Taho
Burger|hamburger
Pizza
Hotdog
French fries|fries
Spaghetti|pasta
Sandwich
Donut|doughnut
Cake
Birthday cake
Cupcake
Ice cream|sorbetes
Popsicle|ice candy
Lollipop
Popcorn
Cookie
Bread|pandesal,tinapay
Coffee|kape
Milk tea|boba,bubble tea
Beer
Wine
Milk
Noodles|pancit
Sushi
Taco
Chopsticks
Spoon and fork
Knife|kutsilyo
Rice cooker
Frying pan|pan
Refrigerator|ref,fridge
Electric fan|fan,bentilador
Aircon|air conditioner
Television|tv
Remote control|remote
Computer
Laptop
Cellphone|phone,mobile phone
Charger
Camera
Headphones|headset
Microphone|mic
Karaoke|videoke
Guitar|gitara
Piano
Drums|drum
Violin
Trumpet
Alarm clock|clock
Watch|wristwatch
Light bulb|bulb
Candle|kandila
Flashlight
Match|matchstick
Umbrella|payong
Raincoat
Slippers|tsinelas,flip flops
Shoe|shoes,sneakers
High heels|heels
Socks|sock,medyas
T-shirt|shirt
Pants|jeans
Dress
Barong
Swimsuit|bikini
Hat|cap
Crown
Glasses|eyeglasses,salamin
Sunglasses|shades
Ring|singsing
Necklace
Handbag|bag,purse
Backpack
Suitcase|luggage,maleta
Balikbayan box
Wallet|pitaka
Money|pera,cash
Piggy bank
Lipstick
Toothbrush
Toothpaste
Comb|suklay
Scissors|gunting
Shower
Bathtub
Toilet|kubeta,inidoro
Toilet paper|tissue
Tabo|dipper
Walis tingting|broom,walis,walis tambo
Bed|kama
Pillow|unan
Hammock|duyan
Chair|upuan
Sofa|couch
Table|mesa
Door|pinto
Window|bintana
Stairs|hagdan
Ladder
Key|susi
Padlock|lock
Hammer|martilyo
Saw
Paintbrush
Pencil
Book|libro
Newspaper
Envelope|letter
Calendar
Gift|present,regalo
Christmas tree
Parol|christmas lantern,lantern
Santa Claus|santa
Fireworks|paputok
Balloon|lobo
Kite|saranggola
Yoyo
Teddy bear
Robot
Doll|manika
Dice
Playing cards|cards,baraha
Bowling
Basketball
Volleyball
Boxing
Golf
Tennis
Swimming
Fishing
Surfing
Camping
Ghost|multo
Vampire
Zombie
Witch
Skeleton
Angel|anghel
Devil|demonyo
Pirate
Ninja
Princess
Superhero
Astronaut
Clown
Police|policeman,pulis
Doctor
Teacher|guro
Baby|sanggol
Grandmother|lola,grandma
Bride|wedding
Heart|puso
Eye|eyes,mata
Nose|ilong
Ear|tenga
Mouth|lips
Teeth|tooth,ngipin
Hand|kamay
Foot|feet,paa
Mustache|bigote
Beard|balbas
Muscles|muscle
Bone
Brain|utak
Selfie
Haircut
Massage|masahe
Sleeping|sleep,tulog
Sneeze|achoo
Crying|cry,iyak
Kiss|halik
Hug|yakap
Dancing|dance,sayaw
Tinikling
Mano po|mano
Jump rope
Hide and seek|taguan
Tug of war
Treasure chest|treasure
Treasure map|map
Magnet
Bomb
Sword|espada
Bow and arrow
Anchor
Flag|watawat
Trash can|garbage,basurahan
Fire|apoy
Campfire
Ferris wheel
Roller coaster
Swing
Slide
Swimming pool|pool
Trophy
Medal
Magic wand|wand
Genie
Spider web|cobweb
Bird nest|nest
Fish bowl|aquarium
Sandcastle|sand castle
Message in a bottle
Falling in love|in love
Late for work|late
Brownout|blackout
Bad hair day`.split('\n').map((l) => { const [text, also] = l.split('|'); return { text, also: also ? also.split(',') : [] }; });
