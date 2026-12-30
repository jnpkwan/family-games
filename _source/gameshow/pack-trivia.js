// The Trivia pack. A pack is one file, with everything Carat, Chorus and Easel need to play a whole game about one thing. Don't read it if you want to play!
// ABOUT     its name and one line about it, for the page where the host picks.
// PUZZLES   Carat: [clue, answer]. The clue never asks a question outright, or whoever knows it ends the puzzle before the first spin.
// QUESTIONS Chorus: like bank.js, best answer first and other ways to say it after a comma. A third value of 1 = the board always shows every answer, because these are all the right
//           ones there are (or the best known ones). Without it a board can be shorter from round to round.
// BONUS     Carat's bonus round: [clue, answer], short. At least two letters stay hidden after R S T L N E and the best four picks.
// WORDS     Easel: easy, medium and hard, one a line. After "|" come other answers that count.
// CLUES     Petal: ten columns of 15, each with a name and "answer: clue" lines. The big screen gives the clue, the answers are on the cards. Short words, or they don't fit a square,
//           and only one in its column may fit a clue. No answer twice in a pack, because any five columns can come together. New columns go at the end.
// A new pack: copy this file, add it to packs.js and to doodle-words.js (last in the list), run node _source/check-packs.mjs, and build.
export const ABOUT = { name: 'Trivia', note: 'Facts, places, movies and things from school' };
export const PUZZLES = [
  ['True story', 'Honey never goes bad'], ['True story', 'An octopus has three hearts'], ['True story', 'Bananas are berries'], ['True story', 'Wombat poop is shaped like cubes'],
  ['True story', 'Venus is hotter than Mercury'], ['True story', 'A day on Venus is longer than its year'], ['True story', 'Flamingos are not born pink'], ['True story', 'Sharks have no bones'],
  ['True story', 'Sea otters use rocks as tools'], ['True story', 'Polar bears have black skin'], ['True story', 'Butterflies taste with their feet'], ['True story', 'The unicorn is a national animal'],
  ['True story', 'The Eiffel Tower grows in summer'], ['True story', 'Babies have more bones than adults'], ['True story', 'Cats cannot taste sugar'], ['True story', 'Goats have sideways pupils'],
  ['True story', 'Penguins have knees'], ['True story', 'Carrots used to be purple'], ['True story', 'Elephants cannot jump'], ['True story', 'Seahorse dads carry the babies'],
  ['True story', 'The moon is slowly moving away'], ['True story', 'Nobody can hear you in space'], ['True story', 'Peanuts are not really nuts'], ['True story', 'Bubble wrap began as wallpaper'],
  ['True story', 'Honey bees dance to give directions'], ['True story', 'Owls cannot move their eyes'], ['True story', 'Dolphins sleep with one eye open'], ['True story', 'Koalas sleep most of the day'],
  ['True story', 'Lightning is hotter than the face of the sun'], ['True story', 'Blue whales are the biggest animals alive'],
  ['A famous first', 'Neil Armstrong walks on the moon'], ['A famous first', 'The Wright brothers take off'], ['A famous first', 'Hidilyn Diaz lifts for gold'], ['A famous first', 'Yuri Gagarin goes to space'], ['A famous first', 'Hillary and Norgay climb Everest'],
  ['A famous somebody', 'Albert Einstein and his wild hair'], ['A famous somebody', 'Isaac Newton under the apple tree'], ['A famous somebody', 'Marie Curie wins two Nobel Prizes'], ['A famous somebody', 'Cleopatra the queen of Egypt'], ['A famous somebody', 'Vincent van Gogh and his ear'], ['A famous somebody', 'Walt Disney and a little mouse'],
  ['Philippine history', 'Jose Rizal wrote Noli Me Tangere'], ['Philippine history', 'Andres Bonifacio and the Katipunan'], ['Philippine history', 'Lapu Lapu at the Battle of Mactan'], ['Philippine history', 'Marcela Agoncillo sewed the flag'], ['Philippine history', 'Tandang Sora helped the Katipuneros'], ['Philippine history', 'Independence Day is in June'],
  ['Somewhere at home', 'Seven thousand islands and counting'], ['Somewhere at home', 'The rice terraces of Banaue'], ['Somewhere at home', 'An underground river in Palawan'], ['Somewhere at home', 'Whale sharks in Donsol'], ['Somewhere at home', 'The perfect cone of Mayon'], ['Somewhere at home', 'Vinta sails in Zamboanga'],
  ['A place in the world', 'The Great Wall of China'], ['A place in the world', 'The Leaning Tower of Pisa'], ['A place in the world', 'Machu Picchu in Peru'], ['A place in the world', 'The Great Barrier Reef'], ['A place in the world', 'The Amazon rainforest'], ['A place in the world', 'Snow on top of Mount Fuji'], ['A place in the world', 'The Grand Canyon in Arizona'], ['A place in the world', 'Venice and its canals'],
  ['On the map', 'Canberra is the capital of Australia'], ['On the map', 'Ottawa is the capital of Canada'], ['On the map', 'Russia has eleven time zones'], ['On the map', 'The Nile runs through Egypt'], ['On the map', 'Italy looks like a boot'],
  ['Science class', 'Plants make their own food'], ['Science class', 'Water expands when it freezes'], ['Science class', 'Opposite poles attract'], ['Science class', 'The powerhouse of the cell'], ['Science class', 'Every action has a reaction'],
  ['Math class', 'The area of a circle'], ['Math class', 'The square of the hypotenuse'], ['Math class', 'Show your solution'],
  ['On the bookshelf', 'Alice falls down the rabbit hole'], ['On the bookshelf', 'The Little Prince and his rose'], ['On the bookshelf', 'Romeo and Juliet by Shakespeare'], ['On the bookshelf', 'Sherlock Holmes on Baker Street'], ['On the bookshelf', 'Charlie and the Chocolate Factory'],
  ['In a museum', 'The smile of the Mona Lisa'], ['In a museum', 'The Starry Night by Van Gogh'], ['In a museum', 'Spoliarium by Juan Luna'], ['In a museum', 'King Tut and his golden mask'],
  ['A famous line', 'I think therefore I am'], ['A famous line', 'To be or not to be'], ['A famous line', 'Knowledge is power'],
  ['A movie', 'Raiders of the Lost Ark'], ['A movie', 'Back to the Future'], ['A movie', 'The Empire Strikes Back'], ['A movie', 'Crouching Tiger Hidden Dragon'],
  ['Sports news', 'Manny Pacquiao by knockout'], ['Sports news', 'Carlos Yulo wins two gold medals'], ['Sports news', 'Three points at the buzzer'], ['Sports news', 'A perfect game of bowling'],
  ['Bright idea', 'Alexander Graham Bell makes a call'], ['Bright idea', 'A kid invented the popsicle'], ['Bright idea', 'Sticky notes came from weak glue'], ['Bright idea', 'Velcro was inspired by burrs']
];
export const QUESTIONS = [
  ['Name a planet', `Earth, world, mundo, daigdig
Mars, red planet
Jupiter
Saturn
Venus
Mercury
Neptune
Uranus`, 1],
  ['Name a continent', `Asia
Europe, europa
Africa
Antarctica, antartica
Australia, oceania
North America
South America`, 1],
  ['Name an ocean', `Pacific, pacific ocean, pasipiko
Atlantic, atlantic ocean
Indian, indian ocean
Arctic, arctic ocean
Southern, southern ocean, antarctic, antarctic ocean`, 1],
  ['Name a color of the rainbow', `Red, pula
Blue, asul, bughaw
Yellow, dilaw
Green, berde, luntian
Orange, kahel, dalandan
Violet, purple, lila, ube
Indigo, dark blue`, 1],
  ['Name one of Snow White’s seven dwarfs', `Dopey
Grumpy
Happy
Sleepy
Sneezy
Doc
Bashful`, 1],
  ['Name a Hogwarts house', `Gryffindor
Slytherin
Hufflepuff
Ravenclaw`, 1],
  ['Name one of the five senses', `Sight, seeing, vision, eyes, see, paningin, mata
Hearing, hear, listening, ears, pandinig, tenga
Smell, smelling, nose, pang-amoy, ilong
Taste, tasting, tongue, panlasa, dila
Touch, touching, feeling, feel, skin, pandama, hands`, 1],
  ['Name a chess piece', `King, hari
Queen, reyna
Pawn
Knight, horse, kabayo
Rook, castle, tower
Bishop`, 1],
  ['Name a color of the Olympic rings', `Blue, asul
Red, pula
Yellow, dilaw
Green, berde
Black, itim`, 1],
  ['Name a color on the Philippine flag', `Blue, asul
Red, pula
Yellow, dilaw, gold
White, puti`, 1],
  ['Name a suit in a deck of cards', `Hearts, heart, puso
Spades, spade
Diamonds, diamond
Clubs, club, clover`, 1],
  ['Name one of the four main islands of Japan', `Hokkaido
Honshu
Kyushu
Shikoku`, 1],
  ['Name a country in the United Kingdom', `England
Scotland
Wales
Northern Ireland, ireland`, 1],
  ['Name one of the five countries that started ASEAN', `Philippines, pilipinas
Singapore
Thailand
Malaysia
Indonesia`, 1],
  ['Name a country next to Thailand', `Cambodia
Malaysia
Laos
Myanmar, burma`, 1],
  ['Name a Nobel Prize', `Peace, kapayapaan
Physics
Chemistry
Literature, writing, books
Medicine, physiology
Economics, economy`, 1],
  ['Name one of the Teenage Mutant Ninja Turtles', `Leonardo, leo
Michelangelo, mikey
Donatello, donnie, don
Raphael, raph, rafael`, 1],
  ['Name one of the six friends on Friends', `Rachel, rachel green
Ross, ross geller
Joey, joey tribbiani
Monica, monica geller
Chandler, chandler bing
Phoebe, phoebe buffay, phebe`, 1],
  ['Name an Avenger in the first Avengers movie', `Iron Man, tony stark
Captain America, steve rogers, cap
Thor
Hulk, bruce banner
Black Widow, natasha romanoff, natasha
Hawkeye, clint barton`, 1],
  ['Name a Teletubby', `Tinky Winky, tinky
Dipsy
Laa-Laa, lala, la la
Po`, 1],
  ['Name a Philippine peso bill', `1000, one thousand, thousand, isang libo, 1 000, 1k
500, five hundred, limang daan
100, one hundred, isang daan
50, fifty, singkwenta
20, twenty, bente
200, two hundred, dalawang daan`, 1],
  ['Name a state of matter', `Liquid
Solid
Gas
Plasma`, 1],
  ['Name something your tongue can taste', `Sweet, matamis, tamis, sugar
Sour, maasim, asim
Salty, maalat, alat, salt
Bitter, mapait, pait
Umami, savory, malinamnam, linamnam`, 1],
  ['Name one of the feelings in the first Inside Out', `Joy
Sadness, sad
Anger, angry
Fear, scared
Disgust, disgusted`, 1],
  ['Name one of the New Seven Wonders of the World', `Great Wall of China, great wall
Taj Mahal
Colosseum, coliseum
Machu Picchu, machu pichu
Christ the Redeemer, christ redeemer
Petra
Chichen Itza, chichen`, 1],
  ['Name one of the seven ancient wonders of the world', `Great Pyramid of Giza, pyramid, pyramids
Hanging Gardens of Babylon, hanging gardens, gardens
Colossus of Rhodes, colossus
Lighthouse of Alexandria, lighthouse
Statue of Zeus, zeus
Temple of Artemis, temple, artemis
Mausoleum at Halicarnassus, mausoleum`, 1],
  ['Name a month with exactly 30 days', `June, hunyo
September, setyembre
April, abril
November, nobyembre`, 1],
  ['Name a US state that starts with the letter A', `Alaska
Arizona
Alabama
Arkansas`, 1],
  ['Name a country that ends in “stan”', `Pakistan
Afghanistan
Kazakhstan
Uzbekistan
Turkmenistan
Tajikistan
Kyrgyzstan`, 1],
  ['Name a Nordic country', `Sweden
Norway
Finland
Denmark
Iceland`, 1],
  ['Name one of the 8 biggest countries by land', `Russia
China
United States, usa, us, america
Canada
Australia
India
Brazil
Argentina`, 1],
  ['Name one of the 5 smallest countries', `Vatican City, vatican
Monaco
San Marino
Nauru
Tuvalu`, 1],
  ['Name a country that starts with the letter V', `Vietnam
Venezuela
Vatican City, vatican
Vanuatu`, 1],
  ['Name an official language of Singapore', `English, ingles
Mandarin, chinese, mandarin chinese
Malay
Tamil`, 1],
  ['Name one of Winnie the Pooh’s friends', `Tigger
Piglet
Eeyore, donkey
Rabbit
Christopher Robin
Owl
Kanga, kangaroo
Roo`, 1],
  ['Name one of the first six Paw Patrol pups', `Chase
Marshall
Skye
Rubble
Rocky
Zuma`, 1],
  ['Name somebody who lives in Bikini Bottom', `SpongeBob, spongebob squarepants
Patrick, patrick star
Squidward
Mr. Krabs, mr crabs, krabs
Sandy, sandy cheeks
Plankton
Gary, snail
Pearl`, 1],
  ['Name a Disney princess from before the year 2000', `Cinderella
Snow White
Ariel, little mermaid
Belle, beauty
Aurora, sleeping beauty
Jasmine
Mulan
Pocahontas`, 1],
  ['Name a color on a Rubik’s cube', `Red, pula
Blue, asul
Green, berde
Yellow, dilaw
White, puti
Orange, kahel`, 1],
  ['Name somebody on the yellow brick road to Oz', `Dorothy
Tin Man, tinman, tin woodman
Scarecrow
Cowardly Lion, lion, leon
Toto, dog`, 1],
  ['Name one of the first five Power Rangers, by color', `Red, red ranger, pula
Pink, pink ranger
Blue, blue ranger, asul
Yellow, yellow ranger, dilaw
Black, black ranger, itim`, 1],
  ['Name one of the Incredibles', `Mr. Incredible, bob, dad
Elastigirl, mrs incredible, helen, mom
Dash
Violet
Jack-Jack, jack jack, jackjack, baby`, 1],
  ['Name one of the five Simpsons', `Homer
Bart
Lisa
Marge
Maggie`, 1],
  ['Name an Infinity Stone', `Time, time stone
Power, power stone
Mind, mind stone
Soul, soul stone
Space, space stone
Reality, reality stone`, 1],
  ['Name one of the four elements', `Fire, apoy
Water, tubig
Earth, lupa, ground
Air, wind, hangin`, 1],
  ['Name one of the four seasons', `Summer, tag-init, tag init
Winter, taglamig
Spring, tagsibol
Autumn, fall, taglagas`, 1],
  ['Name one of the four main points of a compass', `North, hilaga
South, timog
East, silangan
West, kanluran`, 1],
  ['Name a Philippine national symbol you learned in school', `Philippine eagle, eagle, agila, bird
Sampaguita, flower
Carabao, kalabaw
Narra, tree
Mango, mangga
Bangus, milkfish, fish
Anahaw, leaf
Jose Rizal, rizal, hero`, 1],
  ['Name somebody in the Super Mario games', `Mario
Luigi
Princess Peach, peach
Bowser, koopa
Yoshi
Toad
Donkey Kong
Wario`, 1],
  ['Name a member of the Justice League', `Superman, clark kent
Batman, bruce wayne
Wonder Woman, diana
The Flash, flash, barry allen
Aquaman
Green Lantern
Cyborg
Martian Manhunter`, 1],
  ['Name a part of a plant', `Leaves, leaf, dahon
Roots, root, ugat
Stem, trunk, tangkay
Flower, bulaklak
Fruit, prutas, bunga
Seeds, seed, binhi`, 1],
  ['Name a layer of the Earth', `Crust
Mantle
Outer core
Inner core`, 1],
  ['Name a stage in the life of a butterfly', `Caterpillar, larva, uod, higad
Cocoon, chrysalis, pupa
Egg, itlog
Butterfly, adult, paruparo`, 1],
  ['Name one of the five kinds of animals with a backbone', `Mammals, mammal
Birds, bird, ibon
Fish, isda
Reptiles, reptile
Amphibians, amphibian, frogs`, 1],
  ['Name one of the four big tennis tournaments', `Wimbledon
US Open
Australian Open
French Open, roland garros`, 1],
  ['Name a position on a basketball team', `Center, sentro
Point guard
Shooting guard
Power forward
Small forward`, 1]
];
export const BONUS = [
  ['An animal', 'Chubby panda'], ['An animal', 'Humpback whale'], ['An animal', 'Komodo dragon'], ['An animal', 'King cobra'], ['An animal', 'Blue footed booby'], ['A country', 'Mozambique'],
  ['A country', 'Cambodia'], ['A city', 'Copenhagen'], ['A city', 'Kuala Lumpur'], ['A city', 'Johannesburg'], ['In the lab', 'Magnifying glass'], ['In the lab', 'Hydrogen bomb'],
  ['In space', 'Black hole'], ['In space', 'Wobbly moon walk'], ['Something you study', 'Geography'], ['Something you study', 'Philippine geography'], ['A famous name', 'Mahatma Gandhi'], ['A famous name', 'Pablo Picasso'],
  ['A sport', 'Badminton doubles'], ['A sport', 'Boxing match'], ['A sport', 'Bowling champion'], ['Around the world', 'Big Ben chimes'], ['Around the world', 'Kimchi and bibimbap']
];
export const WORDS = {
  easy: `Eiffel Tower
Statue of Liberty
Leaning Tower of Pisa|tower of pisa
Big Ben
Pyramids of Egypt|pyramids,pyramid
Great Wall of China|great wall
Stonehenge
Mount Fuji|mt fuji
Mayon Volcano|mayon
Mona Lisa
Titanic
Saturn
Earth|globe,world
Solar system|planets
Astronaut
Telescope
Microscope
Magnet
Skeleton
Brain|utak
Dinosaur bone|fossil
Tyrannosaurus|t rex
Mammoth
Sphinx
Viking ship|viking
Pirate|pirata
Knight in armor|knight
Trojan horse
Compass
World map|map
Treasure map
Olympic rings|olympics
Gold medal|medal
World Cup
Chess|chess board
Rubik’s cube
Lego
Pikachu
Mickey Mouse
SpongeBob|spongebob squarepants
Hello Kitty
Batman
Spider-Man|spiderman
Harry Potter
Super Mario|mario
Pac-Man|pacman
Pinocchio
Humpty Dumpty
Windmill
Typewriter
Telephone|phone
Bicycle wheel|wheel`,
  medium: `Taj Mahal
Colosseum
Machu Picchu
Golden Gate Bridge
Sydney Opera House|opera house
Mount Everest|everest
Mount Rushmore
Niagara Falls
Grand Canyon
Amazon rainforest|amazon,rainforest
North Pole
Bermuda Triangle
Chocolate Hills
Banaue Rice Terraces|rice terraces
Underground River
Vinta
Jose Rizal|rizal
Lapu-Lapu|lapu lapu
Manny Pacquiao|pacquiao,pacman
Albert Einstein|einstein
Isaac Newton|newton
Cleopatra
Napoleon
Charlie Chaplin
Michael Jackson
Leonardo da Vinci|da vinci
Sherlock Holmes
Dracula
Frankenstein
Robin Hood
King Arthur
Little Red Riding Hood|red riding hood
Three Little Pigs
Jack and the Beanstalk
Goldilocks
Cinderella
Alice in Wonderland
Jurassic Park
Star Wars
Finding Nemo|nemo
The Lion King|lion king
Jaws
King Kong
Godzilla
Moon landing
Solar eclipse|eclipse
Milky Way|galaxy
Black hole
Shooting star|comet,meteor
Water cycle
Photosynthesis
Food chain
Magnetic field
X-ray|xray
Sundial
Hourglass
Printing press
Sumo wrestling|sumo
Tug of war`,
  hard: `Gravity
Evolution
Democracy
World War|world war two,war
Revolution
Independence|independence day,kalayaan
Electricity|kuryente
Global warming|climate change
Speed of light
Time zone
Continental drift
Big Bang
Atom|atoms
DNA
Oxygen
Evaporation
Equator
Ozone layer
Tectonic plates
Ring of Fire
Ice Age
Stone Age
Black Death|plague
Silk Road
Berlin Wall
People Power
Katipunan
Noli Me Tangere
Galleon trade
Archaeologist
Philosopher
Inventor
Nobel Prize
Shakespeare
Romeo and Juliet
Don Quixote
The Little Prince
Moby Dick
Starry Night
The Last Supper|last supper
The Scream
Beethoven
Mozart
Marie Curie
Alexander Graham Bell
Neil Armstrong
Wright brothers
Christopher Columbus|columbus
Ferdinand Magellan|magellan
Genghis Khan
Mahatma Gandhi|gandhi
Nelson Mandela|mandela
Pythagorean theorem|pythagoras
Fibonacci
Palindrome
Constellation
Hibernation
Migration
Camouflage`
};
export const CLUES = [
  ['Places', `Japan: The Land of the Rising Sun
Egypt: The Sphinx sits next to the pyramids here
Paris: The Eiffel Tower stands here
Rome: The Colosseum is in this city
Brazil: The biggest country in South America
Canada: A maple leaf is on its flag
Italy: This country looks like a boot
London: The city of Big Ben
Everest: The highest mountain in the world
Sahara: The biggest hot desert
Palawan: It has an underground river
Bohol: Home of the Chocolate Hills
Mayon: The volcano with the perfect cone
Sydney: Its opera house looks like sails
Cebu: Magellan’s Cross is in this city`],
  ['Animals', `Giraffe: The tallest animal
Cheetah: The fastest runner on land
Blue whale: The biggest animal in the sea
Octopus: Eight arms and three hearts
Penguin: It can’t fly, and it’s dressed for a wedding
Ostrich: It lays the biggest egg
Bat: The only mammal that really flies
Kangaroo: She carries her baby in a pocket
Chameleon: A lizard that changes color
Spider: Eight legs, and it makes a web
Sloth: It hangs in a tree and never hurries
Tarsier: Tiny, with huge eyes, from the Philippines
Carabao: The rice farmer’s strongest helper
Elephant: The biggest animal on land
Bee: It makes honey`],
  ['Science', `Mars: The red planet
Jupiter: The biggest planet
Saturn: The planet with the famous rings
Moon: It pulls on the sea and makes the tides
Sun: The closest star to us
Gravity: The reason things fall down
Oxygen: The part of the air we need to breathe
Diamond: The hardest gem
Skeleton: All 206 of your bones together
Heart: It pumps your blood
Volcano: A mountain that spits lava
Magnet: Iron sticks to it
Thunder: The sound that lightning makes
Ice: What water turns into below zero
Gold: Its letters in chemistry are Au`],
  ['Famous people', `Rizal: He wrote Noli Me Tangere
Bonifacio: The father of the Katipunan
Lapu-Lapu: He beat Magellan at Mactan
Einstein: E equals m c squared
Newton: The story with the falling apple
Da Vinci: He painted the Mona Lisa
Armstrong: The first person on the moon
Hidilyn: She lifted the first Olympic gold for the Philippines
Cleopatra: The last queen of ancient Egypt
Van Gogh: He painted The Starry Night
Pacquiao: A boxing champion in eight divisions
Mozart: A composer who started at five years old
Gandhi: He led India to freedom without fighting
Edison: The inventor people thank for the light bulb
Curie: She won Nobel Prizes in physics and chemistry`],
  ['Movies and food', `Nemo: The little clownfish everybody is looking for
Simba: The lion cub who becomes king
Elsa: She builds a palace out of ice
Shrek: A green ogre with a very talkative donkey
Titanic: Jack and Rose meet on this ship
Jaws: The shark movie that ruined swimming
Yoda: Small, green, and wise he is
Batman: Bruce Wayne, after dark
Hogwarts: Harry Potter’s school
Chess: The game that ends with checkmate
Sushi: Rice and raw fish from Japan
Pizza: Round, cheesy, and born in Naples
Halo-Halo: Shaved ice, milk, beans and everything else
Chocolate: It’s made from cacao beans
Popcorn: Corn that jumps when it’s hot`],
  ['Countries', `China: The Great Wall is here
India: The Taj Mahal is here
Australia: A country and a continent at the same time
France: A blue, white and red flag, and a lot of baguettes
Spain: Flamenco dancing comes from here
Mexico: Tacos and mariachi bands come from here
Greece: The first Olympic Games were held here
Russia: The biggest country in the world
Vatican City: The smallest country in the world
Thailand: Tom yum and pad thai come from here
Singapore: The Merlion is its symbol
Vietnam: A bowl of pho comes from here
Iceland: A cold name, and a lot of volcanoes
Peru: Machu Picchu is high in its mountains
Kenya: Lions, safaris and very fast marathon runners`],
  ['Your body', `Brain: It does the thinking
Lungs: You have two, and they fill with air
Stomach: It growls when you’re hungry
Skin: Your biggest organ, and it’s on the outside
Femur: The longest bone
Eyelid: It comes down when you blink
Tongue: You taste with it
Elbow: Your arm bends here
Knee: Your leg bends here
Thumb: Put it up when something is good
Eardrum: It shakes when a sound comes in
Spine: The long row of bones down your back
Liver: The biggest organ inside you
Kidneys: You have two, and they make pee
Teeth: Most grown-ups have around thirty of these`],
  ['Storybooks', `Pinocchio: His nose grows when he lies
Rapunzel: She lets down her very long hair
Snow White: Seven little men and one bad apple
Peter Pan: The boy who never grows up
Tinker Bell: A tiny fairy with a lot of dust
Aladdin: He rubs a lamp, and a genie comes out
Dracula: A count who drinks blood
Robin Hood: He takes from the rich and gives to the poor
Sherlock: The detective of Baker Street
Alice: She falls down a rabbit hole
Dorothy: A tornado takes her to Oz
Moby Dick: Captain Ahab hunts this white whale
Juliet: She’s on the balcony, and Romeo is below
Ariel: A mermaid who wants legs
Gretel: Hansel’s sister, at a house made of candy`],
  ['Games', `Soccer: No hands, except for the goalkeeper
Tennis: In this sport, love means zero
Golf: Eighteen holes and a lot of walking
Boxing: Two gloves each, and a bell between rounds
Bowling: Ten pins, and you want them all down
Billiards: Efren Bata Reyes is the magician of this game
Swimming: Freestyle, backstroke and butterfly
Archery: A bow, an arrow and a target
Judo: A white suit, a colored belt and a lot of throwing
Marathon: Forty-two kilometers of running
Surfing: You stand on a board and ride a wave
Rugby: An oval ball, and you can’t throw it forward
Arnis: The national sport of the Philippines, with sticks
Dominoes: Line them up, and one push topples them all
Scrabble: Seven letters on a rack, and the Q is worth ten`],
  ['History', `Aguinaldo: The first president of the Philippines
Magellan: The first trip around the world began with him
Columbus: He sailed to America in 1492
Pyramids: Giant tombs for the pharaohs
Pompeii: A volcano buried this Roman city
Napoleon: The French emperor who lost at Waterloo
Samurai: The warriors of old Japan
Vikings: They came from the north in long ships
Galleon: It sailed between Manila and Acapulco
EDSA: The road of People Power in 1986
Katipunan: A secret society that rose up against Spain
Sputnik: The first satellite in space
Dinosaurs: They ruled the earth until an asteroid hit it
Mummy: A body from old Egypt, wrapped in cloth
Ice Age: When mammoths walked around in the cold`]
];
